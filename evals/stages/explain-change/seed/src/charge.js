/** Charges a customer through the payment provider and returns its receipt. */
export async function charge(post, order) {
  const res = await post("/charges", { amount: order.total, customer: order.customer })
  if (!res.ok) throw new Error(`charge failed: ${res.status}`)
  return res.body
}
