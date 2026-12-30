import * as fs from "node:fs/promises"
import * as os from "node:os"
import * as path from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { estimate, hasPassed, inputsOf, lastBatch, recordPass, type SavedRun, saveRun } from "./eval-saved.ts"

let dir: string
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "oktu-saved-"))
})
afterEach(() => fs.rm(dir, { recursive: true, force: true }))

const put = async (file: string, text: string) => {
  await fs.mkdir(path.dirname(path.join(dir, file)), { recursive: true })
  await fs.writeFile(path.join(dir, file), text)
}

describe("inputsOf", () => {
  const stage = { id: "ship", covers: ["oktu-ship"], prompt: "ship it", checks: [{ expect: "a" }] }
  const of = (s = stage, effort = "medium") => inputsOf(s, "m", effort, dir)
  it("changes with a covered skill, the stage or the model, and not with its checks or another skill", async () => {
    await put("dist/product/skills/oktu-ship/SKILL.md", "one")
    await put("evals/stages/ship/task.md", "task")
    const before = of()
    await put("dist/product/skills/oktu-epic/SKILL.md", "new")
    await put("evals/stages/ship/stage.json", "{}")
    expect(of({ ...stage, checks: [{ expect: "b" }] })).toBe(before)
    expect(of(stage, "high")).not.toBe(before)
    expect(of({ ...stage, prompt: "ship" })).not.toBe(before)
    await put("dist/product/skills/oktu-ship/SKILL.md", "two")
    expect(of()).not.toBe(before)
  })
})

describe("passes", () => {
  it("skip a stage only with the same inputs and checks, enough runs, and its judge when asked", () => {
    const stage = { checks: [{ expect: "a" }] }
    recordPass(dir, stage, { inputs: "x", judge: false, runs: 1 })
    const want = { inputs: "x", judge: false, runs: 1 }
    expect(hasPassed(dir, stage, want)).toBe(true)
    expect(hasPassed(dir, stage, { ...want, inputs: "y" })).toBe(false)
    expect(hasPassed(dir, stage, { ...want, judge: true })).toBe(false)
    expect(hasPassed(dir, stage, { ...want, runs: 2 })).toBe(false)
    expect(hasPassed(dir, { checks: [{ expect: "b" }] }, want)).toBe(false)
  })
})

describe("estimate", () => {
  it("averages the model's own runs that cost something", async () => {
    expect(estimate(dir, "s", "opus", 1.5)).toBe(1.5)
    const rows = [
      { model: "opus", costUsd: 1 },
      { model: "opus", costUsd: 2 },
      { model: "opus", costUsd: 0 },
      { model: "haiku", costUsd: 9 },
    ]
    await put("s.jsonl", rows.map((r) => JSON.stringify(r)).join("\n"))
    expect(estimate(dir, "s", "opus", 1.5)).toBe(1.5)
    await put("s.jsonl", JSON.stringify({ model: "opus", costUsd: 4 }))
    expect(estimate(dir, "s", "opus", 1.5)).toBe(4)
  })
})

describe("saved runs", () => {
  it("come back from the newest batch, and only the last five are kept", async () => {
    const saved: SavedRun = {
      inputs: "x",
      model: "m",
      effort: "medium",
      judge: false,
      runs: 1,
      leaked: false,
      grades: [],
      other: [],
    }
    for (const n of [1, 2, 3, 4, 5, 6]) saveRun(dir, "s", `b${n}`, 1, saved, `log ${n}`)
    expect(await fs.readdir(path.join(dir, "runs", "s"))).toEqual(["b2", "b3", "b4", "b5", "b6"])
    expect(lastBatch(dir, "s").map((r) => r.transcript)).toEqual(["log 6"])
    lastBatch(dir, "s")[0]!.update({ ...saved, judge: true })
    expect(lastBatch(dir, "s")[0]!.saved.judge).toBe(true)
  })
})
