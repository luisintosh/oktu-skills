## Orient

Find the feature's task file: by the slug the user gave, else the current `feat/<slug>` branch, else the one in
`.oktu/tasks/` (hidden, at the repo's root; `done/` in it holds shipped ones) on this branch, committed or not. None,
but the last commit, not yet on the base, moved this branch's own (not that of a branch it was cut from) to
`.oktu/tasks/done/`: the stage is oktu-ship, at Publish. No file at all: this skill's own steps say how to start.

With one, read it and take the first stage that matches. An older version's `.oktu/tasks/<slug>/` folder: first join its
two files, word for word, into one like `.oktu/tasks/261228-csv-export-task.md`, in its own commit; the approval holds.
A green, `- try` or `- review` line above the last `- approved` line no longer counts: the plan changed after it. A
review is current when it's at HEAD, or at a commit after which only the task file, `docs/GUARDRAILS.md` and its link in
AGENTS.md changed; a rebase since makes none current.

| The task file shows                                                                | Stage                    |
| ---------------------------------------------------------------------------------- | ------------------------ |
| no `- approved` line after the last change to its spec or plan, or a `fail (spec)` | `oktu-plan`, at its gate |
| a journey without a green line, or no `- try` line                                 | `oktu-code`              |
| no current review                                                                  | `oktu-review`            |
| a current review with an open row the change introduced, or a `fail (code)`        | `oktu-code`, a fix round |
| a current review with those settled                                                | `oktu-ship`              |

A request aimed at this skill goes ahead whatever the stage, such as a plan review before the gate; otherwise (a
"continue" that lands here, shipping before the review) say so in one line and load the skill that owns the stage, from
the folder next to this skill's. Commands come from its `- tools:` line, else the repo's AGENTS.md, else its manifests.
The base is the `- base` line's branch, or its remote copy when that's ahead, never a guess.
