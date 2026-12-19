# The ship checklist

The review already ran the gate's checks: the evidence lens ran every journey and the project's checks at HEAD, saw
each logged red was a real failure and no test got looser, and checked that no code came before approval and the plan
didn't change after it. This checklist makes sure nothing moved since. Show one line per item, `✓` or `✗` with what
fails.

- **The tree is clean.** `git status` shows nothing, and the folder holds only `plan.md` and `progress.md`.
- **The review is current and settled.** The last `- review` line is at HEAD, or at a commit after which only the
  feature folder changed; the evidence lens ran in it; and no row in `## Review` is `open` except minors whose text
  starts `Pre-existing:` or `Tech debt:`.
- **QA is settled.** Each `uncovered` scenario has a `## QA` row, and each verdict is `pass`, or `manual` or `waived`
  settled with the user.

A failed item names what to do: a dirty tree → ask the user what the changes are; a stale or unsettled review →
solo-review, or solo-code for a fix round; unsettled QA → step 2, or solo-review for a `fail`.
