# The ship checklist

The review already ran the gate's checks: the evidence lens ran every journey and the project's checks, saw each logged
red was a real failure and no test got looser, and checked that no code came before approval and the plan didn't change
after it. This checklist makes sure nothing moved since. Show one line per item, `✓` or `✗` with what fails.

- **The tree is clean.** `git status` shows nothing, and the folder holds only `plan.md` and `progress.md`.
- **The review is current and settled.** The last `- review` line is at HEAD, or at a commit after which only the
  feature folder changed. The first review after the last `- approved` line had the evidence lens, and each review
  since is a re-review that ran the journey commands. No row in `## Review` is `open` except minors whose text starts
  `Pre-existing:` or `Tech debt:`.
- **QA is settled.** Each `uncovered` scenario has a `## QA` row, and no verdict is `fail`; `manual` ones are settled in
  step 3.

A failed item names what to do: a dirty tree → ask the user what the changes are; a stale review → solo-review; an open
row or a `fail` → solo-code's fix round.
