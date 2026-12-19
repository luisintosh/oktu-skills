# Follow-ups

**Setup.** Read the plan's `### Setup` and the `## Configuration` section of each README the diff touched. Anything
beyond `None.` goes in the PR body's `## Setup required`, naming where it came from.

**The candidates:** each `deferred` row, each open `Pre-existing:` or `Tech debt:` minor in `## Review`, and each
`waived` scenario in `## QA`. Show them as numbered decisions, per item what's left, why it isn't done here, and a
recommended call, worded so "yes" accepts every recommendation:

- **fix now** when a reviewer of this PR would ask for it before merging;
- **ticket** for work worth doing later;
- **drop** for what isn't.

Under each ticket, its draft: a title and a body someone can pick up with only the ticket (what's wrong, where as
`file:symbol`, why it matters, a suggested fix), with no finding or scenario id. Nothing is filed before the user
replies. No candidates → no decisions. A waived scenario takes ticket or drop only.

Act on the reply, writing each row's status into `## Review`:

- **fix now**: the rows go back to `open` for one more fix round and its re-review, even with the budget spent; what's
  still open after it comes back here.
- **ticket**: file each draft as shown, with the tracker on the `- tools:` line, under the epic when the feature's
  ticket belongs to one; the row becomes `deferred`. No tracker → the draft stays in your report, ready to paste.
- **drop**: the row becomes `dropped`, and it appears in no ticket or PR line.

Filed tickets go in the PR body's `## Follow-ups`, one line each with its link.
