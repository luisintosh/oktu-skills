/** Shared by the stage evals (eval-stage.ts) and the quiz (quiz.ts): throwaway repos, install, headless runs. */
import { spawn, spawnSync } from "node:child_process"
import * as fsSync from "node:fs"
import * as fs from "node:fs/promises"
import * as os from "node:os"
import * as path from "node:path"
import { fileURLToPath } from "node:url"
import { parse as parseYaml } from "yaml"

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
export const fixture = path.join(root, "test", "fixture-repo")

/** The model the evals run on unless --model names another. A full id: the `sonnet` alias moves between versions. */
export const EVAL_MODEL = "claude-opus-5-6"
/** The effort that model runs at unless --effort names another. */
export const EVAL_EFFORT = "medium"

/** How often an eval repeats each case, and the share of those runs a case has to pass, unless a flag says otherwise. */
export const EVAL_RUNS = 1
export const EVAL_MIN_RATE = 0.8
/** What a stage eval may spend, in dollars at API prices, unless --budget says otherwise. */
export const EVAL_BUDGET = 5
/** How full the login's 5-hour usage window may get before an eval starts nothing more. */
export const EVAL_MAX_USAGE = 0.8

/** The value after a flag, or undefined when the flag isn't there. */
export function flag(args: string[], name: string): string | undefined {
  const i = args.indexOf(name)
  return i === -1 ? undefined : args[i + 1]
}

/** Refuses a flag the tool doesn't know: ignored, a typo could start a whole suite. */
export function knownFlags(args: string[], known: string[]) {
  const unknown = args.filter((a) => a.startsWith("--") && a !== "--" && !known.includes(a))
  if (unknown.length) throw new Error(`unknown flag: ${unknown.join(", ")}`)
}

/** `--runs <n>` and `--min-rate <0..1>`. */
export function repeatFlags(args: string[]): { runs: number; minRate: number } {
  const value = (name: string, fallback: number) => (args.includes(name) ? Number(flag(args, name)) : fallback)
  const runs = value("--runs", EVAL_RUNS)
  const minRate = value("--min-rate", EVAL_MIN_RATE)
  if (!Number.isInteger(runs) || runs < 1) throw new Error("--runs takes a whole number, 1 or more")
  if (!(minRate >= 0 && minRate <= 1)) throw new Error("--min-rate takes a share from 0 to 1")
  return { runs, minRate }
}

/** The runs to start with: when they're all clean, the rest aren't needed. */
export const firstWave = (runs: number) => Math.ceil(runs / 2)

/** Whether more runs can't change a verdict: the first wave was clean, enough runs were, or too many weren't. */
export function settled(clean: boolean[], runs: number, minRate: number): boolean {
  const passed = clean.filter(Boolean).length
  const needed = Math.ceil(minRate * runs)
  if (clean.length >= runs || passed >= needed || passed + runs - clean.length < needed) return true
  return clean.length >= firstWave(runs) && passed === clean.length
}

/** Hands out dollars before they're spent, so runs side by side stay under the limit together. */
export class Budget {
  spent = 0
  private reserved = 0
  readonly limit: number

  constructor(limit: number) {
    if (!(limit > 0)) throw new Error("--budget takes an amount in dollars, more than 0")
    this.limit = limit
  }

  /** The most each of `runs` runs may spend, three times its estimate at most; undefined when they don't fit. */
  reserve(runs: number, estimate: number): number | undefined {
    const free = this.limit - this.spent - this.reserved
    if (runs * estimate > free) return undefined
    const cap = Math.min(free / runs, 3 * estimate)
    this.reserved += runs * cap
    return cap
  }

  settle(runs: number, cap: number, spent: number) {
    this.reserved -= runs * cap
    this.spent += spent
  }
}

/** What Claude Code's stream says about the login's limits: whether one cut the call off, and how full the 5-hour window is. */
export function loginUsage(stdout: string): { cutOff: boolean; fiveHour: number | null } {
  let cutOff = false
  let fiveHour: number | null = null
  for (const line of stdout.split("\n")) {
    if (!line.includes('"rate_limit_event"') && !line.includes('"api_error_status"')) continue
    try {
      const j = JSON.parse(line) as {
        type?: string
        is_error?: boolean
        api_error_status?: number | null
        rate_limit_info?: { unifiedWindows?: { five_hour?: { utilization?: number } } }
      }
      if (j.type === "result") cutOff = j.is_error === true && j.api_error_status === 429
      if (j.type === "rate_limit_event")
        fiveHour = j.rate_limit_info?.unifiedWindows?.five_hour?.utilization ?? fiveHour
    } catch {
      // not a JSON line
    }
  }
  return { cutOff, fiveHour }
}

/** Where the features' task files live in the workspace, as oktu-plan writes it. */
export const FEATURES_DIR = path.join(".oktu", "tasks")

