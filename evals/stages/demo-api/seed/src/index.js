import * as fs from "node:fs"
import * as http from "node:http"

const file = process.env.DATA_FILE ?? "data/dev.json"
const load = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [])
const save = (invoices) => fs.writeFileSync(file, `${JSON.stringify(invoices, null, 2)}\n`)

const server = http.createServer((req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { "content-type": "application/json" })
    res.end(`${JSON.stringify(body)}\n`)
  }
  const pay = req.url.match(/^\/invoices\/(\d+)\/pay$/)
  let raw = ""
  req.on("data", (d) => {
    raw += d
  })
  req.on("end", () => {
    const invoices = load()
    if (req.method === "GET" && req.url === "/invoices") return send(200, invoices)
    if (req.method === "POST" && req.url === "/invoices") {
      let body
      try {
        body = JSON.parse(raw)
      } catch {
        return send(400, { error: "the body has to be JSON" })
      }
      const { customer, cents } = body ?? {}
      if (!customer || !Number.isInteger(cents) || cents <= 0) {
        return send(422, { error: "customer and a positive number of cents are required" })
      }
      const invoice = { id: Math.max(0, ...invoices.map((i) => i.id)) + 1, customer, cents, status: "open" }
      save([...invoices, invoice])
      return send(201, invoice)
    }
    if (req.method === "POST" && pay) {
      const invoice = invoices.find((i) => i.id === Number(pay[1]))
      if (!invoice) return send(404, { error: "not found" })
      if (invoice.status === "paid") return send(409, { error: "already paid" })
      invoice.status = "paid"
      save(invoices)
      return send(200, invoice)
    }
    send(404, { error: "not found" })
  })
})

server.listen(Number(process.env.PORT ?? 3000), () => console.log(`invoices: http://localhost:${server.address().port}`))
