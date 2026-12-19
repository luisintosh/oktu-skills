## Your report

End on this report. A section with nothing in it says "none", so nothing drops out unseen:

```markdown
## <skill> · <slug> · done | waiting | blocked

**In short:** <what happened, one or two plain sentences>

    plan ✓ ── code ✓ ── review ▶ ── ship

<your skill's own sections>

### Needs you — a question, a spent budget, a gap

### Next — **<skill>**: what it will do, on which tier, why → **next** · **auto** · **stop**
```

`next` runs the next skill, `auto` runs every remaining one without asking between them, `stop` ends here. Auto answers
only that question: every other question a skill asks still waits for the user. Nothing stores the choice; a new session
asks again. Keep the current skill's steps, and in auto the skills left, in your tool's todo list.
