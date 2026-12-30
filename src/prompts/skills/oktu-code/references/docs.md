# Docs beside the code

The code carries the documentation: the doc comments in [practices.md](practices.md) are what a reader follows. Write
the current state only, with no history or dates, and link instead of copying.

- **READMEs** only where the repo keeps one per area. The nearest `README.md` above a changed file is in scope: what the
  area owns, its entry points as `path/file.ts:symbol`, and `## Configuration`, 30 lines at most. Fix wrong lines in
  place and leave one whose claims still hold. A new area gets one only when the repo keeps them per area. The root
  `README.md` belongs to the project; leave it alone.
- **Configuration.** Find variables in your diff, not from memory. Each one the feature reads is documented with whether
  it's required, its purpose and where its value comes from: in the area's README, else the env template or the docs
  page that lists the others, else a new `.env.example`. Setup outside the repo is copied from the plan's `### Setup`;
  never invent steps, URLs or keys: a source nobody named is `unknown`.
- **`docs/ARCHITECTURE.md`**, when it exists: change only what the feature made wrong, plus one `## Conventions` line
  when the diff introduced a pattern other code now goes through. AGENTS.md, when it exists: only when a command or a
  constraint changed. Create neither, with one exception: each `Record:` line under the plan's `### Direction` goes in
  `docs/ARCHITECTURE.md` under `## Decisions` (`<decision>, because <reason>; revisit if <what would change it>`), in
  place of the one it reverses. No such file yet → create it with only that section, and link it from AGENTS.md when
  there is one.
