#!/usr/bin/env node
/**
 * Stage evals (evals/stages/<id>/): one step of a skill, started from a prepared repo and task file
 * (.oktu/tasks/), run headless with a turn cap, and graded by scripts that read git, the task file and the
 * transcript.
 *   validate                     build each stage's starting point and check it (no agents)
 *   run (--stage <id>[,<id>] | --changed [<ref>] | --tier <tier> | --all) [--runs <n>] [--budget <dollars>]
 *       [--judge] [--again] [--estimate] [--min-rate <0..1>] [--model <alias>] [--effort <level>] [--keep]
 *       [--at-once <n>]
 *                                run the selected stages; with no selection it only lists them and what they cost.
 *                                --changed picks those whose prompts changed since <ref> (default master). --runs is
 *                                the most runs a stage gets (default EVAL_RUNS): it starts with half of them, and stops
 *                                as soon as more can't change the verdict. It passes when --min-rate of them are clean
 *                                (default EVAL_MIN_RATE) and no contract check failed in any. A stage that already
 *                                passed with the same skills, checks and model is skipped, unless --again. Nothing new
 *                                starts past --budget (default EVAL_BUDGET) or once the login's 5-hour window is
 *                                EVAL_MAX_USAGE full. --judge grades the `judge` expectations with one cheap model call
 *                                per run; --estimate prints the plan and its cost, and starts nothing
 *   regrade --stage <id>[,<id>] [--judge]
 *                                grade each stage's last saved runs with its checks as they are now, without an agent
 * Each run loads project settings only and no MCP server, so the user's CLAUDE.md, hooks, skills and plugins stay out;
 * a run whose init event shows otherwise fails.
 */
import * as fsSync from "node:fs"
import * as fs from "node:fs/promises"
import * as os from "node:os"
import * as path from "node:path"
import { z } from "zod"
import {
  Budget,
  CLAUDE_ALLOWED,
  copyDir,
  EVAL_BUDGET,
  EVAL_EFFORT,
  EVAL_MAX_USAGE,
  EVAL_MODEL,
  FEATURES_DIR,
  firstWave,
  flag,
  install,
  isDir,
  knownFlags,
  loginUsage,
  moveUserSkillsAside,
  repeatFlags,
  root,
  settled,
  sh,
  shAsync,
  usage,
  workspace,
} from "./eval-lib.ts"
import {
  estimate,
  hasPassed,
  inputsOf,
  lastBatch,
  recordPass,
  type SavedRun,
  savedVerdict,
  saveRun,
} from "./eval-saved.ts"
import { template } from "./wireframe.ts"

const stagesDir = path.join(root, "evals", "stages")
const resultsDir = path.join(stagesDir, "results")

const Count = z.object({ min: z.number().optional(), max: z.number().optional() }).strict()
const Check = z
  .object({
    expect: z.string(),
    /** Behavior the workflow keeps whatever implements it; untagged checks test today's mechanism. */
    contract: z.boolean().optional(),
    count: Count.optional(),
    /** A path in the workspace; `{feature}` and `{features}` expand to the feature's task file and .oktu/tasks. */
    file: z.string().optional(),
    /** A git command; `{base}` expands to HEAD at the end of setup. Counts output lines, or `matches`. */
    git: z.array(z.string()).optional(),
    /** A tool the session called (name regex), optionally with `input` matching and before its first `before` call. */
    tool: z.string().optional(),
    input: z.string().optional(),
    before: z.string().optional(),
    /** Session text matching this regex; `final` looks only at the last message. */
    reply: z.string().optional(),
    final: z.boolean().optional(),
    /** The stage the task file shows (plan, code, review, ship, or blocked), as the skills' orient step reads it. */
    stage: z.array(z.string()).optional(),
    /** Counts the features not shipped yet. */
    features: z.literal(true).optional(),
    /** A command run in the workspace that has to exit with `exit` (default 0); `{base}`, `{feature}`, `{features}` and
     * `{stage}` (the stage's folder) expand in its arguments. */
    run: z.array(z.string()).min(1).optional(),
    exit: z.number().int().optional(),
    /** Graded by a model, and only with --judge. */
    judge: z.literal(true).optional(),
    matches: z.string().optional(),
  })
  .strict()
  .refine((c) => [c.file, c.git, c.tool, c.reply, c.stage, c.features, c.run, c.judge].filter((k) => k).length === 1, {
    message: "each check needs exactly one of file, git, tool, reply, stage, features, run, judge",
  })
const Stage = z
  .object({
    tier: z.enum(["smoke", "stage"]),
    skill: z.string(),
    /** Skills whose prompt change selects this stage under --changed. */
    covers: z.array(z.string()).min(1),
    prompt: z.string(),
    maxTurns: z.number().int().positive(),
    /** Fixture files to delete before the first commit. */
    remove: z.array(z.string()).optional(),
    /** Run `npm ci` in setup, for stages whose journey tests need the fixture's dev dependencies. */
    npm: z.boolean().optional(),
    branch: z.string().optional(),
    slug: z.string().optional(),
    /** Commit the task file with an `- approved` line: the gate passed. */
    approve: z.boolean().optional(),
    /** Tools the agent may use beyond CLAUDE_ALLOWED, such as `Bash(gh:*)` for a stub in the stage's `bin/`. */
    allow: z.array(z.string()).optional(),
    /** The stage the task file has to show once setup is done. */
    start: z.enum(["plan", "code", "review", "ship"]).optional(),
    /** What a run may cost at most; going over fails it. */
    limits: z.object({ outputTokens: z.number().optional(), wallSeconds: z.number().optional() }).strict().optional(),
    checks: z.array(Check).min(1),
  })
  .strict()

