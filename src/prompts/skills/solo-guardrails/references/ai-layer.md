# The AI-tool layer

Guardrails for the agents that write the code, set up only for the coding tools the repo already uses (a `.claude/`,
`.cursor/` or `.codex/` folder, `CLAUDE.md`, `.cursorrules`). Each item is optional, and a tool that doesn't support one
gets it as a line in AGENTS.md instead.

| Guardrail            | Needed when                                                                  | What you set up                                                                                                                |
| -------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| AGENTS.md            | always                                                                       | the commands list and the constraints the code doesn't show, as below                                                          |
| Architecture map     | more than a few modules, so agents keep rediscovering the structure          | `docs/ARCHITECTURE.md`: the module map, how data flows, key decisions, how tests are organized                                 |
| Path-scoped rules    | an area has conventions the rest doesn't (a migrations folder, a public API) | a rule file scoped to that path in each tool's format                                                                          |
| Format and lint hook | a formatter or linter runs in under 5 seconds on one file                    | a hook after each edit that formats and lints the edited file                                                                  |
| Generated-file guard | the repo has generated files or lockfiles agents keep editing                | a hook or rule refusing edits there, naming the command that regenerates them                                                  |
| Secrets permission   | `.env` files or credentials live in the working tree                         | a deny on reading them                                                                                                         |
| Dependency guard     | agents add packages                                                          | a rule: a new package comes with a lockfile change and a stated reason; it catches made-up names                               |
| Test protection      | the repo has tests and agents write its code                                 | a hook that warns when a test is deleted, skipped or focused                                                                   |
| Finish check         | type check, lint and the changed files' tests run in under a minute together | a hook that runs them before the agent ends its turn and hands it any failure, at most once or twice per turn so it can't loop |
| Project skills       | the same procedure shows up in three or more sessions or PRs                 | a skill for it ("add a migration"), with the steps the repo really uses                                                        |

## AGENTS.md

Short: agents follow everything in it, so each extra line costs every run. One line on what the project is, then:

```markdown
## Commands

- install: `pnpm install`
- dev: `pnpm dev`
- build: `pnpm build`
- test: `pnpm test`
- test_file: `pnpm vitest run {file}` (one test file)
- lint: `pnpm lint`
- typecheck: `pnpm tsc --noEmit`
```

Every name appears, the command first and backticked, `n/a` where the repo has none; confirm each against the manifests
before writing it. Then the constraints a reader couldn't find in the code (a service that must run, a generated file
never edited by hand), and a link to `docs/GUARDRAILS.md`. Stay well under 100 lines; cut what the code already says.
