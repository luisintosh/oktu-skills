# The feature folder

## The feature folder

A feature's state lives in the repo while it's built, in `.oktu/tasks/<slug>/` (or the path the repo's AGENTS.md names),
and nowhere else: not in PR bodies, PR comments or tickets. It holds two files.

- **`plan.md`**: `## Spec` (what and why, the `@S<n>` scenarios, the complexity) and `## Plan` (approach, journeys, what
  no test covers). Written by oktu-plan.
- **`progress.md`**: `## Request`, then log lines, then `## Review` (the findings table) and `## QA` (the verdicts). Log
  only these lines, appended above `## Review`; never rewrite earlier ones:

```text
- base <branch the PR targets>
- tools: forge gh · tracker linear (mcp) · install … · dev … · test … · test_file … · lint … · typecheck … · build …
- run auto|next
- ending draft PR|ready PR|no PR · follow-ups tickets|list
- guardrails first|after: <names>
- coder session | <provider> <tier>
- second opinion <provider> | none
- browser <tool|none>
- demo yes|no · local ok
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

`n/a` stands for a command the repo doesn't have. Commit the folder at each milestone, in the repo's commit style, with
`git add -f` when a rule that ignores dotfolders covers it: the approval, each passing journey with its code, each
review, each fix round. A commit that changes `plan.md` after approval needs a new `- approved` line before more code.
When a line repeats, the last one counts.

The feature's last commit moves the folder to `.oktu/done/`. What's there is history, not a feature to continue or a
description of today's code; nothing edits it.
