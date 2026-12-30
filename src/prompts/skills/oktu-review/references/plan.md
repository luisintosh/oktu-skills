# Plan review

Check the spec against the request, then the plan against the spec and the code as it is today. What each section has to
hold is in oktu-plan's `references/format.md` (its folder sits next to this skill's): read it, and report what doesn't
meet it. Specs with only happy paths are the most common failure. An acceptance test on an internal helper is a
`blocker`, and so are a wrong runner or path in a command and an e2e test where a cheaper one could assert the Then; a
Then about what the client holds or sends, proven only below the UI, is a `major`.

Then look for what the writer can't see in their own plan:

- **Claims about today's code.** Check the load-bearing ones in the code. The approach reuses what exists instead of
  building a parallel module.
- **The alternatives** are real, not strawmen, and the complexity rating matches its reasons.
- **The ticket's Direction**, when the request has one: the plan follows its flow steps and decisions or raises the
  difference, and has a `Record:` line for each decision the ticket says to record.
- **What's missing:** a requirement or a counterpart with no scenario, error paths, a migration and how it rolls back,
  callers that rely on behavior the plan changes, setup a human has to do, and any choice a user would notice that the
  plan leaves open, since the run won't ask about it later.
