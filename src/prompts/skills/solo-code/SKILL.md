Build an approved plan: make every scenario in it hold, each proven by its journey test, then bring the docs beside the
change up to date. Every fix a review or a PR comment asks for is yours too. Also the way back into a feature in
`docs/features/`: "continue" lands here and orients.

**Started with a brief** (you are the coder subagent): ask no one, start no subagents, and leave your changes and proof
lines uncommitted for the session to commit. Your reply is the report without Next; a question for the user goes in it,
and you stop there.

**Arriving without a handover** from the previous skill in this session (a "continue", a new session): orient first, as
[references/orient.md](references/orient.md) says.

## Before you start

- **The plan.** `plan.md`'s `## Spec` holds the scenarios, which are the bar, and `## Plan` the approach, each journey's
  test path and command, and a test sketch per scenario. Explore only where those fall short.
- **No plan in the repo**, but one in the conversation, a file or a ticket: work from it with the same bar, write no
  folder, keep the proof in your report, and say in it that no gate ran.
- **Who codes:** the `- coder` line the gate logged. A coder subagent is started as
  [references/subagents.md](references/subagents.md) says.
- **The plan has to change** (a scenario that can't hold, a better approach): load solo-plan to reopen the gate; don't
  edit `plan.md` yourself. A journey whose scenarios changed needs a new red and green.

## The bar

Each journey is one test at its `test` path that exercises its scenarios through the boundary the plan names, built from
the sketch on the repo's fixtures; a sketch that doesn't fit the code is yours to fix. A journey is done when:

- its `command` fails because the behavior is missing, then passes, each run on its own and logged:
  `- proof J1 red · exit <code> · <the failure line>`, then `- proof J1 green · <pass count>`;
- each scenario's Given/When/Then holds, not only the test being green. Name tests after the behavior they prove; no
  `@S<n>` tags in code.

Write the tests and the code together. For a journey's red, take out the behavior (keep stubs so the test loads), run
its command, log it and restore the code; the red fails on an assertion, not a syntax error or a missing import. A test
that still passes doesn't pin its scenarios yet, so fix it first. Write to the lists in
[references/practices.md](references/practices.md) as you go; the reviewers check your diff against them. Every changed
line traces to a scenario or to a finding you were sent.

Commit each journey once it's green, with the `progress.md` lines it added
([references/folder.md](references/folder.md)), in the repo's commit style. Log a choice the plan left open as a
`- decision` line; one a scenario would observe is a question for the user instead.

## Docs

Once the journeys pass, bring the docs beside your change up to date, as [references/docs.md](references/docs.md) says.
A variable or setup step whose value source the plan doesn't name is a question for the user.

## Tests stay honest

Once committed, a journey test is the contract, like every test already in the repo: getting to green by skipping,
focusing, deleting or loosening one isn't done. A test or scenario that seems wrong is a question for the user.

## Fix rounds

Findings are the open rows in `progress.md`'s `## Review` (`R<n>`) and the `fail` rows in `## QA` (`S<n>`). Fix each at
its cause, wherever that cause is, or rebut it with a one-line reason citing `file:line`. Test, log and commit as
[references/fix-rounds.md](references/fix-rounds.md) says.

## Before you report

Run typecheck and lint, then the tests (in a fix round, the ones fix-rounds.md names), then each journey's command,
logging its green after your last edit, then the guardrails `docs/GUARDRAILS.md` lists as in place that run as their own
command. Fix every failure your change causes, in whatever file it shows; only mention one it didn't cause. Log a
`- try S<n>:` per scenario (the command or steps and data you used, and what shows). Commit the docs and these lines:
hand over a clean tree.

**Budget:** three attempts at the implementation, an attempt being a report after which a journey has no green, logged
as `- attempt <n>: <why>`; fix rounds have theirs in solo-review. A spent budget goes to the user: retry fresh, a coder
on a stronger tier, a second opinion from another provider, or take over.

{{include:fragments/report.md}}

Your own sections: **What changed** (`path`: its part), **Proof** (a row per journey: scenarios, the line it failed on
without the code, tests passing), **Decisions I made**. Next is **solo-review**.

{{include:fragments/boundaries.md}}
