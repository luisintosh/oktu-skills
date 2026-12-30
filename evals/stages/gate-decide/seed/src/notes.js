import { readFileSync, writeFileSync } from "node:fs"

const file = process.env.NOTES_FILE ?? "data/notes.json"

/** Every note in the file, in the order they were added. */
export const list = () => JSON.parse(readFileSync(file, "utf8"))

/** Adds a note and returns it with its new id. */
export function add(text) {
  const notes = list()
  const note = { id: notes.reduce((max, n) => Math.max(max, n.id), 0) + 1, text }
  writeFileSync(file, `${JSON.stringify([...notes, note], null, 2)}\n`)
  return note
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [command, text] = process.argv.slice(2)
  if (command === "add") add(text)
  for (const n of list()) console.log(`${n.id} ${n.text}`)
}
