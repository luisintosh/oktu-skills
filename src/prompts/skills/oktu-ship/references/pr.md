# The PR body

Written for the user, to know the feature as if they wrote it, and for a reviewer, to review it in a few minutes. Leave
out a section with nothing in it, except Acceptance.

```markdown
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

Review: 3 reviewers (evidence, correctness, security); 2 findings fixed, none open.

| scenario | verdict | evidence                                    | repro                             |
| -------- | ------- | ------------------------------------------- | --------------------------------- |
| @S6      | pass    | the browser downloaded `report-1.csv`, 4 KB | Reports → any report → Export CSV |
| @S7      | manual  | Excel on Windows: accents and columns hold  | open the file in Excel on Windows |

</details>

<sub>Written by oktu-ship, to record the decisions made.</sub>
```

- **First line:** `Closes <ticket>`, or `Part of <ticket>` when `### Blocked` holds a scenario, so the merge doesn't
  close it. **Why:** from `## Spec`. **How it works:** the path one request takes, as numbered `file:symbol` steps.
- **How to try it:** from the `- try` lines and the `## QA` repro column. Leave out the blocked scenarios. Any other
  with no steps logged gets steps worked out from the diff, marked as not run; never a guess shown as tested.
- **Before and after:** with screenshots, the posted description, not the commit's message, gets a `## Before and after`
  section after How to try it: a `| Before | After |` table per area, each image uploaded by the forge
  (`gh pr create --attach`) with alt text that says what it shows. An upload fails once the pull request is open → retry
  it on that one. Can't be uploaded → leave the section out and give the paths in your report.
- **The demo video** stays out: it's the user's, on their machine, and only your report gives its path.
- **Acceptance:** every scenario from `## Spec`, with the test that proves it, the outside check, or unticked: a
  `manual` one with its steps, one under `### Blocked` with the ticket it waits on. It stands on its own, without
  sending the reader to the archived plan.
- **Decisions:** the `Decided:` assumptions and every `- decision` line; the ones a user would notice come first, since
  nobody was asked about them. **Setup required:** the plan's `### Setup` and the `## Configuration` of each README the
  diff touched.
- **Signature:** the last line, only when the body has Decisions.
- **Checks, review and QA:** the last check runs, the review summary and the `## QA` table. Evidence files outside the
  repo are described, not linked. Leave out dropped findings.
