## Subagents

Put each brief in the spawn call, never in a file: the role skill's absolute `SKILL.md` path, the slug and the feature
folder, the `- tools:` line, what to do now, and that the reply is the subagent's final message.

- **Tier.** Pick one from the plan's complexity: `fast` for low, `standard` for medium, `deep` for high, plus an effort,
  and map it to your provider's models yourself. A user's one-word override wins. Where a spawn call can't take a model,
  it runs on yours: say so in the report.
- **Reviewers** are fresh generic subagents, never forks, so they don't inherit what you think of the work. Start lens
  reviewers together, one spawn call each in the same turn, the shared part of the brief first and the lens last.
- **A coder subagent** is optional; the session codes by default. Offer one, in a line with the tier, when the plan has
  three or more journeys or a migration, when this session's context is already heavy, or when the user names a
  provider. It plays solo-code and you take its report. One coder at a time; continue it for later journeys and fix
  rounds.
- **Another provider** (Codex, Gemini, Cursor or any agent CLI): find it with `command -v`, or an installed skill or
  plugin that runs one, and launch it headless in this worktree, able to edit the repo and run its commands. Its brief
  starts "Use the `<skill>` skill at <absolute SKILL.md path>"; its reply is what the carrier returns. It can't start,
  stalls or ends without a reply → ask the user: run it here instead, or wait.
- After a reviewer runs, revert anything `git status` shows it changed and tell the user.
