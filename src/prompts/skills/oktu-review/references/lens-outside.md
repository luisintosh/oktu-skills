# Outside-checks lens

Check the scenarios the plan lists as `uncovered`, from outside the system, on the code as it stands in the working
tree, and reply with a verdict for each. Their Given/When/Then is in the task file. The `dev` command starts the app.

Exercise the real path and capture, at each step, evidence that its Then holds, enough for a reader to replay: a
screenshot per UI step with the browser tool your brief names (the `- browser` line), the request and response, or the
command, its output and exit code. Use throwaway data and a local dev server on a free port, nothing destructive, and
keep outputs in a scratch folder outside the repo. A scenario you can't automate gets `manual`, with a person's steps as
its evidence. So does a UI scenario when the brief says `browser none` or you can't reach that tool: install nothing,
and say why in your headline.

One verdict per scenario, `pass`, `fail` or `manual`, with its evidence and a `repro` line a person can follow to see
it; `waived` is the user's. A verdict judged against a source (the spec's wording, a design, a doc) quotes the line it
rests on. A `fail` names its cause: `code` (it becomes a finding for a fix round) or `spec` (the scenario is wrong: the
gate reopens).
