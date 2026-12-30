/** What stage evals keep between runs (evals/stages/results/, untracked): passes to skip, transcripts to grade again. */
import { createHash } from "node:crypto"
import * as fsSync from "node:fs"
import * as path from "node:path"
import { fixture, root } from "./eval-lib.ts"

const KEPT_BATCHES = 5

type Definition = { expect: string; contract?: boolean | undefined; judge?: true | undefined }
/** One check as a run graded it, with the definition it was graded by. */
export type SavedGrade = { check: Definition; pass: boolean | null; detail: string }
export type SavedRun = {
  inputs: string
  model: string
  effort: string
  judge: boolean
  runs: number
  leaked: boolean
  grades: SavedGrade[]
  /** Failures no check names: a limit, a leak or the spending cap. */
  other: { expect: string; detail: string }[]
}

const filesUnder = (p: string): string[] => {
  if (!fsSync.existsSync(p)) return []
  if (!fsSync.statSync(p).isDirectory()) return [p]
  return fsSync
    .readdirSync(p, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && !e.parentPath.split(path.sep).includes("node_modules"))
    .map((e) => path.join(e.parentPath, e.name))
    .sort()
}

/** A hash of everything that shapes a stage's run: the skills it covers, as built, its folder, the fixture and the model. */
export function inputsOf(
  stage: { id: string; covers: string[]; checks: unknown },
  model: string,
  effort: string,
  from = root,
): string {
  const { covers, checks: _, ...setup } = stage
  const hash = createHash("sha256").update(JSON.stringify([setup, model, effort]))
  const dirs = [
    ...[...covers].sort().map((c) => path.join(from, "dist", "product", "skills", c)),
    path.join(from, "evals", "stages", stage.id),
    from === root ? fixture : path.join(from, "test", "fixture-repo"),
  ]
  for (const f of dirs.flatMap(filesUnder)) {
    if (path.basename(f) === "stage.json") continue
    hash.update(`\0${path.relative(from, f)}\0`).update(fsSync.readFileSync(f))
  }
  return hash.digest("hex").slice(0, 16)
}

type Pass = { inputs: string; checks: string; judge: boolean; runs: number }
const passesFile = (dir: string) => path.join(dir, "passes.jsonl")
const checksOf = (stage: { checks: unknown }) =>
  createHash("sha256").update(JSON.stringify(stage.checks)).digest("hex").slice(0, 16)

export function recordPass(dir: string, stage: { checks: unknown }, pass: Omit<Pass, "checks">) {
  fsSync.appendFileSync(passesFile(dir), `${JSON.stringify({ ...pass, checks: checksOf(stage) })}\n`)
}

/** Whether the stage already passed as it is now, over at least `runs` clean runs and with its judge when asked for. */
export function hasPassed(dir: string, stage: { checks: unknown }, want: Omit<Pass, "checks">): boolean {
  if (!fsSync.existsSync(passesFile(dir))) return false
  const checks = checksOf(stage)
  return fsSync
    .readFileSync(passesFile(dir), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as Pass)
    .some((p) => p.inputs === want.inputs && p.checks === checks && p.runs >= want.runs && (p.judge || !want.judge))
}

/** What a run of the stage costs: the mean of its last ten that cost anything, or `fallback`. */
export function estimate(dir: string, id: string, model: string, fallback = 1.5): number {
  const file = path.join(dir, `${id}.jsonl`)
  if (!fsSync.existsSync(file)) return fallback
  const costs = fsSync
    .readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { model?: string; costUsd?: number | null })
    .flatMap((r) => (r.costUsd && r.model === model ? [r.costUsd] : []))
    .slice(-10)
  return costs.length ? costs.reduce((a, b) => a + b, 0) / costs.length : fallback
}

const batchesDir = (dir: string, id: string) => path.join(dir, "runs", id)
const batches = (dir: string, id: string) =>
  fsSync.existsSync(batchesDir(dir, id)) ? fsSync.readdirSync(batchesDir(dir, id)).sort() : []

/** Saves a run in its batch and returns the transcript's path; only the stage's newest batches are kept. */
export function saveRun(dir: string, id: string, batch: string, run: number, saved: SavedRun, transcript: string) {
  const into = path.join(batchesDir(dir, id), batch)
  fsSync.mkdirSync(into, { recursive: true })
  fsSync.writeFileSync(path.join(into, `${run}.json`), JSON.stringify(saved))
  const file = path.join(into, `${run}.jsonl`)
  fsSync.writeFileSync(file, transcript)
  for (const old of batches(dir, id).slice(0, -KEPT_BATCHES))
    fsSync.rmSync(path.join(batchesDir(dir, id), old), { recursive: true, force: true })
  return file
}

/** The stage's newest batch, each run with its transcript and a way to write its grades back. */
export function lastBatch(dir: string, id: string) {
  const batch = batches(dir, id).at(-1)
  if (!batch) return []
  const at = path.join(batchesDir(dir, id), batch)
  return fsSync
    .readdirSync(at)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => ({
      saved: JSON.parse(fsSync.readFileSync(path.join(at, f), "utf8")) as SavedRun,
      transcript: fsSync.readFileSync(path.join(at, `${f}l`), "utf8"),
      update: (saved: SavedRun) => fsSync.writeFileSync(path.join(at, f), JSON.stringify(saved)),
    }))
}

/** What decides a check: a scripted one ignores its wording, a judged one is its wording. */
const decides = ({ expect, contract: _, ...rest }: Definition) => JSON.stringify(rest.judge ? { expect } : rest)

/** The verdict the run already has for this check, unless the check now decides something else. */
export function savedVerdict(saved: SavedRun, check: Definition): SavedGrade | undefined {
  return saved.grades.find((g) => g.pass !== null && decides(g.check) === decides(check))
}
