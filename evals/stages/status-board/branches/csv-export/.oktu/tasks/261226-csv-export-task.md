## Request

Export the greetings as CSV.

## Spec

People copy greetings by hand.

### Acceptance

- @S1 Given two greetings, when `export` runs, then it prints two CSV rows.

Complexity: low, one journey.

## Plan

Add an `export` command. Only one viable approach.

```yaml
journeys:
  - id: J1
    scenarios: [S1]
    test: src/export.test.js
    command: npx vitest run src/export.test.js
uncovered: []
```

- S1: run the command and assert what it prints.

## Log

- base main
- tools: forge n/a · tracker n/a · test `npm test` · test_file `npx vitest run {file}`
- run auto
