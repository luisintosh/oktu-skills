# The ship checklist

The evidence lens already ran the checks; confirm nothing moved since. Show one line per item, `✓` or `✗` with what
fails.

- **The tree is clean.** `git status` shows nothing of the run's, and the folder holds only `plan.md` and `progress.md`.
- **The review is current and settled.** The last review is current, as Orient defines it. The last full review had the
  evidence lens, and every review after it is a re-review that ran the journey commands. No row in `## Review` is `open`
  except minors whose text starts `Pre-existing:` or `Tech debt:`.
- **QA is settled.** Each `uncovered` scenario has a `## QA` row, and no verdict is a fail; `manual` ones go in the PR
  unticked.

A failed item stops the ship and hands back: a dirty tree → oktu-code commits what the run made, and changes that aren't
the run's stay where they are, named under Needs you; a stale review → oktu-review; an open row or a `fail (code)` →
oktu-code's fix round; a `fail (spec)` → oktu-plan reopens the gate.

## The demo

Once every item passes and `progress.md` says `- demo yes`, record it before the look back, with oktu-demo (its
`SKILL.md` sits next to this skill's). Skip it when the last `- video` line is current the way a review is and its file,
if it names one, still exists.

- **Recorded** → log `- video <path> at <sha>`.
- **A bug the change introduced** → an `open` row in `## Review`, lens `demo`, and oktu-code's fix round, without
  asking. The next ship records again. A bug that was there before is a `Pre-existing:` minor, and its scene is left
  out.
- **A scenario that can't hold as written** → a `fail (spec)` row in `## QA`; oktu-plan reopens the gate.
- **No video for any other reason** (oktu-demo isn't installed, nothing isolated to run it in, the recording failed) →
  log `- video none at <sha>: <why>`, put it under Needs you and go on.

Commit `progress.md` each time, so the tree is clean again.
