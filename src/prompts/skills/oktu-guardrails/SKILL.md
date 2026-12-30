Grow a project's guardrails (static analysis, tests, checks, runtime signals, AI-tool rules) gently, with its phase:
decide for each whether this project needs it now, later or never; add the ones that pay now a few at a time, tighten
them step by step, and retire the ones that stopped paying. You propose; the user picks; only what they pick is applied.

Read [references/workflow.md](references/workflow.md) first, unless you already have it from another Oktu skill this
session: it holds the shared rules.

The record is `docs/GUARDRAILS.md` (or the path the repo's AGENTS.md names), linked from AGENTS.md: the phase, every
guardrail's verdict, and the signals that justify them. Its format: [references/file.md](references/file.md).

## Modes

- **Picked rows waiting**: `## Next` has rows marked `picked <date>` (picked at oktu-plan's gate), or the user says yes
  to a row there. Apply those, as [references/applying.md](references/applying.md) says, except one that an open
  guardrails branch or PR already holds, and skip the audit unless the user asked for one.
- **Session review**: oktu-ship runs it before it archives the task file, or the user asks "what should we add after
  this?".
- **Full audit**: when the user asks about linters, test setup or coverage, CI, code quality or conventions, or runs
  `/oktu-guardrails` with no feature behind it. Follow [references/audit.md](references/audit.md).

## Session review

Read what the feature went through, this session and its task file with its `- signal` lines, for evidence:

- a finding a tool would have caught (the reviewers name these), a check that failed late, a flaky test;
- a convention the coder had to guess; a fix round a type check or a test layer would have prevented;
- a guardrail that misfired: a false positive, a flaky or slow run;
- a phase change in the diff: a first deploy config, an error-tracking or flag SDK, a release tag.

Add one line per piece of evidence to `## Signals`. Then propose at most two guardrails from
[the catalog](references/catalog.md):

1. what the evidence asks for, naming it ("@S3's null crash: `strictNullChecks` catches this"). The same finding twice
   with no ready-made rule for it → a custom lint rule;
2. with room left, one of the catalog's basics that the project's phase calls for and the repo lacks, no evidence
   needed.

A phase change → suggest a full audit. A declined item comes back only with evidence from a session after its decline,
saying when and why it was declined. Neither evidence nor a missing basic → "No new guardrails from this feature", and
nothing else.

Write the proposals as rows in `## Next`, the most valuable first: oktu-plan offers the top one at the next gate. No
`docs/GUARDRAILS.md` yet → create it with the phase you infer, marked `inferred`, and link it from AGENTS.md when there
is one. Inside oktu-ship, ask nothing; the file commits on the feature's branch, so it ships with the feature. Outside
it, ask once, and apply what the user picks as applying.md says.

## Report

Your own sections: **Verdicts** that moved, **Proposed**, **Applied**, and each new check's **first run**. Next is
**stop**; inside oktu-ship, hand back to it instead of reporting.
