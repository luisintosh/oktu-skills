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

`next` runs the next skill, `auto` runs every remaining one without asking between them, `stop` ends here. Auto answers
only that question: every other question a skill asks still waits for the user. Nothing stores the choice; a new session
asks again. In auto, a stage that finishes without a question prints only its headline and In short, and the next skill
starts; the full report comes when the run stops. A fix round and its re-review hand over to each other without asking:
the fix-round budget bounds that loop.
