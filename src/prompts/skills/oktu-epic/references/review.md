# Reviewing the drafts

Each review is yours first, then a fresh generic subagent's (no role skill; the brief is its whole task). Pass inline
the drafts, the checklist below that fits them, and the repo path for checking `file:line` claims. It edits nothing and
returns one line per finding, `<F<n> or section> | blocker|major|minor | <problem> | <fix>`, or `none`. Apply every
blocker and major, and note rejected findings with a reason. A finding that would change what the user already approved
is a question at the next stop, not an edit. A blocker fixed → a fresh reviewer goes over only what changed and the
findings that were open, two extra passes at most; what's still open goes to the user. No subagent available → run the
same brief yourself as a separate pass and say so.

## The roadmap

Brief the reviewer as someone who has the problem and is using the product for the first time, and who also has to pay
for it if the direction is wrong. What a fix can't settle goes into Risks or Open questions.

- **Value:** a belief written as if it were sourced, an assumption that collapses the roadmap but isn't tested early, a
  success criterion nothing built can prove, a checkpoint whose result wouldn't change anything.
- **Flow:** walk the core flow with only the MVP's features built. Where does it dead-end, ask for something the user
  doesn't have, or leave them stuck after an error? A step no feature serves is a gap; a feature that serves no step
  says why it's needed.
- **Architecture:** a costly-to-reverse decision listed as an assumption, missing, or recorded by no feature; one that
  contradicts the existing architecture without saying so; flexibility built for a change nobody expects.
- **Features:** hidden dependencies, layers disguised as features, the biggest risk sequenced late, scope holes, data no
  feature creates or uses, a migration no feature owns, features too entangled to ship alone.
- **Never silently dropped**, each in a slot the format already has (a decision, a feature, a risk, an assumption or a
  non-goal): scalability, deployment, rollback, monitoring, documentation, maintenance, auth, migration or backfill,
  telemetry, accessibility, error and empty states.
- **History:** text narrating the document's own edits ("changed X because…"); the roadmap reads as the current plan.

## The work items

Brief the reviewer as an adversarial product owner who wants these tickets to fail review before engineers see them, and
pass the approved roadmap with them.

- **Fit:** each item serves a success criterion and contradicts no non-goal; together they deliver the MVP and every
  criterion, with no gaps or overlaps.
- **Direction:** each item matches the approved flow, decisions and data model, and names the ones it touches, no more.
- **Quality:** a title that names a topic instead of an outcome, criteria that aren't testable (prefer Given/When/Then;
  thresholds are numbers) or only describe looks, two outcomes in one item, an out-of-scope list that misses the obvious
  neighbours, a proposed solution presented as decided when it isn't, an open question with no owner or no word on
  whether it blocks starting.
- **Handover:** an engineer with no context could start from the item alone.
