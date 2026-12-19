Ship a reviewed feature: check the gate held, settle what's left with the user, leave the repo without the feature's
folder, and open a pull request a reviewer can read in a few minutes. You never merge it.

{{include:fragments/orient.md}}

{{include:fragments/tracker.md}}

## Steps

1. **Check.** Run the gate checklist in [references/checklist.md](references/checklist.md) against `progress.md` and
   git ([references/folder.md](references/folder.md)). A failing item → stop, name it and what fixes it, and hand back
   to the skill that owns it. Nothing ships past a failed item.
2. **Outside checks.** A `manual` verdict in `## QA` goes to the user, as [references/qa.md](references/qa.md) says.
3. **Follow-ups.** Settle with the user what the feature leaves behind, as
   [references/follow-ups.md](references/follow-ups.md) says. Nothing is filed before their reply.
4. **Walkthrough.** Write it from the `- how` and `- try` lines, the `## QA` repro column and the diff, as
   [references/walkthrough.md](references/walkthrough.md) says, while the folder is still there.
5. **Draft the PR body** from `plan.md`, `progress.md` and the walkthrough, as [references/pr.md](references/pr.md)
   says, or fill the repo's PR template with the same content when it has one.
6. **Remove the folder.** Delete `docs/features/<slug>/` in one last commit (`docs: remove the csv export plan`). The
   spec's durable parts are in the PR body from now on.
7. **Publish.** With a remote: push, open the PR as a draft against the `- base` branch, and post the QA comment when
   `## QA` had rows. Without one: [references/local.md](references/local.md).
8. **Ready.** Ask the user to mark the PR ready; once they say so, mark it. Never merge, approve or close it, and never
   push to the default branch.

A pull, merge or rebase that brings in others' commits before you push: run `install` and `build` from the `- tools:`
line, then the journey commands, before going on.

{{include:fragments/outward.md}}

{{include:fragments/report.md}}

For this skill, the report opens with the walkthrough, then the PR link (or the local branch), the QA comment link,
scenarios passing, review rounds and attempts used, setup lines, and the tickets filed, with links, plus any draft left
to paste. Next is **solo-guardrails**, for a look back at what this feature taught. After it, answer the user's
questions about the feature yourself, from the diff, read-only.

{{include:fragments/boundaries.md}}