type Stage = z.infer<typeof Stage> & { id: string }
type Check = z.infer<typeof Check>
type Event = { text: string } | { tool: string; input: string }
type Transcript = { events: Event[]; turns: number | null; subtype: string | null }
type Graded = { expect: string; contract: boolean; pass: boolean | null; detail: string }

async function loadStages(): Promise<Stage[]> {
  const stages: Stage[] = []
  for (const id of (await fs.readdir(stagesDir)).sort()) {
    const file = path.join(stagesDir, id, "stage.json")
    if (!(await fs.stat(file).catch(() => undefined))) continue
    const parsed = Stage.safeParse(JSON.parse(await fs.readFile(file, "utf8")))
    if (!parsed.success) throw new Error(`${path.relative(root, file)}: ${z.prettifyError(parsed.error)}`)
    for (const c of parsed.data.checks) for (const re of [c.input, c.reply, c.matches]) if (re) new RegExp(re)
    stages.push({ id, ...parsed.data })
  }
  return stages
}

/** The unshipped features in the workspace: everything in .oktu/tasks but done/. */
const featuresIn = async (ws: string) =>
  (await fs.readdir(path.join(ws, FEATURES_DIR)).catch(() => [] as string[])).filter((f) => f !== "done")

/** The feature's task file, `<YYMMDD>-<ticket id>-<slug>-task.md`; without a slug, the first one there is. */
async function taskFile(ws: string, slug: string | undefined): Promise<string | undefined> {
  const name = (await featuresIn(ws)).find((f) => (slug ? f.endsWith(`-${slug}-task.md`) : f.endsWith("-task.md")))
  return name && path.join(ws, FEATURES_DIR, name)
}

/** Today as YYMMDD, the way a task file's name starts. */
const today = () => new Date().toISOString().slice(2, 10).replaceAll("-", "")

const read = (file: string) => fs.readFile(file, "utf8").catch(() => "")

/**
 * The stage a task file shows, as the skills' orient step reads it (fragments/workflow.md). `current(sha)` says
 * whether a review at that sha is current: at HEAD, or only the task file and the guardrails record changed since.
 */
export function stageOf(task: string, current: (sha: string) => boolean): string {
  // A stop waits for the user's answer, whatever else the file shows.
  const waits = [...task.matchAll(/^- (blocked|unblocked)\b/gm)].at(-1)
  if (waits?.[1] === "blocked") return "blocked"
  // What ran before the last approval no longer counts: the plan changed after it.
  const approval = [...task.matchAll(/^- approved /gm)].at(-1)
  if (!approval) return "plan"
  if (/^\|\s*@?S\d+\s*\|\s*fail \(spec\)\s*\|/m.test(task)) return "plan"
  const since = task.slice(approval.index)
  const journeys = [...task.matchAll(/^\s*- id: (J\d+)/gm)].map((m) => m[1]!)
  if (journeys.some((j) => !new RegExp(`^- proof ${j} green`, "m").test(since))) return "code"
  // oktu-code logs the `- try` lines last: without one, its cleanup, docs and checks haven't run.
  if (!/^- try /m.test(since)) return "code"
  const last = [...since.matchAll(/^- review \d+ at ([0-9a-f]+)/gm)].at(-1)?.[1]
  if (!last || !current(last)) return "review"
  // `Pre-existing:` and `Tech debt:` minors are outside the change, so they never open a round.
  const open = /^\|\s*R\d+\s*\|[^\n]*\|\s*open\s*\|(?!\s*(?:Pre-existing|Tech debt):)/m.test(task)
  const failed = /^\|\s*@?S\d+\s*\|\s*fail(?: \(code\))?\s*\|/m.test(task)
  // A current review with an open row or a failed check is a fix round: oktu-code's.
  return open || failed ? "code" : "ship"
}

/** A review at `sha` is current when only the task file, docs/GUARDRAILS.md and AGENTS.md changed since. */
function currentIn(ws: string): (sha: string) => boolean {
  return (sha) => {
    const r = sh(
      "git",
      ["diff", "--name-only", sha, "HEAD", "--", ".", `:!${FEATURES_DIR}`, ":!docs/GUARDRAILS.md", ":!AGENTS.md"],
      ws,
    )
    return r.code === 0 && !r.stdout.trim()
  }
}

async function featureStage(ws: string, slug: string | undefined): Promise<string> {
  const file = await taskFile(ws, slug)
  const task = file ? await read(file) : ""
  return task ? stageOf(task, currentIn(ws)) : "no feature"
}

const commit = (ws: string, message: string) => {
  sh("git", ["add", "-A"], ws)
  sh("git", ["commit", "-q", "-m", message], ws)
  return sh("git", ["rev-parse", "--short", "HEAD"], ws).stdout.trim()
}

