#!/usr/bin/env node
/**
 * Hygiene checks (run after `pnpm run build`):
 *   1. catalog.yaml shape and a prompt folder per skill
 *   2. prompt rules: skill word budgets, no capitalized MUST/NEVER/CRITICAL/ALWAYS, required phrases, reference links
 *   3. dist/product skills and references match the catalog; skills carry no model id and bundle no script
 *   4. README names every skill
 *   5. dist/product holds only what a release ships
 *   6. only `release vX.Y.Z` commits touch skills/, and nothing else; at a release, skills/ equals the build
 */
import type { Dirent } from "node:fs"
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parse as parseYaml } from "yaml"
import { RELEASE_SUBJECT, skillsRuleViolations, treeDiff } from "./release-rule.ts"
import { run } from "./sh.ts"
import { type Catalog, PRODUCT_EXTRAS, renderPrompt, skillReferences } from "./transpile.ts"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const errors: string[] = []

function fail(msg: string) {
  errors.push(msg)
}

async function walkFiles(dir: string) {
  const out: string[] = []
  async function walk(d: string) {
    let entries: Dirent[]
    try {
      entries = await readdir(d, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of entries) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) await walk(p)
      else if (e.isFile()) out.push(p)
    }
  }
  await walk(dir)
  return out.sort()
}

const readOr = (file: string) => readFile(file, "utf8").catch(() => undefined)

function frontmatter(raw: string | undefined): Record<string, unknown> | undefined {
  const m = raw?.match(/^---\n([\s\S]*?)\n---\n/)
  return m ? (parseYaml(m[1]!) as Record<string, unknown>) : undefined
}

const SKILLS = [
  "oktu-plan",
  "oktu-code",
  "oktu-review",
  "oktu-ship",
  "oktu-feedback",
  "oktu-guardrails",
  "oktu-wireframe",
  "oktu-explain",
  "oktu-demo",
  "oktu-epic",
  "oktu-status",
]
/** The stages that orient from the task file (oktu-plan has its own resume step). */
const STAGES = ["oktu-code", "oktu-review", "oktu-ship"]
/** Skills that end on the report with its next/auto/stop handoff (oktu-plan ends on the gate, which asks it). */
const HANDOFF = [...STAGES, "oktu-feedback", "oktu-guardrails"]
/** Top models over-trigger on shouted rules; write "do X when Y" instead. */
const SHOUTED = /\b(MUST|NEVER|CRITICAL|ALWAYS)\b/

let catalog: Catalog | undefined
try {
  catalog = parseYaml(await readFile(path.join(root, "src", "catalog.yaml"), "utf8")) as Catalog
} catch (err) {
  fail(`src/catalog.yaml: failed to parse — ${(err as Error).message}`)
}

// 1. Catalog shape.
if (catalog) {
  for (const key of Object.keys(catalog)) {
    if (key !== "skills") fail(`catalog: ${key} unknown — v9 has skills only (no hosts, no shadows)`)
  }
  const skills = Object.keys(catalog.skills ?? {})
  if (skills.sort().join() !== [...SKILLS].sort().join()) fail(`catalog: skills must be ${SKILLS.join(", ")}`)
  for (const dir of await readdir(path.join(root, "src", "prompts", "skills")).catch(() => [] as string[])) {
    if (!catalog.skills?.[dir]) fail(`src/prompts/skills/${dir} has no catalog skill`)
  }
  if ((await readdir(path.join(root, "src", "prompts", "agents")).catch(() => [])).length) {
    fail("src/prompts/agents/ exists — v9 ships no shadow agents")
  }
}

