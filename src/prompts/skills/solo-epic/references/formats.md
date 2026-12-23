# Formats

## Roadmap (the epic body)

`roadmap.md`. Filed, it becomes the epic's body, with the `Written by solo-epic:` line in place of its `#` heading.

````markdown
# <Product/initiative name>

<one-paragraph goal>

## Problem

<Who has it, and what they do about it today.>

- <evidence> — sourced: <link or `file:line`> | belief | unknown

## Success criteria

- <measure>: <today's number, or unknown> → <target> by <when>, read from <where>

## Non-goals

- ...

## Assumptions

1. <assumption> — default: <value>. If wrong: <F2, F5>

## Core flow

1. <what the user knows and does> → <what they get>. If it fails: <how they recover>
2. ...

## Approach

<chosen approach>. Alternatives considered: <one line each, with what ruled it out>.

### Costly to reverse

- **<short name>:** <decision>, because <reason>. Revisit if <what would change it>. Recorded by F1

Likeliest change of direction: <what>. It would cost <what has to be redone>.

## Features

### F1: <outcome-oriented title>

<one-line outcome>. Serves: flow step <n>, <success criterion>. Data: <entities it creates, changes or reads>. Work
item: F1 (its ticket once filed)

**Depends on:** [] | [F2, F3] **Effort:** S|M|L **Risk:** low|standard

## Data model

```mermaid
erDiagram
  USER ||--o{ SCHEDULE : owns
```

### Schedule — created by F1

| Field   | Type | Constraints  |
| ------- | ---- | ------------ |
| id      | uuid | pk           |
| user_id | uuid | fk → User.id |

### User — existing, changed by F2

| Field    | Type | Constraints           |
| -------- | ---- | --------------------- |
| timezone | text | not null, default UTC |

## Sequencing

| Wave | Features |
| ---- | -------- |
| 1    | F1, F2   |
| 2    | F3       |

MVP line: through wave <n>.

Checkpoint: read <number> <when>. <result> → continue; <result> → change direction.

## Risks

- <risk> — <mitigation or trigger to revisit>

## Out of scope

- ...

## Open questions

- ...
````

## Work item

One per feature, `F<n>`. It is the ticket body when filed, and the scope `/solo-plan` plans from.

````markdown
# F<n>: <short, specific, outcome-oriented title>

## User story

As a <type of user>, I want <capability> so that <benefit>.

<1-2 sentences: the problem this solves and who is affected — the problem, not the solution.>

## Context

<Why now: the success criterion or business goal it serves, customer requests, metrics, related work. Link evidence —
the roadmap, `file:line`, issues — instead of pasting it.>

## Direction

Decided in the roadmap (the epic, once filed). A different choice is a decision to raise at the spec gate.

- Flow step <n>: <what the user knows, does and gets here>
- **<short name>:** <the decision, and what it means for this feature>
- Records in `docs/ARCHITECTURE.md`: **<short name>**, its reason and when to revisit it

## Data model

Defined in the roadmap's Data model (the epic's, once filed). This feature:

- creates `Schedule` (id, user_id, run_at)
- changes `User`: adds `timezone`
- reads `Greeting`

A different shape from the roadmap's is a design decision to raise at the spec gate.

## Screens

<Only when the epic has a wireframe: the screens this feature builds or changes.> A gray sketch of what each holds and
in which order; `[[ ]]` is the main action. Colors, type and final copy are open.

```text
<the text of each of its screens from the wireframe, without the notes>
```

## Proposed solution

<Optional. High-level expected behavior; a suggestion unless the design is already decided.>

```mermaid
flowchart LR
  A[...] --> B[...]
```

## Acceptance criteria

- [ ] Given <state>, when <action>, then <observable result>.
- [ ] <other testable condition, thresholds as numbers>

## Out of scope

- ...

## Dependencies, risks and open questions

Blocked by F<m>

- Risk: ...
- Open question: <the question> · <who answers it> · blocks starting: yes|no
````

For an `existing` entity, the roadmap's table lists only the fields being added or changed. Write "None: no persisted
data." under the roadmap's Data model when nothing is stored, and drop the Data lines then.

A work item's Data model section names entities and fields only (the tables stay in the roadmap) and states what the
feature touches, not instructions. Omit the whole section when the feature touches no data.

One `Blocked by F<m>` line per `Depends on:` entry (none when `[]`); filing rewrites each to the tracker's reference.
Omit the mermaid block when no diagram helps; apart from Direction and Data model, an empty section says "None."

A work item's Direction names only the flow steps and decisions the feature touches, each stated so it reads without the
epic open. The Records line goes only in the feature the roadmap names. Omit a line that doesn't apply, and the section
when none does. "None." under Costly to reverse means the approach makes no such decision.
