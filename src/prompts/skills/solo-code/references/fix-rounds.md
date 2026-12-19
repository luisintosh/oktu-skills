# Fix rounds

## Testing a fix

Test what the fix can reach: `test_file` on the tests of the files you changed, then every journey's command. Run the
full `test` as well when the fix changes code that other parts of the repo use. Where several of those tests share a
runner, run them in one invocation that names each test file, rather than one run each, since starting the runner can
cost more than the tests. A run that covers several journeys logs a green line for each, with the same pass line.

## Logging

Once the round's tests pass, commit it, then log `- fix <n> at <sha>: R1 fixed · R3 rebutted: <reason> · checks: <command>:
exit <code>, …` naming each command you ran. Leave the rows' statuses in `## Review` to the re-review, which judges
your claims. Update `- how:` and `- try` lines only when the fix
changed the path a request takes or the way to see it work. Commit `progress.md` with the round.
