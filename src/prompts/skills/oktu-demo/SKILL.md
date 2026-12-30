Show finished work doing its job, in a video someone can follow without you.

Check for `ffmpeg` first. Missing → before anything else, tell the user the video is quicker to make and a smaller file
with it, give the one command that installs it on this system, and wait: they install it, or say to go on without. In a
feature's run, or with nobody to answer, go on without it and put that command in your reply.

1. **Pick the scenes.** What someone can do now, from the feature's scenarios (not those under `### Blocked`) and
   `- try` lines, or else the diff or the request. The shortest path that shows each, not every edge case.
2. **Record them** on the user's local setup, as [Where it runs](#where-it-runs) says, with invented records and
   accounts that fit each scene. No real data, and no secrets, home paths or scenario ids on screen. How:
   [references/recording.md](references/recording.md). Nothing here can make a video → say what's missing; don't stage a
   substitute.
3. **Clean up**, also when the run fails: remove what the demo created, then the temporary folder. Keep the video in its
   own `mktemp -d /tmp/oktu-XXXXXX` unless told otherwise.
4. **Hand over** its path, which only this user can open and a restart may clear, its scenes, where it ran, what it
   created there and removed, and what was faked, skipped, left behind or shows a record of theirs. Attach it to a pull
   request only when asked; too big → make it smaller, else give the path.

A scene that fails because the product is broken is a bug to report, not to film or work around; in a feature's run,
oktu-code fixes it.

{{include:fragments/captures.md}}
