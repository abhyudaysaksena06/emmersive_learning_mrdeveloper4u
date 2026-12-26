// Razorpay calls this when a payment succeeds or a refund goes out.
import { db, markPaid, reply, unwrap } from '../_shared/server.js'

const SECRET = Deno.env.get('RAZORPAY_WEBHOOK_SECRET')
const bytes = (text) => new TextEncoder().encode(text)

async function isGenuine(body, signature) {
  if (!SECRET || !/^[0-9a-f]{64}$/.test(signature ?? '')) return false
  const key = await crypto.subtle.importKey('raw', bytes(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  return crypto.subtle.verify('HMAC', key, Uint8Array.from(signature.match(/../g), h => parseInt(h, 16)), bytes(body))
}

Deno.serve(async (req) => {
  const body = await req.text()
  if (!await isGenuine(body, req.headers.get('X-Razorpay-Signature'))) return reply({ code: 'bad_signature' }, 401)

  const { event, payload } = JSON.parse(body)
  const payment = payload.payment?.entity
  try {
    if (event === 'payment.captured') await markPaid(payment.order_id, payment.id)
    // A part refund keeps access; a full one ends it.
    if (event === 'refund.processed' && payment.amount_refunded >= payment.amount) {
      unwrap(await db.from('purchases')
        .update({ status: 'refunded', payment_id: payment.id, refunded_at: new Date().toISOString() })
        .eq('order_id', payment.order_id))
    }
  } catch (e) {
    console.error(e)
    return reply({ code: 'failed' }, 500) // Razorpay tries again later
  }
  return reply({ ok: true })
})
