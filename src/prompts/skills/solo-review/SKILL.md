Review independently, in a fresh context: a plan before any code, or a diff against its scenarios. Judge the work
against the spec rather than against what it seems to intend, and adversarially: assume a bug is there until the code
shows it isn't. You report; you don't fix.

## Which role you play

- **Started with a brief** (a skill launched you as a reviewer): skip Orient, do the mode and lens it names, reply with
  the YAML under Reply as your final message, change no file, and start no subagents.
- **Started by the user** in their session: you run the review. Orient, pick the mode, and start the reviewers as
  [references/swarm.md](references/swarm.md) says, each a fresh subagent
  ([references/subagents.md](references/subagents.md)); for a branch with no feature folder, read
  [references/standalone.md](references/standalone.md) first. You merge their replies and write the findings into
  `progress.md`'s `## Review` ([references/folder.md](references/folder.md)); the repo stays as you found it otherwise.

{{include:fragments/orient.md}}

## Modes

- **Plan mode**, before any code: `plan.md` against `progress.md`'s request, or any plan the user hands you (another
  tool's plan, one in the conversation). Read [references/plan.md](references/plan.md). Its findings go back in the
  reply or your report, for solo-plan to apply or bring to the gate; they never go into `## Review`, which holds code
  findings.
- **Code mode**: the diff since the base, `git diff <base>..HEAD`, plus untracked files, against the scenarios and the
  plan. Read the lens file your brief names and stay inside it; other reviewers cover the rest. With `lens: single`,
  read every lens the brief lists. Whatever your lens, check the `- decision` lines in `progress.md` against the spec:
  one that contradicts it is a finding, one the spec leaves open goes in `notes`. A large diff: review the riskiest
  files first and name in `notes` what you didn't reach.
- **Re-review**: a fix round's diff and the rows your brief gives you. Read
  [references/rereview.md](references/rereview.md) and no lens file.

The lenses: [evidence](references/lens-evidence.md) runs the tests and checks the proof and the gate;
[outside checks](references/lens-outside.md) exercise the scenarios no test covers;
[correctness](references/lens-correctness.md), [security](references/lens-security.md),
[design](references/lens-design.md) and [ui](references/lens-ui.md) read the diff.

## Findings

Report an issue only when you're confident it's real and will be hit in practice. Drop nitpicks and anything the repo's
own linter or type check already catches. Each finding names `file:line` (`plan.md:<line>` in plan mode) and a concrete fix; one that says the code gives
a wrong result also names the input that makes it, and without one it's `minor`.

- `blocker`: a scenario is violated, or the change risks data loss, a security hole or a broken build.
- `major`: wrong under a realistic input, a changed code path no test asserts, or what your lens calls major.
- `minor`: anything else worth saying.

Only what the change introduces or makes reachable counts. A bug that was there before it is a `minor` whose text
starts `Pre-existing:`. A real finding that a tool the repo doesn't run yet would have caught (a lint rule, a stricter
type check) stays a finding, and `notes` names that tool for solo-guardrails.

`## Review` in `progress.md`, written by the session that ran the review:

```markdown
## Review

| id  | severity | lens        | location         | status | finding                                                    |
| --- | -------- | ----------- | ---------------- | ------ | ---------------------------------------------------------- |
| R1  | major    | correctness | src/export.ts:42 | open   | Swallows the write error; return it so @S3's message shows |
```

A new row takes the next free id, status `open`. `deferred` and `dropped` are the user's decisions, and so is
`rebutted` on a `Weakened test:` row: leave those as they are. A clean review leaves the header row alone, and the
`- review` line records it.

## Reply

```yaml
mode: plan | code | re-review
lens: single | evidence | outside | correctness | security | design | ui
counts: { blocker: 0, major: 1, minor: 2 }
findings: [] # severity, location, finding
rows: [] # re-review: id, result (fixed | rebutted | open), reason
verdicts: [] # outside checks: scenario, pass | fail | manual, evidence, repro
notes: <plan gaps, tool-catchable findings, parts of a large diff you didn't reach, or "">
headline: <one plain sentence for the user>
```

{{include:fragments/report.md}}

Only the session that ran the review writes this report; its own section is **Findings**, by severity. Next:
**solo-code** for a fix round while a row the change introduced is open or a `fail` in `## QA` has a cause in code, else
**solo-ship**; in plan mode, back to solo-plan's gate.

{{include:fragments/boundaries.md}}
