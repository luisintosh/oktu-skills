# Full audit

1. **Phase.** Infer it, per package in a monorepo when they differ, from the signals in [phases.md](phases.md); it heads
   the list in step 4, with its signals, for the user to correct.
2. **Inventory** what's in place against the catalog, with the AI-tool layer for each coding tool the repo uses
   ([ai-layer.md](ai-layer.md)).
3. **Verdicts.** Give every item in [catalog.md](catalog.md) one: in place, next, later, not needed, declined, or
   retire. An item's risk condition (auth, payments, personal data) is checked against the code, not assumed. Count
   repeats in `## Signals`: the same tool-catchable finding twice makes its guardrail `next` (a custom lint rule when no
   ready-made one catches it); a guardrail with misfires and no catches is a `retire` candidate.
4. **Propose**, in one list that is the audit's only question: the phase you inferred, then at most three guardrails,
   the most value for the least cost first, never ahead of the phase; retiring one is a proposal too, removed only when
   the user picks it. Each says why now, what it costs (config, dependencies, run time, money), where it runs, and
   whether you set it up or only recommend it; a runtime one names the vendor you'd use. A "yes" accepts the phase and
   all of them. A corrected phase changes the verdicts, so show the list again.
