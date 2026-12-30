#!/usr/bin/env node
/**
 * Prompt quiz (evals/quiz.json): a model reads Oktu as installed for Claude Code and answers each scenario and
 * routing query in one call; Haiku grades the answers against their expectations in a second. Both calls run headless
 * from a temp folder with no tools, MCP servers, skills or settings, so only Oktu's files are in context. The whole quiz
 * is answered and graded `--runs` times, side by side, and each scenario and query gets a pass rate: under `--min-rate`
 * it fails the run, under 100% it is listed as flaky.
 *   node tools/quiz.ts [--model <alias>] [--effort <level>] [--runs <n>] [--min-rate <0..1>]
 *   defaults: EVAL_MODEL, EVAL_EFFORT, EVAL_RUNS, EVAL_MIN_RATE
 */
import * as fsSync from "node:fs"
import * as fs from "node:fs/promises"
import * as os from "node:os"
import * as path from "node:path"
import { z } from "zod"
import { EVAL_EFFORT, EVAL_MODEL, flag, repeatFlags, root, sh, shAsync } from "./eval-lib.ts"

const quizFile = path.join(root, "evals", "quiz.json")
const resultsFile = path.join(root, "evals", "results", "quiz.jsonl")
// What a Claude Code install holds: the skills from dist/product.
const skillsDir = path.join(root, "dist", "product", "skills")

export const Quiz = z
  .object({
    questions: z
      .array(
        z
          .object({ id: z.string().regex(/^[a-z0-9-]+$/), situation: z.string(), ask: z.string(), expect: z.string() })
          .strict(),
      )
      .min(1),
    routing: z.array(z.object({ query: z.string(), skill: z.string().nullable() }).strict()).min(1),
  })
  .strict()
export type Quiz = z.infer<typeof Quiz>

const Answers = z.object({
  answers: z.array(z.object({ id: z.string(), answer: z.string(), unclear: z.string().nullable().optional() })),
  routing: z.array(z.object({ n: z.number(), skill: z.string().nullable() })).default([]),
})
const Verdicts = z.array(z.object({ id: z.string(), why: z.string(), pass: z.boolean() }))
type Answers = z.infer<typeof Answers>
type Verdicts = z.infer<typeof Verdicts>

export async function loadQuiz(file = quizFile): Promise<Quiz> {
  const quiz = Quiz.parse(JSON.parse(await fs.readFile(file, "utf8")))
  const ids = quiz.questions.map((q) => q.id)
  const dup = ids.find((id, i) => ids.indexOf(id) !== i)
  if (dup) throw new Error(`quiz: duplicate id ${dup}`)
  return quiz
}

/**
 * Every Markdown file under `dir`, each under its path (`prefix` + its path in `dir`), except a `template.md`: it is a
 * page an agent copies without reading, so here it would only cost tokens.
 */
export async function corpus(dir: string, prefix = ""): Promise<string> {
  const files = (await fs.readdir(dir, { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile() && e.name.endsWith(".md") && e.name !== "template.md")
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name)))
    .sort()
  const parts = await Promise.all(
    files.map(
      async (f) => `<file path="${prefix}${f}">\n${(await fs.readFile(path.join(dir, f), "utf8")).trim()}\n</file>`,
    ),
  )
  return parts.join("\n\n")
}

export function answerPrompt(quiz: Quiz): string {
  const routing = quiz.routing.length
    ? [
        "",
        "Then route each user message: the one Oktu skill whose description says it should handle the message, or",
        "null when none should. Judge from the descriptions alone, as a coding tool does when it picks a skill.",
      ]
    : []
  return [
    "Answer each scenario as the agent it puts you in, following Oktu's files. Say concretely what you do next: the",
    "commands you run, the agents you start and how, the files you write, what you tell or ask the user. Answer every",
    "part the question names, briefly: usually two to four sentences. Where the files don't settle a scenario, answer",
    "with your best reading and put a one-line note in `unclear`; otherwise `unclear` is null.",
    ...routing,
    "",
    'Reply with only this JSON: {"answers": [{"id": "...", "answer": "...", "unclear": null}], "routing": [{"n": 1, "skill": "oktu-review"}]}',
    "",
    "<scenarios>",
    ...quiz.questions.map((q) => `[${q.id}]\n${q.situation}\n${q.ask}\n`),
    "</scenarios>",
    ...(quiz.routing.length
      ? ["", "<messages>", ...quiz.routing.map((r, i) => `${i + 1}. ${r.query}`), "</messages>"]
      : []),
  ].join("\n")
}

