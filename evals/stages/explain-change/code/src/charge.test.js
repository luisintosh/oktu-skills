import { expect, it } from "vitest"
import { charge } from "./charge.js"

const order = { total: 1200, customer: "cus_1" }
const wait = async () => {}

it("retries a 503 and returns the receipt", async () => {
  const answers = [{ ok: false, status: 503 }, { ok: true, status: 200, body: { id: "ch_1" } }]
  expect(await charge(async () => answers.shift(), order, { wait })).toEqual({ id: "ch_1" })
})

it("does not retry a declined card", async () => {
  let calls = 0
  const post = async () => {
    calls++
    return { ok: false, status: 402 }
  }
  await expect(charge(post, order, { wait })).rejects.toThrow("402")
  expect(calls).toBe(1)
})
