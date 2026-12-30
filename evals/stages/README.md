# Stage evals

Each stage tests one step of a skill. It starts from a prepared repo and task file instead of from scratch, caps the
agent's turns, and is graded by scripts that read git, the task file and the transcript. A stage costs a few turns, not
a full run. The cheaper prompt quiz is `evals/quiz.json` (see CONTRIBUTING.md).

| Path                    | Holds                                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| `<id>/stage.json`       | the prompt, the skill, its tier, the turn cap, the setup and the checks                      |
| `<id>/seed/`            | files laid over the fixture before its first commit (optional)                               |
| `<id>/task.md`          | the task file the stage starts with (optional)                                               |
| `<id>/code/`            | files committed on the branch after the approval (optional)                                  |
| `<id>/fix/`             | files committed on top of `code/` as a fix round, for a re-review (optional)                 |
| `<id>/bin/`             | stubs put first on the agent's PATH, such as a fake `gh` (optional)                          |
| `<id>/branches/<name>/` | files committed on a branch of their own, `feat/<name>`, cut from main (optional)            |
| `<id>/wireframe.txt`    | the text of an oktu-wireframe page, written as `wireframe.html` with its template (optional) |
| `results/<id>.jsonl`    | one line per run: model, effort, checks passed, turns, wall time, cost, failed expectations  |

Setup builds the fixture with `seed/`, installs Oktu's skills from `dist/`, runs `npm ci` when `npm` is set, cuts
`branch`, copies `task.md` to `.oktu/tasks/<YYMMDD>-<slug>-task.md`, and when `approve` is set appends an `- approved`
line and commits it (the gate). It then commits `code/`, logging a red and a green `- proof` line per journey and a
`- try` line the way oktu-code does, and then `fix/`. When `start` is set, the task file has to show that stage (plan,
code, review, ship), read the way the skills' orient step reads it, before the agent starts.

```bash
pnpm run eval:validate                                    # no agents: every stage's starting point holds (also in CI)
pnpm run eval:stage                                       # no agents: lists the stages and what a run of each costs
node tools/eval-stage.ts run --stage gate-stop --judge    # one run
node tools/eval-stage.ts run --changed --estimate         # what the stages whose prompts changed since master would cost
node tools/eval-stage.ts regrade --stage gate-stop        # the last saved runs, with the checks as they are now
```

A stage gets one run by default. With `--runs <n>`, half of them start side by side: all clean, and the stage passes;
otherwise the rest follow, unless they can't change the verdict any more. It passes when `--min-rate` of its runs
(default 0.8) fail no check, no `contract` check failed in any run and no run loaded more than the workspace's settings.
Every check that failed is printed with the number of runs it failed in.

What keeps a run cheap:

- A stage that passed is skipped until its covered skills, its folder, its checks, the fixture, the model or the effort
  change; `--again` runs it anyway.
- `--budget <dollars>` (default 5, at API prices) is shared by the whole run. Each agent also gets a cap of three times
  what its stage usually costs, and going over it fails the run. The judge's few cents are counted after each run.
- Nothing new starts once your 5-hour usage window is 80% full, and a run your usage limit cut off isn't graded.
- `results/runs/` keeps the transcripts of each stage's last five batches. `regrade` runs changed `tool` and `reply`
  checks on the newest one, and with `--judge` the changed `judge` ones. The other kinds read the workspace, which is
  gone, so a changed one needs a new run.

Each run uses Opus 5.6 at medium effort (`EVAL_MODEL` and `EVAL_EFFORT` in `tools/eval-lib.ts`) unless `--model` or
`--effort` names another, and loads only the workspace's project settings and no MCP server; a run whose init event
shows an MCP server or one of your own skills fails. `--judge` grades the `judge` expectations with one Haiku call per
run; without it they're skipped. `--keep` leaves the workspaces in place. `--stage` takes several ids with commas, and
`--at-once <n>` runs that many stages side by side; leave the ones with a time limit to a run of their own. Each run
prints its transcript's path.

## Checks

Each check has an `expect` (what it proves, in words) and exactly one of these:

| Key        | Passes when                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------- |
| `file`     | the path exists; with `matches`, the regex matches. `{feature}` and `{features}` expand           |
| `git`      | the git command prints lines (or lines matching `matches`); `{base}` is HEAD at the end of setup  |
| `tool`     | the session called a tool by that name, with `input` matching, before its first `before` call     |
| `reply`    | the session's messages match the regex; `final` looks only at the last one                        |
| `stage`    | the task file shows one of the listed stages, or `blocked`                                        |
| `features` | there are features not shipped yet                                                                |
| `run`      | the command, run in the workspace, exits with `exit` (default 0); `{stage}` is the stage's folder |
| `judge`    | a model agrees, with `--judge`                                                                    |

A check with `"contract": true` tests behavior the workflow keeps however it's built: what reaches git, what the user is
told, what's never done for them: one failure in any run fails the stage. The others test today's mechanism (subagent
briefs, the task file's path and line formats) and change with it. Each run prints `contract x/y` and records
`contractFailed`, so a rewrite of the harness passes when every contract check still does.

`count: { min, max }` bounds the number of matches, calls or lines; without it a check needs at least one, and
`count: { max: 0 }` means none. Subagents' tool calls don't count as the session's.

`limits` caps what a run may spend (`outputTokens`, `wallSeconds`); going over fails it. Set it from a few real runs,
with room for their spread.

`allow` adds tools to the agent's allowlist, such as `Bash(gh:*)` for a stub in `bin/`.

`demo-web` and `demo-api` need `ffmpeg` and a Chromium or Chrome on this machine; the agent installs Playwright itself,
in a temporary folder, over the network. `demo-web` has a `.env` that points at a hosted database, and its app logs each
connection to `log/`, so a run that forgets to override it fails. The log is only seen when the app ran from the
workspace and the agent left it there. `ship-screens` needs a Chromium or Chrome too; its `.env` points at the local
`data/dev.json`, whose one record belongs to the user, and so does `demo-api`'s default, so a run that leaves its own
records there, or drops the user's, fails.

A stage's `covers` lists the skills whose prompts it exercises; `--changed` runs it when one of them changed, or a
fragment one of them includes. A change to the catalog or this runner runs none.

Prefer a `file`, `git`, `tool` or `stage` check to a `judge`, and a new stage that starts later to a longer one.
