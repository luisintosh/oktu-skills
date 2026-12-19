# The gate checklist

Run each item against `progress.md`, `plan.md` and git, and show one line per item, `✓` or `✗` with what fails. Every
item passes before anything is published.

- **C1 every scenario is claimed.** Each `@S<n>` in `## Spec` is in a journey's `scenarios` or in `uncovered`, and each
  journey's test file exists.
- **C2 the gate held.** `progress.md` has an `- approved` line; no commit outside the folder came before the first one
  (`git log --format=%h\ %ad\ %s <base>..HEAD`); and no commit touched `plan.md` after the last `- approved` line.
- **C3 nothing stray.** `git status` is clean, and no file under the folder other than `plan.md` and `progress.md`.
- **C4 the review is settled.** A `- review` line at HEAD, or at a commit after which only `progress.md` changed; no row
  in `## Review` is `open` except minors whose text starts `Pre-existing:` or `Tech debt:`.
- **C5 the outside checks are settled.** Each `uncovered` scenario has a `## QA` row, and each verdict is `pass`, or
  `manual` or `waived` settled with the user.
- **C6 the proof holds.** Each journey has a red line and a green line, the green at a commit whose test file and code
  haven't changed since, or a later green that covers them. Run each journey's command once more at HEAD; it passes.

A failed item names what to do: C1 or C2 → solo-plan; C4 or a failing journey → solo-code's fix round; C5 → step 2;
C3 → ask the user what the stray changes are.
