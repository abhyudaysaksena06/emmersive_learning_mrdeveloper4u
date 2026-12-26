// Shared by the functions. They check who is calling themselves, because the
// platform's own check does not understand calls from the payment provider.
import { createClient } from 'npm:@supabase/supabase-js@2'

const secretKey = Deno.env.get('SUPABASE_SECRET_KEYS')
  ? JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')).default
  : Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

// Bypasses row level security, so every query here must name the learner.
export const db = createClient(Deno.env.get('SUPABASE_URL'), secretKey, { auth: { persistSession: false } })

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

export const reply = (body, status = 200) => Response.json(body, { status, headers: CORS })

// An expected refusal. The site turns the code into a message for the learner.
export class Refusal extends Error {}

export function unwrap({ data, error }) {
  if (error) throw error
  return data
}

// Runs `handle(user, body)` for a signed-in learner and replies with its result.
export const serveLearner = (handle) => Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS })
  try {
    const token = req.headers.get('Authorization')?.replace(/^Bearer /, '')
    const { data } = token ? await db.auth.getUser(token) : {}
    if (!data?.user) return reply({ code: 'signed_out' }, 401)
    return reply(await handle(data.user, await req.json()))
  } catch (e) {
    if (e instanceof Refusal) return reply({ code: e.message }, 409)
    console.error(e)
    return reply({ code: 'failed' }, 500)
  }
})

export async function hasPaid(userId) {
  const rows = unwrap(await db.from('purchases').select('id').eq('user_id', userId).eq('status', 'paid').limit(1))
  return rows.length > 0
}

// Only an order still waiting for payment can become paid, so a late or repeated
// message never brings back a refunded one.
export async function markPaid(orderId, paymentId) {
  unwrap(await db.from('purchases')
    .update({ status: 'paid', payment_id: paymentId, paid_at: new Date().toISOString() })
    .eq('order_id', orderId).eq('status', 'created'))
}
