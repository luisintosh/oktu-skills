## Your report

End on this report, sections in this order; one with nothing in it says "none", so nothing drops out unseen:

```markdown
## <skill> · <slug> · done | waiting | blocked

**In short:** <what happened, one or two plain sentences>

    plan ✓ ── code ✓ ── review ▶ ── ship ── guardrails

### What changed — `path/file.ts`: its part, in a few words

### Proof — | Journey | Scenarios | Failed without the code | Passes |

### Decisions I made — numbered: a choice the plan left open, and why

### Needs you — a question, a spent budget, a gap

### Next — **<skill>**: what it will do, on which tier, why → **next** · **auto** · **stop**

State: branch … · base … · folder … · complexity … · commits <first>..<last> · left: <skills>
```

Your skill says which sections it swaps. The State line is for whichever skill runs next. `next` runs the next skill,
`auto` runs every remaining one without asking between them, `stop` ends here. Auto still stops wherever the user
decides: the gate, a spent budget, a weakened test, a spec gap, a question from a reviewer or coder, a `manual` QA
verdict, the follow-up decisions, marking the PR ready, picking guardrails. Nothing stores the choice; a new session
asks again. Keep the current skill's steps, and in auto the skills left, in your tool's todo list.
