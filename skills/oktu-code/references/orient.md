## Orient

Find the feature's folder: by the slug the user gave, else the current `feat/<slug>` branch, else the one under
`.oktu/tasks/` (hidden; or the path AGENTS.md names) on this branch, committed or not. No folder, but the last commit,
not yet on the base, moved this branch's own (not that of a branch it was cut from) to `.oktu/done/`: the stage is
oktu-ship, at Publish. No folder at all: this skill's own steps say how to start.

With a folder, read `progress.md` and take the first stage that matches. A green, `- try` or `- review` line above the
last `- approved` line no longer counts: the plan changed after it. A review is current when it's at HEAD, or at a
commit after which only the feature folder, `docs/GUARDRAILS.md` and its link in AGENTS.md changed; a rebase since makes
none current.

| `progress.md` shows                                                         | Stage                    |
| --------------------------------------------------------------------------- | ------------------------ |
| no `- approved` line after the last change to `plan.md`, or a `fail (spec)` | `oktu-plan`, at its gate |
| a journey without a green line, or no `- try` line                          | `oktu-code`              |
| no current review                                                           | `oktu-review`            |
| a current review with an open row the change introduced, or a `fail (code)` | `oktu-code`, a fix round |
| a current review with those settled                                         | `oktu-ship`              |

A request aimed at this skill goes ahead whatever the stage, such as a plan review before the gate; otherwise (a
"continue" that lands here, shipping before the review) say so in one line and load the skill that owns the stage, from
the folder next to this skill's. Commands come from `progress.md`'s `- tools:` line, else the repo's AGENTS.md, else its
manifests. The base is the `- base` line's branch, or its remote copy when that's ahead, never a guess.
