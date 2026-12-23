#!/usr/bin/env node
/**
 * Checks on a solo-wireframe page (the skill's template followed by the text the agent wrote), for the template tests
 * and the wireframe stage evals. Needs Chrome: set CHROME when it isn't in a usual place.
 *   node tools/wireframe.ts fits <page>                    the page finds no problem in itself
 *   node tools/wireframe.ts layouts <page> <min> <max>     its template is the skill's, and it has that many screens
 *   node tools/wireframe.ts only <page> <git ref> <id>     since the ref, screen <id> changed and no other did
 */
import { execFile } from "node:child_process"
import * as fsSync from "node:fs"
import * as fs from "node:fs/promises"
import * as os from "node:os"
import * as path from "node:path"
import { pathToFileURL } from "node:url"
import { promisify } from "node:util"
import { root, sh } from "./eval-lib.ts"

const templateFile = path.join(root, "src", "prompts", "skills", "solo-wireframe", "references", "template.md")

/** The template as the build ships it: one newline at the end. */
export const template = () => `${fsSync.readFileSync(templateFile, "utf8").trim()}\n`

export const chrome = () =>
  [
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((c) => c && fsSync.existsSync(c))

/** The page's DOM once its script has run, at a window width and an optional #hash. */
export async function render(file: string, { width = 1320, hash = "" } = {}): Promise<string> {
  const bin = chrome()
  if (!bin) throw new Error("no Chrome found: set CHROME to its path")
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), "solodev-chrome-"))
  try {
    const { stdout } = await promisify(execFile)(
      bin,
      [
        "--headless",
        "--disable-gpu",
        ...(process.env.CI ? ["--no-sandbox"] : []),
        `--user-data-dir=${profile}`,
        `--window-size=${width},900`,
        "--virtual-time-budget=5000",
        "--dump-dom",
        `${pathToFileURL(path.resolve(file)).href}${hash}`,
      ],
      { maxBuffer: 64 * 1024 * 1024, timeout: 30_000 },
    )
    return stdout
  } finally {
    await fs.rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  }
}

const entities: Record<string, string> = { "&quot;": '"', "&lt;": "<", "&gt;": ">", "&amp;": "&" }

/** What the page says about itself: "ok", or its problems. */
export function verdict(dom: string): string {
  const m = dom.match(/<html[^>]* data-check="([^"]*)"/)
  return m ? m[1]!.replace(/&(?:quot|lt|gt|amp);/g, (e) => entities[e]!) : "the page's script didn't finish"
}

/** A page's text by screen id, with the page's own lines under "". */
export function screens(page: string): Map<string, string> {
  const text = page.slice(page.lastIndexOf('id="src">') + 'id="src">'.length)
  const out = new Map<string, string>()
  let id = ""
  for (const line of text.split("\n")) {
    if (line.startsWith("## ")) id = line.match(/^## (\w+)/)?.[1] ?? line
    if (line.trim()) out.set(id, `${out.get(id) ?? ""}${line.trim()}\n`)
  }
  return out
}

/** The screens whose text differs between two pages; the page's own lines may always change. */
export function changedScreens(before: string, after: string): string[] {
  const [a, b] = [screens(before), screens(after)]
  return [...new Set([...a.keys(), ...b.keys()])].filter((id) => id && a.get(id) !== b.get(id))
}

async function main([command, file, ...args]: string[]): Promise<string> {
  if (!file) return "usage: fits <page> | layouts <page> <min> <max> | only <page> <git ref> <id>"
  if (command === "fits") return verdict(await render(file))
  const page = await fs.readFile(file, "utf8")
  if (command === "layouts") {
    if (!page.startsWith(template().trimEnd())) return "the template was changed"
    const n = [...screens(page).keys()].filter(Boolean).length
    return n >= Number(args[0]) && n <= Number(args[1]) ? "ok" : `${n} screens, want ${args.join(" to ")}`
  }
  if (command === "only") {
    const before = sh("git", ["show", `${args[0]}:${file}`], process.cwd()).stdout
    if (!page.startsWith(template().trimEnd())) return "the template was changed"
    const changed = changedScreens(before, page)
    return changed.join() === args[1] ? "ok" : `changed ${changed.join(", ") || "nothing"}, want only ${args[1]}`
  }
  return `unknown command ${command}`
}

if (process.argv[1] === import.meta.filename) {
  const result = await main(process.argv.slice(2))
  console.log(result)
  process.exitCode = result === "ok" ? 0 : 1
}
