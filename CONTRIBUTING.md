# Contributing

One branch, `master`: branch `feat/<slug>` from it and open pull requests against it.

**`skills/` is written only by a release.** It's what `npx skills add luisintosh/oktu-skills` installs, so it changes
only when `pnpm run release` cuts a version. Don't edit, rebuild or copy into `skills/` by hand or in a feature PR; a
feature PR changes `src/` and the release ships it. `pnpm run check` (and CI) fails on any commit other than a
`release vX.Y.Z` commit that touches `skills/`, and on a release commit that touches anything else.

Requires Node ≥22.18 (runs `tools/*.ts` directly via type stripping) and pnpm (`corepack enable`). Run `pnpm install`
once; tests use Vitest.

## Source of truth

| Edit                                 | Then run         |
| ------------------------------------ | ---------------- |
| `src/prompts/**`, `src/catalog.yaml` | `pnpm run build` |
| `tools/**`                           | `pnpm test`      |

`dist/` is generated and untracked. `dist/product/` is what a release ships: the skills, Markdown only, next to the
`README.md` and `LICENSE` at the root. A release copies `dist/product/skills` to `skills/`; try a build locally with
`npx skills add ./dist/product` in a scratch repo.

`README.md` ships to users, so it describes using Oktu; the layout of this repository is below.

```text
src/
  catalog.yaml          the skills, budgets, descriptions              ← source of truth
  prompts/skills/       the skills and their references                ← source of truth
  prompts/fragments/    shared includes (workflow.md: report, orient, task file, subagents; practices…)
tools/                  transpile, hygiene check, release, evals
evals/                  prompt quiz, stage evals, sample wireframes for the template tests
test/                   e2e-install.sh, fixture repo
docs/specs/             design specs for Oktu itself
skills/                 the installed skills, written only by pnpm run release
dist/                   generated (untracked); dist/product/skills is what a release copies to skills/
```

Skills are named `oktu-<name>`, so none collides with host built-ins such as Codex's `/review` or Cursor's
`code-reviewer`. Each runs on its own or as a stage of the workflow, handing off with next, auto or stop.

## Hygiene (`pnpm run check`)

Requires a prior `pnpm run build`. Validates:

- `src/catalog.yaml` shape: the eleven skills and nothing else, a prompt folder for each, no `src/prompts/agents/`
- Prompt rules: each skill within its word budget, no capitalized MUST/NEVER/CRITICAL/ALWAYS, required phrases (every
  stage orients and every handoff skill ends on the report), every `references/` link resolves and every reference is
  linked
- Emitted skill frontmatter matches the catalog; skills carry no model id and bundle nothing but Markdown
- README names every skill
- `dist/product` holds only `skills/`, `README.md` and `LICENSE`
- Only `release vX.Y.Z` commits touch `skills/`, and they touch nothing else; `skills/` has no uncommitted changes; at a
  release commit, `skills/` equals `dist/product/skills`

## Before committing

```bash
pnpm run build
pnpm run check
pnpm run lint
pnpm run format:check
find . -name '*.sh' -not -path './node_modules/*' -not -path './test/fixture-repo/node_modules/*' -print0 | xargs -0 -n1 bash -n
find . -name '*.sh' -not -path './node_modules/*' -not -path './test/fixture-repo/node_modules/*' -print0 | xargs -0 shellcheck
pnpm test
bash test/e2e-install.sh           # E2E_NPX_SKILLS=1 also runs the real `npx skills add` (network)
```

## Evals

Evals spend your Claude usage, so run the fewest that answer the question:

| When                           | Run                                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| a commit, or no prompt changed | nothing: the "Before committing" list makes no model call                                                         |
| a prompt change is finished    | `pnpm run eval:quiz --only <ids or prefixes>` for its scenarios, or `--changed` for edited ones                   |
| the workflow changed too       | `pnpm run eval:stage --stage <id> --judge` for the one stage nearest to it, one run                               |
| a check in a stage changed     | `node tools/eval-stage.ts regrade --stage <id>`: the saved runs, with no agent                                    |
| before a release, once         | `pnpm run eval:quiz --all --runs 3 --min-rate 0.6`, then `pnpm run eval:stage --all --judge --runs 5 --budget 40` |

