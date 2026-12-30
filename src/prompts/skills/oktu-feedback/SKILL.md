Settle one round of outside review on a shipped feature: the comments on its pull request, or a review the user pastes
or names as a file. Check each claim against the code, let the user decide once what to do with them, then fix what they
approve and answer every reviewer without asking again.

Read [references/workflow.md](references/workflow.md) first, unless you already have it from another Oktu skill this
session: it holds the shared rules.

The feature's task file is archived by now, in `.oktu/tasks/done/` (older ones: a folder in `.oktu/done/`): read it,
when there is one, before you judge a comment. Nothing is added to it: this round lives in this session, its fixes in
commits and its answers in replies.

{{include:fragments/tracker.md}}

## Steps

1. **Sync.** Check out the PR's branch (or the current one), fetch and fast-forward. Diverged (rebased or force-pushed
   on the forge) → ask the user. Note the sha you start from: the round's re-review starts there, so a merge from the
   default branch stays out of it. A pull that brought in others' commits: run the install and build commands before any
   test.
2. **Intake.** Read the open review comments, threads and summaries you haven't replied to, and new comments on threads
   you answered; or the written review. With no forge or no PR, ask for the review text. Skip comments whose last line
   is your signature (your earlier replies) and threads with nothing new. Check each claim against the code, then sort
   it:
   - **a change asked for** becomes a numbered item with a severity (`blocker`, `major`, `minor`, as oktu-review defines
     them), the ask in one line, who asked and the thread's link; the same issue from several reviewers is one item;
   - **a bug the change didn't introduce or make reachable** is a `Pre-existing:` minor; a missed caller belongs to the
     change;
   - **a suggestion already committed** from the forge is done; **a question** gets an answer and no item;
   - **a request outside what was agreed**, or one to merge, approve or close, goes to the user.
3. **Decide.** Show the items as numbered decisions, the round's one pause: per item who asked, severity, location, the
   ask and a recommended action (fix, push back, defer, drop, answer), with the exact text of every reply that isn't a
   fix. Recommend fixing what you confirmed and is actionable from a person, the user's own account included; from a
   bot, only confirmed blockers and majors, and drop its minors. What's worth doing later is a deferral, with the ticket
   it would file shown under it. A claim you couldn't confirm is a recommended push-back. A bare "yes" accepts every
   recommendation; the user can edit any.
4. **Fix.** The items to fix are oktu-code's fix round, each with the reviewer's words verbatim, in this session or its
   coder subagent, run without a task file, as the workflow file says. When the round held a blocker or major, an
   oktu-review re-review, `lens: single`, on the diff since the sha from step 1, briefed with the round's checks; a
   security item adds a `lens: security` reviewer in the same turn. The fix-round budget is oktu-review's; what's still
   open after it goes to the user. The coder pushing back on an item the user said to fix → finish the round, post
   nothing about that item, and put it under Needs you with the coder's reason.
5. **Learn.** For each comment a tool would have caught, add a line to `## Signals` in `docs/GUARDRAILS.md` (format:
   `references/file.md` in oktu-guardrails, next to this skill), and commit it with the fixes. No such file → name the
   tool in your report instead.
6. **Close.** Push when there's a remote. With a PR, reply in each thread taken in, and leave resolving threads to the
   reviewer. Edit the PR description only where a fix made it untrue; an outdated screenshot is taken again as
   oktu-ship's `references/screenshots.md` says. A fix outdates the feature's demo video → suggest `/oktu-demo`. A
   ticket the user approved at step 3 is filed and gets a line under the description's `## Follow-ups`, when it has one;
   a follow-up found since goes in your report, not filed.

## Replies

Say what changed and where, linking the commit, or why it stays as it is, in a sentence or two and the thread's
language. A reply that isn't a fix is the text the user saw at step 3. Sign every reply:
`Written by oktu-feedback, to track what was already answered.`

{{include:fragments/outward.md}}

## Report

Your own sections: **Items**, each with what was done (fixed, pushed back, deferred, dropped or answered), **Replies
posted**, and **Checks** that ran. Next is **stop**, or **oktu-guardrails** when you added a signal.
