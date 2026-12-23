# Sources beyond the code

A prototype, a design board or a written doc the user hands you counts as evidence, like the code. Read it before you
write the requirements it covers.

- **Prototype code:** derive the behavior rules from it: statuses and their transitions, validations, the disabled and
  empty states, what each action does. The prototype shows intended behavior, not the target architecture.
- **Flow diagrams and boards:** each branch of a flow is a candidate scenario. A branch the board leaves out, such as an
  error or a rejection, is an open question.
- **Unreadable sources:** a link you can't open or a file you weren't given is a blocker until the user shares it or
  says to proceed without it.

**The ticket's epic** was approved before the ticket. Its core flow, data model and costly-to-reverse decisions bind
this feature where the ticket's Direction and Data model sections name them, and an open question there is still open. A
plan that needs something else asks the user in the interview, and an approved change goes back to the epic
(`/oktu-epic`). An epic that has moved on since the ticket was written is a conflict to raise too.

When two sources disagree, such as the ticket and the prototype, or the board and the code, raise it as an open question
instead of picking one.
