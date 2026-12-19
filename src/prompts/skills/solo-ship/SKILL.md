Ship a reviewed feature: check it's ready, settle what's left with the user, look back at what it taught, leave the repo
without the feature's folder, and open a pull request a reviewer can read in a few minutes. You never merge it.

{{include:fragments/orient.md}}

{{include:fragments/tracker.md}}

## Steps

1. **Check.** Run the checklist in [references/checklist.md](references/checklist.md) against `progress.md` and git
   ([references/folder.md](references/folder.md)). A failing item → stop, name it and what fixes it, and hand back to
   the skill that owns it. Nothing ships past a failed item.
2. **Manual checks.** A `manual` verdict in `## QA` goes to the user with its steps: they check it and you record `pass`
   with their words as the evidence, or they waive it and you record `waived`.
3. **Follow-ups.** Settle with the user what the feature leaves behind, as
   [references/follow-ups.md](references/follow-ups.md) says. Nothing is filed before their reply.
4. **Look back.** Run solo-guardrails' session review (its `SKILL.md` sits next to this skill's) while the folder is
   still here. What it records in `docs/GUARDRAILS.md` commits on this branch; the guardrails the user picks are applied
   after the PR is out, on their own branch.
5. **Draft the PR body** from `plan.md`, `progress.md` and the diff, as [references/pr.md](references/pr.md) says, or
   fill the repo's PR template with the same content when it has one.
6. **Remove the folder.** Delete `docs/features/<slug>/` in one last commit (`docs: remove the csv export plan`). The
   spec's durable parts live in the PR body from now on.
7. **Publish.** With a remote: push and open the PR as a draft against the `- base` branch. Without one:
   [references/local.md](references/local.md).
8. **Ready.** Ask the user to mark the PR ready; once they say so, mark it. Never merge, approve or close it, and never
   push to the default branch.

A pull, merge or rebase that brings in others' commits before you push: run `install` and `build` from the `- tools:`
line, then the journey commands, before going on.

{{include:fragments/outward.md}}

{{include:fragments/report.md}}

Your own sections: the PR body's How it works, Review guide and How to try it, then the PR link (or the local branch)
and the tickets filed, plus any draft left to paste. Next is **solo-guardrails** when the user picked guardrails to
apply, else **stop**. After it, answer the user's questions about the feature yourself, from the diff, read-only.

{{include:fragments/boundaries.md}}
