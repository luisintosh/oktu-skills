## The feature folder

A feature's state lives in the repo while it's built, in `docs/features/<slug>/` (or the path the repo's AGENTS.md
names), and nowhere else: not in PR bodies, PR comments or tickets. It holds two files.

- **`plan.md`**: `## Spec` (what and why, the `@S<n>` scenarios, the complexity) and `## Plan` (approach, journeys, what
  no test covers). Written by solo-plan; any later change to it reopens the gate.
- **`progress.md`**: `## Request`, then log lines, then `## Review` (the findings table) and `## QA` (the verdicts). Add
  log lines at the end of the log, above `## Review`; never rewrite earlier ones. The lines a step writes:

```text
- base <branch the PR targets>
- tools: forge gh · tracker linear (mcp) · install … · dev … · test … · test_file … · lint … · typecheck … · build …
- browser <tool|none>
- approved <date> · base <branch>
- proof J1 red · exit 1 · <the failure line>
- proof J1 green · <pass count> · at <sha>
- attempt <n>: <why the last one failed>
- decision implement <n>|fix <n>: <a choice the plan left open>
- review <n> at <sha> · <lenses> · <counts by severity>
- fix <n> at <sha>: R1 fixed · R3 rebutted: <reason> · checks: <command>: exit <code>, …
- how: <file:symbol: its part> · …
- try S<n>: <the command or steps, and what shows>
- skipped plan review: <why>
- user: <a call the user made>
```

`n/a` stands for a command the repo doesn't have. Commit the folder at each milestone, in the repo's commit style: the
approval, each passing journey with its code, each review, each fix round. The approval commit adds both files with the
`- approved` line; a later commit touching `plan.md` needs a new `- approved` line before more code. solo-ship deletes
the folder in the feature's last commit.
