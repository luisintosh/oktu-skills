# Oktu

**A toolset for developers who ship with AI agents.** Describe a feature, approve one plan, and get back a reviewed,
tested, documented pull request, the way a careful team would work, on [Claude Code](https://code.claude.com),
[Codex](https://developers.openai.com/codex) or [Cursor](https://cursor.com). It starts with eleven skills, each owning
one job: use one when you need it, or let them hand off to each other and run the whole workflow.

[![Claude Code](https://img.shields.io/badge/Claude_Code-supported-d97757)](https://code.claude.com)
[![Codex](https://img.shields.io/badge/Codex-supported-10a37f)](https://developers.openai.com/codex)
[![Cursor](https://img.shields.io/badge/Cursor-supported-111111)](https://cursor.com)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache_2.0-blue)](LICENSE)

```bash
npx skills add luisintosh/oktu-skills          # -g for every repo
```

Then just ask for the work. The right skill loads on its own:

```text
Let's work on LIN-142: CSV export for reports
```

> I built Oktu for my own work; it's the workflow I use every day to ship features with AI agents. —
> [Luis Mendieta](https://github.com/luisintosh)

## Why

Ask one agent to "build feature X" and it guesses at the scope, writes tests that pass by construction, reviews its own
work, and loses the thread when its context fills up. Oktu gives top models what they can't give themselves:

|                                               | One agent | Plan mode (`/plan`) | Oktu                                          |
| --------------------------------------------- | --------- | ------------------- | --------------------------------------------- |
| Plan you approve before code                  | no        | a plan              | requirements + acceptance scenarios + plan    |
| Tests seen failing first                      | no        | no                  | yes, each run logged, checked by the reviewer |
| Review by an agent that didn't write the code | no        | no                  | yes, fresh context, by lens                   |
| Guardrails that grow with the project         | no        | no                  | yes, proposed from what each feature taught   |
| Ends in                                       | a diff    | a diff              | a draft PR you review and merge               |

## How it works

```text
oktu-plan ──▶ GATE ──▶ oktu-code ⇄ oktu-review ──▶ oktu-ship ──▶ draft PR
(task file) (you approve) (tests+code) (fresh reviewers)    │ looks back with
                              ▲                             └ oktu-guardrails
                              └── oktu-feedback ◀── your reviewers' comments
```

One session, on the model you picked, does the work. Reviewers always run in fresh subagents and only report, so the
code is never judged by the context that wrote it; every fix goes back to `oktu-code`. Your decisions come first: the
interview (only when something is unclear) and the gate, where you approve the plan. The gate asks only the decisions
that change the scope, what a user sees, your data, security or what callers rely on, each with its options and what
they cost, and lists every other one as decided for you, so you can turn one down by number. What rarely changes between
features (who codes, how a run ends, whether it runs on its own or stops after each stage) lives in
`.oktu/preferences.md` and is never asked. After the gate it decides the details itself, logs each choice and shows them
with a draft PR. It stops only when a scenario can't hold or the scope has to change, before anything irreversible or
outside the repo you didn't approve, over a test it believes is wrong, or when its budget is spent. Once the PR is up,
`oktu-ship`'s report explains the change to you: what's different, the ideas in it, why it's built that way and what
could break. For a new screen or flow, unless you turn it down, `oktu-demo` also records a short video of the feature
working, for you: it stays in a private temporary folder on your machine, not in the PR. A change that shows on a screen
gets before and after screenshots in the PR. Both run on your local dev setup unless you choose otherwise at the gate,
and remove the sample records they create.

| Skill             | Use it when you…                                    | It leaves                                                         |
| ----------------- | --------------------------------------------------- | ----------------------------------------------------------------- |
| `oktu-plan`       | want to work on a ticket or a change with unknowns  | a task file in `.oktu/tasks/`, approved at a gate                 |
| `oktu-code`       | have an approved plan, or want to resume a feature  | tests and code, each test seen failing then passing               |
| `oktu-review`     | want a plan or any branch reviewed                  | findings by severity, from fresh-context reviewers                |
| `oktu-ship`       | are ready to open the PR                            | a PR a reviewer reads in minutes; the plan in `.oktu/tasks/done/` |
| `oktu-feedback`   | got PR comments or a written review                 | fixes you approved, and a reply in every thread                   |
| `oktu-guardrails` | ask about linters, tests, CI or AI-tool rules       | a few guardrails, picked by you, in `docs/GUARDRAILS.md`          |
| `oktu-wireframe`  | want to see a screen or a flow before building it   | gray wireframes to compare, on one page in your browser           |
| `oktu-explain`    | want to understand a domain, a codebase or a change | a guided explanation in the chat; no files                        |
| `oktu-demo`       | want to show finished work: a page, an API, a CLI   | a short video, on your local setup with sample data               |
| `oktu-epic`       | plan an epic or roadmap, or change its direction    | an epic with one ready-to-assign ticket per feature               |
| `oktu-status`     | ask what's in flight or what waits for you          | a board of every feature in progress; it changes nothing          |

### The task file

While a feature is built, its state lives in your repo and nowhere else, in one file,
`.oktu/tasks/<YYMMDD>-<ticket id>-<slug>-task.md` (such as `261228-LIN-142-csv-export-task.md`, dated the day it
starts): the request, the spec (its `@S1`, `@S2`… scenarios and complexity), the plan (its **journeys**, each one test
file proving a group of scenarios), a log of approvals, test runs, reviews and fix rounds, and the findings. A folder
from an older version, with a `plan.md` and a `progress.md`, is joined into one when a skill next picks it up. It's
committed at each milestone, so any session can pick the feature up again. The feature's last commit moves it to
`.oktu/tasks/done/`, under the same name, so your repo keeps the plan and progress of every feature you shipped. The PR
description stands on its own: the problem, the scenarios and the decisions.

### Quality gates, without a CLI

1. **Gate.** You approve the plan. Approval is the commit that adds the task file; no code comes before it, and a later
   change to the spec or plan reopens the gate.
2. **Tests that can fail.** Each journey's test is run with the code set aside and must fail on an assertion, then pass;
   both runs are logged.
3. **Fresh review.** Reviewers run the tests themselves, check that each logged failure is real, that no test got
   looser, and that the gate held, then read the diff through lenses: correctness, security, design, UI, plus outside
   checks for scenarios no test reaches. A large or sensitive change gets one reviewer per lens, in parallel. What the
   change introduced is fixed before shipping, in budgeted fix rounds. Debt in the files it touched gets a small,
   separate `refactor:` commit.
4. **Ship checklist.** `oktu-ship` refuses to publish until the tree is clean, the review is current and settled, and QA
   is settled.

### Models

You pick the session's model; Oktu never pins one. Subagents get a tier (`fast`, `standard`, `deep`) from the plan's
complexity, mapped to your tool's current models, and the gate tells you when a stronger session model pays off. The
coder can run in a subagent too, on the same tool or another provider (Codex, Gemini, Cursor, any agent CLI), and a
high-complexity diff can get a second-opinion reviewer from another model family.

### Guardrails that grow with the project

`oktu-guardrails` looks back at each feature before its PR goes out and proposes at most two guardrails: what the
feature gave evidence for ("this null crash: `strictNullChecks` catches it"), or a basic check your project's phase is
missing. The next feature's gate offers the first one. Asked for a full audit, it reads the project's phase (prototype,
building, deploying, released, operating) and gives every guardrail a verdict: in place, next, later, not needed,
declined or retire. It covers static analysis and tests, deploy and release checks, runtime signals, and the AI-tool
layer (AGENTS.md, path rules, hooks, permissions, project skills). It proposes three at a time, adds strict checks on
new code first and tightens step by step, and records everything in `docs/GUARDRAILS.md`.

## How it's built

```mermaid
flowchart LR
  src["catalog.yaml + prompts<br/>one source"] --> build["build"]
  build --> skills["11 skills, Markdown only<br/>npx skills add"]
  evals["prompt quiz + stage evals"] -.->|every prompt change| src
```

- **Markdown only.** The skills bundle no script your agent runs: what you install is what you can read. The one page
  `oktu-wireframe` copies, `references/template.md`, is HTML that runs only in your browser.
- **Prompts are tested like software.** A quiz of decision scenarios and routing queries runs after every prompt change,
  and stage evals run real workflow steps headless, graded by scripts on what reached git.
- **Lean.** Each skill has a word budget enforced in CI, and detail loads only when a step needs it.

Source, evals and build: [`src/`](src), [`evals/`](evals) and [`tools/`](tools), with the contributor guide in
[CONTRIBUTING.md](CONTRIBUTING.md).

## FAQ

**What lands in my repo?** The feature's code, tests and docs; `.oktu/preferences.md`, once you approve a first plan;
its task file, in `.oktu/tasks/` while it's built and in `.oktu/tasks/done/` once shipped; and `docs/GUARDRAILS.md`,
linked from your AGENTS.md, once `oktu-ship` or `oktu-guardrails` has a guardrail to propose. On GitHub, a line in
`.gitattributes` collapses `.oktu/tasks/done/` in reviews. The task file holds your request word for word, or a link and
a summary when a private ticket meets a public repo.

**Do I need GitHub, or a remote at all?** No. Any forge or tracker your tool can reach works (`gh`, `glab`, or an MCP
server for GitLab, Jira, Linear…). With no remote, `oktu-ship` leaves a branch ready to merge locally and keeps the PR
description in the last commit's message.

**How do I resume?** Ask to continue the feature. Any session can: the state is in the task file. A run that stops for
you with nobody there logs its question in it and pushes the branch, and `/oktu-status` lists every feature waiting for
you.

**Can it merge or push to main?** No. It opens a draft PR and marks it ready when you say so; use branch protection as
the backstop.

**Upgrading from v8?** The project was called solodev, and its skills `solo-*`. v9 has no commander, no shadow and no
CLI. `/solo-task` is gone: start with `/oktu-plan`, or just describe the work. `solo-verify` is a lens of `oktu-review`,
and `/gen-docs` is part of `/oktu-guardrails`. Add the new skills, remove the old ones and the files v8 wrote:

```bash
npx skills add luisintosh/oktu-skills
npx skills remove solo-task solo-plan solo-code solo-review solo-verify solo-epic gen-docs
rm -f .claude/agents/shadow-coder.md .cursor/agents/shadow-coder.md .codex/agents/shadow-coder.toml
rm -rf ~/.agents/solodev     # v8's feature folders, outside your repos
```

Add `-g` to the `npx` commands, and use `~/.claude/agents` and friends, if you installed globally. Finish a v8 feature
before upgrading, or copy its `spec.md` into `.oktu/tasks/<YYMMDD>-<slug>-task.md` and start again at `/oktu-plan`.

**Requirements:** Git and one coding tool you're logged in to. Optional: a browser tool for UI checks, such as your
coding tool's built-in browser, Chrome DevTools MCP or [playwright-cli](https://github.com/microsoft/playwright-cli);
[rtk](https://github.com/rtk-ai/rtk) for quieter command output. `oktu-demo` records with
[Playwright](https://playwright.dev), which it installs in a temporary folder outside your repo when needed, and is
quicker and makes smaller files when [ffmpeg](https://ffmpeg.org) is installed.

To use playwright-cli, install its skills too, so your coding tool knows its commands:

```bash
npm install -g @playwright/cli@latest
playwright-cli install --skills --global          # Claude Code
playwright-cli install --skills=agents --global   # Codex, Cursor and others
```
