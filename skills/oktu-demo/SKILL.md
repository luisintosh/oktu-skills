---
name: oktu-demo
description: "Use when the user wants a video of finished work: a demo or screen recording of a feature, page, API or command doing its job, to share or put on a pull request. Records it on their local setup, with sample data. Not for explaining code or sketching a screen that isn't built."
argument-hint: "[<feature, branch or PR>] | <what to show>"
---

Show finished work doing its job, in a video someone can follow without you.

Check for `ffmpeg` first. Missing → before anything else, tell the user the video is quicker to make and a smaller file
with it, give the one command that installs it on this system, and wait: they install it, or say to go on without. In a
feature's run, or with nobody to answer, go on without it and put that command in your reply.

1. **Pick the scenes.** What someone can do now, from the feature's scenarios (not those under `### Blocked`) and
   `- try` lines, or else the diff or the request. The shortest path that shows each, not every edge case.
2. **Run it on the user's local setup**, as [Where it runs](#where-it-runs) says.
3. **Give it believable data.** Add invented records and accounts that fit each scene, shaped like the project's seeds.
   No real data, and no secrets, home paths or scenario ids on screen.
4. **Run it through without pauses**, from a script where each scene checks its own result, and look at a still of each.
   Fix what's wrong now, while a run takes seconds, then remove what that run created.
   - Playwright (1.66 or later, installed in the temporary folder, not the project) drives a Chrome or Chromium already
     on the machine before it downloads one, at 1600×900.
   - Work without a screen runs for real, with plain commands as the docs would show them (`curl -i`, no output
     formatting); then have Playwright draw a terminal from exactly what ran and what it printed. A slow job runs on a
     small sample; a native app is filmed by its simulator.
   - A caption in large type says what's happening, beside the action and never over it. Add no other text: sample data
     is for your reply, and a faked outside service for its scene's caption.
5. **Make the video.** Each caption stays up long enough to read: a second per three words, three at least. Don't record
   the waiting: with `ffmpeg`, join short clips of what moves (typing, the cursor, the page changing) with stills held
   for the rest, into a 25 fps H.264 `.mp4`. Without it, record one live take with `page.screencast`. The machine
   struggles → smaller, then captioned screenshots. Nothing here can make it → say what's missing; don't stage a
   substitute. Check that the file plays and a frame from each scene is readable.
6. **Clean up**, also when the run fails: remove what the demo created, then the temporary folder, unless the user wants
   the script. Keep the video in its own `mktemp -d /tmp/oktu-XXXXXX` unless told otherwise.
7. **Hand over** its path, which only this user can open and a restart may clear, its scenes, where it ran, what it
   created there and removed, and what was faked, skipped, left behind or shows a record of theirs. Attach it to a pull
   request only when asked; too big → make it smaller, else give the path.

A scene that fails because the product is broken is a bug to report, not to film or work around; in a feature's run,
oktu-code fixes it.

## Where it runs

On the user's **local setup, local database included**: their dev server when it's up and serves this checkout, else the
project's `dev` command on a free port, with their env files as they are. Adding records there and removing them is what
they expect, so a temporary database isn't the careful choice; it's for these cases only:

- the `- captures` line or the user says `separate`: the project's test setup, a temporary database, or containers when
  it already uses them;
- a part local can't do or that a rule below rules out. Say which in your reply, without asking.

The rules:

- **Local means on this machine.** Env files load by themselves, so before anything writes, check what the running
  product really connects to. Hosted, shared, staging and production databases, queues, storage and accounts stay off
  limits, whatever the answer: put a temporary one in their place. What would mail, charge or message someone runs in
  test mode or as a fake.
- **Touch only your own records.** Note everything you start or create in a temporary folder as you go, records by id.
  Containers, databases and accounts carry a name unique to this run; a record that shows in the picture has a natural
  one, with no tag. Don't reset, reseed, migrate or edit what's already there, or stop a server you didn't start. When
  you finish, also when the run fails, remove what you noted and nothing else, in the database itself when the product
  has no way to delete it.
- **Keep the user's records out of the picture**: sign in as an account you made, filter, or crop.
