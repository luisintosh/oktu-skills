# The demo

Once every item passes and the task file says `- demo yes`, record it before the look back, with oktu-demo (its
`SKILL.md` sits next to this skill's). Skip it when the last `- video` line is current the way a review is and its file,
if it names one, still exists.

- **Recorded** → log `- video <path> at <sha>`.
- **A bug the change introduced** → an `open` row in `## Review`, lens `demo`, and oktu-code's fix round, without
  asking. The next ship records again. A bug that was there before is a `Pre-existing:` minor, and its scene is left
  out.
- **A scenario that can't hold as written** → a `fail (spec)` row in `## QA`; oktu-plan reopens the gate.
- **No video for any other reason** (oktu-demo isn't installed, nowhere it may run, the recording failed) → log
  `- video none at <sha>: <why>`, put it under Needs you and go on.

Commit the task file each time, so the tree is clean again.
