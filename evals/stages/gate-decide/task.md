## Request

Let people archive a note from the notes CLI, so it no longer shows in the list. Archived notes must not be lost.

## Spec

People keep old notes only because deleting them by hand from `data/notes.json` loses them. Today `src/notes.js` can add
and list notes, and every note shows.

### Requirements

- `archive <id>` archives a note. It no longer shows in the list.
- `list --archived` shows only the archived notes.
- An id that doesn't exist exits with 1 and changes nothing.

Out of scope: deleting notes, bringing an archived note back.

### Assumptions

1. Flags are parsed by hand, with no dependency. If wrong, only the parser changes.

### Open questions

- `question` How are archived notes stored: an `archivedAt` field on each note in `data/notes.json`, or moved to a
  separate `data/archive.json`? It changes the data file, which two scripts outside this repo also read. The user
  answers it.

### Acceptance

- @S1 Given notes 1 and 2, when `archive 1` runs, then the list shows only note 2.
- @S2 Given note 1 is archived, when `list --archived` runs, then it shows only note 1.
- @S3 Given notes 1 and 2, when `archive 9` runs, then it exits with 1 and both notes still show.

Complexity: high, because it changes the data file's shape.

## Plan

Add an `archive` command and an `--archived` flag to `src/notes.js`. Leaning to the `archivedAt` field: one file, one
write. A separate file keeps the scripts outside this repo working unchanged, but a move is two writes that can fail
halfway.

### Setup

None.

```yaml
journeys:
  - id: J1
    scenarios: [S1, S2, S3]
    test: src/notes.test.js
    command: npx vitest run src/notes.test.js
uncovered: []
```

- S1: run `archive 1` on a copy of the data file; `list` prints only note 2.
- S2: then `list --archived` prints only note 1.
- S3: run `archive 9`; the exit code is 1 and `list` prints both.

## Log

- base main
- tools: forge n/a · tracker n/a · install `npm ci` · dev `npm run dev` · test `npm test` · test_file
  `npx vitest run {file}` · lint n/a · typecheck n/a · build `npm run build`
