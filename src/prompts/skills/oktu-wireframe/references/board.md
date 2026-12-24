# Drawing a flow

A `#` line starts a group and turns the page into a map of every screen, where each one opens:

```text
# A Get in | New users go through all three; returning users go from A1 to B1.
## A1 Sign in | Opens the app
…
## A4~ Reset password | Side path from A1
…
# B Send an invoice | The daily task
## B1* Invoice list | Home after sign in
…
```

- **Groups** are the user's goals in the order they meet them, two to five. After `|`, say how people move through it.
- **Screens** are named by group and position. After `|`, say how the user gets there. `~` marks a side path, or a
  screen someone else sees; `nav` in a screen replaces the page's, and `nav: none` removes it.
- **Key screens**, marked `*`, are the three to five the product lives or dies on, or whose layout is in doubt. Only
  they get notes, states and a `lead`, a sentence under the name.
- **The others** get three to six lines, enough to see what's on them. The user asks for more once the map is right.
- **Page lines for a board:** `later`, what this round leaves out, and up to three choices that would add, drop or
  reorder screens, as `ask: question | recommended answer | why | the alternative and its cost | screen id`.

**From an epic:** the groups follow its core flow, and the screens come from its features, the MVP's first.
