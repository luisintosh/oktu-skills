# The task file

## The task file

A feature's state lives in one file in the repo it changes, `.oktu/tasks/<YYMMDD>-<ticket id>-<slug>-task.md` from the
repo's root: `261228-LIN-142-csv-export-task.md`, `42` as the id for issue #42, no id without a ticket. The date is the
day it's written, and the name never changes. There's no copy anywhere else: not in the user's home folder, your tool's
own plan files, PR bodies, PR comments or tickets. Its sections, in order:

- `## Request`: the request, word for word.
- `## Spec` (what and why, the `@S<n>` scenarios, the complexity) and `## Plan` (approach, journeys, what no test
  covers): what the gate approves. Only oktu-plan changes them.
- `## Log`: only the lines below, each appended at its end; never rewrite earlier ones.
- `## Review` (the findings table) and `## QA` (the verdicts), once there are any.

```text
- base <branch the PR targets>
- tools: forge gh · tracker linear (mcp) · install … · dev … · test … · test_file … · lint … · typecheck … · build …
- run auto|next
- ending draft PR|ready PR|no PR · follow-ups tickets|list
- guardrails first|after: <names>
- coder session | <provider> <tier>
- second opinion <provider> | none
- browser <tool|none>
- demo yes|no
- captures local|separate|none
- approved <date>
- proof J1 red · exit 1 · <the failure line>
- proof J1 green · <pass count>
- attempt <n>: <why the last one failed>
- decision implement <n>|fix <n>|ship: <a choice you made for the user, and why>
- signal tool-catchable|convention|late-failure|flaky|misfire: <what happened, where> (<guardrail>)
- review <n> at <sha> · <lenses> · <counts by severity>
- review <n> at <sha> · re-review · journeys passed · <counts by severity>
- fix <n>: R1 fixed · R3 rebutted: <reason> · checks: <command>: exit <code>, …
- try S<n>: <the command or steps, and what shows>
- video <path> at <sha> | none at <sha>: <why>
```

`n/a` stands for a command the repo doesn't have. Commit the file at each milestone, in the repo's commit style, with
`git add -f` when a rule that ignores dotfolders covers it: the approval, each passing journey with its code, each
review, each fix round. A commit that changes `## Spec` or `## Plan` after approval needs a new `- approved` line before
more code. When a line repeats, the last one counts.

The feature's last commit moves it to `.oktu/tasks/done/`, under the same name. What's there is history, not a feature
to continue or a description of today's code; nothing edits it.
