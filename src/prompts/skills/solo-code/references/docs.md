# Docs beside the code

The code carries the documentation: the doc comments in [practices.md](practices.md) are what a reader follows. A README
only points into the code and lists what has to be configured.

## Which README

1. Each changed source file belongs to the nearest ancestor directory with a `README.md`; each of those READMEs is in
   scope.
2. Changed files with no such README get one only when the repo already keeps a README per area, in the shallowest
   directory that owns them and isn't a generic container (`src`, `lib`, `app`, `apps`, `packages`, `components`).
   Otherwise create none: a variable goes in the env template or the docs page that lists the others, or in a new
   `.env.example` when there's neither.
3. A change spread across top-level areas with no shared owner updates `docs/ARCHITECTURE.md` instead, when it exists.
   The repo root's `README.md` belongs to the project; leave it alone.
4. A README whose claims still hold stays untouched; fix wrong lines in place.

## README shape

These sections, in this order, nothing else, at most 30 lines:

```markdown
# <Domain>

<One to three sentences: what this owns and why it exists.>

## Entry points

- `path/file.ts:symbol`: what it's for, in a few words.

## Configuration

<Environment variables, then external services. `None.` when there is genuinely nothing to configure.>
```

## Configuration

Find variables in your diff, not from memory. Every variable the feature reads goes in the table.

```markdown
| Variable | Required | Purpose | Where the value comes from |
| -------- | -------- | ------- | -------------------------- |
```

External services get the setup a human does outside the repo, copied from the plan's `### Setup`; never invent steps,
URLs or keys: a source nobody named is `unknown`. Every `file:symbol` you cite resolves in the current tree.

## Repo docs

`docs/ARCHITECTURE.md`, when it exists: change only what the feature made wrong, plus one `## Conventions` line when the
diff introduced a pattern other code now goes through (`<what> goes through <symbol> in <path>`). AGENTS.md, when it
exists: only when a command or a constraint changed; keep it short. Create neither, with one exception: each `Record:`
line under the plan's `### Direction` goes in `docs/ARCHITECTURE.md` under `## Decisions`
(`<decision>, because <reason>; revisit if <what would change it>`), in place of the one it reverses. No such file yet →
create it with only that section, and link it from AGENTS.md when there is one.

## Writing docs

- **Current state only.** No changelog, dates, "updated because", "previously this used", or feature and PR references.
- **Every line earns its place.** Cut intros, restatements and "note that". A named symbol, path, command or number
  beats an adjective; "fast", "robust" and "handled properly" say nothing.
- **One owner per fact.** Link instead of copying; two copies drift apart. Omit an empty section instead of writing
  "N/A".
