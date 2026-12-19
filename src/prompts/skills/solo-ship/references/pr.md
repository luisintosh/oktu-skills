# The PR body

A description, written once for people and never read back. It answers a human reviewer's questions in the order they
ask them: what is this, why, where do I look, how do I try it, does it do what was asked, what was decided. Proof and
process sit collapsed at the end. Leave out a section with nothing in it, except Acceptance.

```markdown
Written by solo-ship:

**Reports can be exported as CSV; above 10,000 rows the file streams.** Closes LIN-142.

## Why

Finance copies report tables into spreadsheets by hand every month. Exporting removes that step.

## What changes

- **For users:** an Export CSV button on every report; large reports download as a stream.
- **In the code:** a CSV writer (`src/export/csv.ts`) behind a new route (`GET /reports/:id.csv`).

## Review guide

Start at `src/export/csv.ts:writeRows`, then the route. Worth a careful look: `src/export/export.ts:88` now shares its
writer with the PDF export.

| File                    | Change     | Risk                    |
| ----------------------- | ---------- | ----------------------- |
| `src/export/csv.ts`     | new writer | medium: quoting rules   |
| `src/export/export.ts`  | shared     | medium: PDF uses it too |
| `src/routes/reports.ts` | new route  | low                     |

## How to try it

1. `pnpm dev` and open any report.
2. Click Export CSV: the file opens in a spreadsheet with accents intact.

## Acceptance

- [x] @S1 Quoted fields are escaped: test `exports quoted fields`
- [x] @S4 A report above 10,000 rows streams: test `streams above the cap`
- [x] @S6 The download works from the browser: checked from outside, see the QA comment
- [ ] @S7 Opens in Excel on Windows: manual, steps in the QA comment

## Decisions

- CSV only; XLSX is a follow-up (agreed with the requester).
- Node streams instead of a library, so no new dependency.

## Setup required

- `EXPORT_MAX_ROWS` in the deploy environment (from `src/export/README.md`).

## Follow-ups

- LIN-150 XLSX export

<details><summary>Checks and review</summary>

lint passed · typecheck passed · 142 tests passed

Written by solo-review: 3 reviewers (evidence, correctness, security); 2 findings fixed, none open.

</details>
```

- **First line:** what the feature does in one bold sentence, then the forge's or tracker's closing reference for a
  ticket (`Closes #<n>`, `Closes PROJ-12`).
- **Why:** the problem from `## Spec`, two lines at most.
- **What changes:** behavior for users, then the shape in the code; never a file-by-file restatement of the diff.
- **Review guide:** where to start reading, the one spot worth a careful look, and a row per file that matters, with its
  risk.
- **How to try it:** the walkthrough's Try it, condensed.
- **Acceptance:** every scenario from `## Spec`, one line each, with the test name that proves it, the outside check, or
  `manual` unticked. This list is the spec's lasting record once the folder is gone.
- **Decisions:** the `Decided:` assumptions and the `- decision` lines a reviewer would question.
- **Checks and review:** the last runs of the project's checks, and the review summary from the `- review` lines.
- Leave out prose paragraphs, command output, your reasoning, dropped findings and emoji.
