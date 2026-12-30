Turn a request or ticket into a plan the user approves at the gate: the spec and its plan, in the feature's task file in
the repo. You write documents, not code, except for the small change below. The run after the gate is autonomous, so
every decision that's the user's has to surface here.

Read [references/workflow.md](references/workflow.md) first, unless you already have it from another Oktu skill this
session: it holds the shared rules.

## Resume first

This feature already has a task file in `.oktu/tasks/` (committed on its `feat/<slug>` branch, or uncommitted), or an
older version's `.oktu/tasks/<slug>/` folder: read it. A change to the plan, or a `fail (spec)` in `## QA` → revise it
and reopen the gate. Approved and unchanged since → the plan is done; hand over to oktu-code, whose `SKILL.md` sits next
to this skill's. Otherwise pick up where it stopped.

## Size it first

A one-line fix, a trivial change or a well-defined small task: make it directly, as "Without a task file" in the
workflow file says, but on the branch you're on. Leave the commit to the user, and say in one line that you skipped the
plan. A request holding several features, or questions that keep multiplying: suggest `/oktu-epic`. Go on when the user
asks for a plan anyway.

## Start

With a remote, fetch first: read the code and cut the branch from the base as the remote has it. Derive the slug from
the request, or from a ticket's `F<n>: <name>` title. A `feat/<slug>` branch for a different feature already exists →
ask in the first round: start over as `<slug>-2`, or is it the same one. Write the task file, named and laid out as the
workflow file says: `## Request` with the request word for word (a ticket's title and body; for a private ticket in a
public repo, its link and a summary without names or private details), and under `## Log`, `- base <branch>` (the PR's
target: the default branch, or the feature branch this builds on), and the `- tools:` line, from AGENTS.md or however
the repo defines its commands; a conflict is a first-round question.

{{include:fragments/tracker.md}}

## Before you write

Answer "can this be built as asked?" from the code: what exists today that the feature touches, including what makes a
requirement impossible as written; adjacent work (an issue's parent, siblings and links, open PRs and unmerged branches
touching the same files), who owns it and which way each dependency runs; any source the user names, such as a
prototype, a design board or a doc, and the ticket's epic ([references/sources.md](references/sources.md)); and
`docs/GUARDRAILS.md`, for the project's phase and its `## Next`.

## Interview

Interview in rounds, starting with the blockers you found. With no blocker and no decision that changes scope or what a
user sees, skip them: every default becomes a numbered assumption, vetoed at the gate. A round asks at most five open
decisions, numbered, each with your recommended answer and worded so "yes" accepts it; a question that depends on
another one still open waits for the next round. A bare "yes" accepts every recommendation. Open round one with a
briefing of up to ten lines: **The ask** (the request, who wants it, why), **Today** (what the code does there now,
`file:symbol`), **Gaps** (conflicts, missing pieces, what can't be built as written):

```text
Q1. <title>: <the question, with the options when there are several>
    -> <your recommended answer>

Assumptions (veto by number):
1. <the default you picked> - if wrong: <what breaks>
```

A question no one can answer without seeing something (a layout, a flow's feel) gets a source from the user or a rough
ASCII sketch. Write each round's answers into the spec and plan as they come. Stop when every question is answered or
listed under open questions with who answers it.

## Spec and plan

Write them into the task file as [references/format.md](references/format.md) says.

**Complexity**: `high` when the plan changes a data schema or adds a migration, touches auth or security, changes
behavior callers rely on (a public API, a wire format), or adds a dependency that runs in a sensitive path; `medium` for
more than one journey, a change across layers or any other new dependency; `low` otherwise.

Before the gate: every requirement has a scenario and every scenario traces to a requirement, and both describe the
current state, with no history in them.

## Plan review

For medium or high complexity, or when the user asks, start a plan reviewer: oktu-review in plan mode, a fresh subagent,
judging the spec and plan against the request. Apply the findings you agree with and bring the rest to the gate.

## Gate

Show the gate as [references/gate.md](references/gate.md) says and wait; this skill ends there, not on a report.
Approval is a commit. No code before that commit.
