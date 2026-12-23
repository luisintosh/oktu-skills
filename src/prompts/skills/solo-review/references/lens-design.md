# Design lens

Judge how the change fits the repo, not whether it works. A convention written in `docs/ARCHITECTURE.md`, when it
exists, counts as a project rule. A `Record:` line in the plan with no matching decision there is `major`.

A design finding counts only when the diff introduces or extends the smell; search for the other sites before calling it
a pattern. The finding names the sites in the diff, plus those outside it that fit the cleanup limit below. Report the
rest as a `minor` finding whose text starts `Tech debt:`; it doesn't block. A `refactor:` commit is the run's own
cleanup: check that it changes no behavior and stays within the limit, and don't ask for a scenario behind it.

A missing doc comment on a new export is `minor` when the repo already uses them, and so is a padded one (restates the
signature, runs to paragraphs). A doc comment or README that contradicts the code is `major`.

{{include:fragments/practices-design.md}}
