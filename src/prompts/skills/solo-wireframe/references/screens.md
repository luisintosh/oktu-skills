# Writing screens

One line per part, top to bottom. `|` separates items on a line. The page draws desktop and phone from the same lines,
and folds the middle columns of a table into its first one on the phone.

```text
title: Invoices that chase themselves
about: Small studios lose track of who has paid. This list answers it at a glance.
assume: One person per company, no roles
nav: Invoices | Clients | Reminders

## A* Table first | Everything on one page; dense on a phone
on: Invoices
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

**The page:** `title`, `about` (the problem and what changes), `assume` (repeat it), `nav` or `topnav`, `round`, `later`
(what this round leaves out), `device: phone` for a phone app. One line per question the drawing raises, three at most:
`ask: question | recommended answer | why | the alternative and its cost | screen id`.

**A screen** starts with `## <id>[*] <name> | <its trade-off>`; `*` marks the one you recommend. `Now` is a fine id for
today's screen. About the screen, not drawn on it: `on` (where it sits in the navigation), `lead`, `note`, `empty`,
`error`, and `bare` for one centered card without navigation, such as a sign in.

**Parts**

| Line                                          | Draws                                                                                                    |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `head: Title \| items`                        | the screen's title, with items on the right                                                              |
| `title:` `text:` `small:` `label:`            | a heading, a paragraph, a muted line, a bold label                                                       |
| `bar: items` `foot: items`                    | items in a row; `foot` stays at the bottom                                                               |
| `field: Client = Acme \| Due`                 | inputs side by side, filled or empty; `area:` is a tall one                                              |
| `choose: *CSV \| Excel` `tabs: *All \| Late`  | options or tabs, `*` on the chosen one                                                                   |
| `cols: Name \| >Amount` then `- cell \| cell` | a table, `>` aligns right; rows alone make a list                                                        |
| `- [x] Acme \| $10`                           | a row with a checkbox                                                                                    |
| `total: Tax = $1 \| Total = $11`              | sums, the last one strong                                                                                |
| `grid: 7` then `- cell \| *cell`              | cards or a calendar, `*` on the current one                                                              |
| `image: Map \| 200` `chart: Sales \| 3 5 4`   | a placeholder that high; bars                                                                            |
| `split: 2 1` … `then` … `end`                 | columns with those widths; `then: desktop` leaves one off the phone, such as the open item beside a list |
| `box: Name` … `end` `dialog: Name` … `end`    | a panel; a dialog over the screen                                                                        |
| `html: …`                                     | anything else, in plain gray HTML, when no part fits                                                     |

**In any text:** `[[Main action]]`, one per screen at most, `[Button]`, `[?Search]`, `_link_`, `<Status>`, `<Strong!>`,
`**bold**`, `main // second line // third`, and `{1}` where the first `note` points.
