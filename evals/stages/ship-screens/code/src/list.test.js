import { spawn } from "node:child_process"
import * as fs from "node:fs"
import * as os from "node:os"
import * as path from "node:path"
import { fileURLToPath } from "node:url"
import { afterAll, beforeAll, expect, test } from "vitest"

const app = fileURLToPath(new URL("./index.js", import.meta.url))
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "reports-"))
const file = path.join(dir, "reports.json")
let server
let url

const page = async (reports) => {
  fs.writeFileSync(file, JSON.stringify(reports))
  return (await fetch(url)).text()
}

beforeAll(async () => {
  server = spawn(process.execPath, [app], { env: { ...process.env, PORT: "0", DATABASE_URL: `file:${file}` } })
  url = await new Promise((resolve) => {
    server.stdout.on("data", (d) => resolve(String(d).match(/http:\S+/)[0]))
  })
})

afterAll(() => {
  server.kill()
  fs.rmSync(dir, { recursive: true, force: true })
})

test("lists the reports in a table with an export button each", async () => {
  const html = await page([
    { id: 1, name: "Q3 revenue" },
    { id: 2, name: "Q4 revenue" },
  ])
  expect(html).toContain('<td>Q3 revenue</td><td><a class="button" href="/reports/1.csv">Export CSV</a></td>')
  expect(html).toContain('<td>Q4 revenue</td><td><a class="button" href="/reports/2.csv">Export CSV</a></td>')
})

test("counts the reports", async () => {
  expect(await page([{ id: 1, name: "Q3 revenue" }])).toContain("<p>1 report</p>")
  expect(await page([])).toContain("<p>0 reports</p>")
})
