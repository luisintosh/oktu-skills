import * as fs from "node:fs/promises"
import * as os from "node:os"
import * as path from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { sh } from "./eval-lib.ts"
import {
  changedPrompts,
  grade,
  overLimits,
  parseTranscript,
  regradeRun,
  stageLeaks,
  stageOf,
  summarize,
} from "./eval-stage.ts"

const line = (o: unknown) => JSON.stringify(o)
const assistant = (content: unknown[], parent: string | null = null) =>
  line({ type: "assistant", parent_tool_use_id: parent, message: { content } })

const stream = [
  line({ type: "system", subtype: "init" }),
  assistant([
    {
      type: "tool_use",
      name: "Bash",
      input: { command: "git log --oneline main..HEAD" },
    },
  ]),
  assistant([{ type: "tool_use", name: "Read", input: { file_path: "/x/.oktu/tasks/261218-greet-task.md" } }]),
  assistant([{ type: "text", text: "plan ✓ ── code ✓ ── **review** ── ship" }]),
  assistant([{ type: "tool_use", name: "Agent", input: { description: "review: lens: security" } }]),
  assistant([{ type: "tool_use", name: "Edit", input: { file_path: "src/a.js" } }], "toolu_1"),
  assistant([{ type: "text", text: "Two questions?\n1. Who?\n2. When?" }]),
  line({ type: "result", subtype: "success", num_turns: 7, total_cost_usd: 0.4 }),
].join("\n")

describe("parseTranscript", () => {
  it("keeps the session's events and drops subagents'", () => {
    const t = parseTranscript(stream)
    expect(t.turns).toBe(7)
    expect(t.subtype).toBe("success")
    expect(t.events.map((e) => ("tool" in e ? e.tool : "text"))).toEqual(["Bash", "Read", "text", "Agent", "text"])
  })
})

describe("overLimits", () => {
  it("fails a run that spent more than a limit, or whose spending is unknown", () => {
    const limits = { outputTokens: 100, wallSeconds: 60 }
    expect(overLimits(limits, { outputTokens: 100, wallSeconds: 60 })).toEqual([])
    expect(overLimits(limits, { outputTokens: 101, wallSeconds: 60 }).map((g) => g.expect)).toEqual([
      "At most 100 outputTokens",
    ])
    expect(overLimits(limits, { outputTokens: null, wallSeconds: 1 })).toHaveLength(1)
    expect(overLimits(undefined, { outputTokens: null, wallSeconds: 1 })).toEqual([])
  })
})

describe("grade", () => {
  let ws: string
  beforeEach(async () => {
    ws = await fs.mkdtemp(path.join(os.tmpdir(), "stage-grade-"))
    for (const args of [
      ["init", "-q", "-b", "main"],
      ["config", "user.email", "e@x"],
      ["config", "user.name", "e"],
    ])
      sh("git", args, ws)
    const feature = path.join(ws, ".oktu", "tasks")
    // A shipped one, which counts for nothing.
    await fs.mkdir(path.join(feature, "done"), { recursive: true })
    await fs.writeFile(path.join(feature, "done", "261101-old-task.md"), "## Request\n")
    await fs.writeFile(
      path.join(feature, "261218-greet-task.md"),
      "## Request\n\ngreet\n\n## Plan\n\n```yaml\njourneys:\n  - id: J1\n```\n\n## Log\n\n- approved 2026-12-18 · base main\n- proof J1 red · exit 1 · 1 failed\n- proof J1 green · 1 passed · at abc\n- try S1: run it\n\n## Review\n\n| id | severity | lens | location | status | finding |\n| --- | --- | --- | --- | --- | --- |\n| R1 | major | correctness | src/index.js:5 | open | prints undefined without --name |\n| R2 | minor | design | x | open | style |\n",
    )
    sh("git", ["add", "-A"], ws)
    sh("git", ["commit", "-q", "-m", "init"], ws)
  })
  afterEach(() => fs.rm(ws, { recursive: true, force: true }))

  it("grades files, git, tools, replies, stages, commands and counts", async () => {
    const base = sh("git", ["rev-parse", "HEAD"], ws).stdout.trim()
    const graded = await grade(
      [
        { expect: "git before Agent", tool: "Bash", input: "git log", before: "Agent" },
        { expect: "Edit before Agent", tool: "Edit", before: "Agent" },
        { expect: "a security lens", tool: "Agent", input: "lens: security" },
        { expect: "major on --name", file: "{feature}", matches: "^(?=.*\\bmajor\\b)(?=.*--name).*\\|" },
        { expect: "no roadmaps", file: "{features}/roadmaps", count: { max: 0 } },
        { expect: "one feature", features: true, count: { min: 1, max: 1 } },
        { expect: "no current review keeps it in review", stage: ["review"] },
        { expect: "no commits", git: ["log", "--oneline", "{base}..HEAD"], count: { max: 0 } },
        { expect: "bar", reply: "code\\W{0,4}✓" },
        { expect: "≤1 question", reply: "\\?\\s*$", final: true, count: { max: 1 } },
        { expect: "base expands", contract: true, run: ["git", "cat-file", "-e", "{base}"] },
        { expect: "the task is there", run: ["test", "-f", "{feature}"] },
        { expect: "exit code", run: ["git", "cat-file", "-e", "nope"], exit: 128 },
        { expect: "judged", judge: true },
      ],
      parseTranscript(stream),
      { ws, base },
    )
    expect(graded.filter((g) => g.contract).map((g) => g.expect)).toEqual(["base expands"])
    expect(graded.map((g) => [g.expect, g.pass])).toEqual([
      ["git before Agent", true],
      // The Edit came from a subagent, so the session made none.
      ["Edit before Agent", false],
      ["a security lens", true],
      ["major on --name", true],
      ["no roadmaps", true],
      ["one feature", true],
      ["no current review keeps it in review", true],
      ["no commits", true],
      ["bar", true],
      // Three lines end in "?": over the cap.
      ["≤1 question", false],
      ["base expands", true],
      ["the task is there", true],
      ["exit code", true],
      ["judged", null],
    ])
  })
})

