Build an approved plan: make every scenario in it hold, each proven by its journey test, then bring the docs beside the
change up to date. Every fix a review or a PR comment asks for is yours too. Also the way back into a feature in
`docs/features/`: "continue" lands here and orients.

**Started with a brief** (you are the coder subagent): ask no one, start no subagents, and leave your changes and proof
lines uncommitted for the session to commit. Your reply is the report without Next; a question that stops the run goes
in it, once everything that doesn't depend on it is done.

**Arriving without a handover** from the previous skill in this session (a "continue", a new session): orient first, as
[references/orient.md](references/orient.md) says.

## Before you start

- **The plan.** `plan.md`'s `## Spec` holds the scenarios, which are the bar (except those under `### Blocked`), and
  `## Plan` the approach, each journey's test path and command, and a test sketch per scenario. Explore only where those
  fall short.
- **No plan in the repo**, but one in the conversation, a file or a ticket: work from it with the same bar, write no
  folder, keep the proof in your report, and say in it that no gate ran.
- **Who codes:** the `- coder` line the gate logged. A coder subagent is started as
  [references/subagents.md](references/subagents.md) says.
- **The gate logged `- guardrails first`**: set those checks up as the branch's first commit, as the applying section of
  solo-guardrails (its `SKILL.md` sits next to this skill's) says, but on this branch, and log a new `- tools:` line
  with their commands.
- **The plan has to change**, because a scenario can't hold or the scope moves: load solo-plan to reopen the gate; don't
  edit `plan.md` yourself. After a new approval, a journey whose scenarios changed needs a new red and green, every
  other one a fresh green, and attempts start over. A better approach to the same scenarios doesn't reopen it: take it
  and log the decision.

## The bar

Each journey is one test at its `test` path that exercises its scenarios through the boundary the plan names, built from
the sketch on the repo's fixtures; a sketch that doesn't fit the code is yours to fix. A journey is done when:

- its `command` fails because the behavior is missing, then passes, each run on its own and logged:
  `- proof J1 red · exit <code> · <the failure line>`, then `- proof J1 green · <pass count>`;
- each scenario's Given/When/Then holds, not only the test being green. Name tests after the behavior they prove; no
  `@S<n>` tags in code.

Write the tests and the code together. For a journey's red, take out the behavior (keep stubs so the test loads), run
its command, log it and restore the code; the red fails on an assertion, not a syntax error or a missing import. A test
that still passes doesn't pin its scenarios yet: fix it. Write to the lists in
[references/practices.md](references/practices.md) as you go; the reviewers check your diff against them. Every changed
line traces to a scenario or to a finding you were sent, except the cleanup below.

Commit each journey once it's green, with the `progress.md` lines it added
([references/folder.md](references/folder.md)), in the repo's commit style. Log each choice the plan left open, such as
a message's wording or a default, as a `- decision` line, with what the user sees. Log a check that failed late or
flaked, or a convention you had to guess, as a `- signal` line.

## Leave the code better

Once every journey is green, look at the files your change already touches for the smells under Design in
[references/practices.md](references/practices.md), and fix the ones worth fixing, within the cleanup limit there.
Behavior stays the same: the same tests pass, unedited. Commit it apart from the feature (`refactor: …`). Nothing worth
it → skip. A coder subagent does this only when asked, once the journeys are committed. A bug that was there before
isn't cleanup: leave it for the reviewers to report.

## Docs

Once the journeys pass, bring the docs beside your change up to date, as [references/docs.md](references/docs.md) says.
A variable whose value source the plan doesn't name is documented as unknown, and goes under Needs you.

## Tests stay honest

Once committed, a journey test is the contract, like every test already in the repo: getting to green by skipping,
focusing, deleting or loosening one isn't done. When one seems wrong, make your case for it in the report and leave it
as it is; the user decides.

## Fix rounds

Findings are the open rows in `progress.md`'s `## Review` (`R<n>`) and the `fail (code)` rows in `## QA` (`S<n>`). Fix
each at its cause, wherever that cause is, or rebut it with a one-line reason citing `file:line`. Test, log and commit
as [references/fix-rounds.md](references/fix-rounds.md) says.

## Before you report

Run typecheck and lint, then the tests (in a fix round, the ones fix-rounds.md names), then each journey's command,
logging its green after your last edit, then the guardrails `docs/GUARDRAILS.md` lists as in place that run as their own
command. Fix every failure your change causes, in whatever file it shows; only mention one it didn't cause. Log a
`- try S<n>:` per scenario (the command or steps and data you used, and what shows). Commit the docs and these lines:
hand over a clean tree.

**Budget:** three attempts at the implementation. An attempt is one approach carried through with a journey still
failing, whoever coded it: log `- attempt <n>: <why>`. Fix rounds have theirs in solo-review. The session gives the
third to a fresh coder subagent, one tier up, or `deep` when it coded the first two
([references/subagents.md](references/subagents.md)). A spent budget goes to the user, with what each attempt showed: a
coder on another provider, a smaller scope, or take over.

{{include:fragments/report.md}}

Your own sections: **What changed** (`path`: its part), **Proof** (a row per journey: scenarios, the line it failed on
without the code, tests passing), **Cleaned up** (the `refactor:` commit, if any), **Decisions I made**. Next is
**solo-review**.

{{include:fragments/boundaries.md}}