export function sh(
  cmd: string,
  args: string[],
  cwd: string,
  opts: { env?: NodeJS.ProcessEnv; timeoutMs?: number } = {},
) {
  const r = spawnSync(cmd, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...opts.env },
    timeout: opts.timeoutMs,
    maxBuffer: 256 * 1024 * 1024,
  })
  return { code: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" }
}

/** `sh` that doesn't block, so repeated runs can go side by side. The child gets no stdin. */
export function shAsync(
  cmd: string,
  args: string[],
  cwd: string,
  opts: { env?: NodeJS.ProcessEnv; timeoutMs?: number } = {},
): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd,
      env: { ...process.env, ...opts.env },
      timeout: opts.timeoutMs,
      stdio: ["ignore", "pipe", "pipe"],
    })
    let stdout = ""
    let stderr = ""
    child.stdout.setEncoding("utf8").on("data", (d) => {
      stdout += d
    })
    child.stderr.setEncoding("utf8").on("data", (d) => {
      stderr += d
    })
    child.on("error", (err) => resolve({ code: null, stdout, stderr: `${stderr}${err.message}` }))
    child.on("close", (code) => resolve({ code, stdout, stderr }))
  })
}

export async function copyDir(from: string, to: string) {
  await fs.cp(from, to, { recursive: true, filter: (src) => !src.includes(`${path.sep}node_modules`) })
}

export async function isDir(p: string): Promise<boolean> {
  return (await fs.stat(p).catch(() => undefined))?.isDirectory() ?? false
}

/** A fresh git repo: the fixture plus each existing seed folder, minus `remove`, committed on main. */
export async function workspace(name: string, seeds: string[] = [], remove: string[] = []): Promise<string> {
  const ws = await fs.mkdtemp(path.join(os.tmpdir(), `oktu-eval-${name}-`))
  await copyDir(fixture, ws)
  for (const seed of seeds) if (await isDir(seed)) await copyDir(seed, ws)
  for (const f of remove) await fs.rm(path.join(ws, f), { recursive: true, force: true })
  for (const args of [
    ["init", "-q", "-b", "main"],
    ["config", "user.email", "eval@example.com"],
    ["config", "user.name", "eval"],
    ["add", "-A"],
    ["commit", "-q", "-m", "chore: fixture"],
  ]) {
    sh("git", args, ws)
  }
  return ws
}

/**
 * Installs Oktu into the workspace for Claude Code (`local` from this checkout's dist/product, or `ref:<tag>` through
 * `npx skills add`), and commits it.
 */
export function install(ws: string, source: string) {
  if (source === "local") {
    fsSync.cpSync(path.join(root, "dist", "product", "skills"), path.join(ws, ".claude", "skills"), { recursive: true })
  } else {
    const url = `https://github.com/luisintosh/oktu-skills/tree/${source.replace(/^ref:/, "")}`
    const r = sh("npx", ["-y", "skills", "add", url, "-y", "--copy", "-a", "claude-code"], ws, { env: { CI: "1" } })
    if (r.code !== 0) throw new Error(`npx skills add ${url} failed: ${r.stderr.slice(-500)}`)
  }
  sh("git", ["add", "-A"], ws)
  sh("git", ["commit", "-q", "-m", "chore: install Oktu"], ws)
}

const SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (err) {
    return (err as NodeJS.ErrnoException).code === "EPERM"
  }
}

/** Names Oktu's skills had before v9's release, when the project was solodev, still found in user-level installs. */
const LEGACY_SKILLS = [
  "solo-plan",
  "solo-code",
  "solo-review",
  "solo-ship",
  "solo-feedback",
  "solo-guardrails",
  "solo-wireframe",
  "solo-explain",
  "solo-epic",
  "solo-task",
  "solo-verify",
  "gen-docs",
  "solodev-mission",
  "solodev-roadmap",
  "solodev-scout",
  "solodev-plan",
  "solodev-review",
  "solodev-code",
  "solodev-verify",
  "mission",
  "strategy",
]

/** Where a run keeps the user-level shadows it moved aside, inside its aside folder; no skill has this name. */
const AGENTS_ASIDE = "agents"

/** The catalog's skills plus their legacy names: only these are moved aside, never another author's skills. */
function oktuSkills(): Set<string> {
  const catalog = parseYaml(fsSync.readFileSync(path.join(root, "src", "catalog.yaml"), "utf8")) as {
    skills: Record<string, unknown>
  }
  return new Set([...Object.keys(catalog.skills), ...LEGACY_SKILLS])
}

