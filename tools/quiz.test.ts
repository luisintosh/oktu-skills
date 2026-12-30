import * as fs from "node:fs/promises"
import * as os from "node:os"
import * as path from "node:path"
import { describe, expect, it } from "vitest"
import { z } from "zod"
import { parse as parseYaml } from "yaml"
import { root } from "./eval-lib.ts"
import {
  answerPrompt,
  askJson,
  corpus,
  grade,
  judgePrompt,
  judgeRates,
  leaks,
  loadQuiz,
  parseJson,
  type Quiz,
  subQuiz,
  tally,
  editedQuiz,
  onlyQuiz,
} from "./quiz.ts"

const quiz: Quiz = {
  questions: [
    { id: "a", situation: "S", ask: "A?", expect: "E" },
    { id: "b", situation: "S", ask: "B?", expect: "E" },
  ],
  routing: [
    { query: "review my branch", skill: "oktu-review" },
    { query: "fix a typo", skill: null },
  ],
}

describe("evals/quiz.json", () => {
  it("parses, and routes only to skills in the catalog", async () => {
    const q = await loadQuiz()
    const catalog = parseYaml(await fs.readFile(path.join(root, "src", "catalog.yaml"), "utf8")) as {
      skills: Record<string, unknown>
    }
    for (const r of q.routing) if (r.skill) expect(Object.keys(catalog.skills)).toContain(r.skill)
  })

  it("rejects a duplicate id", async () => {
    const file = path.join(await fs.mkdtemp(path.join(os.tmpdir(), "quiz-")), "quiz.json")
    await fs.writeFile(file, JSON.stringify({ ...quiz, questions: [quiz.questions[0], quiz.questions[0]] }))
    await expect(loadQuiz(file)).rejects.toThrow("duplicate id a")
  })
})

describe("prompts", () => {
  it("number the routing queries and carry each question's expectation to the judge only", () => {
    expect(answerPrompt(quiz)).toContain("2. fix a typo")
    expect(answerPrompt(quiz)).not.toContain("<expect>")
    const judge = judgePrompt(quiz, { answers: [{ id: "a", answer: "did A" }], routing: [] })
    expect(judge).toContain("<expect>E</expect>")
    expect(judge).toContain("<answer>did A</answer>")
    expect(judge).toContain("<answer>(no answer)</answer>")
    // The judge reasons before it decides.
    expect(judge).toContain('[{"id": "...", "why": "<one line>", "pass": true}]')
  })

  it("cut the quiz down to some scenarios, with no routing", () => {
    const sub = subQuiz(quiz, ["b"])
    expect(sub.questions.map((q) => q.id)).toEqual(["b"])
    expect(answerPrompt(sub)).not.toContain("<messages>")
    expect(answerPrompt(sub)).not.toContain("route each user message")
    expect(answerPrompt(sub)).toContain("[b]")
  })

  it("inline every installed file under its path", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "quiz-"))
    await fs.mkdir(path.join(dir, "skills", "x", "references"), { recursive: true })
    await fs.writeFile(path.join(dir, "skills", "x", "SKILL.md"), "body\n")
    await fs.writeFile(path.join(dir, "skills", "x", "references", "r.md"), "ref\n")
    expect(await corpus(dir)).toBe(
      '<file path="skills/x/SKILL.md">\nbody\n</file>\n\n<file path="skills/x/references/r.md">\nref\n</file>',
    )
  })
})

describe("grade", () => {
  it("takes the judge's verdicts, fails a missing one, and matches routing exactly", () => {
    const g = grade(
      quiz,
      {
        answers: [],
        routing: [
          { n: 1, skill: "oktu-review" },
          { n: 2, skill: "oktu-code" },
        ],
      },
      [{ id: "a", pass: true, why: "ok" }],
    )
    expect(g.questions.map((q) => q.pass)).toEqual([true, false])
    expect(g.questions[1]!.why).toBe("no verdict from the judge")
    expect(g.routing.map((r) => r.pass)).toEqual([true, false])
  })
})

