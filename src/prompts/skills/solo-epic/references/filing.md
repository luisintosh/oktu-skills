# Filing the tickets

File the epic first, its body `roadmap.md` without its `#` heading, opened with the `Written by solo-epic:` line like
every ticket: as the tracker's own epic type titled with the goal, or, where an epic is just a ticket, titled
`Epic: <goal>`.

Then file features in wave order so referenced tickets exist. The title is exactly `F<n>: <title>`, which `/solo-plan`
derives the slug from, and the body is the `F<n>` work item without its `# F<n>: …` heading, its Direction and Data
model sections pointing at the epic. For each `Blocked by F<m>`, use the tracker's own dependency link where it has one,
else rewrite the line to the tracker's reference (`Blocked by #<n>`).

After each feature is filed, link it to the epic the tracker's own way (in a GitHub epic, a task list
`- [ ] #<n> F<n>: <name>`), so the epic always lists what exists and shows which are closed; that is how a developer
finds the next feature. Report every ticket URL, and any feature left unfiled.
