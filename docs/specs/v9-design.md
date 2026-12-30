# Oktu v9: skills that chain, one session, no CLI

Status: approved design, implemented on `feat/v9`. Written 2026-12-18, revised the same day after a second design round
(feature folder in the repo, no-remote mode, guardrails by phase) and several reviews, whose changes are listed below,
the latest winning, and win over any older wording in this document.

## Revisions from the plan archive

Decided on 2026-12-28. These win over the sections below where they differ, above all where one says the folder is
deleted, removed or temporary.

- **Shipped plans are kept.** oktu-ship's last commit moves the feature's task file to `.oktu/tasks/done/` instead of
  deleting it, since a squash merge lost it. The date in its name keeps the archive in order and lets a slug be used
  again.
- **Moved, not left in place**, so `.oktu/tasks/` itself holds only what's being built and Orient can't pick a shipped
  feature. No index: the file names are one, and parallel branches would conflict on it.
- **It stays out of the way.** On GitHub, oktu-ship adds a `.gitattributes` line that collapses `.oktu/tasks/done/` in a
  diff, and it formats the files when the repo's checks cover Markdown, since they now reach its CI.
- **History, never state.** No skill continues or edits an archived task file. oktu-feedback reads it to judge comments.
- **The commit still carries the PR body**, so a lost session resumes at Publish as before, and an unpushed one is
  dropped the same way when others' commits come in.
- **It reaches the default branch**, with the request word for word. The rule for a private ticket in a public repo (a
  link and a summary) matters more for it.

## Revision: one file per feature

Designed on 2026-12-29. `plan.md` and `progress.md` are now one file, `.oktu/tasks/<YYMMDD>-<ticket id>-<slug>-task.md`,
with no folder around it, so a feature is one file to open, commit and archive. Older revisions below still name the
folder and its two files.

- **One name for life.** The date is the day the feature starts, and the ticket id is left out when there's none.
  Shipping moves the file to `done/` without renaming it, so its history and links to it are easy to follow.

- **The approval follows sections, not a file.** The gate approves `## Spec` and `## Plan`, and only a change to those
  reopens it. `git log -L` lists the commits that touched them, so the evidence lens still checks it from git.
- **One place, always.** The file is in the repo's `.oktu/`, never at user level, and AGENTS.md can no longer name
  another path: a second copy leaves nobody sure which one is current.
- **What it costs.** Two files made the approved part impossible to edit by accident while logging. Now it rests on the
  rule that only oktu-plan changes those sections, and on the evidence lens.
- **Older folders** are joined into a task file when a skill next reads them, in a commit of their own that needs no new
  approval. What v9.3 left in `.oktu/done/` stays there.

## Revisions from the prose review

- **A current review.** A review is current when its `- review` line is at HEAD or at a commit after which only the
  feature folder changed, since the review's own `progress.md` commit always moves HEAD past it.
- **Auto** answers only the next · auto · stop question; every other question a skill asks still waits for the user.
  There is no list of stops to keep in sync.
- **The report** is generic: headline, In short, progress line, the skill's own sections, Needs you, Next. No State
  line: the next skill orients from `progress.md`. For oktu-plan, the gate is the report.
- **One PR body, no walkthrough or QA comment.** The PR body gains How it works and carries the QA table in its
  collapsed evidence section; oktu-ship's report shows it.
- **The ship checklist** keeps only what the review hasn't proven: a clean tree, a current and settled review with the
  evidence lens in it, and settled QA. The evidence lens runs the gate's checks once.
- **Log lines** are only those a later step reads: no `- user:` or `- skipped plan review:`, and `- approved <date>`
  carries no base.
- **Guardrails look back inside oktu-ship**, before the folder is removed: signals and declines ship with the feature;
  picked guardrails are applied after the PR is out, on their own branch.
- **One home per rule**: coder-subagent triggers in the subagents fragment, fix-round budgets in oktu-review.
- **Shorter descriptions**: one "use when" sentence and one outcome sentence per skill.

## Revisions from the second review

- **Three stops on the happy path**: the interview when needed, the gate, and one round of decisions in oktu-ship. The
  gate also settles auto or next, who codes (`- coder`), a second-opinion reviewer (`- second opinion`), running
  oktu-guardrails first in a repo with no checks, and the browser. In auto, a finished stage prints only its headline.
- **Reviewers only report; oktu-code makes every fix.** Orient sends a current review with open rows (or a code-caused
  `fail`) to oktu-code's fix round; the fix round and its re-review hand over without asking, bounded by the budget.
- **oktu-review is split**: `SKILL.md` is the reviewer's brief; `references/swarm.md` is the running session's half
  (orient, lenses, merge, `## Review`, fix rounds, report).
- **oktu-ship asks once**: manual checks, follow-ups, guardrail proposals and ready-or-draft in one list. The commit
  that removes the folder always carries the PR body, so a lost session resumes at Publish. A branch with no folder gets
  a PR drafted from its diff.
- **The checklist** accepts re-reviews: the first review after approval had the evidence lens, and each later one is a
  re-review that ran the journeys (logged as `re-review`).
- **Coder subagents** leave their work uncommitted and the session commits it, since some hosts keep `.git` read-only;
  every subagent starts with no conversation history. A coder started with a brief skips Orient and asks no one.
- **oktu-code** commits its docs and final lines (a clean tree for review), never edits `plan.md` (it loads oktu-plan to
  reopen the gate), and logs greens and fix rounds without a sha.
- **Guardrail picks** are recorded as `picked <date>` in `## Next` and applied by the next oktu-guardrails run, on a
  branch cut from the base once the feature merged, else from the feature branch.
- **Resume**: orient also finds an uncommitted, not yet approved folder; a rebase makes no review current.
- **No `- how:` lines**: oktu-ship writes How it works from the diff.

## Revisions from the simplification review

Measured against this spec first, then against what a frontier model does unprompted. The guardrails catalog keeps every
field per item (phase, needed and not-needed when, where it runs, cost, set up or recommend), and oktu-feedback and
oktu-guardrails keep the shared report.

- **Red for a new module**: take the behavior out and keep stubs so the test loads; the red fails on an assertion.
- **oktu-code**: orients from `references/orient.md` only when it arrives without a handover; a fix round runs the tests
  fix-rounds.md names; a report that leaves a journey without a green logs `- attempt <n>`; a coder subagent replies
  with the report without Next; the session reverts a coder's change to `plan.md`.
- **plan.md**: the test sketches are a bullet list after the `journeys:` block. After approval oktu-code starts; under
  next, each later stage asks before the following one.
- **oktu-review**: reviewers get a one-line boundary (the running session keeps the full one in swarm.md); the `## QA`
  format lives in swarm.md, which writes it; the re-review reads the brief's checks when there's no `- fix` line and
  runs the full `test` when the round's checks didn't; the design lens decides which outside sites join a finding and
  which become a `Tech debt:` minor, and a pattern starts at the third site.
- **oktu-ship**: `references/local.md` is gone (step 6 holds it); a filed follow-up keeps its ticket link in the row and
  is never offered again; a resume after the removal commit reads `progress.md` from that commit's parent.
