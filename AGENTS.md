# AGENTS.md

This file provides guidance to coding agents when working with code in this repository. `CLAUDE.md` is a symlink to this
file. Keep it under about 100 lines: link CONTRIBUTING.md or the README instead of repeating them.

## What this is

Oktu ships no runtime app and no script. It ships eleven Markdown skills that `npx skills add luisintosh/oktu-skills`
installs into a _consuming_ repo or `$HOME`: `oktu-plan`, `oktu-code`, `oktu-review`, `oktu-ship`, `oktu-feedback`,
`oktu-guardrails`, `oktu-wireframe`, `oktu-explain`, `oktu-demo`, `oktu-epic` and `oktu-status`. Each owns one stage of
a feature's workflow, runs on its own, and hands off to the next. Nothing here runs against this repo's own code. The
design is in [docs/specs/v9-design.md](docs/specs/v9-design.md).

One branch, `master`: branch from it and PR into it. `skills/` at the root is what `npx skills add` installs, and only
`pnpm run release` writes it: never edit, rebuild or copy into `skills/` by hand or in a feature PR. `pnpm run check`
fails on any other commit that touches it.

## Commands

- install: `pnpm install`
- build: `pnpm run build`
- test: `pnpm test`
- test_file: `pnpm exec vitest run {file}`
- lint: `pnpm run lint`
- typecheck: n/a (Node strips types; nothing runs tsc)

## Generation model

`src/catalog.yaml` (the skills, their word budgets, descriptions and argument hints) and `src/prompts/**` are the
**only** sources of truth. `tools/transpile.ts` emits the skills into `dist/product/skills`.

- `dist/` is generated and untracked: fix the catalog or the prompt body, then `pnpm run build`.
- Prompt bodies (`src/prompts/skills/<name>/SKILL.md`, `references/*.md`) carry **no frontmatter**; transpile adds it.
- `{{include:fragments/<name>.md}}` in a prompt body is resolved at transpile time.
- Names: every skill is `oktu-<name>`, so none collides with a host built-in such as Codex's `/review`.

## How changes stay thin

Oktu targets top-tier models on Claude Code, Codex and Cursor. Keep it that way:

- **Markdown only.** No bundled script, CLI or hook. A rule a script used to check is a checklist a skill or a fresh
  reviewer runs (oktu-ship's checklist, the evidence lens), graded by the stage evals.
- **Load on demand.** A skill body holds the goal, the steps and the done-when; detail a step needs only sometimes goes
  in its `references/`. Raise a skill's `budget` only with a reason in the commit message.
- **Plain prompts.** "Do X when Y", no capitalized MUST/NEVER/CRITICAL/ALWAYS, no step-by-step for what a top model
  already knows.
- **The repo is the single source of state.** A feature's state lives in one file in its consuming repo,
  `.oktu/tasks/<YYMMDD>-<ticket id>-<slug>-task.md`, never at user level, committed at milestones and moved by oktu-ship
  to `.oktu/tasks/done/`, as history, in the feature's last commit. PR bodies, PR comments and tickets carry
  communication, never state.
- **Skills hand off.** Each stage skill orients from the task file and ends on the shared report with next, auto or
  stop, as `fragments/workflow.md` says, which every one of them ships and a session reads once.
- **Capability, not product.** A prompt names the tracker, forge or provider generically, with one example at most.
- **One session, fresh reviewers.** The session the user talks to does the work; reviewers are always fresh generic
  subagents that only report; every fix is oktu-code's, in the session or a coder subagent, on any provider. No shadow
  agents.
- **Decide early, then run.** The user's decisions belong at the gate. After it a skill takes its own recommendation,
  logs a `- decision` line and shows it at the end; only the four stops in `fragments/workflow.md` wait for the user. A
  prompt that adds a question after the gate needs one of those four reasons. Nothing approves the gate or merges for
  the user.
- **Each run leaves the project better.** A bounded cleanup in its own `refactor:` commit, and a guardrail proposed for
  the next gate.
- **No new stage or skill** unless the stage evals show it pays for itself.
- **No model ids.** Subagents get a tier (`fast`, `standard`, `deep`) from the plan's complexity, which the session maps
  to its provider's models.

## Checked artifacts

`pnpm run check` fails the build (and CI) on drift, so these must be updated together:

- Any `src/` change requires a `pnpm run build` before `pnpm run check`; check compares against `dist/`.
- Adding, removing or renaming a skill: `src/catalog.yaml`, its folder under `src/prompts/skills/`, `SKILLS` in
  `tools/check.ts` (and `STAGES` or `HANDOFF` when it's a stage), the list in `test/e2e-install.sh`, the old name in
  `LEGACY_SKILLS` in `tools/eval-lib.ts`, `README.md` (check fails when it doesn't name the skill), and its scenarios
  and routing queries in `evals/quiz.json`.
- Evals spend the user's Claude usage, so run the fewest that answer the question, and none for a commit, a wording fix
  or a change outside `src/prompts/`. Once a prompt change is finished: `pnpm run eval:quiz --only <its scenarios>`, and
  for the workflow (stages, handoffs, the task file, how subagents start) the one stage nearest to it, once. The full
  suites run only before a release, when the user asks.
- Changing what a prompt decides: add or edit its scenario in `evals/quiz.json` in the same commit, one decision per
  question. An `unclear` note is a prompt gap only when the model's answer was also wrong: then fix the prompt.
- Changing oktu-wireframe's `references/template.md`: `pnpm test`, which draws the samples in `evals/wireframes/` in
  Chrome. Prettier skips that file.
- Changing the task file's format or what a stage eval's setup relies on: `pnpm run eval:validate`.
- A phrase a prompt has to keep: its contract in `tools/check.ts` (`contracts` or `referenceContracts`).
- A new catalog field: emit it in `tools/transpile.ts` and fail on drift in `tools/check.ts` (as `argument_hint` does).

## Build, test, release

@CONTRIBUTING.md

## Code style

Biome lints and formats `src/**/*.ts`, `tools/**/*.ts` and the JSON files; Prettier formats only Markdown and YAML
(`pnpm run format`, `pnpm run format:check`). Shell scripts get `bash -n` and `shellcheck` only. Keep the `.ts`
extension in relative imports and namespace Node builtins (`import * as fs from "node:fs/promises"`).

## Commits

Conventional Commits, lowercase, imperative, no scope: `fix: keep the gate when the plan changes`. Types in use: `feat`,
`fix`, `refactor`, `chore`, `docs`. Feature branches are `feat/<slug>`, cut from `master`.
