# The ship checklist

The evidence lens already ran the checks; confirm nothing moved since. Show one line per item, `✓` or `✗` with what
fails.

- **The tree is clean.** `git status` shows nothing, and the folder holds only `plan.md` and `progress.md`.
- **The review is current and settled.** The last review is current, as Orient defines it. The first review after the last `- approved` line had the evidence lens, and each review
  since is a re-review that ran the journey commands. No row in `## Review` is `open` except minors whose text starts
  `Pre-existing:` or `Tech debt:`.
- **QA is settled.** Each `uncovered` scenario has a `## QA` row, and no verdict is `fail`; `manual` ones are settled in
  step 3.

A failed item stops the ship and hands back: a dirty tree → ask the user what the changes are; a stale review →
solo-review; an open row or a `fail` → solo-code's fix round.