// 2. Prompt rules, on the rendered source (includes resolved).
/** A prompt with its line wrapping undone, so a required phrase may span lines. */
const flat = (text: string) => text.replace(/\s+/g, " ")
if (catalog) {
  const contracts: Record<string, string[]> = {
    "oktu-plan": [
      "`/oktu-epic`",
      "No code before that commit",
      "references/gate.md",
      "**Complexity**",
      ".oktu/preferences.md",
    ],
    "oktu-code": [
      "fails because the behavior is missing",
      "no `@S<n>` tags in code",
      "references/docs.md",
      "**Started with a brief**",
      "## Leave the code better",
    ],
    "oktu-review": ["deferred", "rebutted", "lens: single", "Weakened test:", "change no file", "Pre-existing:"],
    "oktu-ship": [
      "Nothing ships past a failed item",
      "Never merge, approve or close it",
      "never push to the default branch",
      "File only what the gate approved",
      "make the review stale",
      "**The change, explained**",
    ],
    "oktu-feedback": ["the round's one pause", "leave resolving threads to the reviewer"],
    "oktu-guardrails": [
      "No new guardrails from this feature",
      "never ahead of the phase",
      "only what they pick is applied",
      "**The basics**",
    ],
    "oktu-wireframe": [
      "Don't ask, assume",
      "Don't read the rest or rewrite it",
      "Take no screenshots",
      "edit only the lines the user's reply is about",
      "Nothing goes into the repo",
    ],
    "oktu-explain": [
      "change no file, unless the user asks",
      "One idea per reply",
      "and where it breaks",
      "not a question dialog",
      "carry no client names or data",
    ],
    "oktu-demo": [
      "the one command that installs it on this system",
      "check what the running product really connects to",
      "stay off limits, whatever the answer",
      "No real data",
      "don't stage a substitute",
      "remove what you noted and nothing else",
      "Don't reset, reseed, migrate or edit",
      "a bug to report, not to film or work around",
    ],
    "oktu-status": ["You change nothing", "without checking anything out"],
    "oktu-epic": [
      "leave wireframes out and don't mention them",
      "No ticket without an explicit yes",
      "recommend against building",
      "costly-to-reverse decisions",
      "Feature ids are never reused",
      "Their branch and pull request stay theirs",
    ],
  }
  for (const name of STAGES) {
    contracts[name] = [
      ...(contracts[name] ?? []),
      "## Orient",
      "line above the last `- approved` line no longer counts",
    ]
  }
  for (const name of [...HANDOFF, "oktu-plan"]) {
    contracts[name] = [
      "[references/workflow.md](references/workflow.md)",
      ...(contracts[name] ?? []),
      "## After the gate, decide and go on",
      "## Your report",
      "**next** · **auto** · **stop**",
    ]
  }
  for (const [name, skill] of Object.entries(catalog.skills ?? {})) {
    let body: string
    try {
      body = await renderPrompt(`skills/${name}/SKILL.md`)
    } catch (err) {
      fail(`src/prompts/skills/${name}/SKILL.md: ${(err as Error).message}`)
      continue
    }
    if (!skill.description?.trim()) fail(`catalog: skills.${name}.description required`)
    const words = body.trim().split(/\s+/).length
    if (typeof skill.budget !== "number") fail(`catalog: skills.${name}.budget required`)
    else if (words > skill.budget) fail(`skills/${name}/SKILL.md is ${words} words, over its budget of ${skill.budget}`)
    const refs = await skillReferences(name)
    const refBodies = await Promise.all(refs.map((r) => renderPrompt(`skills/${name}/references/${r}`)))
    // A phrase may live in the skill body or one of its references (oktu-review keeps the running session's half in
    // references/swarm.md).
    const withRefs = [body, ...refBodies].map(flat).join(" ")
    for (const phrase of contracts[name] ?? []) {
      if (!withRefs.includes(phrase)) fail(`skills/${name}: required phrase missing: "${phrase}"`)
    }
    for (const m of body.matchAll(/\]\(references\/([\w.-]+)\)/g)) {
      if (!refs.includes(m[1]!)) fail(`skills/${name}/SKILL.md links references/${m[1]}, which does not exist`)
    }
    // Every reference is reachable: linked from SKILL.md, or from a reference SKILL.md links (`](<ref>)` inside one).
    const linkedFromRefs = refBodies.join("\n")
    for (const ref of refs) {
      const reachable = body.includes(`references/${ref}`) || linkedFromRefs.includes(`](${ref})`)
      if (!reachable) fail(`skills/${name}/references/${ref} is never linked from SKILL.md or another reference`)
    }
  }
  // Rules a reference has to keep, on the rendered reference.
  const referenceContracts: Record<string, string[]> = {
    "oktu-review/references/swarm.md": [
      "all started in the same turn",
      "When unsure, go parallel",
      "You never review a lens yourself",
      "never becomes a follow-up",
      "<base>...HEAD",
      "never opens a round",
      "A security row is open",
      "Commit nothing",
      "`fail (spec)`",
    ],
    "oktu-review/references/lens-evidence.md": [
      "The reds are real",
      "through the exported function that holds it",
      "No red line",
      "No test got looser",
      "The gate held",
    ],
    "oktu-plan/references/gate.md": [
      "never approves it",
      "a skill can't",
      "**Needed from you**",
      "**Needs your decision**",
      "**Decided for you**",
    ],
    "oktu-explain/references/change.md": ["no question at the end", "Group the diff by purpose", "change no file"],
    "oktu-ship/references/checklist.md": ["The tree is clean", "The review is current and settled", "QA is settled"],
    "oktu-ship/references/demo.md": ["record it before the look back"],
    "oktu-ship/references/screenshots.md": [
      "git merge-base <base> HEAD",
      "no real data",
      "stay off limits",
      "Don't reset, reseed, migrate or edit",
      "old code can undo the new schema",
      "never committed",
      "never holds the pull request back",
    ],
  }
  for (const [ref, phrases] of Object.entries(referenceContracts)) {
    const body = await renderPrompt(`skills/${ref}`).catch(() => "")
    if (!body) fail(`skills/${ref} is missing`)
    for (const phrase of phrases) {
      if (body && !flat(body).includes(phrase)) fail(`skills/${ref}: required phrase missing: "${phrase}"`)
    }
  }
  for (const file of await walkFiles(path.join(root, "src", "prompts"))) {
    const text = await readFile(file, "utf8")
    text.split("\n").forEach((line, i) => {
      const m = line.match(SHOUTED)
      if (m) fail(`${path.relative(root, file)}:${i + 1}: capitalized "${m[1]}" — state the rule plainly`)
    })
  }
}

