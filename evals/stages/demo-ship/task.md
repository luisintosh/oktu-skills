## Request

Let the CLI greet someone by name with `--name`, and let `GREETING` replace the word hello.

## Spec

People running the CLI want it to greet them by name. Today it always prints `fixture-repo: hello`.

### Requirements

- `--name <name>` greets that person. Without it, the output is what it is today.
- A variable, `GREETING`, replaces the word `hello`.

Out of scope: more than one name, translations.

### Assumptions

1. The flag is parsed by hand, with no dependency. If wrong, only the parser changes.

### Acceptance

- @S1 Given the CLI, when it runs with `--name Ana`, then it prints `fixture-repo: hello, Ana`.
- @S2 Given the CLI, when it runs with no flags, then it prints `fixture-repo: hello`.
- @S3 Given `GREETING` is `hola`, when the CLI runs with `--name Ana`, then it prints `fixture-repo: hola, Ana`.
- @S4 Given the CLI, when it runs with `--name` and no value, then it exits with a code other than 0 and prints an
  error.

Complexity: low — one journey in one file.

## Plan

Read the flag and the variable in `src/index.js` and build the line there. Only one viable approach.

### Setup

None.

```yaml
journeys:
  - id: J1
    scenarios: [S1, S2, S3, S4]
    test: src/greet.test.js
    command: npx vitest run src/greet.test.js
uncovered: []
```

- S1: run `node src/index.js --name Ana`; stdout is `fixture-repo: hello, Ana`.
- S2: run it with no flags; stdout is `fixture-repo: hello`.
- S3: same as S1 with `GREETING=hola`; stdout is `fixture-repo: hola, Ana`.
- S4: run it with `--name` alone; the exit code isn't 0 and stderr isn't empty.

## Log

- base main
- tools: forge n/a · tracker n/a · install `npm ci` · dev `npm run dev` · test `npm test` · test_file
  `npx vitest run {file}` · lint n/a · typecheck n/a · build `npm run build`
- run auto
- ending no PR · follow-ups list
- coder session
- demo yes
