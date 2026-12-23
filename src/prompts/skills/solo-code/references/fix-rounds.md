# Fix rounds

## Testing a fix

Test what the fix can reach: `test_file` on the tests of the files you changed, then every journey's command. Run the
full `test` as well when the fix changes code that other parts of the repo use. Where several of those tests share a
runner, run them in one invocation that names each test file, rather than one run each, since starting the runner can
cost more than the tests. A run that covers several journeys logs a green line for each, with the same pass line. A
failing project check needs no new acceptance test.

A finding that quotes an outside reviewer's suggested change: apply it as written when it fixes the whole issue. A
`Weakened test:` finding: restore the test and fix the code; when you're sure the test was wrong, leave it as it is, say
why in the `- fix` line, and the user decides.

While the round is open, also fix the `Tech debt:` rows that fit the cleanup limit in [practices.md](practices.md), in
their own `refactor:` commit.

## Logging

Once the round's tests pass, log `- fix <n>: R1 fixed · R3 rebutted: <reason> · checks: <command>: exit <code>, …`
naming each command you ran, update a `- try` line only when the fix changed the way to see it work, and commit the
round with `progress.md`. Leave the rows' statuses to the re-review, which judges your claims.

## Without a feature folder

A fix round for solo-feedback, or on a branch that never had a folder: log nothing. The items, the checks you ran and
their results go in your report, or in your reply when you were started with a brief; commands come from AGENTS.md or
the manifests. Fixes to work the user hasn't committed stay uncommitted with it.
