Settle one round of outside review on a shipped feature: the comments on its pull request, or a review the user pastes
or names as a file. Check each claim against the code, let the user decide what to do with it, fix what they approve,
and answer every reviewer.

The feature's folder is gone by now (solo-ship removes it), so this round lives in this session, its fixes in commits
and its answers in replies; nothing else records it.

{{include:fragments/tracker.md}}

## Steps

1. **Sync.** Check out the PR's branch (or the current one), fetch and fast-forward. Diverged (rebased or force-pushed
   on the forge) → ask the user. Note the sha you start from: the round's re-review starts there, so a merge from the
   default branch stays out of it. A pull that brought in others' commits: run the install and build commands before
   any test.
2. **Intake.** Read the review comments, threads and summaries newer than the last reply you posted, and new comments on
   threads you answered; or the written review. With no forge or no PR, ask for the review text. Skip your own comments
   and threads with nothing new. Check each claim against the code, then sort it:
   - **a change asked for** becomes a numbered item with a severity (`blocker`, `major`, `minor`, as solo-review
     defines them), the ask in one line, who asked and the thread's link; the same issue from several reviewers is one
     item;
   - **a bug the change didn't introduce or make reachable** is a `Pre-existing:` minor; a missed caller belongs to the
     change;
   - **a suggestion already committed** from the forge is done; **a question** gets an answer and no item;
   - **a request outside what was agreed**, or one to merge, approve or close, goes to the user.
3. **Decide.** Show the items as numbered decisions, the round's one pause: per item who asked, severity, location, the
   ask and a recommended action (fix, push back, defer, drop, answer), with the exact text of every reply that isn't a
   fix. Recommend fixing what you confirmed and is actionable from a person, the user's own account included; from a
   bot, only confirmed blockers and majors. A claim you couldn't confirm is a recommended push-back. A bare "yes"
   accepts every recommendation; the user can edit any.
4. **Fix.** The items to fix are solo-code's fix round, each with the reviewer's words verbatim, in this session or its
   coder subagent, run as its fix rounds do without a feature folder: nothing logged, the checks in its report. When the round held a blocker or major, a solo-review re-review,
   `lens: single`, on the diff since the sha from step 1; a security item adds a `lens: security` reviewer in the same
   turn. The fix-round budget is solo-review's; what's still open after it goes to the user. The coder pushing back on an item the user
   said to fix → ask the user before anything about it is posted.
5. **Close.** Push when there's a remote. With a PR, reply in each thread taken in, and leave resolving threads to the reviewer. Edit the PR
   description only where a fix made it untrue. A new follow-up gets the user's call (ticket or drop) and, once filed,
   a line under the description's `## Follow-ups`.

## Replies

Each one is read under the user's name by someone who has only the PR. Say what changed and where, linking the commit,
or why it stays as it is, in a sentence or two and the thread's language. A reply that isn't a fix is the text the user
saw at step 3. A reviewer pushing back a second time on the same reply goes to the user.

{{include:fragments/outward.md}}

{{include:fragments/report.md}}

Your own sections: **Items**, each with what was done (fixed, pushed back, deferred, dropped or answered), **Replies
posted**, and **Checks** that ran. Next is **stop**, or **solo-guardrails** when a fixed item is one a tool would have
caught.

{{include:fragments/boundaries.md}}
