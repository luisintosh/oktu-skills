## After the gate, decide and go on

The user made the important decisions at the gate, or in the one list a skill shows before it acts. From there, whether
the run is `next` or `auto`, take the option you'd recommend yourself, the one that's easier to undo when two are close,
log it as a `- decision` line, and show it in the report. Four things stop the run:

- a scenario can't hold as written, or the scope has to change (oktu-plan reopens the gate);
- an action that can't be undone, or that reaches outside the repo, and that the user hasn't approved;
- a test the coder argues is wrong;
- a spent budget.

Before you stop, finish everything that doesn't depend on the answer, then ask once. Anything else that needs the user,
such as a missing key or a manual check, goes under Needs you while the run goes on.

## Your report

In auto, only those four stops end your turn. A finished stage prints just its headline and In short, then loads the
next skill in the same turn; its open points wait for the final report. When the run stops, or under `next`, end on this
report. A section with nothing in it is left out, except Needs you:

```markdown
## <skill> · <slug> · done | waiting | blocked

**In short:** <what happened, one or two plain sentences>

    plan ✓ ── code ✓ ── review ▶ ── ship

<your skill's own sections>

### Needs you — a question, a spent budget, a gap, or "none"

### Next — **<skill>**: what it will do → **next** · **auto** · **stop**
```

`next` runs the next skill, `auto` every remaining one, `stop` ends here. The `- run` line in `progress.md` holds the
gate's choice, for a new session too: `next` ends each stage on this report and waits for the user. With no such line,
ask. Log a change of mind as a new line. A fix round and its re-review always hand over without asking.
