# Outside checks at ship

- **A `manual` verdict** goes to the user with its steps: they check it and you record `pass` with their words as the
  evidence, they waive it and you record `waived`, or they install a browser tool, you log it as `- browser <tool>` and
  hand back to solo-review to rerun those rows.
- **The QA comment**, once the PR is open: the `## QA` table, its `repro` column included, as one comment opening with
  `Written by solo-ship:`. Evidence files that live outside the repo are described, not linked. Without a forge, the
  table goes in the final commit's message instead.
