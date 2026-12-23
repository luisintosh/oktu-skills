# Plan review

Check the spec against the request, then the plan against the spec and the code as it is today.

**Spec**

- Requirements are testable as written; an adjective with no number or named behavior is a finding.
- Each scenario observes what the request asks, from outside the system.
- Each happy path has its counterparts: empty or missing input, permission denied, duplicate or concurrent actions, an
  upstream failure, a limit reached. A write whose target can change before it saves has a scenario where it changes
  before the save, which carries the version or id the client first read, or a `Decided:` assumption that the last write
  wins. Specs with only happy paths are the most common failure.
- Claims about how the system behaves today hold up; check the load-bearing ones in the code.
- Every requirement traces to a scenario and back. Scenario ids are unique; a gap left by a removed scenario is fine.
- Assumptions state a default and what breaks if it's wrong; one that would change scope belongs in open questions.
- Out of scope is stated, no implementation choices leak into the spec, and the complexity rating matches its reasons.

**Plan**

- The approach fits the code as it is: it reuses what exists instead of building a parallel module, and the rejected
  alternatives are real, not strawmen.
- A request with a Direction section: the plan follows its flow steps and decisions or raises the difference, and has a
  `Record:` line for each decision the ticket says to record.
- What's missing: error paths, a migration and how it rolls back, callers that rely on behavior the plan changes, setup
  a human has to do, and any choice a user would notice that the plan leaves open, since the run won't ask about it
  later.
- Each journey tests through the public boundary with the cheapest test that can fail its Then. A unit test of an
  internal helper as the acceptance bar is a blocker; so is an e2e test where a cheaper one could assert the Then. A
  Then about what the client holds or sends, proven only by a journey below the UI, is a major: it needs a component or
  UI test, or `uncovered`.
- Each command runs with the repo's own runner; a wrong runner or path is a blocker.
- Every scenario is claimed: by a journey, as `uncovered`, or under `### Blocked` with the ticket it waits on. More than
  one journey has a one-line reason; more than three is a finding. A new test dependency is named.
- From `released` on in `docs/GUARDRAILS.md`, a `### Rollout` section says how it ships and rolls back.
