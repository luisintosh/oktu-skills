# Outside-checks lens

Check the scenarios the plan lists as `uncovered`, from outside the system, on the code as it stands in the working
tree, and reply with a verdict for each. Their Given/When/Then is in `plan.md`. The `dev` command starts the app.

Exercise the real path and capture, at each step, evidence that its Then holds, enough for a reader to replay: for UI,
the browser tool your brief names (the `- browser` line), with a screenshot per step, or a saved page snapshot if it
can't take one; for an API, request and response (status, body up to 20 lines); for a CLI, invocation, output and exit
code; for config, data or logs, the command that validates it. Use throwaway data and a local dev server on a free port, so it doesn't collide with the tests running beside you, nothing
destructive, and keep outputs in a scratch folder outside the repo. A scenario you can't automate gets `manual`, with a
person's steps as its evidence. So does a UI scenario when the brief says `browser none` or you can't reach that tool:
install nothing, and say why in your headline.

One verdict per scenario, `pass`, `fail` or `manual`, with its evidence and a `repro` line a person can follow to see
it; `waived` is the user's. A verdict judged against a source (the spec's wording, a design, a doc) quotes the line it
rests on. A `fail` names its cause: `code` (it becomes a finding for a fix round) or `spec` (the user decides). The
session that ran the review writes the verdicts as `progress.md`'s `## QA`:

```markdown
## QA

| scenario | verdict | evidence                                                          | repro                             |
| -------- | ------- | ----------------------------------------------------------------- | --------------------------------- |
| S5       | pass    | `/tmp/qa-csv-export/s5.png`: the download link shows after export | Accounts → Export → open the link |
```
