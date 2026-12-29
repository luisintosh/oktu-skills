Ship a reviewed feature: check it's ready, settle what's left as the gate decided, archive the feature's folder, and
open a draft pull request a reviewer can read in a few minutes.

{{include:fragments/orient.md}}

At Publish with the folder already archived: the last commit's message holds the PR body, and `progress.md` is in the
folder's new place. A branch that never had a folder ("open a PR for this branch"): commit the work the user wants in
it, draft the body from the diff and the commits, skip the checklist and the look back, and say in the body that no gate
ran.

{{include:fragments/tracker.md}}

## Steps

1. **Check.** Run the checklist in [references/checklist.md](references/checklist.md) against `progress.md`
   ([references/folder.md](references/folder.md)) and git. Nothing ships past a failed item.
2. **Before and after**, once any demo is recorded. The change shows in a UI, without a `- captures none` → take
   screenshots of the base and this branch, as [references/screenshots.md](references/screenshots.md) says.
3. **Look back.** Run oktu-guardrails' session review (its `SKILL.md` sits next to this skill's) before the folder is
   archived.
4. **Settle what's left** the way the gate's `- ending` line says, without another question. File only what the gate
   approved: with no such line, open a draft and list the follow-ups.
   - A `manual` verdict stays an unticked box in the PR's Acceptance, with its steps, and goes under Needs you.
   - Each follow-up, as [references/follow-ups.md](references/follow-ups.md) says.
   - A `- guardrails after` line: mark its row `picked <date>` in `## Next`, adding the row when it isn't there.

   Commit what changed in `progress.md` and `docs/GUARDRAILS.md`.

5. **Draft the PR body** from `plan.md`, `progress.md` and the diff, as [references/pr.md](references/pr.md) says, or
   fill the repo's PR template with the same content when it has one.
6. **Archive the folder** in one last commit: `git mv` it to `.oktu/done/<date>-<ticket id>-<slug>/` (create
   `.oktu/done/` first), such as `2026-12-28-LIN-142-csv-export`, `42` for issue #42, or no id when there's no ticket.
   Format it when the repo's checks cover Markdown. On GitHub, add `.oktu/done/** linguist-generated` to
   `.gitattributes` when it's missing, so reviewers see it collapsed. The message body is the PR body
   (`docs: archive the csv export plan`), with `git commit -F <file>`.
7. **Publish.** With a remote: push and open the PR against the `- base` branch, attaching the screenshots this session
   took (a new session takes them again), as a draft unless the gate said otherwise. One exists already, open or merged
   → open no other. Without a remote, or when the user wants no PR: end with "`feat/<slug>` is ready to merge locally"
   and the command (`git merge --squash feat/<slug>` from `<base>`), which you don't run. Never merge, approve or close
   it, and never push to the default branch.

The user answers the report later, such as a manual check that passed → update the PR description to match. Changed code
goes through oktu-feedback. Marking the PR ready is the user's, or yours when they ask.

Others' commits pulled, merged or rebased in before you push make the review stale. When your last commit archived the
folder and isn't pushed, drop it first (`git reset --keep HEAD~1`). Then run `install` and `build`, and start again at
Check. After the push, a conflict with the base goes under Needs you.

{{include:fragments/outward.md}}

{{include:fragments/report.md}}

Show the full report in auto too. Your own sections: **The change, explained**, as oktu-explain's `references/change.md`
says (its folder sits next to this skill's; not installed → leave it out, unmentioned); **Decisions taken**: every
`- decision` line since the gate, quoting any text a user will read, each with what to say to change it; the PR body's
How to try it; the PR link (or the local branch), the path of the video and of screenshots no PR holds, the tickets
filed and any draft left to paste; and the guardrails proposed, which a "yes" applies. Next is **oktu-guardrails** when
a row is marked `picked`, else **stop**. After it, answer questions about the feature from the diff, read-only.

{{include:fragments/boundaries.md}}
