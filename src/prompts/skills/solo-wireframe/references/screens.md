# Writing screens

One line per part, top to bottom; `|` separates items. The page draws desktop and phone from the same lines.

```text
title: Invoices that chase themselves
about: Small studios lose track of who has paid. This list answers it at a glance.
assume: One person per company, no roles
nav: Invoices | Clients | Reminders

## A* Table first | Everything on one page; dense on a phone
head: Invoices | [?Search clients] | [[New invoice]] | {1}
tabs: *All 48 | Overdue 6 | Paid 28 | {2}
cols: Client | Due | >Amount | Status
- Acme Ltd // INV-1048 | 19 days late | $1,200.00 | <Overdue!>
- Dune Supplies // INV-1045 | Due 30 Dec | $615.00 | <Sent>
note: New invoice is always in reach | It is the most frequent task.
note: Tabs answer "who owes me?" | The counts say it before anyone taps.
empty: No invoices yet | Your first one takes two minutes. | New invoice
error: Invoices didn't load | Your data is safe. | Try again

## B Late ones first | Chasing gets faster; finding an old invoice takes longer
…
```

**The page:** `title`, `about` (the problem and what changes), `assume` (one line per guess), `nav` (a sidebar) or
`topnav`, and `device: phone` for a phone app.

**A screen** starts with `## <id>[*] <name> | <its trade-off>`; `*` marks the one you recommend. About the screen, not
drawn on it: `on` (its place in the navigation, the first by default), `note` (a choice, then why it helps the user),
`empty`, `error`, and `bare` for one centered card without navigation, such as a sign in.

**Parts**

```text
head: Title | items             the screen's title, with items on the right
title: text: small: label:      a heading, a paragraph, a muted line, a bold label
bar: items                      items in a row; "foot:" keeps them at the bottom
field: Client = Acme | Due      inputs side by side, filled or empty; "area:" is a tall one
choose: *CSV | Excel            options, * on the chosen one; "tabs:" are tabs
cols: Name | >Amount            a table's header, > aligns right; rows alone make a list
- [x] Acme | $10                a row, here with a checkbox
total: Tax = $1 | Total = $11   sums, the last one strong
grid: 7                         cards or a calendar, from rows of "cell | *current cell"
image: Map | 200                a placeholder that high
chart: Sales | 3 5 4            bars
split: 2 1 … then … end         columns of those widths; "then: desktop" leaves one off the phone
box: Name … end                 a panel; "dialog:" is one over the screen
html: …                         anything else, in plain gray HTML
```

`split`, `then`, `box`, `dialog` and `end` each take their own line. On the phone a table keeps its first column and its
`>` one, or the last; the other cells move under the first.

**In a part's text:** `[[Main action]]`, one per screen at most, `[Button]`, `[?Search]`, `_link_`, `<Status>`,
`<Strong!>`, `**bold**`, and `{1}` where the first `note` points: every note needs its number on the drawing. `//`
starts a second, smaller line in `text`, items, options and cells. Page lines, notes and states are plain text.
