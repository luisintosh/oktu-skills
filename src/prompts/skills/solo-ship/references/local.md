# Without a remote

The repo has no remote, or the user wants no PR. Everything up to step 6 runs as usual; then:

- The commit that removes the folder carries the PR body you drafted as its message body, under a subject such as
  `docs: remove the csv export plan`, with the QA table when `## QA` had rows. `git log` then keeps the problem, the
  acceptance list, the decisions and the review summary after the folder is gone.
- Follow-up tickets still go to the tracker when there is one; a tracker doesn't need a remote.
- There's nothing to push or mark ready. End with "`feat/<slug>` is ready to merge locally" and the command the user
  would run (`git merge --squash feat/<slug>` from `<base>`, or their own way). You don't run it.
