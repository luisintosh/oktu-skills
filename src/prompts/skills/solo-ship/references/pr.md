# The PR body

A description, written once for people and never read back: the user reads it to know the feature as if they had
written it, and a reviewer to review it in a few minutes. It answers their questions in the order they ask them: what is
this, why, how does it work, where do I look, how do I try it, does it do what was asked, what was decided. Evidence
sits collapsed at the end. Leave out a section with nothing in it, except Acceptance.

```markdown
Written by solo-ship:

**Reports can be exported as CSV; above 10,000 rows the file streams.** Closes LIN-142.

## Why

Finance copies report tables into spreadsheets by hand every month. Exporting removes that step.

## How it works

1. `src/routes/reports.ts:csv` takes `GET /reports/:id.csv` and checks access.
2. `src/export/csv.ts:writeRows` quotes and writes each row; above 10,000 rows it streams.
3. `src/export/export.ts:88` now shares its writer with the PDF export.

## Review guide

Start at `src/export/csv.ts:writeRows`. Worth a careful look: the writer shared with the PDF export.

| File                    | Change     | Risk                    |
| ----------------------- | ---------- | ----------------------- |
| `src/export/csv.ts`     | new writer | medium: quoting rules   |
| `src/export/export.ts`  | shared     | medium: PDF uses it too |
| `src/routes/reports.ts` | new route  | low                     |

## How to try it

Start: `pnpm dev`, open http://localhost:3000/reports and sign in as `staff@example.test`.

1. @S1 Open any report → Export CSV: the file opens in a spreadsheet with accents intact.
2. @S4 Open the 12k-row demo report → Export CSV: the download starts at once.

## Acceptance

- [x] @S1 Quoted fields are escaped: test `exports quoted fields`
- [x] @S4 A report above 10,000 rows streams: test `streams above the cap`
- [x] @S6 The download works from the browser: checked from outside, below
- [ ] @S7 Opens in Excel on Windows: manual, steps below

## Decisions

- CSV only; XLSX is a follow-up (agreed with the requester).
- Node streams instead of a library, so no new dependency.

## Setup required

- `EXPORT_MAX_ROWS` in the deploy environment (from `src/export/README.md`).

## Follow-ups

- LIN-150 XLSX export

<details><summary>Checks, review and QA</summary>

lint passed · typecheck passed · 142 tests passed

Written by solo-review: 3 reviewers (evidence, correctness, security); 2 findings fixed, none open.

| scenario | verdict | evidence                                     | repro                                |
| -------- | ------- | -------------------------------------------- | ------------------------------------ |
| @S6      | pass    | the browser downloaded `report-1.csv`, 4 KB  | Reports → any report → Export CSV    |
| @S7      | manual  | Excel on Windows: accents and columns hold   | open the file in Excel on Windows    |

</details>
```

- **First line:** what the feature does in one bold sentence, then the forge's or tracker's closing reference for a
  ticket (`Closes #<n>`, `Closes PROJ-12`).
- **Why:** the problem from `## Spec`, two lines at most.
- **How it works:** the path one request takes, from the `- how` lines, numbered `file:symbol` steps; a fenced diagram
  only when the flow branches.
- **Review guide:** where to start, the one spot worth a careful look and why, and a row per file that matters, with its
  risk.
- **How to try it:** how to start (the `dev` command, the URL or entry point, the account or data needed), then per
  scenario the steps that walk its When and what shows, from the `- try` lines and the `## QA` repro column. A scenario
  with no steps logged gets steps worked out from the diff, marked as not run; never a guess shown as tested.
- **Acceptance:** every scenario from `## Spec`, one line each, with the test name that proves it, the outside check, or
  `manual` unticked. This list is the spec's lasting record once the folder is gone.
- **Decisions:** the `Decided:` assumptions and every `- decision` line.
- **Setup required:** the plan's `### Setup` and the `## Configuration` of each README the diff touched, beyond `None.`
- **Checks, review and QA:** the last runs of the project's checks, the review summary from the `- review` lines, and
  the `## QA` table. Evidence files outside the repo are described, not linked.
- Leave out prose paragraphs, command output, your reasoning, dropped findings and emoji.