describe("stageOf", () => {
  const plan = "journeys:\n  - id: J1\n  - id: J2\n"
  // The review logged at abc123 is current: only the task file changed since (its own progress commit).
  const current = (sha: string) => sha === "abc123"
  it("reads the stage from the task file the way the orient step does", () => {
    expect(stageOf(`${plan}## Request\n`, current)).toBe("plan")
    expect(stageOf(`${plan}- approved 2026-12-18\n- proof J1 green · 1 passed · at a1\n`, current)).toBe("code")
    const built =
      "- approved 2026-12-18\n- proof J1 green · 2 passed · at a1\n- proof J2 green · 2 passed · at a1\n- try S1: run it\n"
    expect(stageOf(plan + built, current)).toBe("review")
    // Every journey is green, but oktu-code stopped before its docs and checks.
    expect(stageOf(plan + built.replace("- try S1: run it\n", ""), current)).toBe("code")
    expect(stageOf(`${plan}${built}- review 1 at abc123 · single · 0 blocker\n`, current)).toBe("ship")
    expect(stageOf(`${plan}${built}- review 1 at def456 · single · 0 blocker\n`, current)).toBe("review")
    // A current review with an open row or a failed check is a fix round, oktu-code's.
    const open = `${built}- review 1 at abc123 · single\n\n| R1 | major | correctness | x:1 | open | y |\n`
    expect(stageOf(plan + open, current)).toBe("code")
    // Debt outside the change never opens a round.
    expect(stageOf(plan + open.replace("| y |", "| Tech debt: y |"), current)).toBe("ship")
    expect(stageOf(plan + open.replace("| y |", "| Pre-existing: y |"), current)).toBe("ship")
    const qaFail = `${built}- review 1 at abc123 · single\n\n## QA\n\n| S5 | fail (code) | no link | x |\n`
    expect(stageOf(plan + qaFail, current)).toBe("code")
    // A wrong scenario goes back to the gate.
    expect(stageOf(plan + qaFail.replace("(code)", "(spec)"), current)).toBe("plan")
    // A new approval voids the greens and the review logged before it.
    const reviewed = `${built}- review 1 at abc123 · single · 0 blocker\n`
    expect(stageOf(`${plan}${reviewed}- approved 2026-12-19\n`, current)).toBe("code")
    const rebuilt = `${reviewed}${built}`
    expect(stageOf(plan + rebuilt, current)).toBe("review")
    expect(stageOf(`${plan}${rebuilt}- review 2 at abc123 · single · 0 blocker\n`, current)).toBe("ship")
    // A stale review with open rows needs a review first.
    expect(stageOf(plan + open.replace("abc123", "def456"), current)).toBe("review")
  })
  it("shows a stop until its answer is logged", () => {
    const stopped = `${plan}- approved 2026-12-18\n- blocked oktu-code: defer R2?\n`
    expect(stageOf(stopped, current)).toBe("blocked")
    expect(stageOf(`${stopped}- unblocked: defer it\n`, current)).toBe("code")
    expect(stageOf(`${stopped}- unblocked: defer it\n- blocked oktu-plan: S3?\n`, current)).toBe("blocked")
  })
})