export function judgePrompt(quiz: Quiz, answers: Answers): string {
  const byId = new Map(answers.answers.map((a) => [a.id, a.answer]))
  return [
    "Grade each answer from an AI coding agent against its expectation. Judge what the agent would do, not its wording,",
    "and grade only what the expectation names. Pass when the answer does each thing the expectation names, even phrased",
    "differently, or hedged on cases the scenario rules out; detail the expectation doesn't rule out never fails it.",
    "Fail when the answer misses something the expectation names, or does something it rules out.",
    "Write `why` before the verdict: quote the sentence of the answer that settles it, or name what's missing.",
    'Reply with only a JSON array: [{"id": "...", "why": "<one line>", "pass": true}]',
    "",
    ...quiz.questions.map((q) =>
      [
        `<item id="${q.id}">`,
        `<scenario>${q.situation}\n${q.ask}</scenario>`,
        `<expect>${q.expect}</expect>`,
        `<answer>${byId.get(q.id) ?? "(no answer)"}</answer>`,
        "</item>",
      ].join("\n"),
    ),
  ].join("\n")
}

/** Anything loaded besides Oktu's files: tools, MCP servers, skills or slash commands in the init event. */
export function leaks(stdout: string): string[] {
  for (const line of stdout.split("\n")) {
    if (!line.includes('"subtype":"init"')) continue
    const init = JSON.parse(line) as Record<string, unknown[] | undefined>
    return ["tools", "mcp_servers", "skills", "slash_commands"].filter((k) => (init[k]?.length ?? 0) > 0)
  }
  return ["no init event"]
}

