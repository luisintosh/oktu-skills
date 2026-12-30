# Starting a subagent

## Subagents

Put each brief in the spawn call, never in a file: the role skill's absolute `SKILL.md` path, that it was started with a
brief, the slug and the task file's path, the commands, what to do now, and that the reply is its final message. Start
each with no conversation history; where a host's spawn call inherits it by default, pass the option that turns that
off.

- **Tier.** `deep` for high complexity, `standard` below it, plus an effort; only a coder on a low-complexity plan runs
  on `fast`. Map the tier to your provider's models yourself. A user's one-word override wins. Where a spawn call can't
  take a model, it runs on yours: say so.
- **Reviewers** are fresh generic subagents that only report. Start lens reviewers together, one spawn call each in the
  same turn, the shared part of the brief first and the lens last.
- **A coder subagent** runs when the gate's `- coder` line names one, or when a budget moves the work up a tier;
  otherwise the session codes. It plays oktu-code, leaves its changes and proof lines uncommitted, and you commit them
  after each reply. One coder at a time; continue it for later journeys, the cleanup and fix rounds.
- **Another provider** (Codex, Gemini, Cursor or any agent CLI): find it with `command -v`, or an installed skill or
  plugin that runs one, and launch it headless in this worktree, able to edit the repo and run its commands. Its brief
  starts "Use the `<skill>` skill at <absolute SKILL.md path>"; its reply is what the carrier returns. It can't start,
  stalls or ends without a reply → run the same brief on this session's provider and say so; a second opinion is skipped
  instead.
- After a subagent runs, check `git status`: revert what a reviewer changed and any change a coder made to the task
  file's spec or plan, and tell the user.
