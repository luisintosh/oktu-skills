# Applying what the user picks

On its own branch (`chore/guardrails-<date>`) and its own draft PR. Cut it from the base once the feature it came from
has merged; until then, cut it from that feature's branch and target the PR at it. With no remote, a branch ready to
merge locally. The one exception is `- guardrails first` in a feature's task file: oktu-code commits those on the
feature's branch.

- **Where it runs:** the earliest point it fits: an AI-tool hook after an edit (under 5 seconds), one before the agent
  finishes (under a minute), pre-commit (under 30 seconds), PR CI (under 10 minutes), the deploy pipeline, production.
- **Gradually:** a guardrail that would flag much of the existing code starts strict on new and changed code only, with
  the rest as a recorded baseline: a lint rule as an error on changed files and a warning elsewhere, coverage on changed
  lines, stricter types one directory at a time. Record the step; a later audit proposes the next one.
- **Vendor-neutral:** for exception tracking, monitoring, tracing and feature flags, use the vendor the repo already
  has, else the one the user named, else open standards (OpenTelemetry for exceptions, metrics and traces; a thin
  wrapper over config for flags). Set up only the code side (SDK setup, a health endpoint, structured logging), never
  accounts or infrastructure.
- **Proven:** run each new check once and show its output; one that fails on the existing code without a baseline isn't
  done.
- Update `docs/GUARDRAILS.md` (an applied row moves to `## In place`) and, when a command changed, AGENTS.md's commands
  list. A declined item goes under `## Declined` with the date and the user's reason. Commit both on this branch.
  Nothing picked → still record the phase, the verdicts and the declines, committed on the current branch, or
  uncommitted on the default one.
