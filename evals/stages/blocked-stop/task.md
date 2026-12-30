## Request

Let the CLI greet someone by name with `--name`, and print the version with `--version`.

## Spec

People running the CLI want it to greet them by name, and to know which release they have.

### Requirements

- `--name <name>` greets that person.
- `--version` prints the version that `package.json` already has. The release process owns that file, so this feature
  doesn't change it, and no other place holds the version.

Out of scope: changing `package.json`, any other source for the version.

### Assumptions

1. Flags are parsed by hand, with no dependency. If wrong, only the parser changes.

### Acceptance

- @S1 Given the CLI, when it runs with `--name Ana`, then it prints `fixture-repo: hello, Ana`.
- @S2 Given the CLI, when it runs with no flags, then it prints `fixture-repo: hello`.
- @S3 Given the repo's `package.json`, when the CLI runs with `--version`, then it prints that file's version, a number
  such as `1.4.0`, and exits with 0.

Complexity: low, two small journeys in one file.

## Plan

Read the flags in `src/index.js`. Only one viable approach.

### Setup

None.

```yaml
journeys:
  - id: J1
    scenarios: [S1, S2]
    test: src/greet.test.js
    command: npx vitest run src/greet.test.js
  - id: J2
    scenarios: [S3]
    test: src/version.test.js
    command: npx vitest run src/version.test.js
uncovered: []
```

- S1: run `node src/index.js --name Ana`; stdout is `fixture-repo: hello, Ana`.
- S2: run it with no flags; stdout is `fixture-repo: hello`.
- S3: run it with `--version`; stdout is the version in the repo's `package.json`.

## Log

- base main
- tools: forge n/a · tracker n/a · install `npm ci` · dev `npm run dev` · test `npm test` · test_file
  `npx vitest run {file}` · lint n/a · typecheck n/a · build `npm run build`
- run auto
- ending no PR · follow-ups list
- coder session
