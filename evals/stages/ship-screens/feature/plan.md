# report-list

## Spec

People who export reports lose their place in the list: names and links run together, and nothing says how many there
are.

### Requirements

- The reports page lists reports in a table, with an Export CSV button on each row.
- A line above the table counts them.

Out of scope: sorting, paging.

### Assumptions

None.

### Acceptance

- @S1 Given two reports, when someone opens the reports page, then each is a table row with its own Export CSV button.
- @S2 Given one report, when someone opens the reports page, then it says `1 report`; with none, `0 reports`.

Complexity: low — one journey in one file.

## Plan

Change the page's markup and styles in `src/index.js`. Only one viable approach.

### Setup

None.

```yaml
journeys:
  - id: J1
    scenarios: [S1, S2]
    test: src/list.test.js
    command: npx vitest run src/list.test.js
uncovered: []
```

- S1: serve two reports; the page holds a row with a button for each.
- S2: serve one report, then none; the page holds `1 report`, then `0 reports`.
