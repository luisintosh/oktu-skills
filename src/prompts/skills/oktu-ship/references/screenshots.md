# Before and after

- **What to take.** Each area the change makes look different, four at most, the ones people meet first. A new screen
  has only an after.
- **The before** runs from the commit the branch started from, `git merge-base <base> HEAD`, so nothing else merged
  since shows up. Check it out with `git worktree add --detach` in a temporary folder from `mktemp -d`, with its own
  install and port, and the user's env files copied in. The user's checkout stays on this branch, unstashed.
- **Both run on the user's local setup**, as [Where it runs](#where-it-runs) says, and on the same local database: a
  relative path in the env files would give the worktree a copy, so make it absolute. The branch changes the database
  schema → the before gets a temporary database with the same records, since old code can undo the new schema as it
  starts.
- **The same but for the change.** One script starts what isn't running, adds the invented records, takes every image
  and removes them, so records, account, state, viewport and crop match.
- **Nothing private.** Everyone who can read the pull request sees these images, so no real data, secrets or home paths.
  On the local database, a filter, an account you made or a crop leaves the user's own records out; only when none of
  them can does that pair go on a separate setup.
- **The browser** is the `- browser` line's tool when it can save an image to a file, else Playwright, installed in the
  temporary folder, driving a Chrome already on the machine (`channel: "chrome"`) before it downloads one.
- **Look at every image.** A blank, loading or error page gets taken again, and a pair with no visible difference is
  dropped. A bug this shows is handled as the checklist's demo section handles one; with no folder in `.oktu/tasks/`, it
  goes under Needs you instead.
- **Keep them** in their own `mktemp -d /tmp/oktu-XXXXXX`, as `<area>-before.png` and `<area>-after.png`, never
  committed. Then stop what you started and remove your records, the worktree and the temporary folder. The report says
  where they ran and anything left behind.

It never holds the pull request back. The before won't run → the after alone, labeled so. Neither will, or only against
an environment that's off limits → go on without, and say why under Needs you.

{{include:fragments/captures.md}}
