import * as fs from "node:fs/promises"
import * as os from "node:os"
import * as path from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { Budget, knownFlags, loginUsage, moveUserSkillsAside, settled, usage } from "./eval-lib.ts"

describe("moveUserSkillsAside", () => {
  let home: string
  const skills = () => path.join(home, ".claude", "skills")
  const asideRoot = () => path.join(home, ".claude", "oktu-eval-aside")
  const ls = (dir: string) => fs.readdir(dir).catch(() => [] as string[])
  const skill = (dir: string, name: string) =>
    fs.mkdir(path.join(dir, name), { recursive: true }).then(() => fs.writeFile(path.join(dir, name, "SKILL.md"), name))

  beforeEach(async () => {
    home = await fs.mkdtemp(path.join(os.tmpdir(), "oktu-aside-"))
  })
  afterEach(async () => {
    await fs.rm(home, { recursive: true, force: true })
  })

  it("moves only Oktu's skills aside and puts them back", async () => {
    await skill(skills(), "oktu-plan")
    await skill(skills(), "solo-task")
    await skill(skills(), "oktu-epic")
    await skill(skills(), "solodev-mission")
    await skill(skills(), "oktu-notes")
    await skill(skills(), "other")
    const restore = moveUserSkillsAside(home)
    expect((await ls(skills())).sort()).toEqual(["oktu-notes", "other"])
    expect((await ls(path.join(asideRoot(), String(process.pid)))).sort()).toEqual([
      "oktu-epic",
      "oktu-plan",
      "solo-task",
      "solodev-mission",
    ])
    restore()
    expect((await ls(skills())).sort()).toEqual([
      "oktu-epic",
      "oktu-notes",
      "oktu-plan",
      "other",
      "solo-task",
      "solodev-mission",
    ])
    expect(await fs.readFile(path.join(skills(), "oktu-plan", "SKILL.md"), "utf8")).toBe("oktu-plan")
    expect(await ls(asideRoot())).toEqual([])
    restore()
    expect((await ls(skills())).length).toBe(6)
  })

  it("moves user-level shadows aside and puts them back", async () => {
    const agents = path.join(home, ".claude", "agents")
    await fs.mkdir(agents, { recursive: true })
    await fs.writeFile(path.join(agents, "shadow-reviewer.md"), "old")
    await fs.writeFile(path.join(agents, "mine.md"), "mine")
    const restore = moveUserSkillsAside(home)
    expect(await ls(agents)).toEqual(["mine.md"])
    expect(await ls(path.join(asideRoot(), String(process.pid), "agents"))).toEqual(["shadow-reviewer.md"])
    restore()
    expect((await ls(agents)).sort()).toEqual(["mine.md", "shadow-reviewer.md"])
    expect(await ls(skills())).toEqual([])
    expect(await ls(asideRoot())).toEqual([])
  })

  it("does nothing without user-level Oktu skills", async () => {
    await skill(skills(), "other")
    moveUserSkillsAside(home)()
    expect(await ls(skills())).toEqual(["other"])
    expect(await ls(asideRoot())).toEqual([])
  })

  it("restores skills a killed run left aside before moving them again", async () => {
    await skill(path.join(asideRoot(), "999999"), "oktu-plan")
    const restore = moveUserSkillsAside(home)
    expect(await ls(path.join(asideRoot(), String(process.pid)))).toEqual(["oktu-plan"])
    restore()
    expect(await ls(skills())).toEqual(["oktu-plan"])
    expect(await ls(asideRoot())).toEqual([])
  })

  it("refuses when a skill left aside would overwrite an installed one", async () => {
    await skill(path.join(asideRoot(), "999999"), "oktu-plan")
    await skill(skills(), "oktu-plan")
    expect(() => moveUserSkillsAside(home)).toThrow(/merge them by hand/)
  })

  it("refuses while another live run holds the skills aside", async () => {
    await skill(path.join(asideRoot(), String(process.ppid)), "oktu-plan")
    expect(() => moveUserSkillsAside(home)).toThrow(/another eval run/)
  })
})

describe("usage", () => {
  it("counts cached input with the rest", () => {
    const result = JSON.stringify({
      type: "result",
      total_cost_usd: 0.5,
      usage: { input_tokens: 10, cache_creation_input_tokens: 200, cache_read_input_tokens: 3000, output_tokens: 40 },
    })
    expect(usage(`{"type":"system"}\n${result}\n`)).toEqual({ costUsd: 0.5, inputTokens: 3210, outputTokens: 40 })
  })
})

describe("settled", () => {
  it("stops once the first half of the runs is clean", () => {
    expect(settled([], 5, 0.8)).toBe(false)
    expect(settled([true, true], 5, 0.8)).toBe(false)
    expect(settled([true, true, true], 5, 0.8)).toBe(true)
    expect(settled([true], 1, 0.8)).toBe(true)
  })
  it("goes on after one failure, and stops when too many failed to pass", () => {
    expect(settled([true, false, true], 5, 0.8)).toBe(false)
    expect(settled([true, false, false], 5, 0.8)).toBe(true)
    expect(settled([false], 1, 0.8)).toBe(true)
  })
})

describe("Budget", () => {
  it("caps each run and never promises more than the limit to runs side by side", () => {
    const b = new Budget(10)
    expect(b.reserve(2, 1)).toBe(3)
    expect(b.reserve(2, 1)).toBe(2)
    expect(b.reserve(1, 1)).toBeUndefined()
    b.settle(2, 3, 2.5)
    b.settle(2, 2, 2)
    expect(b.spent).toBe(4.5)
    expect(b.reserve(1, 5.5)).toBe(5.5)
  })
  it("refuses a limit that isn't an amount", () => {
    expect(() => new Budget(Number.NaN)).toThrow("--budget")
    expect(() => new Budget(0)).toThrow("--budget")
  })
})

describe("loginUsage", () => {
  const window = (utilization: number) =>
    JSON.stringify({ type: "rate_limit_event", rate_limit_info: { unifiedWindows: { five_hour: { utilization } } } })
  const result = (o: object) => JSON.stringify({ type: "result", api_error_status: null, is_error: false, ...o })
  it("reads the newest 5-hour figure and tells a call the limit cut off", () => {
    expect(loginUsage([window(0.2), window(0.3), result({})].join("\n"))).toEqual({ cutOff: false, fiveHour: 0.3 })
    expect(loginUsage([window(1), result({ is_error: true, api_error_status: 429 })].join("\n"))).toEqual({
      cutOff: true,
      fiveHour: 1,
    })
    expect(loginUsage(result({ is_error: true, api_error_status: 500 }))).toEqual({ cutOff: false, fiveHour: null })
  })
})

describe("knownFlags", () => {
  it("refuses a flag it doesn't know, so a typo starts nothing", () => {
    expect(() => knownFlags(["--stage", "auto-run", "--"], ["--stage"])).not.toThrow()
    expect(() => knownFlags(["--stages", "auto-run"], ["--stage"])).toThrow("--stages")
  })
})