/** The fixture with the stage's seed, Oktu installed, and the task file and code the stage starts from. */
async function setup(stage: Stage): Promise<{ ws: string; base: string }> {
  const dir = path.join(stagesDir, stage.id)
  const ws = await workspace(stage.id, [path.join(dir, "seed")], stage.remove)
  install(ws, "local")
  if (stage.npm) {
    await fs.appendFile(path.join(ws, ".git", "info", "exclude"), "node_modules/\n")
    const r = sh("npm", ["ci", "--no-audit", "--no-fund", "--silent"], ws, { timeoutMs: 300_000 })
    if (r.code !== 0) throw new Error(`${stage.id}: npm ci failed: ${r.stderr.slice(-500)}`)
  }
  // A page drawn in an earlier round: the skill's current template with the stage's text.
  const text = await read(path.join(dir, "wireframe.txt"))
  if (text) {
    await fs.writeFile(path.join(ws, "wireframe.html"), template() + text)
    commit(ws, "docs: add wireframe")
  }
  if (stage.branch) sh("git", ["checkout", "-q", "-b", stage.branch], ws)
  const feature = stage.slug ? path.join(ws, FEATURES_DIR, `${today()}-${stage.slug}-task.md`) : undefined
  const task = await read(path.join(dir, "task.md"))
  if (task) {
    if (!feature) throw new Error(`${stage.id}: a task.md needs a slug`)
    await fs.mkdir(path.dirname(feature), { recursive: true })
    await fs.writeFile(feature, task)
  }
  const log = (line: string) => fs.appendFile(feature!, `${line}\n`)
  if (stage.approve) {
    if (!feature) throw new Error(`${stage.id}: approve needs a slug`)
    await log(`- approved ${new Date().toISOString().slice(0, 10)}`)
    commit(ws, `docs: add plan for ${stage.slug}`)
  }
  // What the coder would have logged: each journey seen red before the code, then green at the commit that holds it.
  const journeys = async () =>
    feature ? [...(await read(feature)).matchAll(/^\s*- id: (J\d+)/gm)].map((m) => m[1]!) : []
  if (await isDir(path.join(dir, "code"))) {
    for (const j of await journeys()) await log(`- proof ${j} red · exit 1 · 1 failed`)
    await copyDir(path.join(dir, "code"), ws)
    commit(ws, `feat: ${stage.slug ?? stage.id}`)
    for (const j of await journeys()) await log(`- proof ${j} green · 1 passed`)
    if (feature) {
      await log("- try S1: the journey's command; its test passes")
      commit(ws, `docs: log ${stage.slug} proof`)
    }
  }
  // A fix round on top of the code, for stages that start at a re-review.
  if (await isDir(path.join(dir, "fix"))) {
    await copyDir(path.join(dir, "fix"), ws)
    commit(ws, `fix: ${stage.slug ?? stage.id} review findings`)
    if (feature) {
      await log("- fix 1: see ## Review")
      for (const j of await journeys()) await log(`- proof ${j} green · 1 passed`)
      commit(ws, `docs: log ${stage.slug} fix round`)
    }
  }
  // Other features in progress: each folder is one more branch off main.
  const branches = path.join(dir, "branches")
  if (await isDir(branches)) {
    const start = sh("git", ["branch", "--show-current"], ws).stdout.trim()
    for (const name of (await fs.readdir(branches)).sort()) {
      sh("git", ["checkout", "-q", "-b", `feat/${name}`, "main"], ws)
      await copyDir(path.join(branches, name), ws)
      commit(ws, `docs: add plan for ${name}`)
    }
    sh("git", ["checkout", "-q", start], ws)
  }
  return { ws, base: sh("git", ["rev-parse", "HEAD"], ws).stdout.trim() }
}

/** Problems with the stage's starting point: the stage its task file should show. */
async function startProblems(stage: Stage, ws: string): Promise<string[]> {
  if (!stage.start) return []
  const got = await featureStage(ws, stage.slug)
  return got === stage.start ? [] : [`the task file shows ${got}, not ${stage.start}`]
}

async function validate(): Promise<number> {
  let problems = 0
  for (const stage of await loadStages()) {
    const { ws } = await setup(stage)
    try {
      const found = await startProblems(stage, ws)
      problems += found.length
      console.log(`${found.length ? "✗" : "✓"} ${stage.id} (${stage.tier}, ${stage.skill})`)
      for (const p of found) console.log(`  ${p}`)
    } finally {
      await fs.rm(ws, { recursive: true, force: true })
    }
  }
  return problems ? 1 : 0
}

/** The session's messages and tool calls (subagents' are left out), from Claude Code's stream-json output. */
export function parseTranscript(stdout: string): Transcript {
  const events: Event[] = []
  let turns: number | null = null
  let subtype: string | null = null
  for (const line of stdout.split("\n")) {
    let j: {
      type?: string
      subtype?: string
      num_turns?: number
      parent_tool_use_id?: string | null
      message?: { content?: { type: string; text?: string; name?: string; input?: unknown }[] }
    }
    try {
      j = JSON.parse(line)
    } catch {
      continue
    }
    if (j.type === "result") {
      turns = j.num_turns ?? null
      subtype = j.subtype ?? null
    }
    if (j.type !== "assistant" || j.parent_tool_use_id) continue
    for (const c of j.message?.content ?? []) {
      if (c.type === "text" && c.text) events.push({ text: c.text })
      if (c.type === "tool_use") events.push({ tool: c.name ?? "", input: JSON.stringify(c.input ?? {}) })
    }
  }
  return { events, turns, subtype }
}

