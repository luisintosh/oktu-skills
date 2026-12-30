Show every feature in progress and what it waits for. You change nothing: no file, branch, checkout, commit or pull
request. You start nothing; the user picks what goes on.

## Look

With a remote, `git fetch` first. Then read, without checking anything out:

- **Branches and worktrees.** Every local and remote branch, and every worktree (`git worktree list`), whose
  `.oktu/tasks/` holds a task file outside `done/`: `git ls-tree -r --name-only <branch> .oktu/tasks`, then
  `git show <branch>:<path>`. In a worktree, read the file on disk, which may be newer. A feature counts once, under the
  branch its file is named for, local or remote, whichever is ahead.
- **Open pull requests**, with whatever tool this session has for the forge: unticked acceptance boxes, failing checks
  and unanswered review comments. A shipped feature, its task file in `done/`, stays on the board while its pull request
  is open. No forge → go on with the branches.

## Read the stage

Take the first that matches; a green, `- try` or `- review` line above the last `- approved` no longer counts:

| The task file or pull request shows                          | Stage   | It waits for                          | To continue            |
| ------------------------------------------------------------ | ------- | ------------------------------------- | ---------------------- |
| a `- blocked` line with no `- unblocked` after it            | its own | the user's answer; quote the question | `/<that skill> <slug>` |
| no `- approved` line since the plan last changed             | plan    | the user, at the gate                 | `/oktu-plan <slug>`    |
| a journey without a green line, or no `- try` line           | code    | nobody                                | `/oktu-code <slug>`    |
| no review at the branch's last code change                   | review  | nobody                                | `/oktu-review <slug>`  |
| that review has an open row, or a `fail (code)`              | code    | nobody: a fix round                   | `/oktu-code <slug>`    |
| that review is settled                                       | ship    | nobody                                | `/oktu-ship <slug>`    |
| an open pull request with unanswered comments or a red check | shipped | the user's go on the fixes            | `/oktu-feedback <PR>`  |
| an open pull request with an unticked manual check           | shipped | the user's check                      | the check's steps      |
| any other open pull request                                  | shipped | the user's merge                      | its link               |

## Show

One table, what waits for the user first, then the rest by the last commit:

```markdown
| Feature | Stage | Waits for | Continue with |
| ------- | ----- | --------- | ------------- |
```

A feature in another worktree also says where. Below it, one sentence: how many need the user, and which you'd take
first.
