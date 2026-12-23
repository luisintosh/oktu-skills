# docs/GUARDRAILS.md

The project's guardrails roadmap, and the durable record of why its tooling is what it is. Sections in this order; an
empty one is left out, except `## Signals`.

```markdown
# Guardrails

Phase: building (confirmed 2026-12-18). Signals: CI on every PR, no deploy config, no users yet. `packages/lab`:
prototype.

## In place

| Guardrail        | Runs at | Since      | Why                                       | Step                                |
| ---------------- | ------- | ---------- | ----------------------------------------- | ----------------------------------- |
| strictNullChecks | PR      | 2026-12-18 | a null crash in CSV export reached review | `src/export/` strict; rest baseline |
| Biome format     | hook    | 2026-11-02 | formatting noise in every review          | full                                |

## Next

| Guardrail                          | Why now                                                | Cost                 |
| ---------------------------------- | ------------------------------------------------------ | -------------------- |
| integration tests against Postgres | 3 SQL bugs in Signals since 2026-11; picked 2026-12-18 | 1 CI job, ~2 minutes |

## Later

| Guardrail          | Needed when                 |
| ------------------ | --------------------------- |
| exception tracking | the first production deploy |

## Not needed

- Formal verification: no safety-critical logic.

## Declined

- Import cycle rule (2026-12-18): too noisy for the legacy `src/old/` tree.

## Retired

- Snapshot tests for the admin UI (2026-12-18): 6 misfires in Signals, no bug caught.

## Signals

- 2026-12-18 · tool-catchable · null dereference · src/export/csv.ts (strictNullChecks)
- 2026-12-18 · misfire · snapshot tests · failed on a style-only change
```

- **Step** records how far a gradual adoption has gone; `full` when it's done.
- **`## Next`** is in order of value: solo-plan offers its first row not yet picked at the next gate. **picked
  `<date>`** in a row: the user chose it, and the next solo-guardrails run applies it. A no at a gate moves the row to
  `## Declined`.
- **Phase** says `confirmed <date>`, or `inferred <date>` until the user has seen it.
- **Signals** is append-only, one line each: the date, `tool-catchable`, `convention`, `misfire`, `late-failure`,
  `flaky` or `phase`, what happened, where, and the guardrail it points at. The full audit counts them.
- A guardrail moves between sections; it never sits in two. Write the current state, with no history beyond the dates.