/**
 * Claude Code prefers a user-level skill over a project one with the same name, so Oktu's skills in `~/.claude/skills`
 * (see `oktuSkills`) would shadow the workspace's skills under test, and a user-level `~/.claude/agents/shadow-*` from
 * an earlier release (v8's shadows, since retired) could be started in place of the run's own subagents. Moves both to
 * `~/.claude/oktu-eval-aside/<pid>/` (the agents under `agents/`) for the run and returns the restore, which also runs on exit and on SIGINT,
 * SIGTERM or SIGHUP. A folder left by a killed run is restored first; another live run holding the skills aside is an
 * error, since its restore would unshadow this run midway.
 */
export function moveUserSkillsAside(home = os.homedir()): () => void {
  const skills = path.join(home, ".claude", "skills")
  const agents = path.join(home, ".claude", "agents")
  const asideRoot = path.join(home, ".claude", "oktu-eval-aside")
  const list = (dir: string) => (fsSync.existsSync(dir) ? fsSync.readdirSync(dir) : [])
  const moveBack = (from: string, into: string, names: string[]) => {
    if (names.length) fsSync.mkdirSync(into, { recursive: true })
    for (const name of names) {
      const to = path.join(into, name)
      if (fsSync.existsSync(to))
        throw new Error(`can't restore ${path.join(from, name)}: ${to} exists; merge them by hand`)
      fsSync.renameSync(path.join(from, name), to)
    }
  }
  const putBack = (from: string) => {
    const asideAgents = path.join(from, AGENTS_ASIDE)
    if (fsSync.existsSync(asideAgents)) moveBack(asideAgents, agents, list(asideAgents))
    moveBack(
      from,
      skills,
      list(from).filter((n) => n !== AGENTS_ASIDE),
    )
    fsSync.rmSync(from, { recursive: true, force: true })
  }

  for (const pid of list(asideRoot)) {
    if (alive(Number(pid))) throw new Error(`another eval run (pid ${pid}) has the user-level Oktu skills aside`)
    putBack(path.join(asideRoot, pid))
    console.log(`eval: restored user-level skills left aside by run ${pid}`)
  }
  const ours = oktuSkills()
  const names = list(skills).filter((n) => ours.has(n))
  const shadows = list(agents).filter((n) => n.startsWith("shadow-"))
  if (!names.length && !shadows.length) return () => {}

  const aside = path.join(asideRoot, String(process.pid))
  fsSync.mkdirSync(shadows.length ? path.join(aside, AGENTS_ASIDE) : aside, { recursive: true })
  for (const name of names) fsSync.renameSync(path.join(skills, name), path.join(aside, name))
  for (const name of shadows) fsSync.renameSync(path.join(agents, name), path.join(aside, AGENTS_ASIDE, name))
  console.log(
    `eval: moved ${names.length} user-level Oktu skills and ${shadows.length} shadows aside for this run (${aside})`,
  )

  const onSignal = (signal: NodeJS.Signals) => {
    restore()
    process.exit(128 + (os.constants.signals[signal] ?? 1))
  }
  const restore = () => {
    process.removeListener("exit", restore)
    for (const s of SIGNALS) process.removeListener(s, onSignal)
    if (!fsSync.existsSync(aside)) return
    putBack(aside)
    if (!list(asideRoot).length) fsSync.rmSync(asideRoot, { recursive: true, force: true })
    console.log("eval: restored the user-level Oktu skills")
  }
  process.on("exit", restore)
  for (const s of SIGNALS) process.on(s, onSignal)
  return restore
}

/**
 * Commands an unattended Claude Code run may use without asking: edits, plus the git, node and package-manager calls an
 * Oktu run makes. Anything else is denied (headless mode has nobody to ask), instead of approving every command.
 */
export const CLAUDE_ALLOWED = [
  "Read",
  "Edit",
  "Write",
  "Glob",
  "Grep",
  "Agent",
  "Skill",
  "Bash(git:*)",
  "Bash(node:*)",
  "Bash(npm:*)",
  "Bash(npx:*)",
]

export type Usage = { costUsd: number | null; inputTokens: number | null; outputTokens: number | null }

/** Cost and tokens, cached input included, from the last JSON line that reports them (Claude Code's `result`, Codex's usage events). */
export function usage(stdout: string): Usage {
  for (const line of stdout.trim().split("\n").reverse()) {
    try {
      const j = JSON.parse(line) as {
        total_cost_usd?: number
        usage?: Record<string, number | undefined>
      }
      if (j.total_cost_usd !== undefined || j.usage) {
        const u = j.usage
        return {
          costUsd: j.total_cost_usd ?? null,
          // Cached input counts too: a subscription's usage limits see it.
          inputTokens: u
            ? (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0)
            : null,
          outputTokens: j.usage?.output_tokens ?? null,
        }
      }
    } catch {
      // not a JSON line
    }
  }
  return { costUsd: null, inputTokens: null, outputTokens: null }
}
