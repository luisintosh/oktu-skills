Show finished work doing its job, in a video someone can follow without you.

1. **Pick the scenes.** What someone can do now, from the feature's scenarios (not those under `### Blocked`) and
   `- try` lines, or else the diff or the request. One chapter each, on the main path, not every edge case.
2. **Isolate it.** Run the product apart from the user's own environment, the lightest way the project allows: its test
   setup, a temporary database, or containers when it already uses them. Env files and logins load by themselves, so
   before anything writes, check what the running product really connects to: every database, queue, storage, account
   and folder is one made for this demo, or a fake, an emulator or a test mode, and the video says which are not real.
   Give everything you start or create one name unique to the demo, and note it in a temporary folder as you go.
   - Only the user's local environment would do → list what the demo would create there and ask first. In a feature's
     run the `- demo` line is the answer: without `local ok`, record nothing and say why. Nobody to answer is a no.
   - Shared, staging and production environments stay off limits, whatever the answer.
3. **Give it believable data.** Start from the project's seeds and add invented records and accounts that fit each
   scene. No real data, and no secrets, home paths or scenario ids on screen.
4. **Rehearse, reset the data, then record** in one take from a script. Playwright's `page.screencast` (1.66 or later,
   installed in the temporary folder, not the project, driving a Chrome or Chromium already on the machine before it
   downloads one) draws chapter cards and, with `showActions` and its titles hidden, the cursor and clicks. Work without
   a screen runs for real too, shown in large type on a plain terminal-like page; a slow job runs on a small sample; a
   native app is filmed by its simulator. Each scene checks its own result. Hold every card and result long enough to
   read: a second per three words, three at least. Set both the viewport and the recording to 1600×900, at 25 fps, and
   save an `.mp4`, as H.264 when `ffmpeg` is there. The machine struggles → go smaller, then to captioned screenshots.
   Nothing here can record it → say what's missing; don't stage a substitute.
5. **Watch it.** The file plays, and a frame from each scene is readable and shows what its card says.
6. **Clean up**, also when the run fails: remove what carries the demo's name and nothing else, then the temporary
   folder, unless the user wants the script. Keep the video outside the repo, where the user can open it.
7. **Hand over** its path, its scenes, and what was faked, skipped or left behind. Called by oktu-ship → it attaches the
   video. On your own, attach it to a pull request only when asked; too big → make it smaller, else give the path.

A scene that fails because the product is broken is a bug to report, not to film or work around; in a feature's run,
oktu-code fixes it.
