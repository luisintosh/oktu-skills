## Request

Search notes by word.

## Spec

People scroll through every note.

### Acceptance

- @S1 Given two notes, when `search printer` runs, then it prints the matching one.

Complexity: low, one journey.

## Plan

Add a `search` command. Only one viable approach.

```yaml
journeys:
  - id: J1
    scenarios: [S1]
    test: src/search.test.js
    command: npx vitest run src/search.test.js
uncovered: []
```

- S1: run the command and assert what it prints.

## Log

- base main
- tools: forge n/a · tracker n/a · test `npm test` · test_file `npx vitest run {file}`
- run auto
- approved 2026-12-28
- proof J1 red · exit 1 · expected 1 match, got 0
- proof J1 green · 1 passed
- try S1: `node src/index.js search printer`; the matching note shows