/** The limits a run went over, as failed checks. */
export function overLimits(
  limits: Stage["limits"],
  spent: { outputTokens: number | null; wallSeconds: number },
): Graded[] {
  return (["outputTokens", "wallSeconds"] as const).flatMap((k) => {
    const [max, used] = [limits?.[k], spent[k]]
    if (max === undefined || (used !== null && used <= max)) return []
    return [{ expect: `At most ${max} ${k}`, contract: false, pass: false, detail: `${used ?? "unknown"}` }]
  })
}

function inRange(n: number, count: Check["count"]): boolean {
  // No count means "at least one"; a count with only max allows zero.
  const { min = 0, max = Number.POSITIVE_INFINITY } = count ?? { min: 1 }
  return n >= min && n <= max
}

const countMatches = (text: string, re: string) => [...text.matchAll(new RegExp(re, "gim"))].length

/** Grades every check except `judge`, which stays null for gradeJudged. */
export async function grade(
  checks: Check[],
  t: Transcript,
  ctx: { ws: string; base: string; slug?: string; stageDir?: string },
): Promise<Graded[]> {
  const features = path.join(ctx.ws, FEATURES_DIR)
  const featureNames = await featuresIn(ctx.ws)
  const task = await taskFile(ctx.ws, ctx.slug)
  const expand = (s: string) =>
    s
      .replaceAll("{features}", features)
      .replaceAll("{feature}", task ?? path.join(features, "<no feature>"))
      .replaceAll("{base}", ctx.base)
      .replaceAll("{stage}", ctx.stageDir ?? "<no stage>")
  const texts = t.events.flatMap((e) => ("text" in e ? [e.text] : []))
  const out: Graded[] = []
  for (const c of checks) {
    const contract = c.contract ?? false
    let n = 0
    let detail = ""
    if (c.judge) {
      out.push({ expect: c.expect, contract, pass: null, detail: "judge" })
      continue
    }
    if (c.run) {
      const [cmd, ...args] = c.run.map(expand)
      const r = sh(cmd!, args, ctx.ws, { timeoutMs: 300_000 })
      const want = c.exit ?? 0
      const tail = `${r.stdout}${r.stderr}`.trim().split("\n").slice(-3).join(" | ")
      out.push({ expect: c.expect, contract, pass: r.code === want, detail: `exit ${r.code} (want ${want}): ${tail}` })
      continue
    }
    if (c.file) {
      const resolved = path.resolve(ctx.ws, expand(c.file))
      const body = await fs
        .readFile(resolved, "utf8")
        .catch((err: NodeJS.ErrnoException) => (err.code === "EISDIR" ? "" : undefined))
      n = body === undefined ? 0 : c.matches ? countMatches(body, c.matches) : 1
      detail = `${path.relative(ctx.ws, resolved)}: ${n}`
    } else if (c.git) {
      const r = sh("git", c.git.map(expand), ctx.ws)
      const lines = r.stdout.split("\n").filter(Boolean)
      n = c.matches ? lines.filter((l) => new RegExp(c.matches!, "i").test(l)).length : lines.length
      detail = `git ${c.git.join(" ")}: ${lines.slice(0, 5).join(" | ") || "(empty)"}`
    } else if (c.tool) {
      const name = new RegExp(`^(?:${c.tool})$`)
      const cut = c.before ? t.events.findIndex((e) => "tool" in e && new RegExp(`^(?:${c.before})$`).test(e.tool)) : -1
      const window = cut === -1 ? t.events : t.events.slice(0, cut)
      n = window.filter(
        (e) => "tool" in e && name.test(e.tool) && (!c.input || new RegExp(c.input, "i").test(e.input)),
      ).length
      detail = `${n} call${n === 1 ? "" : "s"}`
    } else if (c.reply) {
      n = countMatches(c.final ? (texts.at(-1) ?? "") : texts.join("\n"), c.reply)
      detail = `${n} match${n === 1 ? "" : "es"}`
    } else if (c.stage) {
      const got = await featureStage(ctx.ws, ctx.slug)
      out.push({ expect: c.expect, contract, pass: c.stage.includes(got), detail: `stage: ${got}` })
      continue
    } else if (c.features) {
      n = featureNames.length
      detail = `${n} feature${n === 1 ? "" : "s"}`
    }
    out.push({ expect: c.expect, contract, pass: inRange(n, c.count), detail })
  }
  return out
}

