# The catalog

Every guardrail you can give a verdict. **From** is the earliest phase it pays in; **needed when** narrows it, risk
conditions included, checked against the code; **not when** is where it's waste. **Runs at**: hook (AI-tool hook after
an edit), commit (pre-commit), PR (PR CI), deploy (the deploy pipeline), prod (production). **You**: `set up` (you add
the config and code) or `recommend` (you describe it and add only the code-side hookup).

**The basics** are proposed without evidence once the project reaches their phase and the repo lacks them, in this
order: linter, formatter, type checking, a smoke test, CI on every PR, secrets scanning, test protection and the finish
check; from deploying, the dependency audit and the smoke test after deploy; from released, exception tracking and
health checks.

## Static and fast

| Guardrail                                     | From      | Needed when                                                         | Not when                             | Runs at    | You    |
| --------------------------------------------- | --------- | ------------------------------------------------------------------- | ------------------------------------ | ---------- | ------ |
| Formatter                                     | prototype | always                                                              | never                                | hook       | set up |
| Linter, recommended rules                     | prototype | always                                                              | never                                | hook, PR   | set up |
| Type checking                                 | building  | the language has one (TS, mypy, Sorbet)                             | throwaway scripts                    | PR         | set up |
| Stricter types (null checks, no implicit any) | building  | null or type bugs reach review                                      | a prototype                          | PR         | set up |
| Dead code and complexity checks               | building  | the codebase passes ~10k lines or several authors                   | a prototype                          | PR         | set up |
| Module boundaries and import cycles           | building  | the code has layers or modules that agents or people cross          | a single small module                | PR         | set up |
| Security static analysis (SAST)               | building  | the code handles auth, payments, personal data or untrusted input   | none of those                        | PR         | set up |
| Custom lint rule                              | building  | the same review finding twice, and no ready-made rule catches it    | a ready-made rule exists             | hook, PR   | set up |
| Secrets scanning                              | prototype | the code handles credentials or ships anywhere                      | never, once code leaves a laptop     | commit, PR | set up |
| Dependency audit and update bot               | deploying | dependencies ship to users; from building when risk conditions hold | a prototype                          | PR         | set up |
| CI on every PR                                | building  | more than one person or agent writes code                           | a solo prototype                     | PR         | set up |
| Pre-commit hooks                              | building  | checks under 30 seconds exist                                       | the checks are slow: keep them in CI | commit     | set up |

## Tests before production

| Guardrail                       | From      | Needed when                                                                     | Not when                             | Runs at | You       |
| ------------------------------- | --------- | ------------------------------------------------------------------------------- | ------------------------------------ | ------- | --------- |
| Smoke test                      | prototype | there's a way to start the app                                                  | never                                | PR      | set up    |
| Unit tests                      | building  | logic with branches lives outside the framework                                 | glue code only                       | PR      | set up    |
| Component tests                 | building  | there's UI with state                                                           | no UI                                | PR      | set up    |
| Functional and acceptance tests | building  | features have scenarios (oktu-plan's journeys)                                  | never, once building                 | PR      | set up    |
| A regression test per fixed bug | building  | always, once building                                                           | a prototype                          | PR      | set up    |
| Contract tests                  | building  | an API is consumed by another service or a client you don't deploy together     | one deployable                       | PR      | set up    |
| Coverage on changed code        | building  | tests exist and reviews find untested paths                                     | a prototype; a total-coverage target | PR      | set up    |
| Benchmark tests                 | building  | a hot path has a known budget                                                   | no performance requirement           | PR      | set up    |
| Performance budgets             | released  | users feel latency or page weight                                               | internal tools                       | PR      | set up    |
| Usability and UI/UX review      | building  | user-facing UI changes                                                          | no UI                                | PR      | recommend |
| Property-based tests            | operating | parsers, serializers, money or date math; from building when those are critical | code without invariants              | PR      | set up    |
| Fuzz tests                      | operating | the code parses untrusted input; from deploying when it faces the internet      | trusted input only                   | PR      | set up    |
| Mutation tests                  | operating | critical code whose tests must be trusted (billing, auth)                       | everywhere else: slow                | PR      | set up    |
| Formal verification             | operating | safety-critical or consensus logic                                              | almost always                        | PR      | recommend |
| Threat modeling                 | building  | the code handles auth, payments or personal data                                | no sensitive data or trust boundary  | PR      | set up    |
| Penetration tests               | released  | the code handles auth, payments or personal data                                | internal tools behind SSO            | deploy  | recommend |

## Deploy

| Guardrail                | From      | Needed when                                            | Not when                      | Runs at | You       |
| ------------------------ | --------- | ------------------------------------------------------ | ----------------------------- | ------- | --------- |
| Integration tests        | deploying | the code talks to a database, queue or third-party API | no external dependency        | PR      | set up    |
| Config tests             | deploying | config differs per environment                         | one environment               | PR      | set up    |
| Smoke test after deploy  | deploying | always, once deploying                                 | never                         | deploy  | set up    |
| Load tests               | deploying | before a launch or a traffic change                    | internal tools with few users | deploy  | set up    |
| Soak tests               | deploying | long-running jobs or processes leak over time          | short-lived requests only     | deploy  | recommend |
| Shadowing or tap compare | deploying | a risky rewrite replaces a live path                   | new features with no old path | deploy  | recommend |

## Release

| Guardrail                    | From     | Needed when                                   | Not when                          | Runs at | You       |
| ---------------------------- | -------- | --------------------------------------------- | --------------------------------- | ------- | --------- |
| Exception tracking           | released | real users                                    | never, once released              | prod    | set up    |
| Monitoring and health checks | released | real users                                    | never, once released              | prod    | set up    |
| Feature flags                | released | features ship on dates other than their merge | every change ships at once safely | prod    | set up    |
| Canary or staged rollout     | released | a bad deploy hurts many users at once         | few users; instant rollback       | deploy  | recommend |
| Traffic shaping, rate limits | released | public endpoints or bursty clients            | internal only                     | prod    | set up    |

## After release

| Guardrail                  | From      | Needed when                                           | Not when                 | Runs at | You       |
| -------------------------- | --------- | ----------------------------------------------------- | ------------------------ | ------- | --------- |
| Structured logs and events | released  | someone debugs production from logs                   | never, once released     | prod    | set up    |
| Tracing                    | operating | a request crosses several services                    | one service              | prod    | set up    |
| Profiling                  | operating | cost or latency matters at scale                      | low traffic              | prod    | recommend |
| Real user monitoring       | operating | a web UI whose speed matters to the business          | no browser UI            | prod    | set up    |
| A/B tests                  | operating | product decisions wait on user behavior               | no traffic to split      | prod    | recommend |
| Teeing                     | operating | a new backend must match an old one on live traffic   | no replacement under way | prod    | recommend |
| Chaos tests                | operating | redundancy is claimed and never exercised             | a single instance        | prod    | recommend |
| Dynamic exploration        | operating | complex state spaces production keeps surprising      | simple CRUD              | prod    | recommend |
| Auditing                   | released  | the code changes money, permissions or health records | none of those            | prod    | set up    |
| On-call runbooks           | operating | someone gets paged                                    | nobody is on call        | prod    | recommend |

## The AI-tool layer

From prototype on, for the coding tools the repo already uses: see [ai-layer.md](ai-layer.md) for each item's needed
when and how to set it up per tool.
