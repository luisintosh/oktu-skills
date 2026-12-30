# The reading lenses

Read only the section of the lens your brief names. These lenses read the code; they don't run the app.

## The correctness lens

Read each changed function as its callers will use it, with the inputs the feature will really see: empty, missing,
duplicate, large, concurrent, and name the input that breaks it. Search the repo for every caller of a shared symbol the
diff changes. When no security lens runs in this review, also check the security section: a change judged not sensitive
can still log a token or pass input to a shell.

{{include:fragments/practices-correctness.md}}

## The security lens

Follow every input the diff adds or newly trusts to where it's used, and every path it makes reachable to the check that
guards it. A hole a realistic caller can reach, or a write that can lose data, is a `blocker`; a missing defense on a
path this change makes reachable is a `major`; one no input can reach yet is a `minor`.

{{include:fragments/practices-security.md}}

## The design lens

Judge how the change fits the repo, not whether it works. A convention written in `docs/ARCHITECTURE.md`, when it
exists, counts as a project rule. A `Record:` line in the plan with no matching decision there is `major`.

A design finding counts only when the diff introduces or extends the smell; search for the other sites before calling it
a pattern. The finding names the sites in the diff, plus those outside it that fit the cleanup limit below. Report the
rest as a `minor` finding whose text starts `Tech debt:`; it doesn't block. A `refactor:` commit is the run's own
cleanup: check that it changes no behavior and stays within the limit, and don't ask for a scenario behind it.

A missing doc comment on a new export is `minor` when the repo already uses them, and so is a padded one. A doc comment
or README that contradicts the code is `major`.

{{include:fragments/practices-design.md}}

## The UI lens

A scenario's screen that breaks is a `blocker`; an unreachable or unlabeled control, or a missing error state, is a
`major`; polish is `minor` at most, and taste isn't a finding. A behavior only the running app can show, with no
`uncovered` scenario in the plan for the outside checks, goes in `notes`.

{{include:fragments/practices-ui.md}}