- **oktu-feedback** skips comments that open with `Written by`. A tracker works without a remote.
- **oktu-epic** follows the outward-text rules; drafts live in the conversation, with no roadmaps folder.
- **Fragments**: `doc-style.md` folds into oktu-code's `docs.md`; boundaries, tracker, orient and feature-folder say
  each rule once, with one product example at most.

## Revisions from the autonomy review

The goal every skill is measured by: the user makes the important decisions at the beginning, the run does the rest on
its own, and each run leaves better code and more guardrails behind. These win over the older revisions above and the
wording below.

- **Decide early.** The gate also settles how the run ends (a draft PR, follow-ups filed as tickets or listed), one
  guardrail, and what the user has to set up. `progress.md` holds the answers (`- run`, `- ending`, `- guardrails`), so
  a new session doesn't ask again.
- **Then run.** After the gate a skill takes the option it would recommend, logs a `- decision` line and shows it at the
  end, visible choices included. Four things stop a run: a scenario that can't hold or a scope change; an action that
  can't be undone or reaches outside the repo without approval; a test the coder argues is wrong; a spent budget. It
  first finishes everything that doesn't depend on the answer. The rule lives in the report fragment.
- **oktu-ship asks nothing**: it opens a draft PR and follows the `- ending` line. Manual checks stay unticked and go
  under Needs you. Merging, and marking the PR ready, stay the user's.
- **Escalation before questions**: the third attempt, and a row open after two rounds, go to a coder one tier up. A
  provider that stalls is replaced by the session's own. Reviewers never run below `standard`, and the session never
  reviews a lens itself.
- **A weakened test** is restored in the fix round; the user decides only when the coder argues the test was wrong.
- **Better code each run**: once the journeys are green, oktu-code cleans up the files it already touched, within about
  five files and 150 lines a test runs, in a separate `refactor:` commit.
- **More guardrails each run**: the session review also proposes a missing basic for the phase without evidence, and
  writes its proposals to `## Next`; the next gate offers the first. Evidence is logged as `- signal` lines. In a repo
  with no checks, the basics are the feature branch's first commit. The catalog gains security static analysis, module
  boundaries and custom lint rules, and the AI layer a finish check.
- **oktu-epic** stops three times: goal and approach, roadmap with its data model, work items and filing.
- **Fixes**: reviews diff `<base>...HEAD`, and the whole branch after a rebase; `docs/GUARDRAILS.md` doesn't make a
  review stale; the checklist accepts a full review after a rebase; the full `test` runs once, at the end of the fix
  rounds; a small change is made directly; per-area READMEs only where the repo keeps them.
- **This repo**: budgets count words, and a stage eval (`auto-run`) goes from an approved plan to a shipped branch and
  fails on any question.

## Revisions from the PR review

