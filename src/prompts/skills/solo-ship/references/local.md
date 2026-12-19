# Without a remote

The repo has no remote, or the user wants no PR. Everything up to step 5 runs as usual, so the commit that removes the
folder already carries the PR body, and `git log` keeps the problem, the acceptance list, the decisions, the review
summary and the QA table after the folder is gone. Follow-up tickets still go to the tracker when there is one; a
tracker doesn't need a remote.

There's nothing to push or mark ready. End with "`feat/<slug>` is ready to merge locally" and the command the user would
run (`git merge --squash feat/<slug>` from `<base>`, or their own way). You don't run it.
