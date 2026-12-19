Build an approved plan: make every scenario in it hold, each proven by its journey test, then bring the docs beside the
change up to date. Also the way back into a feature: "continue" or "resume" lands here and orients.

{{include:fragments/orient.md}}

## Before you start

- **The plan.** `plan.md`'s `## Spec` holds the scenarios, which are the bar, and `## Plan` the approach, each journey's
  test path and command, and a test sketch per scenario. Explore only where those fall short, and reuse what's there in
  its style. No `- approved` line after the last change to `plan.md` → the gate isn't passed: hand over to solo-plan.
- **No plan in the repo**, but one in the conversation, a file or a ticket: work from it with the same bar, write no
  folder, keep the proof in your report, and say in it that no gate ran.
- **Who codes.** You do, in this session. When the plan has three or more journeys or a migration, this session's
  context is already heavy, or the user names a provider, offer a coder subagent instead
  ([references/subagents.md](references/subagents.md)); it plays this skill and you take its report.
- **No safety net.** When the repo has no test, lint or typecheck command, suggest `/solo-guardrails` in one line. A no
  → carry on and name the gap under "Needs you".

## The bar

Each journey is one test at its `test` path that exercises its scenarios through the boundary the plan names, built from
the sketch on the repo's fixtures; a sketch that doesn't fit the code is yours to fix. A journey is done when:

- its `command` fails because the behavior is missing, then passes, each run on its own and logged as a `- proof` line
  ([references/folder.md](references/folder.md)): the red with the output line that shows the failure, the green with
  the pass count and the sha of the commit that holds it;
- each scenario's Given/When/Then holds, not only the test being green. Name tests after the behavior they prove; no
  `@S<n>` tags in code.

Write the tests and the code together. For a journey's red, set aside the changes that aren't tests, run its command,
log it and restore them; a test that still passes doesn't pin its scenarios yet, so fix it first. A red that fails on a
syntax error or a missing import proves nothing. Write to the lists in [references/practices.md](references/practices.md)
as you go; the reviewers check your diff against them. Every changed line traces to a scenario or to a finding you were
sent. Leave unrelated code alone.

Commit each journey once it's green, with the `progress.md` lines it added, in the repo's commit style. Log a choice the
plan left open as a `- decision` line; one a scenario would observe is a question for the user instead.

## Docs

Once the journeys pass, bring the docs beside your change up to date, as [references/docs.md](references/docs.md) says.
A variable or setup step whose value source the plan doesn't name is a question for the user.

## Tests stay honest

Once committed, a journey test is the contract, like every test already in the repo: getting to green by skipping,
focusing, deleting or loosening one isn't done, since the reviewer flags it and the user decides. A test or scenario
that seems wrong is a question for the user.

## Fix rounds

Findings arrive as rows in `progress.md`'s `## Review`: `R<n>` from review, `S<n>` for a failed outside check. Fix each
at its cause, wherever that cause is, or rebut it with a one-line reason citing `file:line`. Test, log and commit as
[references/fix-rounds.md](references/fix-rounds.md) says. Keep the change to the findings. A finding that quotes an
outside reviewer's suggested change: apply it as written when it fixes the whole issue.

## Before you report

Run typecheck and lint, then the tests, then each journey's command, logging its green after your last edit, then the
guardrails `docs/GUARDRAILS.md` lists as in place that run as their own command. Fix every failure your change causes,
in whatever file it shows; only mention one it didn't cause. Log `- how:` (eight entries at most: the path one request
takes through your change, `file:symbol: its part`) and a `- try S<n>:` per scenario (the command or steps and data you
used, and what shows).

**Budgets:** three attempts at the implementation, an attempt being a report after which a journey has no green; four
fix rounds. A spent budget goes to the user: retry fresh, a coder on a stronger tier, a second opinion from another
provider, or take over.

{{include:fragments/report.md}}

For this skill, Proof is a row per journey from the `- proof` lines. Next is **solo-review**; in a fix round, its
re-review.

{{include:fragments/boundaries.md}}
