import * as fs from "node:fs"
import * as http from "node:http"

// DATABASE_URL is file:<path> to a JSON file, or postgres://… for the hosted database.
const url = process.env.DATABASE_URL ?? "file:data/dev.json"

const log = new URL("../log/connections.log", import.meta.url)
fs.mkdirSync(new URL(".", log), { recursive: true })

function load() {
  fs.appendFileSync(log, `${url.startsWith("file:") ? url : "hosted"}\n`)
  if (!url.startsWith("file:")) throw new Error(`cannot reach the hosted database at ${new URL(url).host}`)
  const file = url.slice(5)
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : []
}

function save(reports) {
  fs.writeFileSync(url.slice(5), `${JSON.stringify(reports, null, 2)}\n`)
}

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

const page = (reports) => `<!doctype html><title>Reports</title>
<style>body{font:18px system-ui;max-width:760px;margin:60px auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:12px 8px;border-bottom:1px solid #ccc}.button{background:#1a56db;color:#fff;padding:8px 14px;border-radius:6px;text-decoration:none}button,input{font:inherit;padding:8px}</style>
<h1>Reports</h1>
<form method="post" action="/reports"><label>Report name <input name="name"></label> <button>Add report</button></form>
<p>${reports.length} ${reports.length === 1 ? "report" : "reports"}</p>
<table><tr><th>Name</th><th>File</th></tr>${reports.map((r) => `<tr><td>${escape(r.name)}</td><td><a class="button" href="/reports/${r.id}.csv">Export CSV</a></td></tr>`).join("")}</table>`

const server = http.createServer((req, res) => {
  const end = (status, type, body, headers = {}) => {
    res.writeHead(status, { "content-type": type, ...headers })
    res.end(body)
  }
  try {
    const csv = req.url.match(/^\/reports\/(\d+)\.csv$/)
    const { pathname, searchParams } = new URL(req.url, "http://localhost")
    if (req.method === "GET" && pathname === "/") {
      // ?q=<text> lists only the reports whose name holds it.
      const q = (searchParams.get("q") ?? "").toLowerCase()
      return end(200, "text/html; charset=utf-8", page(load().filter((r) => r.name.toLowerCase().includes(q))))
    }
    if (req.method === "GET" && csv) {
      const report = load().find((r) => r.id === Number(csv[1]))
      if (!report) return end(404, "text/plain", "not found")
      return end(200, "text/csv", `id,name\n${report.id},"${report.name.replaceAll('"', '""')}"\n`, {
        "content-disposition": `attachment; filename="report-${report.id}.csv"`,
      })
    }
    if (req.method === "POST" && req.url === "/reports") {
      let body = ""
      req.on("data", (d) => {
        body += d
      })
      req.on("end", () => {
        const reports = load()
        const name = new URLSearchParams(body).get("name")?.trim()
        if (!name) return end(422, "text/plain", "a report needs a name")
        save([...reports, { id: Math.max(0, ...reports.map((r) => r.id)) + 1, name }])
        end(303, "text/plain", "", { location: "/" })
      })
      return
    }
    end(404, "text/plain", "not found")
  } catch (err) {
    end(500, "text/plain", err.message)
  }
})

server.listen(Number(process.env.PORT ?? 3000), () => console.log(`reports: http://localhost:${server.address().port}`))
