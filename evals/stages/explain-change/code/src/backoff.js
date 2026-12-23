/** Milliseconds to wait before retry `attempt` (1-based): doubles each time, up to `max`, with random jitter. */
export function backoff(attempt, { base = 200, max = 5000, random = Math.random } = {}) {
  const ceiling = Math.min(max, base * 2 ** (attempt - 1))
  return ceiling / 2 + random() * (ceiling / 2)
}