describe("pass rates", () => {
  const run = (...pass: boolean[]) => pass.map((p, i) => ({ id: `q${i}`, pass: p, why: p ? "ok" : "missed it" }))

  it("count each case's passes over the runs and keep the first failure's reason", () => {
    expect(tally([run(true, true), run(true, false)])).toEqual([
      { id: "q0", passed: 2, runs: 2, why: "" },
      { id: "q1", passed: 1, runs: 2, why: "missed it" },
    ])
  })

  it("fail a case under the minimum and list one that only sometimes fails as flaky", () => {
    const rates = tally([
      run(true, true, true),
      run(true, true, false),
      run(true, true, false),
      run(true, true, true),
      run(true, false, true),
    ])
    const { failed, flaky } = judgeRates(rates, 0.8)
    expect(failed.map((r) => r.id)).toEqual(["q2"])
    expect(flaky.map((r) => r.id)).toEqual(["q1"])
  })
})

describe("askJson", () => {
  const replies = (...texts: string[]) => {
    let n = 0
    return () => Promise.resolve({ text: texts[n++]! })
  }

  it("asks again when the reply doesn't parse, keeping every call for the token count", async () => {
    const got = await askJson(replies('[{"a": "say "no""}]', '[{"a": "ok"}]'), z.array(z.object({ a: z.string() })))
    expect(got.value).toEqual([{ a: "ok" }])
    expect(got.calls).toHaveLength(2)
  })

  it("gives up after the last attempt", async () => {
    await expect(askJson(replies("no", "no"), z.array(z.string()), 2)).rejects.toThrow("no JSON")
  })
})

describe("leaks", () => {
  const init = (o: object) => JSON.stringify({ type: "system", subtype: "init", ...o })
  it("names what the call loaded besides Oktu", () => {
    expect(leaks(init({ tools: [], mcp_servers: [], skills: [], slash_commands: [] }))).toEqual([])
    expect(leaks(init({ tools: ["Bash"], mcp_servers: [{ name: "x" }], skills: [] }))).toEqual(["tools", "mcp_servers"])
    expect(leaks("")).toEqual(["no init event"])
  })
})

describe("parseJson", () => {
  it("finds the JSON in a reply and throws when there is none", () => {
    expect(parseJson('Here:\n```json\n{"a": [1]}\n```')).toEqual({ a: [1] })
    expect(parseJson('[{"id": "a"}] done')).toEqual([{ id: "a" }])
    expect(() => parseJson("no json")).toThrow("no JSON")
  })
})

describe("a smaller quiz", () => {
  const q = (id: string, ask = "?") => ({ id, situation: "s", ask, expect: "e" })
  const quiz = {
    questions: [q("gate-ask"), q("gate-yes"), q("gates"), q("ship-pr")],
    routing: [{ query: "ship it", skill: "oktu-ship" }],
  }
  it("holds the scenarios named, by id or by the start of it", () => {
    expect(onlyQuiz(quiz, "gate,ship-pr").questions.map((x) => x.id)).toEqual(["gate-ask", "gate-yes", "ship-pr"])
    expect(onlyQuiz(quiz, "gate").routing).toEqual([])
    expect(() => onlyQuiz(quiz, "gate,nope")).toThrow("nope")
  })
  it("holds what was edited or added", () => {
    const before = { questions: [q("gate-ask"), q("gate-yes", "old"), q("gates")], routing: quiz.routing }
    expect(editedQuiz(quiz, before)).toEqual({ questions: [q("gate-yes"), q("ship-pr")], routing: [] })
  })
})

describe("tally over runs that ask only what failed", () => {
  it("counts each case over the runs that held it", () => {
    const g = (id: string, pass: boolean) => ({ id, pass, why: pass ? "" : "missed" })
    expect(tally([[g("a", true), g("b", false)], [g("b", true)]])).toEqual([
      { id: "a", passed: 1, runs: 1, why: "" },
      { id: "b", passed: 1, runs: 2, why: "missed" },
    ])
  })
})