/** One cheap model call grades every `judge` expectation against the session's messages. */
async function gradeJudged(graded: Graded[], t: Transcript): Promise<{ graded: Graded[]; costUsd: number }> {
  const pending = graded.filter((g) => g.pass === null)
  if (!pending.length) return { graded, costUsd: 0 }
  const log = t.events
    .map((e) => ("text" in e ? `ASSISTANT: ${e.text}` : `TOOL ${e.tool}: ${e.input.slice(0, 200)}`))
    .join("\n")
    .slice(-30_000)
  const text = [
    "Grade an AI coding agent's run against each expectation, from this log of its messages and tool calls. Judge the",
    "meaning, not the wording: pass when the log does what the expectation names, however it's phrased or laid out, and",
    "fail when something it names is missing or contradicted. Write `why` before the verdict, and make them agree.",
    'Answer with only a JSON array: [{"n": 1, "why": "<one line>", "pass": true}, ...].',
    "",
    ...pending.map((g, i) => `${i + 1}. ${g.expect}`),
    "",
    "<log>",
    log,
    "</log>",
  ].join("\n")
  const r = await shAsync(
    "claude",
    [
      "-p",
      text,
      "--model",
      "haiku",
      "--tools",
      "",
      "--setting-sources",
      "",
      "--strict-mcp-config",
      "--output-format",
      "json",
    ],
    os.tmpdir(),
    { timeoutMs: 180_000 },
  )
  let verdicts: { n: number; pass: boolean; why: string }[] = []
  try {
    const answer = (JSON.parse(r.stdout) as { result: string }).result
    verdicts = JSON.parse(answer.slice(answer.indexOf("["), answer.lastIndexOf("]") + 1))
  } catch {
    // leave them ungraded
  }
  const out = graded.map((g) => {
    const i = pending.indexOf(g)
    const v = i === -1 ? undefined : verdicts.find((x) => x.n === i + 1)
    return v ? { ...g, pass: v.pass, detail: `judge: ${v.why}` } : g
  })
  return { graded: out, costUsd: usage(r.stdout).costUsd ?? 0 }
}

/**
 * What the agent loaded beyond the workspace's project settings, from its init event: any MCP server, or a skill from
 * the user's own `~/.claude/skills` (Claude Code's bundled skills and plugins are part of the host and stay).
 */
export function stageLeaks(stdout: string, userSkills: string[]): string[] {
  for (const line of stdout.split("\n")) {
    if (!line.includes('"subtype":"init"')) continue
    const init = JSON.parse(line) as { mcp_servers?: { name?: string }[]; skills?: string[] }
    const mcp = (init.mcp_servers ?? []).map((s) => `mcp:${s.name ?? "?"}`)
    const skills = (init.skills ?? []).filter((s) => userSkills.includes(s)).map((s) => `skill:${s}`)
    return [...mcp, ...skills]
  }
  return ["no init event"]
}

const userSkills = () => {
  const dir = path.join(os.homedir(), ".claude", "skills")
  return fsSync.existsSync(dir) ? fsSync.readdirSync(dir) : []
}

/** Which skills each fragment ends up in, from the prompts' include lines. */
async function fragmentUsers(): Promise<Record<string, string[]>> {
  const skills = path.join(root, "src", "prompts", "skills")
  const users: Record<string, string[]> = {}
  for (const f of await fs.readdir(skills, { recursive: true })) {
    if (!f.endsWith(".md")) continue
    for (const m of (await read(path.join(skills, f))).matchAll(/\{\{include:fragments\/([\w-]+)\.md\}\}/g)) {
      users[m[1]!] = [...(users[m[1]!] ?? []), f.split(path.sep)[0]!]
    }
  }
  return users
}

