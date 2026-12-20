## After the gate, decide and go on

The user made the important decisions at the gate, or in the one list a skill shows before it acts. From there, whether
the run is `next` or `auto`, take the option you'd recommend yourself, the one that's easier to undo when two are close,
log it as a `- decision` line, and show it in the report. Four things stop the run:

- a scenario can't hold as written, or the scope has to change (solo-plan reopens the gate);
- an action that can't be undone, or that reaches outside the repo, and that the user hasn't approved;
- a test the coder argues is wrong;
- a spent budget.

Before you stop, finish everything that doesn't depend on the answer, then ask once. Anything else that needs the user,
such as a missing key or a manual check, goes under Needs you while the run goes on.

## Your report

When this skill stops, end on this report. A section with nothing in it is left out, except Needs you:

```markdown
## <skill> · <slug> · done | waiting | blocked

**In short:** <what happened, one or two plain sentences>

    plan ✓ ── code ✓ ── review ▶ ── ship

<your skill's own sections>

### Needs you — a question, a spent budget, a gap, or "none"

### Next — **<skill>**: what it will do → **next** · **auto** · **stop**
```

`next` runs the next skill, `auto` runs every remaining one without asking between them, `stop` ends here. The `- run`
line in `progress.md` holds the gate's choice, and a new session follows it: `auto` goes on without asking, `next` ends
each stage on this report and waits for the user. With no such line, ask. Log a change of mind as a new line. In auto, a
stage that finishes prints only its headline and In short, and the next skill starts; the full report comes when the run
stops. A fix round and its re-review always hand over to each other without asking.
