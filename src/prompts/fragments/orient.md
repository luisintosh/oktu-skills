## Orient

Find the feature: the slug the user gave, else the current `feat/<slug>` branch, else an uncommitted
`docs/features/<slug>/` on this branch (a plan not yet approved), and its folder (or the path AGENTS.md names). No
folder: this skill's own steps say how to start. With one, read `progress.md` and pick the stage from it. A review is
current when its `- review` line is at HEAD, or at a commit after which only the feature folder changed; a rebase since
makes none current.

| `progress.md` shows                                                                 | Stage                    |
| ----------------------------------------------------------------------------------- | ------------------------ |
| no `- approved` line after the last change to `plan.md`                             | `solo-plan`              |
| a journey without a green line                                                      | `solo-code`              |
| no current review                                                                   | `solo-review`            |
| a current review with an open row the change introduced, or a `fail` caused by code | `solo-code`, a fix round |
| a current review with those settled                                                 | `solo-ship`              |

A request that fits this skill on purpose goes ahead whatever the stage, such as a plan review before the gate. When it
doesn't (a "continue" that lands here, shipping before the review), say so in one line and load the skill that owns the
stage instead; its `SKILL.md` sits in the folder next to this skill's. Commands come from `progress.md`'s `- tools:`
line, else the repo's AGENTS.md, else its manifests; judge each by its output, not only its exit code. The base is the
`- base` line, never a guess from `origin`.
