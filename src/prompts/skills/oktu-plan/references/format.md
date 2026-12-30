# The spec and the plan

Two sections of the task file, between `## Request` and `## Log`, in this order.

## `## Spec`: what and why, with no implementation choices

- The problem and who has it, in a few lines. In a public repo, nothing private from the ticket goes in this file.
- Requirements, each testable as written. A number, a threshold or a named behavior instead of "fast" or "robust".
- Out of scope, stated.
- `### Assumptions`: numbered. Each states the default you picked and what breaks if it's wrong. One that would change
  scope or visible behavior if wrong is an open question instead. One the user settled starts with `Decided:`.
- `### Open questions`, each tagged `blocker` (the work can't start without it) or `question`, in plain words, with who
  answers it: the user, or a role such as product owner or the owner of a sibling issue. Ask them before the gate; the
  answers become requirements or assumptions. Drop the answered ones.
- `### Acceptance`: Given/When/Then scenarios, each tagged `@S1`, `@S2`, …. Ids are append-only: a removed scenario
  leaves a gap, and a new one takes the next number.
- `### Blocked`, only when a scenario waits on another ticket: per ticket, its id and title, then each scenario it
  holds. This run doesn't build or check those.
- `Complexity: low | medium | high`, with its reasons in a line.

Give each happy path its counterparts where they apply: empty or missing input, permission denied, a duplicate or
concurrent action, an upstream failure, a limit reached. A write whose target can change before it saves (another user
or tab, a job, a change to its parent record) gets a scenario where it changes before the save, which carries the
version or id the client first read, unless the user decides the last write wins. Write scenarios that are observable
from outside the system, through an API, a CLI or the UI, so a test or an outside check can verify them.

## `## Plan`: the approach and the journeys, nothing more

- The approach in a short paragraph, and the alternatives you rejected, one line each with why. Only one viable approach
  → say so in a line.
- Data or API changes, risks, and anything the user has to decide.
- `### Direction`, only when the ticket has one: the epic's decisions this plan follows, and
  `Record: <decision, reason, when to revisit it>` for each one the ticket says to record.
- Dependencies: what this feature waits on, such as an unmerged branch, a sibling issue or an infrastructure change, and
  who owns each.
- `### Setup`: what a human does outside the repo (an API key, a webhook endpoint, a scope, a migration on a hosted
  database), each naming the exact place to do it. `None.` when there is nothing.
- `### Rollout`, when `docs/GUARDRAILS.md` puts the project at `released` or later: the flag it ships behind, how a
  migration rolls back, and what to watch once it's live.
- A fenced YAML block whose first key is `journeys:`, then a bullet list with a one-line test sketch per scenario: what
  to call, the setup and what to assert, never how to build it.

```yaml
journeys:
  - id: J1
    scenarios: [S1, S2]
    test: src/accounts/export.test.ts
    command: pnpm vitest run src/accounts/export.test.ts
uncovered: [S5]
```

- S1: call `exportAccounts(org)` with two accounts; assert two quoted CSV rows.

A journey is one test file that proves a group of scenarios through the public boundary: an exported API, a CLI, an HTTP
handler, a golden file, or an integration or e2e suite already in the repo. Pick the cheapest of those that can fail the
scenario's Then; a unit test of an internal helper doesn't count. A Then about what the client holds or sends fails only
in a component or UI test, the repo's or one the plan adds; without one it's `uncovered`. One journey is the default and
three the most; justify each extra one in a line. `command` runs that one file, built from the `test_file` command. A
new test dependency, such as Playwright, is named in the plan, and approving the gate approves it.

`uncovered` lists scenarios no test can reasonably reach, often a UI path; oktu-review's outside checks exercise them.
Every scenario is claimed: by a journey, as `uncovered`, or under `### Blocked`. Leave out file-by-file steps, reading
lists and done-when lines: the scenarios are the bar.
