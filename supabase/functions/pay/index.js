// Starts a payment, and checks whether earlier ones went through.
import { plan } from '../_shared/plan.js'
import { db, hasPaid, markPaid, Refusal, serveLearner, unwrap } from '../_shared/server.js'

const KEY_ID = Deno.env.get('RAZORPAY_KEY_ID')
const KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET')

async function razorpay(path, body) {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Basic ${btoa(`${KEY_ID}:${KEY_SECRET}`)}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Razorpay ${path} answered ${res.status}: ${await res.text()}`)
  return res.json()
}

// Asks Razorpay about the learner's unpaid orders, in case its message to
// pay-webhook is late or lost.
async function refresh(userId) {
  const orders = unwrap(await db.from('purchases').select('order_id')
    .eq('user_id', userId).eq('status', 'created').order('created_at', { ascending: false }).limit(5))
  for (const { order_id } of orders) {
    const { items } = await razorpay(`/orders/${order_id}/payments`)
    const payment = items.find(p => p.status === 'captured')
    if (payment) await markPaid(order_id, payment.id)
  }
  return hasPaid(userId)
}

async function start(user, shownPrice) {
  if (!plan.onSale || !KEY_ID || !KEY_SECRET) throw new Refusal('not_on_sale')
  if (shownPrice !== plan.pricePaise) throw new Refusal('price_changed')
  if (await hasPaid(user.id) || await refresh(user.id)) throw new Refusal('already_paid')

  const order = await razorpay('/orders', { amount: plan.pricePaise, currency: 'INR' })
  unwrap(await db.from('purchases').insert({
    user_id: user.id, email: user.email, order_id: order.id, amount: order.amount, currency: order.currency,
  }))
  return { keyId: KEY_ID, orderId: order.id, amount: order.amount, currency: order.currency }
}

serveLearner(async (user, { action, pricePaise }) => {
  if (action === 'start') return start(user, pricePaise)
  return { paid: await hasPaid(user.id) || await refresh(user.id) }
})
