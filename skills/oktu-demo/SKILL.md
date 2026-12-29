---
name: oktu-demo
description: "Use when the user wants a video of finished work: a demo or screen recording of a feature, page, API or command doing its job, to share or put on a pull request. Records it on sample data, away from their own environment. Not for explaining code or sketching a screen that isn't built."
argument-hint: "[<feature, branch or PR>] | <what to show>"
---

Show finished work doing its job, in a video someone can follow without you.

Check for `ffmpeg` first. Missing → before anything else, tell the user the video is quicker to make and a smaller file
with it, give the one command that installs it on this system, and wait: they install it, or say to go on without. In a
feature's run, or with nobody to answer, go on without it and put that command in your reply.

1. **Pick the scenes.** What someone can do now, from the feature's scenarios (not those under `### Blocked`) and
   `- try` lines, or else the diff or the request. The shortest path that shows each, not every edge case.
2. **Isolate it.** Run the product apart from the user's own environment, the lightest way the project allows: its test
   setup, a temporary database, or containers when it already uses them. Env files and logins load by themselves, so
   before anything writes, check what the running product really connects to: every database, queue, storage, account
   and folder is one made for this demo, or a fake, an emulator or a test mode. Give everything you start or create one
   name unique to the demo, and note it in a temporary folder as you go.
   - Only the user's local environment would do → list what the demo would create there and ask first. In a feature's
     run the `- demo` line is the answer: without `local ok`, record nothing and say why. Nobody to answer is a no.
   - Shared, staging and production environments stay off limits, whatever the answer.
3. **Give it believable data.** Start from the project's seeds and add invented records and accounts that fit each
   scene. No real data, and no secrets, home paths or scenario ids on screen.
4. **Run it through without pauses**, from a script where each scene checks its own result, and look at a still of each.
   Fix what's wrong now, while a run takes seconds, then reset the data.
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
6. **Clean up**, also when the run fails: remove what carries the demo's name and nothing else, then the temporary
   folder, unless the user wants the script. Keep the video in its own `mktemp -d /tmp/oktu-XXXXXX` unless told
   otherwise.
7. **Hand over** its path, which only this user can open and a restart may clear, its scenes, and what was faked,
   skipped or left behind. Attach it to a pull request only when asked; too big → make it smaller, else give the path.

A scene that fails because the product is broken is a bug to report, not to film or work around; in a feature's run,
oktu-code fixes it.
