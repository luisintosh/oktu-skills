# Before and after

- **What to take.** Each area the change makes look different, four at most, the ones people meet first. A new screen
  has only an after.
- **The before** runs from the commit the branch started from, `git merge-base <base> HEAD`, so nothing else merged
  since shows up. Check it out with `git worktree add --detach` in a temporary folder, with its own install. The user's
  checkout stays on this branch, unstashed.
- **The same but for the change.** One script starts both versions and takes every image, so the invented records,
  account, state, viewport and crop match. Leave enough around the area to recognize the place.
- **On data made for this.** Everyone who can read the pull request sees these images, so no real data, secrets or home
  paths. Each side writes to a database and storage of its own, or a fake: env files load by themselves, so before
  anything writes, check what the running app really connects to. The user's own environment (a demo's `local ok`
  doesn't cover it), shared, staging and production ones stay off limits.
- **The browser** is the `- browser` line's tool when it can save an image to a file, else Playwright, installed in the
  temporary folder, driving a Chrome already on the machine (`channel: "chrome"`) before it downloads one.
- **Look at every image.** A blank, loading or error page gets taken again, and a pair with no visible difference is
  dropped. A bug this shows is handled as the checklist's demo section handles one; with no folder in `.oktu/tasks/`, it
  goes under Needs you instead.
- **Keep them** in their own `mktemp -d /tmp/oktu-XXXXXX`, as `<area>-before.png` and `<area>-after.png`, never
  committed. Then stop what you started and remove the worktree and the temporary folder.

It never holds the pull request back. The before won't run → the after alone, labeled so. Neither will, or only against
an environment that's off limits → go on without, and say why under Needs you.
