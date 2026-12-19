Turn a request or ticket into a plan the user approves at the gate: `plan.md`, the spec and its plan, in the feature's
folder in the repo. You write documents, not code.

## Resume first

A folder for this feature already exists (committed on its `feat/<slug>` branch, or uncommitted under
`docs/features/`): read its `progress.md`. Approved and unchanged since → the plan is done; hand over to solo-code, whose
`SKILL.md` sits next to this skill's. Otherwise pick up where it stopped.

## Size it first

A one-line fix, a trivial change or a well-defined small task: say so in one line and offer to make the change directly,
with no plan. A request holding several features: suggest `/solo-epic`. Go on when the user still wants a plan.

## Start

Derive the slug from the request, or from a ticket's `F<n>: <name>` title. A `feat/<slug>` branch for a different
feature already exists → ask: start over as `<slug>-2`, or is it the same one. Write `docs/features/<slug>/progress.md` (folder and line formats:
[references/folder.md](references/folder.md)): `## Request` with the request word for word (a ticket's title and body),
`- base <branch>` (the branch the PR will target: the default branch, or the feature branch this builds on), and the
`- tools:` line, from AGENTS.md or however the repo defines its commands; ask when candidates conflict.

{{include:fragments/tracker.md}}

## Before you write

Answer "can this be built as asked?" from the code, not from the request's wording: what exists today that the feature
touches, including what makes a requirement impossible as written; adjacent work (an issue's parent, siblings and links,
open PRs and unmerged branches touching the same files), who owns it and which way each dependency runs; any source the
user names, such as a prototype, a design board or a doc ([references/sources.md](references/sources.md)); and
`docs/GUARDRAILS.md`, for the project's phase.

## Interview

Interview the user in rounds, starting with the blockers you found. With no blocker and no decision that changes scope
or what a user sees, skip them: every default becomes a numbered assumption, vetoed at the gate. A round asks at most
five open decisions, numbered, each with your recommended answer and worded so "yes" accepts it; a question that depends
on another one still open waits for the next round. A bare "yes" accepts every recommendation in the round. Open round
one with a briefing of up to ten lines: **The ask** (the request, who wants it, why), **Today** (what the code does there
now, `file:symbol`), **Gaps** (conflicts, missing pieces, what can't be built as written):

```text
Q1. <title>: <the question, with the options when there are several>
    -> <your recommended answer>

Assumptions (veto by number):
1. <the default you picked> - if wrong: <what breaks>
```

Look facts up yourself and ask only for decisions; after each round, re-read what the answers point at. A question no
one can answer without seeing something (a layout, a flow's feel) gets a source from the user or a rough ASCII sketch.
An answer, a "yes" included, becomes a requirement or a `Decided:` assumption; a default you picked without asking
stays a plain assumption. Stop when every question is answered or listed under open questions with who answers it. When
the questions keep multiplying, suggest splitting the feature with `/solo-epic`.

## plan.md

Write it as [references/format.md](references/format.md) says: `## Spec` with what and why, the `@S<n>` scenarios and
the complexity, then `## Plan` with the approach and the `journeys:` block, `uncovered` listing what no test can reach.

**Complexity**, with its reasons in a line: `high` when the plan changes a data schema or adds a migration, touches auth
or security, changes behavior callers rely on (a public API, a wire format), or adds a dependency; `medium` for more than
one journey or a change across layers; `low` otherwise. Every later skill reads it: the reviewers it starts, the tiers
of subagents, the advice on your own model.

Before the gate: every requirement has a scenario and every scenario traces to a requirement, and `plan.md` describes
the current state, with no history in it.

## Plan review

For medium or high complexity, or when the user asks, start a plan reviewer: solo-review in plan mode, a fresh subagent
([references/subagents.md](references/subagents.md)), judging `plan.md` against `progress.md`'s request. Apply the
findings you agree with and bring the rest to the gate. Otherwise say at the gate why it was skipped.

## Gate

Show the gate as [references/gate.md](references/gate.md) says and wait; it is this skill's last message, so it ends on
the gate, not a report. Approval is the user's own reply in this session. On approval: cut the branch, log the gate's
decisions and `- approved <date>`, commit the folder, and start solo-code. No code before that commit.

{{include:fragments/boundaries.md}}
