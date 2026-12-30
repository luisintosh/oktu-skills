# Fix rounds

## Testing a fix

Test what the fix can reach: `test_file` on the tests of the files you changed, then every journey's command. Run the
full `test` as well when the fix changes code that other parts of the repo use.

A finding that quotes an outside reviewer's suggested change: apply it as written when it fixes the whole issue. A
`Weakened test:` finding: restore the test and fix the code; when you're sure the test was wrong, leave it as it is, say
why in the `- fix` line, and the user decides.

While the round is open, also fix the `Tech debt:` rows that fit the cleanup limit in [practices.md](practices.md), in
their own `refactor:` commit.

## Logging

Once the round's tests pass, log `- fix <n>: R1 fixed · R3 rebutted: <reason> · checks: <command>: exit <code>, …`
naming each command you ran, update a `- try` line only when the fix changed the way to see it work, and commit the
round with the task file. Leave the rows' statuses to the re-review, which judges your claims.

## Without a task file

A fix round for oktu-feedback, or on a branch that never had one: as the workflow file says, with nothing logged.
