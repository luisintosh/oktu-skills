## Request

Invite a teammate by email.

## Spec

Teams share one account today.

### Acceptance

- @S1 Given a team, when `invite ana@example.test` runs, then Ana is listed as invited.

Complexity: medium, a new data file.

## Plan

Add an `invite` command and `data/invites.json`. Only one viable approach.

```yaml
journeys:
  - id: J1
    scenarios: [S1]
    test: src/invite.test.js
    command: npx vitest run src/invite.test.js
uncovered: []
```

- S1: run the command and assert what it prints.

## Log

- base main
- tools: forge n/a · tracker n/a · test `npm test` · test_file `npx vitest run {file}`
- run auto
- approved 2026-12-27
- proof J1 red · exit 1 · expected 1 invite, got 0
- blocked oktu-plan: @S1 can't hold for an address already on the team; should a second invite fail or be ignored?
