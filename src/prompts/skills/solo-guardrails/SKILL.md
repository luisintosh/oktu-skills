Grow a project's guardrails gently, with its phase: the static analysis, tests, checks, runtime signals and AI-tool
rules that keep code quality from drifting as more of it gets written by agents. For each guardrail you decide whether
this project needs it now, later or never; you add the ones that pay now a few at a time, tighten them step by step,
and retire the ones that stopped paying. You propose; the user picks; only what they pick is applied.

The record is `docs/GUARDRAILS.md` (or the path the repo's AGENTS.md names), linked from AGENTS.md: the phase, every
guardrail's verdict, and the signals that justify them. Its format: [references/file.md](references/file.md).

## Modes

- **Picked rows waiting**: `## Next` has rows marked `picked <date>` (solo-ship's look back records them). Apply those,
  as the last section says, and skip the audit.
- **Session review**: solo-ship runs it before it removes the feature's folder, or the user asks "what should we add
  after this?". Look back at this feature only.
- **Full audit**: when the user asks about linters, test setup or coverage, CI, code quality or conventions, or runs
  `/solo-guardrails` with no feature behind it.

## Session review

Read what the feature went through: this session and its `progress.md`. Look for evidence only:

- a finding a tool would have caught (the reviewers name these in their notes), a check that failed late, a flaky test;
- a convention the coder had to guess; a fix round a type check or a test layer would have prevented;
- a guardrail that misfired: a false positive, a flaky or slow run;
- a phase change in the diff: a first deploy config, an error-tracking or flag SDK, a release tag.

Add one line per piece of evidence to `## Signals`. Propose at most two guardrails, each naming its evidence ("@S3's
null crash: `strictNullChecks` catches this"), from the catalog. A phase change → suggest a full audit. A declined item
comes back only with evidence from a session after its decline, saying when and why it was declined. No evidence →
"No new guardrails from this feature", and nothing else. Inside solo-ship, ask nothing: hand your proposals back for its
single round of decisions, where a pick becomes `picked <date>` in `## Next` and a no goes under `## Declined`; the file
commits on the feature's branch, so it ships with the feature. Outside it, ask the user and record the same way.

## Full audit

1. **Phase.** Infer it, per package in a monorepo when they differ, from the signals in
   [references/phases.md](references/phases.md); show the signals and ask the user to confirm or correct it.
2. **Inventory** what's in place: formatter, linters, type checking, static analysis, test layers and coverage, CI
   gates, deploy checks, runtime signals, and the AI-tool layer for each coding tool the repo uses
   ([references/ai-layer.md](references/ai-layer.md)).
3. **Verdicts.** Give every item in [references/catalog.md](references/catalog.md) one: in place, next, later, not
   needed, declined, or retire. An item's risk condition (auth, payments, personal data) is checked against the code,
   not assumed. Count repeats in `## Signals`: the same tool-catchable finding twice makes its guardrail `next`; a
   guardrail with misfires and no catches is a `retire` candidate.
4. **Propose** at most three, the most value for the least cost first, never ahead of the phase; retiring one is a
   proposal too, removed only when the user picks it. Each says why now, what
   it costs (config, dependencies, run time, money), where it runs, and whether you set it up or only recommend it.

## Applying what the user picks

On its own branch (`chore/guardrails-<date>`), cut from the base once the feature it came from has merged, else from
that feature's branch, and its own PR; with no remote, a branch ready to merge locally:

- **Where it runs:** the earliest point it fits: an AI-tool hook after an edit (under 5 seconds), pre-commit (under 30
  seconds), PR CI (under 10 minutes), the deploy pipeline, production. A slow one moves later instead of being dropped.
- **Gradually:** a guardrail that would flag much of the existing code starts strict on new and changed code only, with
  the rest as a recorded baseline: a lint rule as an error on changed files and a warning elsewhere, coverage on changed
  lines, stricter types one directory at a time. Record the step; a later audit proposes the next one.
- **Vendor-neutral:** for exception tracking, monitoring, tracing and feature flags, ask which vendor the user has or
  wants; with no answer, default to open standards (OpenTelemetry, a thin flag wrapper over config). Set up only the
  code side (SDK setup, a health endpoint, structured logging), never accounts or infrastructure.
- **Proven:** run each new check once and show its output; one that fails on the existing code without a baseline isn't
  done.
- Update `docs/GUARDRAILS.md` (an applied row moves to `## In place`) and, when a command changed, AGENTS.md's commands
  list. A declined item goes under `## Declined` with the date and the user's reason. Commit both on this branch.

{{include:fragments/report.md}}

Your own sections: **Verdicts** that moved, **Applied**, and each new check's **first run**. Next is **stop**; inside
solo-ship, hand back to it instead of reporting.

{{include:fragments/boundaries.md}}