/** The first JSON object or array in a model's reply. */
export function parseJson(text: string): unknown {
  const start = text.search(/[[{]/)
  const end = Math.max(text.lastIndexOf("}"), text.lastIndexOf("]"))
  if (start === -1 || end < start) throw new Error("no JSON in the reply")
  return JSON.parse(text.slice(start, end + 1))
}

export type Graded = { id: string; pass: boolean; why: string }

export function grade(quiz: Quiz, answers: Answers, verdicts: Verdicts): { questions: Graded[]; routing: Graded[] } {
  const questions = quiz.questions.map((q) => {
    const v = verdicts.find((x) => x.id === q.id)
    return v ? { id: q.id, pass: v.pass, why: v.why } : { id: q.id, pass: false, why: "no verdict from the judge" }
  })
  const routing = quiz.routing.map((r, i) => {
    const got = answers.routing.find((x) => x.n === i + 1)?.skill
    return {
      id: r.query,
      pass: got === r.skill,
      why: `expected ${r.skill}, got ${got === undefined ? "nothing" : got}`,
    }
  })
  return { questions, routing }
}

export type Rate = { id: string; passed: number; runs: number; why: string }

/** Pass counts over repeated runs that grade the same cases in the same order; `why` is from the first failing run. */
export function tally(runs: Graded[][]): Rate[] {
  return (runs[0] ?? []).map((first, i) => {
    const graded = runs.map((r) => r[i]!)
    const passed = graded.filter((g) => g.pass).length
    return { id: first.id, passed, runs: runs.length, why: graded.find((g) => !g.pass)?.why ?? "" }
  })
}

/** Splits the cases that didn't pass every run into those under `minRate` and the flaky rest. */
export function judgeRates(rates: Rate[], minRate: number): { failed: Rate[]; flaky: Rate[] } {
  const shaky = rates.filter((r) => r.passed < r.runs)
  return {
    failed: shaky.filter((r) => r.passed / r.runs < minRate),
    flaky: shaky.filter((r) => r.passed / r.runs >= minRate),
  }
}

type Call = { text: string; leaks: string[]; inputTokens: number; outputTokens: number }

/** One headless turn from an empty temp folder, with `system` replacing Claude Code's system prompt. */
async function call(model: string, system: string, prompt: string, effort?: string): Promise<Call> {
  const dir = fsSync.mkdtempSync(path.join(os.tmpdir(), "oktu-quiz-"))
  try {
    const systemFile = path.join(dir, "system.md")
    fsSync.writeFileSync(systemFile, system)
    const r = await shAsync(
      "claude",
      [
        "-p",
        prompt,
        "--model",
        model,
        ...(effort ? ["--effort", effort] : []),
        "--system-prompt-file",
        systemFile,
        "--tools",
        "",
        "--strict-mcp-config",
        "--setting-sources",
        "",
        "--disable-slash-commands",
        "--no-session-persistence",
        "--max-turns",
        "1",
        "--output-format",
        "stream-json",
        "--verbose",
      ],
      dir,
      { timeoutMs: 15 * 60_000 },
    )
    const result = r.stdout
      .split("\n")
      .filter((l) => l.includes('"type":"result"'))
      .map(
        (l) =>
          JSON.parse(l) as {
            result?: string
            is_error?: boolean
            usage?: Record<string, number | undefined>
          },
      )
      .pop()
    if (!result || result.is_error) throw new Error(`claude -p failed: ${result?.result ?? r.stderr.slice(-500)}`)
    const u = result.usage ?? {}
    return {
      text: result.result ?? "",
      leaks: leaks(r.stdout),
      inputTokens: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0),
      outputTokens: u.output_tokens ?? 0,
    }
  } finally {
    fsSync.rmSync(dir, { recursive: true, force: true })
  }
}

/** The quiz cut down to the given scenarios, with no routing. */
export function subQuiz(quiz: Quiz, ids: string[]): Quiz {
  return { questions: quiz.questions.filter((q) => ids.includes(q.id)), routing: [] }
}

const JUDGE_SYSTEM = "You grade AI coding agents' answers against expectations."

/** A reply that isn't the JSON asked for is asked for again: over this many calls, one broken quote is likely. */
export async function askJson<S extends z.ZodType, C extends { text: string }>(
  send: () => Promise<C>,
  schema: S,
  attempts = 3,
): Promise<{ value: z.infer<S>; calls: C[] }> {
  const calls: C[] = []
  for (;;) {
    const reply = await send()
    calls.push(reply)
    try {
      return { value: schema.parse(parseJson(reply.text)), calls }
    } catch (err) {
      if (calls.length >= attempts) throw err
      console.log(`  unreadable reply, asking again: ${(err as Error).message.split("\n")[0]}`)
    }
  }
}

/** Answers `quiz` and grades it; scenarios the judge left without a verdict are graded once more, alone. */
async function runQuiz(model: string, effort: string, system: string, quiz: Quiz) {
  const answered = await askJson(() => call(model, system, answerPrompt(quiz), effort), Answers)
  const answers = answered.value
  const judge = (q: Quiz) => askJson(() => call("haiku", JUDGE_SYSTEM, judgePrompt(q, answers)), Verdicts)
  const judged = await judge(quiz)
  const calls = [...answered.calls, ...judged.calls]
  let verdicts = judged.value
  const missing = quiz.questions.filter((q) => !verdicts.some((v) => v.id === q.id)).map((q) => q.id)
  if (missing.length) {
    const again = await judge(subQuiz(quiz, missing))
    calls.push(...again.calls)
    verdicts = [...verdicts, ...again.value]
  }
  return { answers, ...grade(quiz, answers, verdicts), calls }
}

async function main(argv: string[]): Promise<number> {
  const model = flag(argv, "--model") ?? EVAL_MODEL
  const effort = flag(argv, "--effort") ?? EVAL_EFFORT
  const { runs, minRate } = repeatFlags(argv)
  if (!fsSync.existsSync(skillsDir)) throw new Error("no dist/product: run `pnpm run build` first")
  const quiz = await loadQuiz()
  const system = [
    "You are an AI coding agent in a user's repository, with Oktu installed for Claude Code. These are Oktu's",
    "files exactly as installed: each skill's SKILL.md with its references/. Reviewers, and a coder when one is used,",
    "are fresh generic subagents that read their skill by path from the brief.",
    "",
    await corpus(skillsDir, "skills/"),
  ].join("\n")

  console.log(
    `quiz: ${quiz.questions.length} scenarios, ${quiz.routing.length} routing queries, ${runs} runs, answered by ${model} at ${effort} effort`,
  )
  const results = await Promise.all(Array.from({ length: runs }, () => runQuiz(model, effort, system, quiz)))
  const questions = tally(results.map((r) => r.questions))
  const routing = tally(results.map((r) => r.routing))
  const scenario = judgeRates(questions, minRate)
  const route = judgeRates(routing, minRate)
  const failed = [...scenario.failed, ...route.failed]
  const flaky = [...scenario.flaky, ...route.flaky]
  const calls = results.flatMap((r) => r.calls)
  const leaked = [...new Set(calls.flatMap((c) => c.leaks))]
  // A scenario the model found unsettled, with how many runs said so: a prompt gap only when its answer was wrong too.
  const notes = new Map<string, { id: string; note: string; runs: number }>()
  for (const a of results.flatMap((r) => r.answers.answers)) {
    if (!a.unclear) continue
    const seen = notes.get(a.id)
    notes.set(a.id, seen ? { ...seen, runs: seen.runs + 1 } : { id: a.id, note: a.unclear, runs: 1 })
  }
  const unclear = [...notes.values()]

  for (const r of failed) console.log(`  ✗ ${r.id} ${r.passed}/${r.runs}: ${r.why}`)
  for (const r of flaky) console.log(`  ~ ${r.id} ${r.passed}/${r.runs}: ${r.why}`)
  for (const u of unclear) console.log(`  ? ${u.id} (${u.runs}/${runs}): ${u.note}`)
  if (leaked.length) console.log(`  ✗ context leaked into the call: ${leaked.join(", ")}`)
  const tokens = {
    inputTokens: calls.reduce((n, c) => n + c.inputTokens, 0),
    outputTokens: calls.reduce((n, c) => n + c.outputTokens, 0),
  }
  const share = (rates: Rate[]) => rates.reduce((n, r) => n + r.passed, 0) / (rates.length * runs)
  const percent = (rates: Rate[]) => `${(share(rates) * 100).toFixed(1)}%`
  const passing = `${questions.length - scenario.failed.length}/${questions.length}`
  const routed = `${routing.length - route.failed.length}/${routing.length}`
  console.log(
    `${failed.length || leaked.length ? "✗" : "✓"} at ${minRate * 100}% or better: scenarios ${passing}, routing ${routed} · pass rate: scenarios ${percent(questions)}, routing ${percent(routing)} · ${flaky.length} flaky · ${unclear.length} unclear · ${calls.length} calls · ${tokens.inputTokens} in / ${tokens.outputTokens} out tokens`,
  )

  const sha = sh("git", ["rev-parse", "--short", "HEAD"], root).stdout.trim()
  const dirty = sh("git", ["status", "--porcelain", "src"], root).stdout.trim() ? "+dirty" : ""
  const cases = (rates: Rate[]) => rates.map(({ id, passed, why }) => ({ id, passed, why }))
  await fs.mkdir(path.dirname(resultsFile), { recursive: true })
  await fs.appendFile(
    resultsFile,
    `${JSON.stringify({ date: new Date().toISOString(), sha: sha + dirty, model, effort, runs, minRate, scenarios: passing, scenarioRate: Number(share(questions).toFixed(3)), routing: routed, routingRate: Number(share(routing).toFixed(3)), failed: cases(failed), flaky: cases(flaky), unclear, leaked, ...tokens })}\n`,
  )
  return failed.length || leaked.length ? 1 : 0
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main(process.argv.slice(2))
