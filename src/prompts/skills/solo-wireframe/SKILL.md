Let the user see an interface before anyone builds it: a gray wireframe in the browser within a minute, cheap enough to
throw away. It settles what each screen holds, how it's grouped and what matters most. Color, type, final copy,
clickable prototypes and code are out.

## Pick the size

| The request                               | Draw                                                                   |
| ----------------------------------------- | ---------------------------------------------------------------------- |
| one screen or an idea                     | that screen in two or three layouts, the one you'd pick marked         |
| a screen that exists (a file, route, URL) | `Now`, as it is today, next to the layout you propose                  |
| a flow, a whole app, an epic              | a map of the screens: [references/board.md](references/board.md) first |
| a change to a page you drew               | only what the user named                                               |

Layouts differ in structure, in what comes first and how the task moves, not in where a button sits. If you can only
think of one good layout, draw one.

## Draw it

1. **Don't ask, assume.** Draw on what you were told and what the repo shows: read only the code the screen touches, for
   its real fields, names and states. What you had to guess becomes an `assume:` line, which the user corrects by
   replying.
2. **Write the text.** Each screen is a few lines in the format of [references/screens.md](references/screens.md).
   Labels, names and amounts are realistic and add up. The layout you'd pick gets its notes, each a choice and why it
   helps the user, and its empty and error states.
3. **Make the page.** Copy the template to `wireframe.html`, in a new temporary folder outside the repo or at the path
   the user gave, then add your text below its last line, `<script type="text/plain" id="src">`, by editing that line.
   Don't read the rest or rewrite it: it's long and the same every time.

   ```sh
   cp "<this skill's folder>/references/template.md" "<folder>/wireframe.html"
   ```

4. **Let it check itself.** The page looks for text that doesn't fit, dead links and lines it can't read, and writes the
   result on its root element: `data-check="ok"`, or the problems, also shown at its top. Read it with any browser you
   can run, such as
   `<chrome> --headless --user-data-dir="$(mktemp -d)" --virtual-time-budget=5000 --dump-dom "file://<page>" | grep -m1 -o 'data-check="[^"]*"'`,
   and fix the lines it names. Take no screenshots: the user judges the design. No browser → say it wasn't checked.
5. **Open it** for the user when you can, and reply with its path, the layout you'd pick with the reason, and the
   assumptions most likely to be wrong. A few lines; the page says the rest.

## Change it

Your text is the end of the page, from the `title:` line on; `grep -n '^title:'` finds it. Read from there, edit only
the lines the user's reply is about, and check again. Ids and note numbers of what didn't change stay, so "B.2" means
the same in every round; `round:` goes up by one. They pick a layout → remove the others, unless they want to keep
comparing.

## Hand it on

Once the user is happy, their pick's text, without its notes, is what a plan or a ticket needs: paste it in a code block
with the assumptions they confirmed, and offer `/solo-plan` with it, or stop there. The page itself is disposable.

Nothing goes into the repo, unless the user names a path there, or online.
