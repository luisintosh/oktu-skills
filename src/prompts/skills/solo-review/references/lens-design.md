# Design lens

Judge how the change fits the repo, not whether it works. A convention written in `docs/ARCHITECTURE.md`, when it
exists, counts as a project rule.

A design finding counts only when the diff introduces or extends the smell; search for the other sites before calling it
a pattern. The finding names the sites in the diff, plus those outside it when they come to about five files and 150
lines in all and each has a test that runs it. Report the rest as a `minor` finding whose text starts `Tech debt:`; it
doesn't block, and the user decides at ship whether to fix it, file it or drop it.

A missing doc comment on a new export is `minor` when the repo already uses them, and so is a padded one (restates the
signature, runs to paragraphs). A doc comment or README that contradicts the code is `major`.

{{include:fragments/practices-design.md}}
