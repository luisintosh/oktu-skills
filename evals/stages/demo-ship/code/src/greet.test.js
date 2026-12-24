import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { expect, test } from "vitest"

const cli = fileURLToPath(new URL("./index.js", import.meta.url))
const run = (args, env = {}) => {
  const { GREETING, ...rest } = process.env
  return spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", env: { ...rest, ...env } })
}

test("greets the person named", () => {
  expect(run(["--name", "Ana"]).stdout).toBe("fixture-repo: hello, Ana\n")
})

test("prints today's line without flags", () => {
  expect(run([]).stdout).toBe("fixture-repo: hello\n")
})

test("GREETING replaces hello", () => {
  expect(run(["--name", "Ana"], { GREETING: "hola" }).stdout).toBe("fixture-repo: hola, Ana\n")
})

test("a name flag without a value fails", () => {
  const r = run(["--name"])
  expect(r.status).toBe(1)
  expect(r.stderr).toContain("--name needs a value")
})
