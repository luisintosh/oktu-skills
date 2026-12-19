#!/usr/bin/env node
/**
 * Emit the product (dist/product: the skills every host installs with `npx skills add`, plus README.md, LICENSE and
 * assets/).
 */
import * as fs from "node:fs/promises"
import * as path from "node:path"
import { fileURLToPath } from "node:url"
import { parse as parseYaml, stringify as stringifyYaml } from "yaml"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const srcDir = path.join(root, "src")
const promptsDir = path.join(srcDir, "prompts")
const distDir = path.join(root, "dist")
export const productDir = path.join(distDir, "product")
/** What dist/product holds besides skills/: the files master ships next to them. */
export const PRODUCT_EXTRAS = ["README.md", "LICENSE", "assets"]

export type Skill = {
  budget: number
  description: string
  /** Invoked by the user only; hosts don't load it on their own. */
  user_only?: boolean
  /** Claude Code's argument-hint: the usage shown when the user types the skill's slash command. */
  argument_hint?: string
}

export type Catalog = {
  skills: Record<string, Skill>
}

export async function loadCatalog(): Promise<Catalog> {
  return parseYaml(await fs.readFile(path.join(srcDir, "catalog.yaml"), "utf8")) as Catalog
}

async function inlineIncludes(body: string, depth: number): Promise<string> {
  // Fragments may include fragments; the depth cap stops an include cycle.
  if (depth > 4) throw new Error("transpile: {{include:}} nested deeper than 4 — cycle?")
  let out = body
  for (const m of [...body.matchAll(/\{\{include:([^}]+)\}\}/g)]) {
    const frag = await fs.readFile(path.join(promptsDir, m[1]!.trim()), "utf8")
    const inlined = await inlineIncludes(frag.trim(), depth + 1)
    out = out.replace(m[0], () => inlined)
  }
  return out
}

/** A prompt body with its includes resolved. */
export async function renderPrompt(rel: string): Promise<string> {
  const out = await inlineIncludes((await fs.readFile(path.join(promptsDir, rel), "utf8")).trim(), 0)
  const left = out.match(/\{\{[a-z]+:[^}]*\}\}/)
  if (left) throw new Error(`transpile: unresolved placeholder ${left[0]} in ${rel}`)
  return `${out}\n`
}

function frontmatter(obj: Record<string, unknown>): string {
  return `---\n${stringifyYaml(obj, { lineWidth: 0 }).trimEnd()}\n---\n\n`
}

async function writeFile(filePath: string, content: string) {
  await fs.mkdir(path.dirname(filePath), { recursive: true })
  await fs.writeFile(filePath, content, "utf8")
}

async function rmrf(dir: string) {
  await fs.rm(dir, { recursive: true, force: true })
}

export async function skillReferences(name: string): Promise<string[]> {
  return (await fs.readdir(path.join(promptsDir, "skills", name, "references")).catch(() => [] as string[])).sort()
}

async function emitSkills(catalog: Catalog) {
  const skills = path.join(productDir, "skills")
  for (const [name, skill] of Object.entries(catalog.skills)) {
    const body = await renderPrompt(`skills/${name}/SKILL.md`)
    const fm: Record<string, unknown> = { name, description: skill.description }
    if (skill.argument_hint) fm["argument-hint"] = skill.argument_hint
    if (skill.user_only) fm["disable-model-invocation"] = true
    await writeFile(path.join(skills, name, "SKILL.md"), frontmatter(fm) + body)
    for (const ref of await skillReferences(name)) {
      await writeFile(
        path.join(skills, name, "references", ref),
        await renderPrompt(`skills/${name}/references/${ref}`),
      )
    }
  }
  for (const extra of PRODUCT_EXTRAS) {
    await fs.cp(path.join(root, extra), path.join(productDir, extra), { recursive: true })
  }
}

async function main() {
  const catalog = await loadCatalog()
  await rmrf(distDir)
  await emitSkills(catalog)
  console.log("transpile: wrote dist/product (skills, README.md, LICENSE, assets)")
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