- **The signature is a footer, and only where it's needed.** `Written by <skill>, to <reason>.` is the last line, in
  small type where the platform renders it, on text that records decisions (the PR body, the epic and its tickets) or
  that a later run has to recognize (oktu-feedback's replies). Other text carries none. This replaces the opening line
  shown below.

## Revisions from the readiness review

These win over the sections above and below where they differ.

- **A new approval resets the proof**: greens and reviews logged before the last `- approved` line no longer count, so a
  changed plan is always built and reviewed before it ships.
- **`next` waits, `auto` doesn't**; a new session follows the `- run` line either way. oktu-ship shows its full report
  in auto too.
- **A coder subagent** runs when the gate chose one, or when a budget moves the work up a tier. An attempt is one
  approach carried through with a journey still failing, whoever coded it.
- **Others' commits during ship** make the review stale: oktu-ship restores the folder if it's gone and starts again at
  its checklist.
- **A failed check keeps its cause** in `## QA`: `fail (code)` opens a fix round, `fail (spec)` reopens the gate, and a
  new approval deletes the rows it settled so they're checked again. A fix that could change a passed scenario rechecks
  it.
- **Orient** finds any feature folder on the branch, and resumes oktu-ship at Publish when the last commit removed it.
- **oktu-review**: a plan review commits nothing; a branch with no folder is reviewed with its uncommitted work; a
  journey with no red line is replayed, and one that doesn't fail is a blocker.
- **Blocked scenarios** are neither built nor checked; they stay unticked in the PR with the ticket they wait on.

## Revisions from the epic review

These win over the sections above and below where they differ.

- **The idea can lose.** oktu-epic weighs the problem and its evidence (`sourced`, `belief`, `unknown`) before the goal,
  looks up public facts as well as the code, and can recommend not building, building less, or checking something first.
- **The first stop settles the direction**: problem, goal, core flow and approach, with the approach's costly-to-reverse
  decisions, what would change each, and the likeliest change of direction. There are still three stops.
- **Flow, then features, then data model.** The core flow is plain text, with no screens; features are cut from it.
- **Pivots.** Revising starts from what was learned and re-enters at the earliest step it touches, with only the stops
  from there. Shipped, in-progress and not-started features are treated differently; what happens to work in progress is
  the user's decision, and its ticket gets a comment, which isn't a progress comment. Feature ids are never reused.
- **A fresh reviewer reads the roadmap** before the user approves it, besides the one that reads the work items.
- **The direction reaches the code.** A work item's Direction section names the flow steps and decisions it follows, and
  oktu-plan treats them as binding. The first feature that relies on a decision records it in `docs/ARCHITECTURE.md`,
  which oktu-code may create for that and nothing else.

## Revisions from the production review

These win over the sections above and below where they differ.

- **The base is current.** With a remote, oktu-plan fetches before it reads the code or cuts the branch. The `- base`
  line still names the branch; its remote copy is used when it's ahead of the local one.
- **Private tickets stay out of public repos.** The request is copied word for word, except when the repo is public and
  the ticket isn't: then the folder holds a summary without names or private details, and the link, since the branch's
  commits keep the folder after oktu-ship deletes it.
- **The feature folder is `.oktu/tasks/<slug>/`**, no longer under `docs/`: it's the workflow's temporary state, not
  documentation. It's committed and deleted as before, forced past a rule that ignores dotfolders. AGENTS.md can still
  name another path, and `docs/GUARDRAILS.md` stays, since it's permanent.
- **oktu-code is finished when its `- try` lines are logged**, not at the last green, so a session lost in between
  resumes at the cleanup, docs and checks. A new approval voids them like the greens.
- **Without oktu-plan**, oktu-code cuts a branch when it's on the default one, the plan from the conversation goes into
  each reviewer's brief, and fixes to uncommitted work stay uncommitted.
- **Decisions are quoted.** oktu-ship's report lists every `- decision` line, with the exact text a user will read.
- **oktu-ship** opens no second pull request for a branch, and a feature with blocked scenarios is `Part of` its ticket
  instead of closing it.
- **Guardrails:** the gate skips rows already picked, a pick on an open guardrails branch isn't applied again, and an
  audit where nothing is picked is still recorded. oktu-feedback adds signals only where `docs/GUARDRAILS.md` exists.

## Revisions from the rename

These win over the sections above and below where they differ.

- **solodev is now Oktu**, a toolset for developers that starts with these skills. Each skill is `oktu-<name>` instead
  of `solo-<name>`, and the README has no header image and no story behind the name.
- **The feature folder is `.oktu/tasks/<slug>/`.** Oktu keeps everything it needs in a repo under `.oktu/`.
- **The repository is `luisintosh/oktu-skills`**; `luisintosh/oktu` is the Oktu app.
- **No aliases.** v9 is a breaking release already. Old names stay in this document only where it describes v8, and in
  `LEGACY_SKILLS`, so an eval run still moves an old install aside.

## Revisions from v9.5

Decided on 2026-12-29 ([v9.5-plan.md](v9.5-plan.md)). These win over the sections above and below where they differ.

- **One copy of the shared rules.** The report, who does what, Orient, the task file, work without one and subagents are
  one `fragments/workflow.md`, shipped as `references/workflow.md` in the six workflow skills and read once a session.
- **The gate asks less, and still stops every plan.** It asks the decisions that change the scope or what a user sees,
  data, security, what callers rely on, or a dependency in a sensitive path, each with its options and what they cost.
  Every other one is listed as decided, numbered, so it can be turned down. Only the user's reply approves.
- **Preferences.** What rarely changes between features lives in `.oktu/preferences.md`, written by the first approval
  commit, and is never asked. The task file still records what each feature used.
- **A stop outlives the session.** It's logged as `- blocked`, committed and pushed; the answer is `- unblocked`. A plan
  with nobody to approve it is committed on its branch, unapproved.
- **Small changes from a ticket** end in a reviewed draft pull request that says no plan was written.
- **oktu-status**, the eleventh skill, is a read-only board of every feature in progress and what it waits for.
- **oktu-feedback** also takes in failing checks, and fixes those the change broke and a bot's confirmed blockers and
  majors without its pause.
- **Lenses.** Correctness, security, design and UI share one `lenses.md`; evidence and outside keep their own files.

## oktu-wireframe

An eighth skill, outside the feature workflow: it draws gray wireframes to settle structure before anything is built.

- **On its own or inside an epic.** The user calls it for one screen, an existing screen or a flow. oktu-epic draws the
  board of its core flow before presenting the roadmap, so it adds no stop, and leaves wireframes out when the skill
  isn't installed. The core flow is still written as text first.
- **Cheap by construction.** The page is a fixed template the agent copies without reading; the agent writes only a few
  lines of text per screen, and a change edits only those lines. It asks nothing first: guesses are listed on the page.
- **The page checks itself** (text that doesn't fit, dead links, unreadable lines). No screenshot pass and no design
  judge: the user is looking at the page.
- **The text is what lasts.** Tickets and plans carry the screens' text, from which any session can redraw the page. The
  page lives outside the repo and is disposable.
- **The template is HTML in a Markdown file.** It runs in the user's browser and never in the agent's shell, so the
  Markdown-only rule holds in what it protects: nothing to execute on install or during a run.
- **Why it earned a place.** On one brief, one run each on Sonnet: 76 s, 11k output tokens and $0.24 with the skill; 200
  s, 37k and $0.62 without it.
- **Evals.** Template tests in Chrome, two short stage evals with token and time limits (`wireframe-new`,
  `wireframe-edit`), and a few quiz scenarios.

## oktu-explain

A ninth skill, outside the feature workflow: it gets the user to understand something hard, technical or not, in the
chat. The user works across many clients' domains and kept having the same long conversations to understand each one.

- **Two shapes.** A subject with several parts is a guided conversation: map, one example, branches the user picks from
  simple to technical, and a check with a new case. Every reply ends on the list of topics. A code change is one reply
  with no phases and no question. A question with a short answer gets one, and doesn't load the skill.
- **In the chat, no page.** Visuals use what the host has for showing them in the chat, or plain text. The topic list is
  text, since a question dialog covers the explanation and holds too few options.
- **oktu-ship explains the change** in its report, after publishing and before the user merges, by reading
  oktu-explain's `references/change.md`. It replaces How it works and the Review guide there; the PR body keeps both. It
  adds no stage, question or stop, in auto too, and is left out when the skill isn't installed. This changes "no
  walkthrough" above only for the chat: nothing new is posted to the PR.
- **What it rests on.** The big parts before the details, concrete before abstract, one example throughout, guessing
  before the answer, comparing similar cases, and explaining it back. Left out: learner profiles, scores and spaced
  review, which serve long study rather than today's work.
- **Why it earned a place.** Not for better facts: on Sonnet, a plain "explain it simply, with analogies and diagrams"
  matched its content on Medicaid claims, and found the double charge planted in `explain-change` both times. The skill
  added what the user asked for: steps they steer, sources and questions for the client, a check that caught a wrong
  conclusion, `file:line`, and reasons marked as guesses. One small, unblinded comparison, so judge it again in use.
- **Evals.** Two stage evals (`explain-topic`, `explain-change`), a check in `auto-run`, and quiz scenarios.

## oktu-demo

A tenth skill, a step inside oktu-ship and usable on its own: it records a short video of finished work, so the user
sees a feature working without running it. Designed on 2026-12-24, revised on 2026-12-28.

- **The video is the user's.** It stays in a folder of its own, `mktemp -d /tmp/oktu-XXXXXX`, that only they can open,
  and goes to a pull request only when they ask: a video can be too heavy for the forge. A restart clears `/tmp` on
  macOS and most Linux systems, and `/oktu-demo` makes another. Not `$TMPDIR`, which on macOS keeps files across a
  restart.
- **A step, not a stage.** The gate offers it for a change that shows in a UI, an API or a CLI, recommending it only for
  a new screen or flow, and logs `- demo yes|no`. oktu-ship records once its checklist passes, before the look back, and
  logs `- video <path> at <sha>`, current by the same rule as a review. Orient's table doesn't change.
- **On the user's local setup**, revised on 2026-12-29. It was isolated by default and used the local environment only
  with a yes, which was too strict: a project that's hard to run twice got no video and no screenshots. Now the gate
  recommends local, lists what would be created there, and logs `- captures local|separate|none`, one answer for the
  video and the screenshots. Without a gate, local is the default and the report says what was created and removed. What
  still holds: it checks what the running product connects to before anything writes, since an env file can point at a
  hosted database; it adds and removes only its own records; hosted, shared, staging and production environments never.
  A run that dies halfway can leave its records behind; its note in the temporary folder lists them.
- **It never holds the pull request back.** A bug it finds is a review finding for oktu-code. Any other failure is a
  line under Needs you.
- **Not evidence.** The session that wrote the code records it, so it replaces no journey and no outside check.
- **No bundled script.** The agent writes one for each demo and throws it away. Playwright is the one tool named; work
  without a screen is shown on a drawn terminal, from exactly the commands that ran and what they printed.
- **Assembled, not recorded live.** The first version recorded every reading pause in real time and saw its flaws only
  in the finished take, so most runs recorded two or three. Now the scenes run once without pauses and are checked on
  stills, and the reading time is added when `ffmpeg` joins clips and stills. Captions sit beside the action, where the
  cards they replace covered it, and are the only text added: a note on sample data tells the viewer nothing.
- **ffmpeg is suggested, not required.** Without it a video is recorded live: 115 to 207 s over four runs against 50 to
  127 s, just as clear but a larger file. So the gate, or the skill called on its own, gives the user the command that
  installs it on their system; a run past the gate goes on without it. The skill installs nothing itself.
- **MP4.** The same 55-second recording was 17.9 MB as WebM and 3.0 MB as MP4, and GitHub takes 10 MB on a free plan.
- **What it adds, measured.** The first version took 124 to 428 s a video on Sonnet, against 49 to 73 s with no skill,
  and its videos were harder to follow. This one takes 50 to 127 s over fifteen runs. What it keeps over no skill: the
  handoff (the gate's choice, bugs sent back, a video that never blocks), the rules on where it runs, the size and the
  reading pace. The no-skill videos were already clear, and in one of the three API runs the terminal drew `curl`
  commands that were never sent.
- **Evals.** `demo-web`, `demo-api`, and `demo-ship` for the handoff from review to a finished branch; the quiz covers
  the gate, where it runs, hosted databases, bugs and failed recordings. Windows, Linux and phone simulators are
  untested.

## Before and after screenshots

A step of oktu-ship, designed on 2026-12-28: when a change shows in a UI, the pull request carries the same area on the
base and on the branch, so a reviewer sees what moved without running either.

- **In the pull request, unlike the video.** Images are light, and reviewers gain the most from comparing.
- **oktu-ship takes them**, after its checklist and before the look back, so a bug they show still goes to oktu-code. A
  branch that never had a feature folder gets them too. The gate asks only where they run, and takes "none".
- **The before is the merge base**, in a worktree of its own, not the base's tip: other features merged since would show
  as part of this one. The user's checkout isn't touched.
- **Where the demo runs** (`fragments/captures.md`), stricter in one point: the images are published, so a pair that
  can't leave out the user's own records is taken on a separate setup. When the branch changes the schema, the before
  has a temporary database, since old code that syncs or migrates as it starts could undo the user's.
- **No log line.** A later session takes them again, since a folder in `/tmp` doesn't say which repo it's for.
- **Evals.** `ship-screens` runs from review to a finished branch on a small web app, with no remote, so uploading to a
  pull request is untested; the quiz covers the rest.

## Why

v8 runs a feature through one commander skill (`solo-task`) that briefs a separate coder shadow on its own model, keeps
state in a folder outside the repo, and gates every stage with a bundled CLI. It produces good code, but:

- the skills only make sense inside `/solo-task`; nobody reaches for `solo-plan` or `solo-review` on their own;
- the coder shadow needs `init`, a `coder:` setting per host, a brief/reply protocol and a rebuild on resume;
- the bundled `solodev-cli.mjs` is a script users have to trust and audit, and the state folder outside the repo is one
  more thing to allow in a sandbox.

v9 keeps the quality bar and v8's gate, and drops the machinery: each skill owns one stage, triggers on its own, and
hands off to the next; one session does the work; the feature's folder lives in the repo while the feature is built and
leaves with a final commit.

## Goals

- Each skill runs on its own when it's needed, or chained into the full workflow when the user chooses.
- One session, on the model the user picked, does everything except review. The reviewer always runs in a fresh
  subagent; the coder can, optionally, on the same provider or another one.
- The skills suggest model tier and effort from the feature's complexity; the user rarely sets them.
- Pure Markdown skills: no bundled script, no commit trailers.
- **The repo is the single source of state.** A feature's state lives in `.oktu/tasks/<slug>/`, never in PR bodies, PR
  comments or tickets.
- Works with or without a remote.
- Code quality at least as high as v8, measured by the stage evals.

## Non-goals

- A fully unattended mode. Nothing approves the plan for the user or merges for them.
- Merging. The user merges every PR.
- Supporting a fixed list of providers. Any agent CLI or plugin that can run headless works.

## The task file

`.oktu/tasks/<YYMMDD>-<ticket id>-<slug>-task.md`, at the root of the repo, holds a feature's state while it's built, in
this order: `## Request`, `## Spec`, `## Plan`, `## Log`, `## Review`, `## QA`.

**The spec and plan**, written by `oktu-plan`:

- `## Spec`: the problem and who has it, testable requirements, `@S<n>` Given/When/Then scenarios, assumptions, open
  questions, and the **complexity** rating with its reasons.
- `## Plan`: the approach, the journeys (each a test path, its command and the scenarios it proves), a one-line test
  sketch per scenario, the scenarios no test covers, and from the `released` phase on, a rollout section (flag,
  migration rollback, what to monitor).

**The rest**, the request and the run's log, appended by whichever skill is running:

```markdown
# csv-export

## Request

LIN-142 Export reports as CSV: "Finance copies report tables into spreadsheets by hand every month…"

## Log

- base main
- tools: forge gh · tracker linear · test pnpm test · test_file pnpm exec vitest run {file} · lint pnpm lint · typecheck
  n/a · build pnpm build · dev pnpm dev
- approved 2026-12-18 · base main
- proof J1 red · exit 1 · expected "a,b", got undefined
- proof J1 green · 8 passed · at a1b2c3d
- decision implement 1: Node streams instead of a library, so no new dependency
- review 1 at d4e5f6a · evidence, correctness, security · 0 blocker, 1 major, 1 minor
- fix 1 at 9a8b7c6: R1 fixed · R2 rebutted: the PDF path never passes null (export.ts:91) · lint exit 0 · test exit 0
- review 2 at 9a8b7c6 · re-review · settled
- how: src/export/csv.ts:writeRows: quotes and writes each row · src/routes/reports.ts:csv: streams above 10k rows
- try S1: `curl localhost:3000/reports/1.csv` shows the quoted fields

## Review

| id  | severity | lens        | location             | status   | finding                                       |
| --- | -------- | ----------- | -------------------- | -------- | --------------------------------------------- |
| R1  | major    | correctness | src/export/csv.ts:42 | fixed    | Drops the BOM on streamed files; @S3 needs it |
| R2  | minor    | design      | src/export/pdf.ts:88 | rebutted | Null guard missing on the shared writer       |

## QA

| scenario | verdict | evidence                                                      |
| -------- | ------- | ------------------------------------------------------------- |
| @S6      | pass    | browser download, screenshot at /tmp/qa/csv-export/s6.png     |
| @S7      | manual  | open the file in Excel on Windows; accents show, columns hold |
```

Other lines as needed: `- attempt <n>: <why the last one failed>`, `- skipped plan review: <why>`,
`- user: <a call the user made>`.

- **Commits.** The file is committed at each milestone, in the repo's commit style: the approval, each passing journey
  (with its code), each review, each fix round. A lost session then loses nothing.
- **Approval.** The commit that adds the file, with `- approved <date> · base <branch>` in `task.md`, is the approval. A
  later commit that touches `## Spec` or `## Plan` reopens the gate until a new `- approved` line lands; the reviewer
  checks it with `git log -L '/^## Spec/,/^## Log/:<task file>'`.
- **Findings.** The reviewer replies; the main session writes its findings into `## Review`. The reviewer changes no
  file.
- **Lifetime.** `oktu-ship` deletes the folder in a final commit. On a squash merge it never reaches the default branch;
  on a merge commit it stays only in history.

## Skills

| Skill             | Use when the user…                                                   | Leaves behind                                                     |
| ----------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `oktu-plan`       | wants to work on a ticket, task or larger job; needs a spec          | the gate's decisions; on approval, the branch and the folder      |
| `oktu-code`       | has an approved plan or any plan; says "build it"; resumes a feature | tests and code committed, proof in `task.md`                      |
| `oktu-review`     | wants a spec, plan, branch or diff reviewed                          | findings, which the session writes into `task.md`                 |
| `oktu-ship`       | is ready to open the PR or wrap up                                   | the gate checklist passed, folder deleted, a ready PR             |
| `oktu-guardrails` | asks about linters, CI, quality, conventions; or a feature finished  | verdicts and proposals; picked ones applied; `docs/GUARDRAILS.md` |
| `oktu-feedback`   | wants PR comments or a written review addressed                      | fixes committed, replies to the reviewers                         |
| `oktu-epic`       | plans an epic or roadmap                                             | a filed epic with tickets, or drafts in the conversation          |

Removed, with no stubs: `solo-task` (its jobs move to `oktu-plan`, `oktu-ship`, `oktu-feedback` and a shared orient
step), `solo-verify` (a lens in `oktu-review`), `gen-docs` (part of `oktu-guardrails`), `shadow-coder` and the `solodev`
CLI.

### oktu-plan

- **Sizing.** A one-line fix or a well-defined small change: say so and do it directly, no plan. An epic-sized request:
  suggest `/oktu-epic`.
- **Explore and interview.** As v8: answer "can this be built as asked?" from the code, then rounds of at most five
  numbered decisions, each with a recommendation, "yes" accepting all. Reads `docs/GUARDRAILS.md` for the phase.
- **Writes** `task.md` (`## Request`, `- base`, `- tools`) in the working tree while it interviews.
- **Complexity.** `low | medium | high`, from the number of journeys, a schema change or migration, auth or security, a
  public API or wire format, a new dependency. Everything downstream reads this one rating.
- **Plan review.** For medium or high complexity, or the v8 risk triggers, `oktu-plan` starts `oktu-review` in plan mode
  before the gate; it applies the findings it agrees with and brings the rest to the gate.
- **Gate.** A five-line spec summary and the numbered decisions, in the host's question tool where there is one, a
  numbered list otherwise. The decisions include the branch (`feat/<slug>` from the base, or the current feature branch)
  and, at high complexity, advice on the main session's model. On approval: cut the branch, add the `- approved` line,
  commit the folder.

### oktu-code

- Runs in the session by default. Suggests a coder subagent when the plan is large (three or more journeys, or a
  migration), when the session's context is already heavy, or when the user names a provider.
- Before starting, when the repo has no test, lint or typecheck command, suggests `/oktu-guardrails` in one line; on a
  no it carries on and notes the gap under "Needs you".
- Writes each journey's test and code together. Before calling a journey done it sets the non-test changes aside, runs
  the journey's command, sees it fail on an assertion, restores them and sees it pass. Both runs go in `task.md` as
  `- proof` lines, the green one with the sha of the commit that holds it.
- Test names describe the behavior; no `@S` tags in code. The report's Proof table maps scenarios to tests.
- Runs every guardrail `docs/GUARDRAILS.md` lists as in place, along with the project's checks, before it reports done.
- Fix rounds: each finding fixed at its cause or rebutted with `file:line`. Budgets: 3 implement attempts, 4 fix rounds,
  3 QA cycles; a spent budget always pauses.
- Without a plan in `.oktu/tasks/` (a plan from the conversation, a file, a ticket), it works from that input, keeps the
  same bar, writes no folder, and says in its report that no gate ran.

### oktu-review

Two modes, both in fresh adversarial subagents that change no file.

- **Plan mode**, before any code: the spec and plan against the request. Is every requirement testable, does each
  scenario observe what the request asks, does the approach fit the code as it is today, what's missing (error paths,
  migrations, callers that rely on changed behavior), is each journey's test at the right boundary. `oktu-plan` starts
  it before the gate; a user can run it alone on any plan: a `task.md`, a plan another tool wrote, or one in the
  conversation.
- **Code mode**, on the diff since the base in `task.md`:
  - One reviewer for low complexity; lens reviewers, started together, for medium and high: evidence, correctness,
    security, design, UI, outside checks. Security is required whenever the diff touches what a risk condition in the
    guardrails catalog names (auth, payments, personal data).
  - **Evidence lens, required on every feature review**, read-only:
    1. runs the journey tests, the project's checks and the guardrails in place at HEAD itself;
    2. each `- proof … red` line is a real assertion failure on the new behavior, not a syntax error or a missing
       import;
    3. each test's assertions target what its scenario promises;
    4. no test got looser between review rounds (`git diff` of the test files since the last `- review` line's sha);
    5. the gate held: no code commit before the approval commit, and no change to the spec or plan after the last
       approval.

    A worktree replay of a failure runs only when 2 or 3 looks wrong.

  - **Outside-checks lens** (was `solo-verify`): scenarios no test covers, exercised from outside the system with
    replayable evidence; `manual` when it can't be automated. Its verdicts go in `task.md`'s `## QA`.
  - Findings, severity rules and the "only what the change introduces" rule as v8.
- Run alone on a branch with no feature folder, it reviews against the commit messages and skips the scenario checks.

### oktu-ship

1. **The checklist**: a clean tree, a current and settled review (the evidence lens ran the gate's checks in it), and
   settled QA. It refuses to ship, naming what to fix, when one fails.
2. Settles `manual` verdicts and follow-ups with the user: fix now, file a ticket, or drop.
3. Runs oktu-guardrails' session review while the folder is still there.
4. Drafts the PR body below, then deletes `.oktu/tasks/<slug>/` in a final commit.
5. With a remote: pushes, opens the PR as a draft, and asks the user to mark it ready. Without one: see
   [Without a remote](#without-a-remote).
6. Next → `oktu-guardrails` when the user picked guardrails to apply, else stop.

The PR body is a description, written once for people and never read back as state. It answers a human reviewer's
questions in the order they ask them: what is this, why, where do I look, how do I try it, does it do what was asked,
what was decided. Proof and process detail sit collapsed at the end. Sections with nothing in them are left out, except
Acceptance.

```markdown
Written by oktu-ship:

**Reports can be exported as CSV; above 10,000 rows the file streams.** Closes LIN-142.

## Why

Finance copies report tables into spreadsheets by hand every month. Exporting removes that step.

## What changes

- **For users:** an Export CSV button on every report; large reports download as a stream.
- **In the code:** a CSV writer (`src/export/csv.ts`) behind a new route (`GET /reports/:id.csv`).

## Review guide

Start at `src/export/csv.ts:writeRows`, then the route. Worth a careful look: `src/export/export.ts:88` now shares its
writer with the PDF export.

| File                    | Change     | Risk                    |
| ----------------------- | ---------- | ----------------------- |
| `src/export/csv.ts`     | new writer | medium: quoting rules   |
| `src/export/export.ts`  | shared     | medium: PDF uses it too |
| `src/routes/reports.ts` | new route  | low                     |

## How to try it

1. `pnpm dev` and open any report.
2. Click Export CSV: the file opens in a spreadsheet with accents intact.

## Acceptance

- [x] @S1 Quoted fields are escaped: test `exports quoted fields`
- [x] @S4 A report above 10,000 rows streams: test `streams above the cap`
- [x] @S6 The download works from the browser: checked from outside, see the QA comment
- [ ] @S7 Opens in Excel on Windows: manual, steps in the QA comment

## Decisions

- CSV only; XLSX is a follow-up (agreed with the requester).
- Node streams instead of a library, so no new dependency.

## Follow-ups

- LIN-150 XLSX export (filed)

<details><summary>Checks and review</summary>

lint passed · typecheck passed · 142 tests passed

Written by oktu-review: 3 reviewers (evidence, correctness, security); 2 findings fixed, none open.

</details>
```

### oktu-guardrails

The vision: a project grows its guardrails gently, with its phase. A prototype needs a formatter and a smoke test, not
mutation testing; a product with users needs exception tracking and staged rollouts. `oktu-guardrails` decides, for each
guardrail, whether this project needs it now, later or never, adds the ones that pay now a few at a time, tightens them
step by step, and retires the ones that stopped paying.

**Phases.** Where the project is, read from the repo and confirmed by the user. They follow the testing spectrum from
pre-production to post-release, plus a layer for the AI tools that runs through all of them. A monorepo records a phase
per package when its packages differ, one phase otherwise.

| Phase         | The project…                      | Guardrails that start to pay                                                                                                                                                                        |
| ------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| prototype     | explores; code may be thrown away | formatter, linter, a smoke test                                                                                                                                                                     |
| building      | builds real features, no users    | unit, component and acceptance tests; type checking, static analysis; CI on every PR; a regression test per bug; contract tests at API boundaries; coverage on changed code                         |
| deploying     | has a deploy target               | integration and config tests; smoke tests after deploy; secrets and dependency scanning; load tests before a launch; shadowing or tap compare for a risky rewrite; soak tests for long-running jobs |
| released      | has real users                    | exception tracking, monitoring, feature flags, canary or staged rollout, performance budgets                                                                                                        |
| operating     | runs with sustained traffic       | tracing, logs and events, profiling, real user monitoring, A/B tests, chaos tests, auditing, on-call runbooks; fuzz, property-based and mutation tests on the critical code                         |
| (every phase) | is built with AI tools            | see [The AI-tool layer](#the-ai-tool-layer)                                                                                                                                                         |

**Risk is a condition on each item, not a setting.** An item's "needed when" names the risk that pulls it earlier, and
the audit checks it against the code: threat modeling is needed "from building on, when the code handles auth, payments
or personal data"; audit logs "when the code changes money or health records"; penetration tests "from released on, when
the code handles auth". Risk then applies exactly where it exists.

**The catalog**, `references/catalog.md`, loaded on demand. Every item has:

- its phase, and its "needed when" and "not needed when", risk conditions included;
- where it runs: the earliest point whose time budget it fits;
- its cost: config, dependencies, run time, money;
- whether the skill can set it up, or only recommend it with the code-side hookup it can do.

| Where it runs              | Time budget       |
| -------------------------- | ----------------- |
| AI-tool hook after an edit | under 5 seconds   |
| pre-commit                 | under 30 seconds  |
| PR CI                      | under 10 minutes  |
| deploy pipeline            | what it takes     |
| production                 | runs continuously |

A slow guardrail moves to a later point instead of being dropped; a point over its budget is a reason to propose
speeding up or retiring something there.

**Runtime items stay vendor-neutral.** For exception tracking, monitoring, tracing and feature flags, the skill asks
which vendor the user has or wants; with no answer it defaults to open standards (OpenTelemetry for traces and metrics,
a thin flag wrapper over config). It sets up only the code side (SDK setup, a health endpoint, structured logging),
never accounts or infrastructure.

**Tighten gradually on existing code.** A guardrail that would flag much of the existing code is adopted strict on new
and changed code only, with the rest as a recorded baseline: a lint rule as an error on changed files and a warning
elsewhere, coverage on changed lines, stricter types one directory at a time. Each later audit proposes one tightening
step.

#### The AI-tool layer

For the coding tools the repo already uses, each item optional:

- **AGENTS.md**, lean: the commands list and the constraints the code doesn't show, linking `docs/GUARDRAILS.md`.
- **Path-scoped rules** for areas with their own conventions.
- **Hooks:** format and lint after each edit; block edits to generated files and lockfiles.
- **Permissions:** deny reading `.env` and other secrets.
- **A dependency guard:** a new package needs a lockfile change and a stated reason, which catches made-up package
  names.
- **Test protection:** a hook warns when a test is deleted or skipped.
- **Project skills,** proposed when the same procedure shows up in three or more sessions or PRs ("add a migration").

#### Verdicts and modes

Every catalog item gets a verdict:

- **in place**: the repo has it, with its tightening step when it's being adopted gradually;
- **next**: needed now, with the reason (the phase, a risk condition, or signals);
- **later**: not yet, with what will make it needed ("the first production deploy");
- **not needed**: for this project, with why ("no safety-critical logic" for formal verification);
- **declined**: the user said no, with the date and reason;
- **retire**: in place but costs more than it catches, shown by its misfires in `## Signals`.

Two modes:

- **Session review**, the workflow's last step. Proposes only what this session gave evidence for: a finding a tool
  would have caught, a check that failed late, a flaky test, a convention the coder had to guess, a fix round a type
  check or test layer would have prevented. At most two proposals, each naming its evidence ("@S3's null crash:
  `strictNullChecks` catches this"). It adds a line to `## Signals` for each finding a tool could have caught and each
  guardrail that misfired, and notices a phase change in the diff (a first deploy config, an error-tracking SDK) to
  suggest a full audit. No evidence: one line, "No new guardrails from this feature", and stop.
- **Full audit**, when the user runs it. Infers the phase per package from signals (deploy config, release tags, CI,
  error-tracking, monitoring or flag SDKs in the dependencies, contributors) and asks the user to confirm it. Checks
  each item's risk conditions against the code, counts repeats in `## Signals`, inventories what's in place, and gives
  every catalog item a verdict.

**Gently.** At most three proposals per audit, the most value for the least cost first, never ahead of the phase. Each
shows its cost; only what the user picks is applied, on its own branch and PR. A declined item comes back only with new
evidence, and says when it was declined.

`docs/GUARDRAILS.md` (path overridable from AGENTS.md, linked from it) is the project's guardrails roadmap and the
durable record of why the tooling is what it is:

```markdown
# Guardrails

Phase: building (confirmed 2026-12-18). Signals: CI on every PR, no deploy config, no users yet. `packages/lab`:
prototype.

## In place

| Guardrail        | Runs at | Since      | Why                                       | Step                                |
| ---------------- | ------- | ---------- | ----------------------------------------- | ----------------------------------- |
| strictNullChecks | PR CI   | 2026-12-18 | a null crash in CSV export reached review | `src/export/` strict; rest baseline |
| Biome format     | AI hook | 2026-11-02 | formatting noise in every review          | full                                |

## Next

| Guardrail                          | Why now                                           | Cost                 |
| ---------------------------------- | ------------------------------------------------- | -------------------- |
| integration tests against Postgres | 3 SQL bugs in Signals since 2026-11               | 1 CI job, ~2 minutes |
| threat model for auth              | the code handles auth (src/auth/), phase building | a one-page document  |

## Later

| Guardrail          | Needed when                                 |
| ------------------ | ------------------------------------------- |
| exception tracking | the first production deploy                 |
| feature flags      | two features need to ship on separate dates |

## Not needed

- Formal verification: no safety-critical logic.

## Declined

- Import cycle rule (2026-12-18): too noisy for the legacy `src/old/` tree.

## Retired

- Snapshot tests for the admin UI (2026-12-18): 6 misfires in Signals, no bug caught.

## Signals

- 2026-12-18 · tool-catchable · null dereference · src/export/csv.ts (strictNullChecks)
- 2026-12-18 · misfire · snapshot tests · failed on a style-only change
```

Changes to this file land on the guardrails PR, or on the feature's branch when the user declined everything or only
`## Signals` changed.

**The phase shapes the other skills**, read from `docs/GUARDRAILS.md`: `oktu-plan` adds a rollout section from
`released` on; `oktu-review` requires the security lens where a risk condition holds; `oktu-code` runs every guardrail
in place.

### oktu-feedback

One round of outside review: PR comments, a pasted review or a file. Without a forge or a PR, it asks for the review
text. It sorts each comment into fix, answer or push back as v8 does, fixes through `oktu-code` and an `oktu-review`
re-review, pushes, and replies to each reviewer's comment when there's a PR. The feature folder is gone by then, so the
round lives in the session and its fixes in commits; the PR description is edited only where a fix made it untrue.

### oktu-epic

As in v8, with drafts in the conversation instead of the state folder, and the revisions from the epic review above.

## Workflow

```text
oktu-plan ──▶ GATE ──▶ oktu-code ⇄ oktu-review ──▶ oktu-ship ──▶ oktu-guardrails
 (task.md)  (decisions,  (tests+code)  (subagents)   (checklist,    (applies the picks)
            branch,           ▲                       look back,
            folder commit)    │                       folder gone,
                              │                       PR ready)
                              └── oktu-feedback ◀── outside review
```

- Each skill ends on its report, whose Next line offers **next** (run the next skill), **auto** (run the rest without
  asking) or **stop**.
- After the gate, next and auto alike decide for themselves and log it; only the four stops of the autonomy review wait
  for the user.
- The mode is the `- run` line in `task.md`; a resumed session follows it.
- The host's todo tool holds the current skill's steps and, in auto, the rest of the chain; `task.md` holds what must
  survive the session.

### Orient: resuming

Every skill starts with a shared orient step (a fragment) that reads the feature's `task.md` on the current branch and
hands over when another skill owns the stage:

| `task.md` shows                                    | Next          |
| -------------------------------------------------- | ------------- |
| no folder on a `feat/` branch, or no approval line | `oktu-plan`   |
| a journey without a green line                     | `oktu-code`   |
| no `- review` line at HEAD, or open fix-round rows | `oktu-review` |
| the review settled, QA settled                     | `oktu-ship`   |

`oktu-code`'s description owns "continue / resume a feature", since most resumes happen mid-build.

## The report

Every skill ends with the same sections, in this order. An empty one says "none", so nothing drops out silently.

```markdown
## oktu-code · csv-export · done

**In short:** reports export as CSV; above 10k rows the file streams. Both journeys pass.

    plan ✓ ── code ✓ ── review ▶ ── ship ── guardrails

### What changed

- `src/export/csv.ts`: new CSV writer (BOM, quoting)
- `src/routes/reports.ts`: `GET /reports/:id.csv`

### Proof

| Journey | Scenarios | Failed without the code         | Passes  |
| ------- | --------- | ------------------------------- | ------- |
| J1      | @S1–@S3   | `expected "a,b", got undefined` | 8 tests |

### Decisions I made

1. Node streams instead of a library, so no new dependency

### Needs you

- none

### Next

**oktu-review**: 3 lenses on standard/high, because a public route changed. → **next** · **auto** · **stop**

State: branch feat/csv-export · base main · folder .oktu/tasks/csv-export · complexity medium · commits a1b2c3..d4e5f6 ·
left: review, ship, guardrails
```

Per skill: `oktu-plan` replaces What changed and Proof with the spec summary and the decisions; `oktu-review` with
findings by severity; `oktu-ship` adds How to try it. The State line is for the next skill and is never posted outward.

## Execution

- **Main session:** writes plans, code, PRs. Its model is the user's; a skill can't change it, so at high complexity the
  gate advises a stronger model before coding.
- **Reviewer:** a fresh generic subagent, never a fork. Same provider by default; for high complexity or
  security-sensitive diffs, `oktu-review` suggests a second-opinion reviewer on another provider.
- **Coder subagent (optional):** a generic subagent briefed with `oktu-code`'s absolute `SKILL.md` path, the feature
  folder and what to do now. On another provider: whatever the orient step finds (`command -v` for agent CLIs, or an
  installed skill or plugin that runs one), launched headless in the current worktree, its final message taken as the
  reply. One coder at a time.
- **Models:** no model ids anywhere. Subagents get a tier, `fast | standard | deep`, plus effort, picked from the
  complexity rating and mapped by the session to its provider's models. The user can override with one word.
- **One writer:** only the main session, or the one coder subagent, edits source and the feature folder. Reviewers
  change no file.

## Text posted outward

Outward text is communication, never state: the PR description, replies to reviewers' comments, the QA evidence comment,
and tickets `oktu-ship` or `oktu-epic` file. No progress comments on tickets. It carries no emoji, opens with "Written
by oktu-<name>:", and is written for someone who has only the PR. `@S<n>` tags are allowed, since they point at the PR
body's Acceptance list; journey and finding ids (`J<n>`, `R<n>`) stay in the repo's feature folder and the session.

## Without a remote

- **Base:** from `task.md`'s `- base` line, never guessed from `origin`.
- **`oktu-review`:** works fully; everything it reads is local.
- **`oktu-feedback`:** with no PR comments to read, it asks for the review text, and its answers stay in its report.
- **`oktu-ship`, local mode:** the checklist, QA, follow-ups and walkthrough run as usual. The commit that deletes the
  feature folder carries the PR body's content in its message, so `git log` keeps the problem, the acceptance list and
  the decisions. It ends with "`feat/<slug>` is ready to merge locally".
- **`oktu-guardrails`:** unaffected; its signals live in `docs/GUARDRAILS.md`.
- **A tracker without a remote** (Linear with a local repo, say) still works: filing tickets doesn't need git hosting.

## What replaces the CLI

| v8                        | v9                                                                                  |
| ------------------------- | ----------------------------------------------------------------------------------- |
| `probe`                   | the orient step: `command -v` for agent CLIs, the host it runs on                   |
| `status`                  | the orient step reading `task.md`                                                   |
| `approve`                 | the user's reply at the gate, then the approval commit                              |
| `proof`                   | `- proof` lines `oktu-code` writes into `task.md`                                   |
| `check` C1–C6             | `oktu-ship`'s gate checklist, plus the evidence lens checking proof and gate itself |
| `init`, `coder`           | gone, with the shadow                                                               |
| state folder outside repo | `.oktu/tasks/<slug>/` in the repo, deleted at ship                                  |

The trade: deterministic, unit-tested checks become checklists a skill or a fresh reviewer runs from its prompt, on the
same records. The stage evals become the regression net for them.

## Impact on this repo

- **Catalog:** drop `hosts.*.coder`, `shadows:` and `cache_ttl`; skills become `oktu-plan`, `oktu-code`, `oktu-review`,
  `oktu-ship`, `oktu-guardrails`, `oktu-feedback`, `oktu-epic`, each with a "Use when…" description. Starting budgets
  (targets, raised only with a reason): plan 120, code 90, review 90, ship 95, guardrails 100, feedback 70, epic 150.
- **Prompts:** delete `skills/solo-task`, `skills/solo-verify`, `skills/gen-docs`, `agents/`. New `skills/oktu-ship`
  (from `solo-task/references/pr.md`, `qa.md`, `walkthrough.md`, plus `references/checklist.md` and
  `references/local.md`), `skills/oktu-feedback` (from `feedback.md`), `skills/oktu-guardrails` (from `gen-docs`, plus
  `references/catalog.md`, `references/phases.md` with each phase's signals, and `references/ai-layer.md`).
  `oktu-review` gains `references/plan.md` (from v8's `spec.md` reference) and `references/lens-outside.md` (from
  `solo-verify`). New fragments: `orient.md`, `feature-folder.md` (the two files and their line formats), `report.md`,
  `subagents.md` (reviewer and coder launch, tiers, other providers). `gate.md` moves into `oktu-plan`.
- **CLI:** delete `src/cli/`, `tools/build-cli.ts`, `tools/models.ts` and their tests; `package.json` loses `build:cli`
  and the `yaml`/`zod` dependencies if only the CLI used them.
- **Hygiene (`tools/check.ts`):** keep the catalog shape, budgets, prompt rules, reference links and the `skills/`
  release rule; drop the coder row, shadow frontmatter, Codex TOML and `init --dry-run` checks. Add: no skill bundles a
  script.
- **Tests:** `test/e2e-init.sh` goes; a smaller e2e checks `npx skills add ./dist/product` installs the seven skills.
- **Evals:** quiz scenarios rewritten for the new decisions, plus routing queries for each description and for handoffs
  ("plan approved, now what?"). Stage evals get new fixtures: a repo at a given commit with or without a feature folder,
  graded on what reaches git (the folder committed at approval, proof lines, findings written back, the folder deleted
  at ship) and on the final report's sections. `LEGACY_SKILLS` gets `solo-task`, `solo-verify`, `gen-docs`.
- **Docs:** README rewritten around the seven skills, the workflow and the feature folder; the AGENTS.md and
  CONTRIBUTING.md rules v9 overturns rewritten (skills hand off; no shadow; no CLI checks; the feature folder lives in
  the user's repo until ship).
- **Release:** v9.0.0. Release notes give the commands to remove the old skill folders, the shadow files
  (`.claude/agents/shadow-coder.md`, `.cursor/agents/shadow-coder.md`, `.codex/agents/shadow-coder.toml`) and
  `~/.agents/solodev/`.

## Migration

One major release; master carries the steps in between, since only `pnpm run release` writes `skills/`. Each step ends
with `pnpm run eval:quiz`, and with the stage evals once step 3 has rebuilt them.

1. **Single-session coding.** `oktu-code` runs in the session; the optional coder subagent and other providers go in
   `fragments/subagents.md`. Delete the shadow, `init`, `coder`, `--writer`, `dispatch.md`.
2. **Split `solo-task`.** Sizing, gate and branch into `oktu-plan`; `oktu-ship` and `oktu-feedback` out of its
   references; the report fragment and next/auto/stop handoff in every skill. Delete `solo-task`.
3. **Drop the CLI.** The feature folder in `.oktu/tasks/`, its line formats, the approval commit, `oktu-ship`'s gate
   checklist, the evidence lens' checks, the orient step, local mode; delete `src/cli/` and the build step; rebuild the
   stage eval fixtures.
4. **Review.** Fold `solo-verify` in as the outside-checks lens; plan mode; complexity rating and tiers; second-opinion
   reviewer on another provider.
5. **Guardrails.** `oktu-guardrails` replaces `gen-docs`: phases, catalog with risk conditions and run points, the AI
   layer, verdicts, both modes, gradual tightening, `docs/GUARDRAILS.md` with `## Signals`, the phase's effect on the
   other skills, the suggestion in `oktu-code`, the last step after `oktu-ship`.
6. **Triggers and release.** "Use when…" descriptions, routing quiz, README, AGENTS.md, CONTRIBUTING.md,
   `pnpm run eval:stage`, `pnpm run release --major`.

## Risks

- **Self-grading.** The session that wrote the plan writes the code. The gate, the required evidence lens, `oktu-ship`'s
  checklist and the reviewer's fresh context are the guard.
- **Trusting a reported failure.** The coder writes its own red line. The evidence lens' checks 2–4 catch most fakes;
  the worktree replay covers the rest when something looks wrong.
- **Checklists instead of code.** A model can skip a checklist line the CLI never skipped. The evidence lens repeats the
  proof and gate checks independently, and the stage evals grade both.
- **Context size.** One session holds the interview, the code and the fix rounds. The coder subagent suggestion,
  compaction, and resuming from `task.md` cover it; very large features go to `oktu-epic`.
- **Overtriggering.** "Use when…" descriptions may pull a one-line fix into the workflow. `oktu-plan`'s sizing step and
  the routing quiz guard it.
- **The folder in the user's repo.** It shows in the PR's commits until the final one deletes it, and stays in history
  on a merge commit. If the folder is still there, `oktu-ship` refuses to mark the PR ready.
- **Commit noise.** Milestone commits add a few `docs:` commits to the branch; a squash merge folds them away.

## To verify per host during implementation

- The question tool for the gate (Claude Code has one; check Codex and Cursor, fall back to a numbered list).
- The todo tool's name and behavior on each host.
- Whether a subagent spawn takes a model and effort on Codex and Cursor; where it doesn't, the reviewer runs on the
  session's model and the report says so.
- How each host decides to trigger a skill from its description, for the routing quiz.
- Which hosts support the AI-layer items (path-scoped rules, edit hooks, read permissions), so the catalog marks each
  per host.
