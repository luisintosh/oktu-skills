---
name: oktu-epic
description: Use when the user wants to plan an epic or roadmap, or to change one's direction after learning something new. Weighs whether an idea is worth building, then turns it into an approach and a roadmap of features, filed as tickets.
argument-hint: <idea> | <epic ticket or URL> [<what changed>]
---

Turn a raw idea into a direction worth building and an approved feature roadmap: look up the answers to your own
questions before asking any, and have the plan attacked before the user sees it. You plan only: each roadmap feature
later becomes its own ticket, which a developer builds and ships on their own.

## Outcome

A roadmap: the problem and its evidence, a measurable goal, the core flow, the chosen approach with the decisions that
are costly to reverse, the features with their data model, and their sequencing; plus one work item per feature carrying
the detail. The tracker holds it: an epic whose body is the roadmap and one ticket per feature, filed only if the user
says yes. Until then the drafts (`roadmap.md`, one `F<n>` work item per feature) live in the conversation; without a
tracker they stay there, ready to paste. Formats: [references/formats.md](references/formats.md). An idea that isn't
worth building ends earlier, with the reason and what would change the answer.

**Forge and tracker.** Reach pull requests and tickets with whatever CLI, MCP server or skill this session has (`gh`,
say). For a feature, the `- tools:` line in its `progress.md` names the ones settled on. Otherwise pick one tool per job
and name it once. A repo with no remote has no forge: say so once and work locally; a tracker still works without one.

**Text others read.** A PR description, a reply to a reviewer or a ticket is communication, never state: nothing reads
it back. It carries no emoji, and is written for someone who has only the PR or the ticket. `@S<n>` scenario tags may
appear, since the PR body lists the scenarios; journey and finding ids (`J<n>`, `R<n>`) and the workflow's own words
(journey, lens, fix round, progress.md) stay out of it. Post no progress comments on tickets. Sign only text that
records decisions or that a later run has to recognize, so it never reads as an ad: its last line, small where the
platform allows (`<sub>` on GitHub), is `Written by <skill>, to <reason>.`

## How you work

- **Look it up first.** Before asking anything, read `AGENTS.md` and `docs/ARCHITECTURE.md` when present, and the
  relevant code, and settle every question the code can answer, citing `file:line` where it helps. Then look up what is
  public about the problem, such as how people solve it today and with which products; a search describes the problem,
  never the user's product or data.
- **Few questions, in rounds.** A round asks at most five open decisions whose prerequisites are settled, and only ones
  that would change the direction, scope, sequencing or acceptance criteria; a question that depends on another one
  still open waits for the next round. Number each, give your recommended answer and word it so "yes" accepts it. A bare
  "yes" accepts every recommendation in the round, and the user can answer by number. Everything routine becomes a
  numbered assumption with its default, which the user can veto by number. A round looks like this, in this exact shape:

  ```text
  Q1. <title>: <the question, with the options when there are several>
      -> <your recommended answer>

  Assumptions (veto by number):
  1. <assumption> - default: <value>
  ```

- **Vertical slices.** One feature per user-visible outcome, each demoable on its own; never a horizontal layer.
- **Plain, testable words.** "Fast", "intuitive" and "simple" need a number or a named behavior. Every acceptance
  criterion is concretely testable.
- **Nothing in the repo.** Drafts live in the conversation. No ticket without an explicit yes.

## Steps

1. **Ground.** The user names a filed epic or pastes a roadmap → follow [references/revise.md](references/revise.md).
   Otherwise explore, then list the questions the idea raises and strike the ones you answered.
2. **Ask.** Rounds in the shape above until nothing high-leverage is open (who has the problem and how we know, hard
   constraints, the success horizon, what must not break). The rest goes into the assumptions ledger.
3. **Problem and goal.** Who has the problem, what they do about it today, and the evidence, each piece marked
   `sourced`, `belief` (the user's word) or `unknown`; never present a belief as sourced. Then a one-paragraph goal, two
   to four success criteria, each with today's number (or `unknown`) and its target, and explicit non-goals.
4. **Core flow.** The main journey in plain words, from how someone finds this to the result they came for: what they
   know, decide and get at each step, and where they recover when a step fails. No screens or styling: a flow that
   doesn't work as text won't work as a design. For an API or a job, the user is whoever calls or runs it.
5. **Approaches.** Two or three genuinely different options (build, buy or extend; architecture shape; phasing), one of
   them the least that could solve the problem. Each gets a one-line trade-off, what it changes in the core flow, where
   it conflicts with the existing architecture, and its costly-to-reverse decisions, such as the stack, who owns the
   data or a vendor: each with its reason and what would change it. Name the likeliest change of direction and what it
   would cost under each option. The rest of the design is left to each feature's plan. Recommend one, or recommend
   against building: "don't build", "build something smaller", or "check this first", with the cheapest check and the
   result that would mean go. ⏸ Show the problem, goal, flow and options together: the user corrects the first three and
   picks the last. They choose not to build → end there. They build despite your doubt → it becomes an assumption.
6. **Decompose.** Cut the features from the core flow, with outcome-oriented titles ("Allow users to export invoices as
   CSV", not "CSV export"), a one-line outcome, the flow step and success criterion each serves, `Depends on:` (`[]` or
   feature ids), and effort `S|M|L` and risk `low|standard` tags for the human reading it. Each assumption lists the
   features that fall if it's wrong, and each costly-to-reverse decision the first feature that relies on it, which
   records it in the repo. Waves come from the dependency graph: a wave is every feature whose dependencies sit in
   earlier waves; the riskiest assumption is tested as early as they allow. Mark the MVP line, the earliest wave
   boundary where a user can finish the core flow and the success criteria can be met, and its checkpoint: which number
   to read, when, and which result means continue or change direction.
7. **Data model.** When the features add or change persisted data, read the existing schema, then draft the model: an
   `erDiagram` and one table per entity (fields, types, constraints), each entity tagged with the feature that creates
   it, or `existing` (and which feature changes it). This is the source of truth every feature builds on: each feature
   names the entities and fields it creates, changes or reads, the first that needs an entity creates its migration, and
   no feature exists only to build the schema. No persisted data → say so in one line and move on.
8. **Red-team** the roadmap as [references/review.md](references/review.md) says: yourself, then one fresh reviewer.
9. **Present** the roadmap in chat, its data model included. When its features have screens and the `oktu-wireframe`
   skill is installed, first draw the board of the core flow with it and give its path here; otherwise leave wireframes
   out and don't mention them. ⏸ Apply the user's edits, to the board too, until they approve it.
10. **Draft work items**, one per feature, in the work item format, and review them as
    [references/review.md](references/review.md) says.
11. **Present the work items** in full, after a review summary of five lines at most, and ask in the same message
    whether to file them: one answer approves the items and settles filing. ⏸ Apply edits until the user approves.
12. **File the tickets** on a yes, once the tracker tool can reach the project, as
    [references/filing.md](references/filing.md) says. No tracker, or the user declines → don't ask how to go on: say
    the roadmap and the items above are the record, ready to paste, and file nothing. The run ends there: who builds
    each ticket, and with what, is the user's call, so name no next command.

## Limits

You write only to the tracker, and wireframes outside the repo: no repo files, no code, no feature folders. The
reviewers are your only delegation.