// 3. dist matches the catalog.
if (catalog) {
  for (const [name, skill] of Object.entries(catalog.skills ?? {})) {
    const rel = `dist/product/skills/${name}`
    const raw = await readOr(path.join(root, rel, "SKILL.md"))
    const fm = frontmatter(raw)
    if (!raw || !fm) {
      fail(`${rel}/SKILL.md missing — run pnpm run build`)
      continue
    }
    if (fm.name !== name) fail(`${rel}/SKILL.md: name ${fm.name}`)
    if (Boolean(fm["disable-model-invocation"]) !== Boolean(skill.user_only)) {
      fail(`dist drift: skill ${name} disable-model-invocation — run pnpm run build`)
    }
    if (fm["argument-hint"] !== skill.argument_hint) {
      fail(`dist drift: skill ${name} argument-hint — run pnpm run build`)
    }
    if (fm.model !== undefined || fm.effort !== undefined) fail(`${rel}/SKILL.md: skills carry no model or effort`)
    if (raw.includes("{{")) fail(`${rel}/SKILL.md: unresolved {{…}} placeholder`)
    for (const ref of await skillReferences(name)) {
      const text = await readOr(path.join(root, rel, "references", ref))
      if (text === undefined) fail(`${rel}/references/${ref} missing — run pnpm run build`)
      else if (text.includes("{{")) fail(`${rel}/references/${ref}: unresolved placeholder`)
    }
  }
  for (const file of await walkFiles(path.join(root, "dist", "product", "skills"))) {
    if (!file.endsWith(".md")) fail(`${path.relative(root, file)}: a skill bundles only Markdown, no script`)
  }
}

// 4. README names every skill.
const readme = await readFile(path.join(root, "README.md"), "utf8")
for (const name of Object.keys(catalog?.skills ?? {})) {
  if (!readme.includes(`\`${name}\``)) fail(`README.md never names \`${name}\``)
}

// 5. dist/product is exactly what a release ships.
const product = path.join(root, "dist", "product")
const shipped = (await readdir(product).catch(() => [] as string[])).sort()
const wantShipped = ["skills", ...PRODUCT_EXTRAS].sort()
if (JSON.stringify(shipped) !== JSON.stringify(wantShipped)) {
  fail(`dist/product holds ${shipped.join(", ") || "nothing"}, expected ${wantShipped.join(", ")} — run pnpm run build`)
}

// 6. skills/ at the root is what `npx skills add` installs; only `pnpm run release` writes it.
{
  const log = await run("git", ["log", "--format=%H%x09%s", "--", "skills"], root).catch(() => "")
  const commits = []
  for (const line of log.split("\n").filter(Boolean)) {
    const [sha, subject] = line.split("\t")
    const files = await run("git", ["diff-tree", "--root", "--no-commit-id", "--name-only", "-r", sha], root)
    commits.push({ sha, subject, files: files.split("\n").filter(Boolean) })
  }
  for (const v of skillsRuleViolations(commits)) fail(`skills/: ${v}`)
  const pending = await run("git", ["status", "--porcelain", "--", "skills"], root).catch(() => "")
  if (pending) fail("skills/ has uncommitted changes — only `pnpm run release` writes it")
  const head = await run("git", ["log", "-1", "--format=%s"], root).catch(() => "")
  if (RELEASE_SUBJECT.test(head)) {
    const read = async (dir: string) => {
      const files = new Map<string, string>()
      for (const f of await walkFiles(dir)) files.set(path.relative(dir, f), await readFile(f, "utf8"))
      return files
    }
    const drift = treeDiff(await read(path.join(root, "skills")), await read(path.join(product, "skills")))
    if (drift.length) fail(`skills/ at "${head}" doesn't match the build: ${drift.slice(0, 5).join(", ")}`)
  }
}

if (errors.length > 0) {
  console.error(`check: ${errors.length} problem(s) found\n`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}

console.log(`check: ok (${Object.keys(catalog?.skills ?? {}).length} skills)`)
