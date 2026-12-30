# Recording the video

Work from a script where each scene checks its own result.

- **Run it through without pauses first**, and look at a still of each scene. Fix what's wrong now, while a run takes
  seconds, then remove what that run created.
- **Playwright** (1.66 or later, installed in the temporary folder, not the project) drives a Chrome or Chromium already
  on the machine before it downloads one, at 1600×900.
- **Work without a screen** runs for real, with plain commands as the docs would show them (`curl -i`, no output
  formatting); then have Playwright draw a terminal from exactly what ran and what it printed. A slow job runs on a
  small sample; a native app is filmed by its simulator.
- **A caption** in large type says what's happening, beside the action and never over it. Add no other text: sample data
  is for your reply, and a faked outside service for its scene's caption.
- **Make the video.** Each caption stays up long enough to read: a second per three words, three at least. Don't record
  the waiting: with `ffmpeg`, join short clips of what moves (typing, the cursor, the page changing) with stills held
  for the rest, into a 25 fps H.264 `.mp4`. Without it, record one live take with `page.screencast`. The machine
  struggles → smaller, then captioned screenshots. Check that the file plays and a frame from each scene is readable.
