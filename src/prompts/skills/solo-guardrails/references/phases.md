# Phases

Where a project is, read from the repo, confirmed by the user. They follow the testing spectrum from pre-production to
post-release; the AI-tool layer runs through all of them.

| Phase     | The project…                      | Signals in the repo                                                                                  |
| --------- | --------------------------------- | ---------------------------------------------------------------------------------------------------- |
| prototype | explores; code may be thrown away | few commits or contributors, no CI, no tests or a handful, README says demo, spike, POC              |
| building  | builds real features, no users    | CI on PRs, a test suite, no deploy config or only a preview one                                      |
| deploying | has a deploy target               | Dockerfile, `fly.toml`, `vercel.json`, `wrangler.*`, Terraform, k8s manifests, a deploy workflow     |
| released  | has real users                    | release tags or a changelog, an error-tracking or analytics SDK, a status page, user-facing docs     |
| operating | runs with sustained traffic       | tracing or metrics SDKs, runbooks, an on-call or incident doc, SLOs, several services or regions     |

- A signal is a hint, not a verdict: show the ones you found and let the user settle the phase. An answer like "we
  launch next month" puts the project at `deploying` with `released` items as `later`.
- A monorepo gets a phase per package when they differ (`apps/web` released, `packages/lab` prototype), one otherwise;
  a guardrail scoped to a package follows that package's phase.
- The phase moves forward when the user says so, usually after a session review spots the signal. It rarely moves back;
  when it does (a rewrite starts as a prototype), the items of later phases become `later`, not removed.
