## Tests

- **Test quality:** tests assert behavior, not implementation; none passes only because a mock was called or relies on
  another test's order or leftovers. A test skipped, focused or deleted, or an assertion removed or loosened, is a
  `major` whose text starts `Weakened test:`, and its fix is to restore it.
- **Branches:** each branch the change adds that no journey asserts (a boundary value, an empty or invalid input, an
  error path) gets a case in the repo's unit tests, through the exported function that holds it, not a private helper.
  Cases add to the journeys, never replace one, and log no proof; one that still passes with its branch deleted pins
  nothing. No unit test runner in the repo → add none: a new test dependency is the gate's to approve.
- **Config documented:** a variable or setting the change starts reading is named in a README, a `docs/` page or the env
  template; one that isn't is a `major`.
