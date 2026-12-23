# Drawing a flow

A board is a map of every screen, grouped by what the user came to do, where each one opens. The user reviews the map
and the key screens in the first round; drawing the rest in detail before they agree on the map is wasted work.

A `#` line starts a group and turns the page into a board:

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

- **Groups** are the user's goals in the order they meet them, two to five. After the group's name, say how people move
  through it.
- **Screens** are named by group and position. After `|`, say how the user gets there. `~` marks a side path, or a
  screen someone else sees.
- **Key screens**, marked `*`, are the ones the product lives or dies on, or whose layout is in doubt: three to five.
  They get a `lead`, notes and states.
- **The others** get three to six lines and nothing else: enough to see what's on them. Familiar ones, such as sign in,
  look the way people expect.
- **`ask` lines** hold the choices that would add, drop or reorder screens.

A next round details the screens the user asks for. A change of plan edits only the screens it touches, and `about` says
in one sentence what changed.

**From an epic:** the groups follow its core flow, its MVP's screens come first, and the roadmap's features say which
screens exist. Each screen belongs to the feature that builds it.
