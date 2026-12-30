# Evidence lens

You judge whether the tests prove the scenarios, and you run things; the other code lenses only read. Every feature
review has this lens. Judge each command by its output, not only its exit code. Test files in the diff are under review
too, not evidence. With no task file, as on a branch reviewed outside a feature, run only the project checks.

1. **Run it yourself.** Each journey's `command` at HEAD, then typecheck, lint, test and build where the repo has them,
   then the guardrails `docs/GUARDRAILS.md` lists as in place that run as their own command. A journey that fails, or
   ran none of its tests, is a `blocker`. A project check failing in code the feature touched is a `blocker` naming the
   command and the output lines that matter; one elsewhere goes in `notes`.
2. **The reds are real.** Each `- proof … red` line in the task file quotes the run that failed without the code. One
   that failed for any reason but the missing behavior (a syntax error, an unrelated broken import, a runner that never
   started) is a `blocker`; one that failed only on loading new code proves no assertion, so check its assertions pin
   each Then. No red line → replay it, as below.
3. **The scenarios are pinned.** Walk each scenario through the diff to the code that makes its Then hold and the
   assertion that proves it; a scenario its journey test doesn't really pin is a `major`.
4. **No test got looser.** Compare each journey test with its version at the last `- approved` commit, or its first
   committed version when it came later, and every other changed test with the base. A `Weakened test:` finding (below)
   names the `git diff` to show. A change the latest approved scenarios call for isn't looser.
5. **The gate held.** `git log -s --format='%h %s' -L '/^## Spec/,/^## Log/:<task file>'` lists the commits that touched
   the spec or plan. Read it with the `- approved` lines: none of this feature's code before the first approval (earlier
   work on a branch the user chose to stay on doesn't count), and none after a change to the spec or plan that no later
   `- approved` line covers (joining an older version's two files into one isn't). A broken gate is a `blocker`.

Your brief says the tree holds changes that aren't the feature's → run everything in a throwaway worktree at HEAD,
outside the repo.

To replay a red, also when 2 or 3 looks wrong and reading can't settle it: in a throwaway worktree outside the repo,
check out the base, copy in the journey's test files and a stub of any new code they load, and run its command. A test
that doesn't fail on an assertion there is a `blocker`.

## Contract

- **Scenarios hold:** each changed path does what its scenario's Given/When/Then says, not only its test going green.
- **Coverage, both ways:** every changed code path maps to a scenario (apart from a `refactor:` commit, which changes no
  behavior, the checks the gate approved, and work the branch held before the approval), and every scenario is asserted
  by its journey test through the public boundary, not by a unit test of an internal helper. The second direction is the
  one that ships untested.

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