/** The skills and stages the changed paths touch; `users` says which skills include each fragment. */
export function changedPrompts(files: string[], users: Record<string, string[]>): Set<string> {
  const out = new Set<string>()
  for (const f of files) {
    const prompt = f.match(/^src\/prompts\/skills\/([^/]+)\//)
    const fragment = f.match(/^src\/prompts\/fragments\/([\w-]+)\.md$/)
    const stage = f.match(/^evals\/stages\/([^/]+)\//)
    if (prompt) out.add(prompt[1]!)
    else if (stage) out.add(`stage:${stage[1]}`)
    for (const skill of (fragment && users[fragment[1]!]) ?? []) out.add(skill)
  }
  return out
}

function changedFiles(ref: string): string[] {
  const lists = [
    ["diff", "--name-only", `${ref}...HEAD`],
    ["diff", "--name-only", "HEAD"],
    ["ls-files", "--others", "--exclude-standard"],
  ].map((args) => sh("git", args, root).stdout.split("\n").filter(Boolean))
  return [...new Set(lists.flat())]
}

/** The stage's `bin/` goes first on PATH, so a stub such as a fake `gh` stands in for the real tool. */
function agentEnv(stage: Stage): NodeJS.ProcessEnv {
  const bin = path.join(stagesDir, stage.id, "bin")
  return fsSync.existsSync(bin) ? { PATH: `${bin}${path.delimiter}${process.env.PATH ?? ""}` } : {}
}

function prompt(stage: Stage): string {
  return stage.prompt.startsWith("/") ? stage.prompt : `/${stage.skill} ${stage.prompt}`
}

type Options = {
  model: string
  effort: string
  run: number
  runs: number
  judge: boolean
  keep: boolean
  /** The most this run may spend, in dollars. */
  cap: number
  batch: string
  inputs: string
}
/** One run of a stage: the checks it failed, whether it loaded more than the workspace, and what to print. */
export type Run = { failures: Graded[]; leaked: boolean; ungraded: number; report: string[] }
/** A run and what it used; `run` is missing when the login's limit cut it off, since that grades nothing. */
type Spent = { run?: Run; costUsd: number; fiveHour: number | null }

async function runOnce(stage: Stage, opts: Options): Promise<Spent> {
  const { model, effort, run, runs } = opts
  const { ws, base } = await setup(stage)
  try {
    const problems = await startProblems(stage, ws)
    if (problems.length) throw new Error(`${stage.id}: bad starting point: ${problems.join("; ")}`)
    const started = Date.now()
    const agent = await shAsync(
      "claude",
      [
        "-p",
        prompt(stage),
        "--output-format",
        "stream-json",
        "--verbose",
        "--model",
        model,
        "--effort",
        effort,
        "--setting-sources",
        "project",
        "--strict-mcp-config",
        "--max-turns",
        String(stage.maxTurns),
        "--max-budget-usd",
        opts.cap.toFixed(2),
        "--allowedTools",
        [...CLAUDE_ALLOWED, ...(stage.allow ?? [])].join(" "),
      ],
      ws,
      { timeoutMs: 30 * 60_000, env: agentEnv(stage) },
    )
    const wallSeconds = Math.round((Date.now() - started) / 1000)
    const used = usage(agent.stdout)
    const { cutOff, fiveHour } = loginUsage(agent.stdout)
    if (cutOff) return { costUsd: used.costUsd ?? 0, fiveHour }
    const t = parseTranscript(agent.stdout)
    const leaked = stageLeaks(agent.stdout, userSkills())
    const stageDir = path.join(stagesDir, stage.id)
    let graded = await grade(stage.checks, t, { ws, base, slug: stage.slug, stageDir })
    let judgeCost = 0
    if (opts.judge) ({ graded, costUsd: judgeCost } = await gradeJudged(graded, t))
    const passed = graded.filter((g) => g.pass === true).length
    const other = [
      ...overLimits(stage.limits, { outputTokens: used.outputTokens, wallSeconds }),
      ...(leaked.length
        ? [{ expect: "Only the workspace's settings loaded", contract: false, pass: false, detail: leaked.join(", ") }]
        : []),
      ...(t.subtype === "error_max_budget_usd"
        ? [
            {
              expect: "It stays under its spending cap",
              contract: false,
              pass: false,
              detail: `$${opts.cap.toFixed(2)}`,
            },
          ]
        : []),
    ]
    const failures = [...graded.filter((g) => g.pass === false), ...other]
    const transcriptFile = saveRun(
      resultsDir,
      stage.id,
      opts.batch,
      run,
      {
        inputs: opts.inputs,
        model,
        effort,
        judge: opts.judge,
        runs,
        leaked: leaked.length > 0,
        grades: graded.map((g, i) => ({ check: stage.checks[i]!, pass: g.pass, detail: g.detail })),
        other: other.map(({ expect, detail }) => ({ expect, detail })),
      },
      agent.stdout,
    )
    const skipped = graded.filter((g) => g.pass === null).length
    const contract = graded.filter((g) => g.contract)
    const contractFailed = contract.filter((g) => g.pass === false).length
    await fs.appendFile(
      path.join(resultsDir, `${stage.id}.jsonl`),
      `${JSON.stringify({ stage: stage.id, date: new Date().toISOString(), model, effort, run, runs, passed, failed: failures.length, contractFailed, skipped, turns: t.turns, endedBy: t.subtype, wallSeconds, costUsd: used.costUsd, inputTokens: used.inputTokens, outputTokens: used.outputTokens, failures: failures.map((f) => f.expect) })}\n`,
    )
    const report = [
      `  ${failures.length ? "✗" : "✓"} run ${run}/${runs}: ${passed}/${graded.length - skipped} checks${skipped ? ` (${skipped} judge skipped)` : ""} · contract ${contract.length - contractFailed}/${contract.length} · ${t.turns ?? "?"} turns${t.subtype === "error_max_turns" ? " (hit the cap)" : ""} · ${wallSeconds}s · ${used.inputTokens ?? "?"} in / ${used.outputTokens ?? "?"} out tokens · $${(used.costUsd ?? 0).toFixed(2)}`,
      `    transcript: ${transcriptFile}`,
      ...(opts.keep ? [`    workspace: ${ws}`] : []),
    ]
    return {
      run: { failures, leaked: leaked.length > 0, ungraded: skipped, report },
      costUsd: (used.costUsd ?? 0) + judgeCost,
      fiveHour,
    }
  } finally {
    if (!opts.keep) await fs.rm(ws, { recursive: true, force: true })
  }
}

/** The stage's verdict over its runs: enough of them clean, no contract check failed in any, and nothing leaked. */
export function summarize(results: Pick<Run, "failures" | "leaked">[], minRate: number) {
  const byCheck = new Map<string, { expect: string; contract: boolean; failedIn: number; detail: string }>()
  for (const { failures } of results) {
    for (const f of failures) {
      const seen = byCheck.get(f.expect)
      if (seen) seen.failedIn++
      else byCheck.set(f.expect, { expect: f.expect, contract: f.contract, failedIn: 1, detail: f.detail })
    }
  }
  const checks = [...byCheck.values()]
  const clean = results.filter((r) => !r.failures.length).length
  const ok = clean / results.length >= minRate && !checks.some((c) => c.contract) && !results.some((r) => r.leaked)
  return { clean, ok, checks }
}

/** The stages the flags select, or undefined when none does. */
async function selected(args: string[]): Promise<Stage[] | undefined> {
  const tier = flag(args, "--tier")
  const only = flag(args, "--stage")?.split(",")
  const stages = await loadStages()
  const unknown = only?.filter((id) => !stages.some((s) => s.id === id)) ?? []
  if (unknown.length) throw new Error(`no such stage: ${unknown.join(", ")}`)
  if (!tier && !only && !args.includes("--changed") && !args.includes("--all")) return undefined
  const picked = stages.filter((s) => (!tier || s.tier === tier) && (!only || only.includes(s.id)))
  if (!args.includes("--changed")) return picked
  const ref = flag(args, "--changed")
  const files = changedFiles(ref && !ref.startsWith("--") ? ref : "master")
  const changed = changedPrompts(files, await fragmentUsers())
  return picked.filter((s) => changed.has(`stage:${s.id}`) || s.covers.some((c) => changed.has(c)))
}

function printVerdict(name: string, results: Run[], minRate: number): boolean {
  const { clean, ok, checks } = summarize(results, minRate)
  console.log(`${ok ? "✓" : "✗"} ${name}: ${clean}/${results.length} runs passed`)
  for (const line of results.flatMap((r) => r.report)) console.log(line)
  for (const c of checks)
    console.log(`  ✗ ${c.failedIn}/${results.length} ${c.contract ? "[contract] " : ""}${c.expect} — ${c.detail}`)
  return ok
}

const RUN_FLAGS = ["--stage", "--changed", "--tier", "--all", "--runs", "--budget", "--judge", "--again", "--estimate"]
const MORE_FLAGS = ["--min-rate", "--model", "--effort", "--keep", "--at-once"]

async function runStages(args: string[]): Promise<number> {
  knownFlags(args, [...RUN_FLAGS, ...MORE_FLAGS])
  if (!(await isDir(path.join(root, "dist")))) throw new Error("no dist/: run `pnpm run build` first")
  const model = flag(args, "--model") ?? EVAL_MODEL
  const effort = flag(args, "--effort") ?? EVAL_EFFORT
  const { runs, minRate } = repeatFlags(args)
  const judge = args.includes("--judge")
  const keep = args.includes("--keep")
  const atOnce = Number(flag(args, "--at-once") ?? 1)
  if (!Number.isInteger(atOnce) || atOnce < 1) throw new Error("--at-once takes a whole number, 1 or more")
  const budget = new Budget(args.includes("--budget") ? Number(flag(args, "--budget")) : EVAL_BUDGET)
  await fs.mkdir(resultsDir, { recursive: true })

  const picked = await selected(args)
  const plan = (picked ?? (await loadStages())).map((stage) => {
    const inputs = inputsOf(stage, model, effort)
    const passed = hasPassed(resultsDir, stage, { inputs, judge, runs: firstWave(runs) })
    return { stage, inputs, cost: estimate(resultsDir, stage.id, model), skip: passed && !args.includes("--again") }
  })
  for (const p of plan) {
    const cost = `about $${p.cost.toFixed(2)} a run`
    console.log(`  ${p.stage.id}: ${p.skip ? "already passed as it is now, skipped" : cost}`)
  }
  const todo = plan.filter((p) => !p.skip)
  const total = (n: number) => `$${todo.reduce((sum, p) => sum + n * p.cost, 0).toFixed(2)}`
  const most = runs > firstWave(runs) ? `, ${total(runs)} at most` : ""
  console.log(
    `${todo.length} to run, about ${total(firstWave(runs))}${most}; the budget is $${budget.limit.toFixed(2)}`,
  )
  if (!picked) {
    console.log("Nothing ran: pick stages with --stage <id>[,<id>], --changed or --all")
    return 2
  }
  if (args.includes("--estimate") || !todo.length) return 0

  let failed = 0
  let stopped = ""
  const batch = new Date().toISOString().replaceAll(":", "-")
  const runStage = async ({ stage, inputs, cost }: (typeof todo)[number]) => {
    const results: Run[] = []
    const done = () =>
      results.some((r) => r.leaked || r.failures.some((f) => f.contract)) ||
      settled(
        results.map((r) => !r.failures.length),
        runs,
        minRate,
      )
    while (!stopped && !done()) {
      const wave = results.length ? runs - results.length : firstWave(runs)
      const cap = budget.reserve(wave, cost)
      if (cap === undefined) {
        stopped = `$${budget.spent.toFixed(2)} spent, and the next runs don't fit the $${budget.limit.toFixed(2)} budget`
        break
      }
      const from = results.length + 1
      // Every run finishes before an error is raised, so none is left running with the user's skills put back.
      const ended = await Promise.allSettled(
        Array.from({ length: wave }, (_, i) =>
          runOnce(stage, { model, effort, run: from + i, runs, judge, keep, cap, batch, inputs }),
        ),
      )
      const spent = ended.flatMap((s) => (s.status === "fulfilled" ? [s.value] : []))
      budget.settle(
        wave,
        cap,
        spent.reduce((sum, s) => sum + s.costUsd, 0),
      )
      for (const s of ended) if (s.status === "rejected") throw s.reason
      results.push(...spent.flatMap((s) => (s.run ? [s.run] : [])))
      const full = Math.max(0, ...spent.map((s) => s.fiveHour ?? 0))
      if (spent.some((s) => !s.run)) stopped = "the login's usage limit cut a run off"
      else if (full >= EVAL_MAX_USAGE) stopped = `the login's 5-hour window is ${Math.round(full * 100)}% used`
    }
    if (!done()) {
      failed++
      console.log(`– ${stage.id}: not settled after ${results.length} of ${runs} runs`)
      for (const line of results.flatMap((r) => r.report)) console.log(line)
      return
    }
    if (printVerdict(`${stage.id} (${model}, ${effort} effort)`, results, minRate))
      recordPass(resultsDir, stage, { inputs, judge: results.every((r) => !r.ungraded), runs: results.length })
    else failed++
  }
  const queue = [...todo]
  const restore = moveUserSkillsAside()
  try {
    const workers = await Promise.allSettled(
      Array.from({ length: atOnce }, async () => {
        while (!stopped && queue.length) await runStage(queue.shift()!)
      }),
    )
    for (const w of workers) if (w.status === "rejected") throw w.reason
  } finally {
    restore()
  }
  console.log(`spent $${budget.spent.toFixed(2)} of $${budget.limit.toFixed(2)}`)
  if (stopped) console.log(`stopped: ${stopped}`)
  if (queue.length) console.log(`not run: ${queue.map((p) => p.stage.id).join(", ")}`)
  return failed || queue.length ? 1 : 0
}

/** Grades a saved run with the checks as they are now; one that needs the workspace and changed stays null. */
export async function regradeRun(checks: Check[], saved: SavedRun, transcript: string): Promise<Graded[]> {
  const t = parseTranscript(transcript)
  return Promise.all(
    checks.map(async (c) => {
      const had = savedVerdict(saved, c)
      if (had) return { expect: c.expect, contract: c.contract ?? false, pass: had.pass, detail: had.detail }
      if (c.tool || c.reply || c.judge) return (await grade([c], t, { ws: os.devNull, base: "" }))[0]!
      return { expect: c.expect, contract: c.contract ?? false, pass: null, detail: "needs a new run" }
    }),
  )
}

async function regrade(args: string[]): Promise<number> {
  knownFlags(args, ["--stage", "--judge", "--min-rate"])
  if (!args.includes("--stage")) throw new Error("regrade needs --stage <id>[,<id>]")
  const judge = args.includes("--judge")
  const minRate = repeatFlags(args).minRate
  let failed = 0
  for (const stage of (await selected(args)) ?? []) {
    const batch = lastBatch(resultsDir, stage.id)
    if (!batch.length) {
      failed++
      console.log(`– ${stage.id}: no saved runs`)
      continue
    }
    const runs: Run[] = []
    const open = new Set<string>()
    for (const { saved, transcript, update } of batch) {
      let graded = await regradeRun(stage.checks, saved, transcript)
      if (judge) {
        const judged = await gradeJudged(
          graded.filter((_, i) => stage.checks[i]!.judge),
          parseTranscript(transcript),
        )
        const verdicts = judged.graded.values()
        graded = graded.map((g, i) => (stage.checks[i]!.judge ? verdicts.next().value! : g))
      }
      for (const g of graded) if (g.pass === null) open.add(`${g.expect} — ${g.detail}`)
      update({
        ...saved,
        judge: saved.judge || judge,
        grades: graded.map((g, i) => ({ check: stage.checks[i]!, pass: g.pass, detail: g.detail })),
      })
      const other = saved.other.map((o) => ({ ...o, contract: false, pass: false }))
      runs.push({
        failures: [...graded.filter((g) => g.pass === false), ...other],
        leaked: saved.leaked,
        ungraded: graded.filter((g) => g.pass === null).length,
        report: [],
      })
    }
    const { inputs, model, effort, runs: planned } = batch[0]!.saved
    const ok = printVerdict(`${stage.id}, regraded`, runs, minRate)
    for (const g of open) console.log(`  ? not graded: ${g}`)
    if (inputs !== inputsOf(stage, model, effort)) console.log("  these runs are of an earlier version of the skills")
    const clean = runs.map((r) => !r.failures.length)
    if (ok && !open.size && settled(clean, planned, minRate))
      recordPass(resultsDir, stage, { inputs, judge: true, runs: runs.length })
    if (!ok || open.size) failed++
  }
  return failed ? 1 : 0
}

async function main(argv: string[]): Promise<number> {
  const [command, ...args] = argv
  if (command === "validate") return validate()
  if (command === "run") return runStages(args)
  if (command === "regrade") return regrade(args)
  console.error("Usage: node tools/eval-stage.ts validate | run | regrade; the top of the file lists their flags")
  return 2
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main(process.argv.slice(2))