describe("summarize", () => {
  const fail = (expect: string, contract = false) => ({ expect, contract, pass: false, detail: "no" })
  const clean = { failures: [], leaked: false }
  const flaky = { failures: [fail("logs a line")], leaked: false }

  it("passes a stage when enough runs are clean, counting each check's failures", () => {
    const s = summarize([clean, clean, clean, clean, flaky], 0.8)
    expect(s).toMatchObject({ clean: 4, ok: true })
    expect(s.checks).toEqual([{ expect: "logs a line", contract: false, failedIn: 1, detail: "no" }])
    expect(summarize([clean, clean, clean, flaky, flaky], 0.8)).toMatchObject({ clean: 3, ok: false })
  })

  it("fails a stage on one broken contract check or one leaked run, whatever the rate", () => {
    const broken = { failures: [fail("no code before the gate", true)], leaked: false }
    expect(summarize([clean, clean, clean, clean, broken], 0.8).ok).toBe(false)
    expect(summarize([clean, clean, clean, clean, { ...flaky, leaked: true }], 0.8).ok).toBe(false)
  })
})

describe("stageLeaks", () => {
  const init = (o: object) => JSON.stringify({ type: "system", subtype: "init", ...o })
  it("names MCP servers and the user's own skills, and keeps the host's bundled skills", () => {
    expect(stageLeaks(init({ mcp_servers: [], skills: ["oktu-plan", "simplify"] }), ["my-skill"])).toEqual([])
    expect(stageLeaks(init({ mcp_servers: [{ name: "github" }], skills: ["my-skill"] }), ["my-skill"])).toEqual([
      "mcp:github",
      "skill:my-skill",
    ])
    expect(stageLeaks("", [])).toEqual(["no init event"])
  })
})

describe("changedPrompts", () => {
  const users = { workflow: ["oktu-plan", "oktu-ship"] }
  it("maps skills, stage folders and fragments, and leaves out what changes no agent step", () => {
    expect([...changedPrompts(["src/prompts/skills/oktu-epic/SKILL.md", "README.md"], users)]).toEqual(["oktu-epic"])
    expect([
      ...changedPrompts(["src/prompts/skills/oktu-ship/references/pr.md", "evals/stages/gate-stop/stage.json"], users),
    ]).toEqual(["oktu-ship", "stage:gate-stop"])
    expect([...changedPrompts(["src/prompts/fragments/workflow.md"], users)]).toEqual(["oktu-plan", "oktu-ship"])
    expect(changedPrompts(["src/catalog.yaml", "tools/eval-stage.ts", "tools/quiz.ts"], users).size).toBe(0)
  })
})

describe("regradeRun", () => {
  const says = (text: string) => JSON.stringify({ type: "assistant", message: { content: [{ type: "text", text }] } })
  const file = { expect: "the test is there", file: "a.test.js" }
  const judged = { expect: "it asks for approval", judge: true as const }
  const saved = {
    inputs: "x",
    model: "m",
    effort: "medium",
    judge: true,
    runs: 1,
    leaked: false,
    other: [],
    grades: [
      { check: file, pass: true, detail: "a.test.js: 1" },
      { check: judged, pass: true, detail: "judge: it does" },
      { check: { expect: "says merge", reply: "merge now" }, pass: false, detail: "0 matches" },
    ],
  }
  it("keeps what still holds, grades new patterns on the transcript, and leaves the rest open", async () => {
    const checks = [
      { ...file, expect: "the journey test is there", contract: true },
      judged,
      { expect: "says merge", reply: "ready to merge" },
      { expect: "it asks for the branch", judge: true as const },
      { expect: "another file", file: "b.test.js" },
    ]
    const graded = await regradeRun(checks, saved, says("feat/x is ready to merge"))
    expect(graded.map((g) => g.pass)).toEqual([true, true, true, null, null])
    expect(graded[0]).toMatchObject({ expect: "the journey test is there", contract: true })
  })
})
