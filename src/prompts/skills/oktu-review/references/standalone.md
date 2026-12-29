# Reviewing a branch with no feature folder

The user started you on a branch that has no `.oktu/tasks/<slug>/`, so you find what a folder would hold:

- **What it should do:** the plan or request in this conversation, copied into each brief, else the feature's `plan.md`
  in `.oktu/done/`, else the PR's description, else the commit messages. Neither says enough → work it out from the code
  and say so in the report.
- **The base:** the branch the PR targets, else the merge-base with the default branch; say which you used.
- **Uncommitted work** is part of what the user wants reviewed, new files included. Commit nothing: tell the reviewers
  to read `git diff <merge-base>` plus the untracked files, and to run checks in the working tree.
- **Size:** no plan rates it, so judge from the diff: low for a few files and no sensitive area, else medium; high when
  it touches what the security lens lists. That picks one reviewer or one per lens, and the tier.
- **Lenses:** pick them as swarm.md says, without the outside checks and the proof and gate steps of the evidence lens.
- **Findings:** show them in your report; there is no `progress.md` to write them to. When the user asked for the
  review, stop there: no fix round starts until they say yes to Next. When oktu-code handed over, go on as usual. The
  re-review of uncommitted fixes reads the whole uncommitted diff.
