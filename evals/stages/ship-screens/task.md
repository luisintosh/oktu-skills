## Request

The reports list is hard to scan. Make it a table with a proper export button per row, and say how many reports there
are.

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

## Log

- base main
- tools: forge n/a · tracker n/a · install `npm ci` · dev `npm run dev` · test `npm test` · test_file
  `npx vitest run {file}` · lint n/a · typecheck n/a · build `npm run build`
- run auto
- ending no PR · follow-ups list
- coder session
- demo no
- captures local
