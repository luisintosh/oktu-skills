# Running a review

You run the review in the user's session: you start the reviewers, merge what they report, and write it down. You fix
nothing; every fix is solo-code's.

{{include:fragments/orient.md}}

A branch with no feature folder: read [standalone.md](standalone.md) first. A plan review: start one reviewer in plan
mode and bring its findings back to the user or to solo-plan's gate; they never go into `## Review`. A code review with
changes outside the feature folder that aren't committed: ask the user before reviewing, since reviewers read commits.

## Pick the lenses

Read `git diff --stat <base>..HEAD`, the plan's journeys and its complexity.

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

Each brief, in its spawn call ([subagents.md](subagents.md)): solo-review's absolute `SKILL.md` path, the slug and
folder, the base, `lens: <name>`, and on re-review the rows it rechecks and the sha of the last `- review` line. Tell
the user the choice in one line:
`→ review: 4 lenses in parallel (evidence, correctness, design, security) on standard/high: 14 files, 3 journeys`.

## Merge and record

- A lens that stops or writes no reply starts once more, fresh. If it fails again, merge without it and say so. For
  evidence, or security on a sensitive change, ask the user instead: retry, review that lens yourself, or go on without
  it.
- Two findings at the same location with the same cause are one row: the higher severity, both lenses in its `lens` cell
  (`evidence, correctness`), and its text starts `Weakened test:` when any of them did. A finding that matches a row
  already in `## Review` updates that row.
- Write the rows into `progress.md`'s `## Review` ([folder.md](folder.md)), the outside verdicts into `## QA`, log the
  review, and commit `progress.md`. A plan or spec gap among the notes goes to the user.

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

A new row takes the next free id, status `open`. `deferred` and `dropped` are the user's decisions, and so is `rebutted`
on a `Weakened test:` row: leave those as they are. A clean review leaves the header row alone; its `- review` line
records it. A QA verdict a later check settles replaces its row; `waived` is the user's.

## Fix rounds and re-review

- **A round opens** on any open row the change introduced, a minor included, or a `fail` whose cause is code: what the
  change introduced is part of done, so it's fixed here and never becomes a follow-up. A minor whose text starts
  `Pre-existing:` or `Tech debt:` is code outside the change and never opens a round. A `Weakened test:` row goes
  straight to the user, who picks a fix, `rebutted` or `deferred`. A `fail` whose cause is the spec goes to the user.
- **The fix** is solo-code's fix round, in this session or the coder subagent; hand over without asking.
- **The re-review** is one reviewer, `lens: single`, on the fix diff since the last `- review` sha, running the journey
  commands at HEAD, and the full `test` when the round's checks didn't include it; log it as a `re-review` line. A
  security row is open → a second fresh reviewer with `lens: security`, in the same turn, gets the security rows. A
  failed outside check → a fresh outside reviewer rechecks the scenarios that failed and those the fix diff could
  change.
- **Budget**, for every skill that runs fix rounds: four fix rounds, each with its re-review, and three outside-check
  cycles. A row still open after two rounds goes to the user, and so does whatever is open once the budget is spent:
  another round on a stronger tier, `deferred` or `dropped`.
- **A change after a reopened gate, or a rebase**, is reviewed as a first review, on the diff since the last review,
  with the budget starting over.

{{include:fragments/report.md}}

Your own section is **Findings**, by severity. Next: **solo-code** while a round is open; else **solo-ship**; after a
plan review, back to solo-plan's gate.

{{include:fragments/boundaries.md}}
