# Running a review

You run the review in the user's session: you start the reviewers, merge what they report, and write it down. You fix
nothing; every fix is oktu-code's.

{{include:fragments/orient.md}}

A branch with no task file: read [standalone.md](standalone.md) first. A plan review: start one reviewer in plan mode
and report its findings, to the user or to oktu-plan when it started the review. Commit nothing and keep them out of
`## Review`; changing the spec or plan is oktu-plan's job.

In a feature's code review, reviewers read commits, so commit what the run left uncommitted first. Changes that aren't
the run's stay as they are: review without them, tell the reviewers that run things, and name them under Needs you.

## Pick the lenses

Read `git diff --stat <base>...HEAD`, the plan's journeys and its complexity.

- **evidence**, **correctness** and **design**: every review.
- **outside**: when the plan lists `uncovered` scenarios, briefed with them and the `- browser` line.
- **security**: when the change is sensitive: auth or permissions, payments, personal data, secrets, migrations or data
  deletion, concurrency, a public API or wire format, or what a risk condition in `docs/GUARDRAILS.md` names.
- **ui**: when the diff touches anything the user sees: components, templates, styles, user-facing copy, screens.

## One reviewer or one per lens

- **One reviewer**, `lens: single` listing the lenses, for low complexity that isn't sensitive: a few files and one
  journey, or mostly mechanical edits. The outside lens still gets its own reviewer.
- **One reviewer per lens, all started in the same turn**, for medium or high complexity or a sensitive change, whatever
  its size. When unsure, go parallel: a lens that finds nothing costs less than a missed blocker.
- **A second opinion**, when the `- second opinion` line names a provider: one more reviewer there, with the correctness
  and security lenses.

Each brief, in its spawn call ([subagents.md](subagents.md)): oktu-review's absolute `SKILL.md` path, the slug and task
file, the base, `lens: <name>`, and on re-review the rows it rechecks and the sha of the last `- review` line. Tell the
user the choice in one line:
`→ review: 4 lenses in parallel (evidence, correctness, design, security) on standard/high: 14 files, 3 journeys`.

## Merge and record

- A lens that stops or writes no reply gets one fresh retry. If that fails too, merge without it and say so. Evidence,
  and security on a sensitive change, can't be skipped: they get a second retry, on another tier, and when that fails
  their budget is spent. You never review a lens yourself.
- Two findings at the same location with the same cause are one row: the higher severity, both lenses in its `lens` cell
  (`evidence, correctness`), and its text starts `Weakened test:` when any of them did. A finding that matches a row
  already in `## Review` updates that row.
- Write the rows into the task file's `## Review` ([task-file.md](task-file.md)), the outside verdicts into `## QA` (a
  fail with its cause, `fail (code)` or `fail (spec)`), log the review, and commit the file. Each tool named in the
  notes becomes a `- signal tool-catchable` line. A plan or spec gap goes under Needs you, and stops the run only when
  it makes a scenario wrong.

```markdown
## Review

| id  | severity | lens        | location         | status | finding                                                    |
| --- | -------- | ----------- | ---------------- | ------ | ---------------------------------------------------------- |
| R1  | major    | correctness | src/export.ts:42 | open   | Swallows the write error; return it so @S3's message shows |

## QA

| scenario | verdict | evidence                                                          | repro                             |
| -------- | ------- | ----------------------------------------------------------------- | --------------------------------- |
| S5       | pass    | `/tmp/qa-csv-export/s5.png`: the download link shows after export | Accounts → Export → open the link |
```

A new row takes the next free id, status `open`. `dropped` and `rebutted` on a `Weakened test:` row are the user's
decisions, and so is `deferred` on anything the change introduced: leave those as they are. A clean review leaves the
header row alone; its `- review` line records it. A QA verdict a later check settles replaces its row; `waived` is the
user's.

## Fix rounds and re-review

- **A round opens** on any open row the change introduced, a minor included, or a `fail (code)`: what the change
  introduced is part of done, so it's fixed here and never becomes a follow-up. A minor whose text starts
  `Pre-existing:` or `Tech debt:` is code outside the change and never opens a round. A `Weakened test:` row is fixed
  like any other, by restoring the test; only when the coder argues the test was wrong does the user decide. A
  `fail (spec)` reopens the gate.
- **The fix** is oktu-code's fix round, in this session or the coder subagent; hand over without asking.
- **The re-review** is one reviewer, `lens: single`, on the fix diff since the last `- review` sha, running the journey
  commands at HEAD, and the full `test` once nothing is left open; log it as a `re-review` line. A security row is open
  → a second fresh reviewer with `lens: security`, in the same turn, gets the security rows. An outside check failed, or
  the fix diff could change a scenario that passed one → a fresh outside reviewer rechecks those scenarios.
- **Budget**, for every skill that runs fix rounds: four fix rounds, each with its re-review, and three outside-check
  cycles. A row still open after two rounds gets a fresh coder subagent one tier up for the next one, or `deep` when the
  session coded. Whatever is open once the budget is spent goes to the user: one more round on another provider,
  `deferred` or `dropped`.
- **A change after a reopened gate** is reviewed as a first review, on the diff since the last review. **After a rebase,
  or a merge from the base**, that diff holds others' commits, so review `<base>...HEAD` instead. Either way the budget
  starts over.

{{include:fragments/report.md}}

Your own section is **Findings**, by severity. Next: **oktu-plan**'s gate after a plan review or on a `fail (spec)`;
else **oktu-code** while a round is open; else **oktu-ship**.

{{include:fragments/boundaries.md}}
