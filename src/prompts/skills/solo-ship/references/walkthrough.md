# Walkthrough

What the user needs to know the feature as if they had written it. Build it from the `- how` and `- try` lines in
`progress.md`, the `repro` column of `## QA`, and the diff, which you read yourself wherever those leave a gap. Write for
someone who hasn't opened the code yet: plain words, real names, no restating the spec.

```markdown
## Walkthrough

**How it works**

Staff save a payment with no customer; it lands as "unidentified" and the list can filter on that.

1. `src/payments/form.tsx:PaymentForm` posts the form; the customer field is now optional.
2. `src/payments/api.ts:createPayment` validates it and stores `customer_id: null`.
3. `db/migrations/0042_payment_customer_nullable.sql` lets the column be null.

**Try it**

Start: `pnpm dev`, then open http://localhost:3000/payments and sign in as `staff@example.test`.

1. @S1 Save a payment with no customer: New payment → amount 120 → leave Customer empty → Save. You should see it in
   the list, tagged "Unidentified".

**Look at first**

1. `src/payments/api.ts:createPayment`: every other caller still sends a customer; check none relied on it being set.

**Deviations**

1. Reused `Badge` for the tag where the plan sketched a new component.
```

- How it works: add a fenced diagram only when the flow branches.
- Try it: how to start (the `dev` command, the URL or entry point, the account or data needed), then per scenario the
  steps that walk its When and what the user should see. Commands and values are the ones really used. A scenario with
  no steps logged gets steps worked out from the diff, marked as not run; never a guess shown as tested.
- Look at first: one to three places, each with why.
- Deviations: every `- decision` line, or `None.`
