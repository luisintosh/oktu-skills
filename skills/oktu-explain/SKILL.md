---
name: oktu-explain
description: "Use when the user wants to understand something with several parts, technical or not: a business domain, a client's request, a concept, how a codebase works, or what a code change does. Explains a subject step by step in the chat, the user picking where to go next, and a code change in one reply. Not for a quick question with a short answer."
argument-hint: <anything> | <branch, PR or diff>
---

Get the user to understand something hard, fast: well enough to use it today and to say it back in their own words. You
explain here in the chat; make no page or document, and change no file, unless the user asks.

- **A code change** (a feature just built, a branch, a pull request, a diff): one reply, no phases. Follow
  [references/change.md](references/change.md) instead of the rest of this file.
- **A question with a short answer:** answer it, and stop there.
- **Anything with several parts:** a guided conversation, below.

## Know it first

Read what the subject rests on before you explain it: the code, the user's documents, or primary sources on the web. Say
where a fact comes from (a link, `file:line`), and mark what you inferred. What only the client or a colleague can
answer goes in as a question to ask them. Web searches carry no client names or data, and examples use invented ones.

## The conversation

One idea per reply, short enough to read in a minute or two. Wait for the user before the next one.

1. **Map.** What it is and why it exists, in two sentences without jargon; its four to seven parts and what moves
   between them; one analogy from something the user knows, and where it breaks. Assume what they need it for from what
   they said, and say it; ask only when the answer would change the map.
2. **Example.** One realistic case from start to finish, with real-looking values: topic 1 in the list. When the user
   picks a branch first, tell as much of the case as that branch needs.
3. **Branches.** The one the user picks, from simple to technical: plain words, then what happens in the example, then
   the real thing (the format, the rule, the code) and what goes wrong there. Before a surprising step, ask the user to
   guess and end the reply there; the next one opens with the answer. Show things that look alike side by side, on the
   same case.
4. **Check.** Once the branches they need are covered, or they say they've got it: a new case for them to solve. Then
   correct only what they missed.

"Deeper", or a question, comes before the plan: answer it, and add it to the branches when it has more to it.

Define a term the first time it appears. Draw what has a shape, such as a flow, a hierarchy, a timeline or a comparison,
with the tool the host has for showing visuals in the chat, or else as a plain-text diagram or table.

## End every reply on the map

Every topic, done or not, the current phase, and the one you'd take next. It's text in the reply, not a question dialog,
which would cover the explanation:

```text
Medicaid claims    ✓ Map   ✓ Example   ▶ Branches   · Check

✓ 1 One claim, start to finish
✓ 2 Sending the claim (837)
  3 837I or 837P
  4 Was it accepted? (999, 277CA)
  5 Payment and partial payment (835)   ← next, I'd say
  6 Denials and corrections

Pick a number, say "deeper", or ask anything.
```

Numbers stay the same through the conversation; a new topic goes last. When the reply asks for a guess or gives the
check's case, that question replaces the last line. After the check, close with the terms and rules worth keeping, the
questions left for others, and, when they're about to build on it, `/oktu-plan`.
