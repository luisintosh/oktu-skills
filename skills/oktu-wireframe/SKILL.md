---
name: oktu-wireframe
description: "Use when the user wants to see, sketch or rethink an interface before it's built: a new screen, an existing one, or a whole flow as a map of screens. Draws gray wireframes on one browser page, with layouts to compare. Not for colors, branding or building the UI."
argument-hint: <idea, screen or flow> | <page> <what to change>
---

Let the user see an interface before anyone builds it: a gray wireframe in the browser within a minute, to settle what
each screen holds and in what order. Color, type, final copy, clickable prototypes and code are out.

## Pick the size

- **One screen, or a new idea:** its main screen in two or three layouts, the one you'd pick marked. They differ in
  structure, in what comes first and how the task moves, not in where a button sits. Only one good layout → draw one.
- **A screen that exists** (a file, route or URL): `Now`, as it is today, next to the layout you propose.
- **Several screens**, only when the user asks for a flow or a whole app, or for an epic: a map of them. Read
  [references/board.md](references/board.md) for this one.

## Draw it

1. **Don't ask, assume.** Draw on what you were told and what the repo shows: read only the code the screen touches, for
   its real fields, names and states. A guess that shapes the drawing becomes an `assume:` line, for the user to
   correct.
2. **Write the text** in the format of [references/screens.md](references/screens.md), with realistic data. Only the
   layout you'd pick gets notes and its empty and error states.
3. **Make the page.** Copy `references/template.md` from this skill's folder to `wireframe.html` in a new temporary
   folder, or where the user said. Then read line 162, its last, and add your text after it with your edit tool: shell
   commands that write files are often refused. Don't read the rest or rewrite it. Nothing goes into the repo or online
   unless the user asks.
4. **Let it check itself.** Run in a browser, the page writes `data-check="ok"`, or its problems, on its root element.
   Fix the lines it names, counted from `title:`. Take no screenshots: the user judges the design. No browser → say it
   wasn't checked.

   ```sh
   <chrome> --headless --user-data-dir=/tmp/wireframe-chrome --virtual-time-budget=5000 --dump-dom file://<page> 2>/dev/null | grep -m1 data-check=
   ```

5. **Open it** when you can, and reply in a few lines: its path, the layout you'd pick and why, and the assumptions most
   likely to be wrong.

## Change it

Your text starts at line 163 of the page: read from there, edit only the lines the user's reply is about, and check
again. Keep ids and note numbers, so "B.2" means the same in every round; a new note goes last, and a removed part's
note is rewritten for what took its place. Nothing did → renumber and say so.

## Hand it on

Once the user is happy, paste the text of the screens they chose, without the notes, in a code block with the
assumptions they confirmed, and offer `/oktu-plan` with it.
