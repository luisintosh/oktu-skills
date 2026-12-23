import * as fs from "node:fs/promises"
import * as os from "node:os"
import * as path from "node:path"
import { beforeAll, describe, expect, it } from "vitest"
import { root } from "./eval-lib.ts"
import { changedScreens, chrome, render, screens, template, verdict } from "./wireframe.ts"

const samples = path.join(root, "evals", "wireframes")
let dir: string
beforeAll(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "wireframe-"))
})
let n = 0
const page = async (text: string) => {
  const file = path.join(dir, `${n++}.html`)
  await fs.writeFile(file, template() + text)
  return file
}
const sample = async (name: string) => page(await fs.readFile(path.join(samples, `${name}.txt`), "utf8"))

describe("the page's text", () => {
  it("goes after the template's last line", () => {
    const lines = template().trimEnd().split("\n")
    expect(lines.at(-1)).toBe('<script type="text/plain" id="src">')
    // SKILL.md names this line, so the agent needn't search for its text.
    expect(lines).toHaveLength(162)
  })

  it("splits into screens, and tells which ones changed", () => {
    const before = `${template()}title: T\n## A* One | x\nhead: A\n## B Two | y\nhead: B\n`
    expect([...screens(before).keys()]).toEqual(["", "A", "B"])
    expect(changedScreens(before, before.replace("title: T", "title: T\nlater: Color"))).toEqual([])
    expect(changedScreens(before, before.replace("head: B", "head: B2"))).toEqual(["B"])
    expect(changedScreens(before, before.replace("## B Two | y\nhead: B\n", ""))).toEqual(["B"])
  })
})

// CI has Chrome, so a missing one fails there; on a machine without it these are skipped.
describe.skipIf(!chrome() && !process.env.CI)("the page in Chrome", { timeout: 60_000 }, () => {
  it.concurrent.each([
    ["flow", 1320],
    ["flow", 500],
    ["layouts", 1320],
    ["layouts", 500],
    ["phone", 1320],
    ["phone", 500],
  ])("finds nothing wrong with the %s sample at %i px", async (name, width) => {
    expect(verdict(await render(await sample(name), { width }))).toBe("ok")
  })

  it.concurrent("opens one screen of a board from its link", async () => {
    const dom = await render(await sample("flow"), { hash: "#B2" })
    expect(dom).toContain("B2. New invoice</h2>")
    expect(dom).toMatch(/<div id="map" hidden/)
  })

  it.concurrent("escapes the text it draws", async () => {
    const dom = await render(await page("title: T\n## A* One | x\nhead: a & b\ntext: 1 < 2\n"))
    expect(dom).toContain("a &amp; b</h3>")
    expect(dom).toContain("1 &lt; 2")
  })

  it.concurrent("keeps a table's middle cells on the phone, buttons included", async () => {
    const dom = await render(
      await page("title: T\n## A* One | x\ncols: Who | Due | >Owed | Do\n- Acme | Late | $10 | [Remind]\n"),
    )
    expect(dom).toContain(
      '<small class="narrow">Late</small><span class="narrow acts"><span class="btn">Remind</span></span>',
    )
  })

  it.concurrent("takes a button on its own line, and a key screen that is also a side path", async () => {
    const dom = await render(await page("title: T\n# A Go | x\n## A1*~ One | x\nhead: A\n[[Save]]\n"))
    expect(verdict(dom)).toBe("ok")
    expect(dom).toContain('<div class="bar"><span class="btn go">Save</span></div>')
    expect(dom).toContain('<a class="step key off"')
  })

  it.concurrent("draws the example the skill teaches", async () => {
    const guide = await fs.readFile(path.join(root, "src/prompts/skills/solo-wireframe/references/screens.md"), "utf8")
    const example = guide.match(/```text\n(title: [\s\S]*?)\n…\n```/)?.[1]
    expect(example).toBeTruthy()
    expect(verdict(await render(await page(`${example}\n`)))).toBe("ok")
  })

  const long = "x".repeat(200)
  it.concurrent.each([
    ["text that doesn't fit", `## A* One | x\nhead: ${long}\n`, "doesn't fit"],
    ["a dialog taller than its screen", `## A* One | x\ndialog: D\n${"text: a\n".repeat(40)}end\n`, "doesn't fit"],
    ["a line it can't read", "## A* One | x\nzork: y\n", 'line 3: "zork: y" is not a part'],
    ["a page line it can't read", "zork: y\n## A* One | x\nhead: A\n", "is not a page line"],
    ["a part left open", "## A* One | x\nbox: B\ntext: a\n", 'has no "end"'],
    ["two main actions", "## A* One | x\nbar: [[Save]] | [[Send]]\n", "A: more than one main action"],
    ["a note with no pin", "## A* One | x\nhead: A\nnote: a | b\n", "note 1 has no {1}"],
    ["a pin with no note", "## A* One | x\nhead: A | {1}\n", "{1} has no note"],
    ["a decision about a missing screen", "ask: q | a | b | c | Z\n## A* One | x\nhead: A\n", "Q1 points at Z"],
    ["a place the navigation lacks", "nav: Home\n## A* One | x\non: Away\nhead: A\n", 'is on "Away"'],
    ["the same id twice", "## A* One | x\nhead: A\n## A Two | y\nhead: B\n", "screen A is there twice"],
    ["no screens", "", "no screens"],
  ])("reports %s", async (_, text, problem) => {
    const dom = await render(await page(`title: T\n${text}`))
    expect(verdict(dom)).toContain(problem)
    expect(dom).toContain('<div id="check">')
  })
})