- Finish the change before running anything, and read a failed run's transcript before running it again.
- Everything defaults to one run. With `--runs <n>`, half of them go first; the rest run only when one of those failed,
  and never once they can't change the verdict.
- Neither tool starts anything without a selection. `eval:stage` prints what it's about to cost first, and with
  `--estimate` stops there. It skips a stage that already passed with the same skills, checks and model. It stops at
  `--budget` (default $5 at API prices) or once your 5-hour usage window is 80% full, and names what it didn't run.

- `evals/quiz.json` holds the quiz: scenarios (`situation`, `ask`, `expect`) and routing queries (`query`, the `skill`
  that should handle it or `null`). `tools/quiz.ts` gives a model everything a Claude Code install holds
  (`dist/product/skills`), asks it what it would do in each scenario and which skill each query goes to, then has Haiku
  grade each answer against `expect`, reason first, grading only what `expect` names; routing is graded by exact match.
  The quiz is answered and graded `--runs` times (default 1): the first half of the runs side by side, then only what
  failed in them. Each scenario and query gets a pass rate. One under `--min-rate` (default 0.8) fails the run; one
  under 100% that still passes is listed as flaky. A reply that isn't valid JSON is asked for again, twice at most. Both
  calls run headless on your Claude Code login from an empty temp folder, with no tools, MCP servers, skills or
  settings; the run fails if the init event shows any. `--model <model>` and `--effort <level>` pick the answering model
  and its effort (default Opus 5.6 at medium effort, `EVAL_MODEL` and `EVAL_EFFORT` in `tools/eval-lib.ts`). It prints
  each failure and flaky case with its passes and the judge's reason, each `unclear` note (where the model found the
  files didn't settle a scenario) and the tokens spent, and appends a line to `evals/results/quiz.jsonl`. Write `expect`
  as "Pass if …; fail if …". A question tests one decision: put the rest in another question, since a short answer that
  skips a sub-point fails.
- `evals/stages/` holds stage evals: one step of a skill, started from a prepared repo and task file, capped in turns
  and graded by scripts. They see what the quiz can't: the tools the agent really calls and what reaches git. Each runs
  on the same default (`--model` and `--effort` to change it) with project settings only and no MCP server, so your
  CLAUDE.md, hooks, skills and plugins stay out; a run whose init event shows otherwise fails. `pnpm run eval:validate`
  (also in CI) checks each stage's starting point holds (it needs a prior `pnpm run build`). A stage passes when
  `--min-rate` of its runs are clean and no contract check failed in any. See
  [evals/stages/README.md](evals/stages/README.md).

## Tooling (TypeScript on Node)

| Script                     | Purpose                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| `node tools/transpile.ts`  | `src/` → `dist/product` (skills, README, LICENSE)                                                 |
| `node tools/check.ts`      | hygiene                                                                                           |
| `node tools/quiz.ts`       | prompt quiz: `[--only <ids>] [--changed] [--all] [--runs]`                                        |
| `node tools/eval-stage.ts` | stage evals: `validate`, `run [--stage <ids>] [--changed] [--all] [--runs] [--budget]`, `regrade` |
| `node tools/wireframe.ts`  | checks on an `oktu-wireframe` page, used by its tests and stage evals                             |
| `pnpm run release`         | copy `dist/product/skills` to `skills/` in a release commit, tag it                               |

`pnpm run build` runs transpile.

## Releasing

Run it on `master`, with a clean tree and nothing to pull; it refuses otherwise. It builds, runs `pnpm run check` and
`pnpm test`, then replaces `skills/` with `dist/product/skills` in one commit, `release vX.Y.Z`, that touches nothing
else. It runs `pnpm run check` on that commit, tags it, and pushes `master` and the tag. Run the release evals first, as
the table under Evals says.

```bash
pnpm run release            # patch bump from the latest tag (v1.2.0 → v1.2.1)
pnpm run release --minor
pnpm run release --major
pnpm run release v1.3.0  # explicit version
```

`npx skills add luisintosh/oktu-skills` installs `skills/` from `master`, so users get a change only at the next
release; a pinned install uses `npx skills add luisintosh/oktu-skills@vX.Y.Z`. Annotated tags; don't move published
tags, cut a new patch instead. Tags before v8.1.0 predate the committed `skills/`, so they can't be installed by pin.
