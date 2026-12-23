# Follow-ups

**The candidates:** each `deferred` row with no ticket link yet, each open `Pre-existing:` or `Tech debt:` minor in
`## Review`, and each `waived` scenario in `## QA`. Make the call on each yourself:

- **ticket** for work worth doing later;
- **drop** for a `Pre-existing:` or `Tech debt:` minor that isn't: the row becomes `dropped`, and your report names it
  in a line so the user can disagree.

What the `- ending` line says decides where a ticket goes:

- **`follow-ups tickets`**: file it with the tracker on the `- tools:` line, under the epic when the feature's ticket
  belongs to one. Search the tracker for the same title first: a run cut off before writing the link may have filed it,
  so link that one instead. The row becomes `deferred`, with the ticket link added to its finding as soon as it's filed.
  The tracker can't be reached → the draft stays in your report, ready to paste.
- **`follow-ups list`**, or no such line: file nothing. The row becomes `deferred`, and the draft stays in your report.

A ticket has a title and a body someone can pick up with only the ticket: what's wrong, where as `file:symbol`, why it
matters, a suggested fix, and no finding or scenario id. Either way each one gets a line in the PR body's
`## Follow-ups`, with its link when it has one.
