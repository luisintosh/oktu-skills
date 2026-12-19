Ship a reviewed feature: check it's ready, settle what's left with the user in one round of decisions, leave the repo
without the feature's folder, and open a pull request a reviewer can read in a few minutes. You never merge it.

{{include:fragments/orient.md}}

No folder: when the last commit on the branch removed it, its message holds the PR body and its parent still holds
`progress.md` (`git show HEAD~1:<folder>/progress.md`), so resume at Publish. A branch that never had one ("open a PR
for this branch"): draft the body from the diff and the commits, skip the checklist and the look back, and say in the
body that no plan or gate ran.

{{include:fragments/tracker.md}}

## Steps

1. **Check.** Run the checklist in [references/checklist.md](references/checklist.md) against `progress.md`
   ([references/folder.md](references/folder.md)) and git. Nothing ships past a failed item.
2. **Look back.** Run solo-guardrails' session review (its `SKILL.md` sits next to this skill's) while the folder is
   still here. It records its signals and brings back at most two proposals.
3. **Decide, once.** One numbered list, a recommendation on each, worded so "yes" accepts them all:
   - each `manual` verdict in `## QA`, with its steps: the user checks it (`pass`, with their words as the evidence) or
     waives it;
   - each follow-up, as [references/follow-ups.md](references/follow-ups.md) says;
   - each guardrail proposal: apply it once the PR is out, or decline it;
   - open the PR ready for review, or as a draft. Recommend ready.

   Nothing is filed, recorded or opened before the user replies. Then act on each answer, and commit what changed in
   `progress.md` and `docs/GUARDRAILS.md`. A **fix now** goes to solo-code's fix round and its re-review; come back to
   step 1 after it.

4. **Draft the PR body** from `plan.md`, `progress.md` and the diff, as [references/pr.md](references/pr.md) says, or
   fill the repo's PR template with the same content when it has one.
5. **Remove the folder** in one last commit whose message body is the PR body (`docs: remove the csv export plan`). The
   spec's durable parts live there and in the PR from now on.
6. **Publish.** With a remote: push and open the PR against the `- base` branch, ready or draft as the user chose.
   Without one, or when the user wants no PR: end with "`feat/<slug>` is ready to merge locally" and the command
   (`git merge --squash feat/<slug>` from `<base>`), which you don't run. Never merge, approve or close it, and never
   push to the default branch.

A pull, merge or rebase that brings in others' commits before you push: run `install` and `build` from the `- tools:`
line, then the journey commands, before going on.

{{include:fragments/outward.md}}

{{include:fragments/report.md}}

Your own sections: the PR body's How it works, Review guide and How to try it, then the PR link (or the local branch)
and the tickets filed, plus any draft left to paste. Next is **solo-guardrails** when the user picked guardrails to
apply, else **stop**. After it, answer the user's questions about the feature yourself, from the diff, read-only.

{{include:fragments/boundaries.md}}
