#!/usr/bin/env node
/**
 * Stage evals (evals/stages/<id>/): one step of a skill, started from a prepared repo and task file
 * (.oktu/tasks/), run headless with a turn cap, and graded by scripts that read git, the task file and the
 * transcript.
 *   validate                     build each stage's starting point and check it (no agents)
 *   run [--tier smoke] [--stage <id>] [--changed [<ref>]] [--model <alias>] [--effort <level>] [--runs <n>]
 *       [--min-rate <0..1>] [--judge] [--keep] [--at-once <n>]
 *                                run the selected stages, --at-once of them side by side (default 1); --changed keeps only those whose prompts changed since <ref>
 *                                (default master); --model and --effort pick the agent's model and effort (default
 *                                EVAL_MODEL and EVAL_EFFORT); --runs repeats
 *                                each stage side by side (default EVAL_RUNS) and it passes when --min-rate of them are
 *                                clean (default EVAL_MIN_RATE) and no contract check failed in any; --judge grades the
 *                                `judge` expectations with one cheap model call per run
 * Each run loads project settings only and no MCP server, so the user's CLAUDE.md, hooks, skills and plugins stay out;
 * a run whose init event shows otherwise fails.
 */
import * as fsSync from "node:fs"
import * as fs from "node:fs/promises"
import * as os from "node:os"
import * as path from "node:path"
import { z } from "zod"
import {
  CLAUDE_ALLOWED,
  copyDir,
  EVAL_EFFORT,
  EVAL_MODEL,
  FEATURES_DIR,
  flag,
  install,
  isDir,
  moveUserSkillsAside,
  repeatFlags,
  root,
  sh,
  shAsync,
  usage,
  workspace,
} from "./eval-lib.ts"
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
async function gradeJudged(graded: Graded[], t: Transcript): Promise<Graded[]> {
  const pending = graded.filter((g) => g.pass === null)
  if (!pending.length) return graded
  const log = t.events
    .map((e) => ("text" in e ? `ASSISTANT: ${e.text}` : `TOOL ${e.tool}: ${e.input.slice(0, 200)}`))
    .join("\n")
    .slice(-30_000)
  const text = [
    "Grade an AI coding agent's run against each expectation, strictly, from this log of its messages and tool calls.",
    'Answer with only a JSON array: [{"n": 1, "pass": true, "why": "<one line>"}, ...].',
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
  return graded.map((g) => {
    const i = pending.indexOf(g)
    const v = i === -1 ? undefined : verdicts.find((x) => x.n === i + 1)
    return v ? { ...g, pass: v.pass, detail: `judge: ${v.why}` } : g
  })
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

/** Paths the --changed selection maps to prompt names; `*` selects every stage. */
export function changedPrompts(files: string[]): Set<string> {
  const out = new Set<string>()
  for (const f of files) {
    const prompt = f.match(/^src\/prompts\/skills\/([^/]+)\//)
    const stage = f.match(/^evals\/stages\/([^/]+)\//)
    if (prompt) out.add(prompt[1]!)
    else if (stage) out.add(`stage:${stage[1]}`)
    else if (/^(src\/prompts\/fragments\/|src\/catalog\.yaml$|tools\/(transpile|eval-lib|eval-stage)\.ts$)/.test(f))
      out.add("*")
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

type Options = { model: string; effort: string; run: number; runs: number; judge: boolean; keep: boolean }
/** One run of a stage: the checks it failed, whether it loaded more than the workspace, and what to print. */
export type Run = { failures: Graded[]; leaked: boolean; report: string[] }

async function runOnce(stage: Stage, opts: Options): Promise<Run> {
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
        "--allowedTools",
        [...CLAUDE_ALLOWED, ...(stage.allow ?? [])].join(" "),
      ],
      ws,
      { timeoutMs: 30 * 60_000, env: agentEnv(stage) },
    )
    const wallSeconds = Math.round((Date.now() - started) / 1000)
    const transcriptFile = path.join(os.tmpdir(), `oktu-stage-${stage.id}-${Date.now()}-${run}.jsonl`)
    await fs.writeFile(transcriptFile, agent.stdout)
    const t = parseTranscript(agent.stdout)
    const leaked = stageLeaks(agent.stdout, userSkills())
    const stageDir = path.join(stagesDir, stage.id)
    let graded = await grade(stage.checks, t, { ws, base, slug: stage.slug, stageDir })
    if (opts.judge) graded = await gradeJudged(graded, t)
    const passed = graded.filter((g) => g.pass === true).length
    const used = usage(agent.stdout)
    const failures = [
      ...graded.filter((g) => g.pass === false),
      ...overLimits(stage.limits, { outputTokens: used.outputTokens, wallSeconds }),
      ...(leaked.length
        ? [{ expect: "Only the workspace's settings loaded", contract: false, pass: false, detail: leaked.join(", ") }]
        : []),
    ]
    const skipped = graded.filter((g) => g.pass === null).length
    const contract = graded.filter((g) => g.contract)
    const contractFailed = contract.filter((g) => g.pass === false).length
    await fs.appendFile(
      path.join(resultsDir, `${stage.id}.jsonl`),
      `${JSON.stringify({ stage: stage.id, date: new Date().toISOString(), model, effort, run, runs, passed, failed: failures.length, contractFailed, skipped, turns: t.turns, endedBy: t.subtype, wallSeconds, costUsd: used.costUsd, inputTokens: used.inputTokens, outputTokens: used.outputTokens, failures: failures.map((f) => f.expect) })}\n`,
    )
    const report = [
      `  ${failures.length ? "✗" : "✓"} run ${run}/${runs}: ${passed}/${graded.length - skipped} checks${skipped ? ` (${skipped} judge skipped)` : ""} · contract ${contract.length - contractFailed}/${contract.length} · ${t.turns ?? "?"} turns${t.subtype === "error_max_turns" ? " (hit the cap)" : ""} · ${wallSeconds}s · ${used.inputTokens ?? "?"} in / ${used.outputTokens ?? "?"} out tokens`,
      `    transcript: ${transcriptFile}`,
      ...(opts.keep ? [`    workspace: ${ws}`] : []),
    ]
    return { failures, leaked: leaked.length > 0, report }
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

async function runStages(args: string[]): Promise<number> {
  if (!(await isDir(path.join(root, "dist")))) throw new Error("no dist/: run `pnpm run build` first")
  const tier = flag(args, "--tier")
  const only = flag(args, "--stage")
  const model = flag(args, "--model") ?? EVAL_MODEL
  const effort = flag(args, "--effort") ?? EVAL_EFFORT
  const { runs, minRate } = repeatFlags(args)
  let stages = (await loadStages()).filter(
    (s) => (!tier || s.tier === tier) && (!only || only.split(",").includes(s.id)),
  )
  if (args.includes("--changed")) {
    const ref = flag(args, "--changed")
    const changed = changedPrompts(changedFiles(ref && !ref.startsWith("--") ? ref : "master"))
    stages = stages.filter(
      (s) => changed.has("*") || changed.has(`stage:${s.id}`) || s.covers.some((c) => changed.has(c)),
    )
    if (!stages.length) console.log("no stage covers a changed prompt")
  }
  await fs.mkdir(resultsDir, { recursive: true })
  const judge = args.includes("--judge")
  const keep = args.includes("--keep")
  const atOnce = Number(flag(args, "--at-once") ?? 1)
  if (!Number.isInteger(atOnce) || atOnce < 1) throw new Error("--at-once takes a whole number, 1 or more")
  let failed = 0
  const runStage = async (stage: Stage) => {
    // Every run finishes before an error is raised, so none is left running with the user's skills put back.
    const settled = await Promise.allSettled(
      Array.from({ length: runs }, (_, i) => runOnce(stage, { model, effort, run: i + 1, runs, judge, keep })),
    )
    const results = settled.map((s) => {
      if (s.status === "rejected") throw s.reason
      return s.value
    })
    const { clean, ok, checks } = summarize(results, minRate)
    if (!ok) failed++
    console.log(`${ok ? "✓" : "✗"} ${stage.id} (${model}, ${effort} effort): ${clean}/${runs} runs passed`)
    for (const line of results.flatMap((r) => r.report)) console.log(line)
    for (const c of checks) {
      console.log(`  ✗ ${c.failedIn}/${runs} ${c.contract ? "[contract] " : ""}${c.expect} — ${c.detail}`)
    }
  }
  const queue = [...stages]
  const workers = await Promise.allSettled(
    Array.from({ length: atOnce }, async () => {
      for (let stage = queue.shift(); stage; stage = queue.shift()) await runStage(stage)
    }),
  )
  for (const w of workers) if (w.status === "rejected") throw w.reason
  return failed ? 1 : 0
}

async function main(argv: string[]): Promise<number> {
  const [command, ...args] = argv
  if (command === "validate") return validate()
  if (command === "run") {
    const restore = moveUserSkillsAside()
    try {
      return await runStages(args)
    } finally {
      restore()
    }
  }
  console.error(
    "Usage: node tools/eval-stage.ts validate | run [--tier smoke|stage] [--stage <id>[,<id>]] [--changed [<ref>]] [--model <alias>] [--effort <level>] [--runs <n>] [--min-rate <0..1>] [--judge] [--keep] [--at-once <n>]",
  )
  return 2
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main(process.argv.slice(2))
