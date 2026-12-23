import { randomUUID } from "node:crypto"
import { backoff } from "./backoff.js"

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const retryable = (status) => status === 429 || status >= 500

/** Charges a customer through the payment provider and returns its receipt. */
export async function charge(post, order, { attempts = 4, wait = sleep } = {}) {
  for (let attempt = 1; ; attempt++) {
    const headers = { "Idempotency-Key": randomUUID() }
    const res = await post("/charges", { amount: order.total, customer: order.customer }, { headers })
    if (res.ok) return res.body
    if (!retryable(res.status) || attempt === attempts) throw new Error(`charge failed: ${res.status}`)
    await wait(backoff(attempt))
  }
}
