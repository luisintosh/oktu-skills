# Changing a roadmap

A roadmap changes because something was learned: a new market or user need, a checkpoint's result, a constraint. Start
from that, not from the edit it suggests; when the user gave no reason, ask for it in the first round. Weigh it like any
other evidence (`sourced`, `belief` or `unknown`). Staying the course is a valid recommendation.

1. **See where things stand.** Read the epic and its tickets, and sort each feature by what exists, not only by its
   ticket's status:
   - **shipped**: its work is merged;
   - **in progress**: it has a branch, an open pull request or an assignee, or its ticket says it's started;
   - **not started**: none of these.

   Show, per success criterion, whether what's shipped covers it.

2. **Find what it changes.** Name the evidence, assumption, criterion or decision it contradicts, follow the links from
   there to the features that rely on it, and go back to the earliest step it touches:
   - the users, the problem, the goal, the core flow or a costly-to-reverse decision → step 3, and every stop from
     there;
   - the features, their order or the data model → step 6, and the last two stops;
   - only a work item's detail → step 10, and the last stop.

   From there run the steps as written, with what's shipped as existing code, and ask only about what changed. An epic
   with wireframes gets only the screens the change touches redrawn, from the text in its tickets.

3. **Show the change, not the whole document again:** before and after for each part that moves, what the switch costs
   (shipped work it strands, decisions it reverses), and one row per affected feature:

   | Feature | State | What happens | Why |
   | ------- | ----- | ------------ | --- |
   - **Shipped** → keep it, or add a feature that removes it and migrates its data.
   - **In progress** → the user's decision, numbered, with your recommendation: finish as is, change, or stop.
   - **Not started** → keep, edit or close; new work is a new feature.

   A reversed decision gets a feature that migrates away from it and updates its record in the repo.

4. **Update the tracker** once the user approves, the epic first. Edit and close the tickets as the rows say, a closed
   one with its reason in a line, and file new ones as [filing.md](filing.md) says. An in-progress ticket that changes
   or stops also gets a comment for whoever is on it: what changed, why, and what it means for the work already done.
   Their branch and pull request stay theirs. With no tracker, the revised roadmap and items in the conversation are the
   record.

Feature ids are never reused: a dropped one leaves a gap and a new one takes the next number. An in-progress ticket
keeps its title, since its branch and task file are named after it. The epic still reads as the current plan: the
direction left behind is one line among the alternatives, with the evidence that ruled it out, so nobody proposes it
again blind.
