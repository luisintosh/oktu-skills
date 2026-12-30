Follow the repo's existing idiom first (`docs/ARCHITECTURE.md` when present, neighbouring modules). One occurrence is
code, two is a coincidence, the third is a pattern; flag or fix a smell (duplication, a misplaced rule, loose state,
over-engineering) only where it is in code this change writes or touches.

- **Docs, minimal:** each new or changed export gets a one-line doc comment in the repo's idiom saying what it's for,
  plus a line only for what the signature can't show. No comment narrates the change or restates a name.
- **The cleanup limit:** existing code gets cleaned up along with the change only where a test runs it, within about
  five files and 150 lines in all.
