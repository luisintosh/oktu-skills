# The ship checklist

The evidence lens already ran the checks; confirm nothing moved since. Show one line per item, `✓` or `✗` with what
fails.

- **The tree is clean.** `git status` shows nothing of the run's, and the folder holds only `plan.md` and `progress.md`.
- **The review is current and settled.** The last review is current, as Orient defines it. The last full review had the
  evidence lens, and every review after it is a re-review that ran the journey commands. No row in `## Review` is `open`
  except minors whose text starts `Pre-existing:` or `Tech debt:`.
- **QA is settled.** Each `uncovered` scenario has a `## QA` row, and no verdict is a fail; `manual` ones go in the PR
  unticked.

A failed item stops the ship and hands back: a dirty tree → solo-code commits what the run made, and changes that aren't
the run's stay where they are, named under Needs you; a stale review → solo-review; an open row or a `fail (code)` →
solo-code's fix round; a `fail (spec)` → solo-plan reopens the gate.
