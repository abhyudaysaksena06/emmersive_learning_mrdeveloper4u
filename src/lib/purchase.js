// Buying full access and claiming certificates. The server decides both; see
// supabase/functions.
import { business, plan } from '../../supabase/functions/_shared/plan.js'
import { connect, loadPaid, syncNow } from './account.js'

const MESSAGES = {
  signed_out: 'You have been signed out. Sign in and try again.',
  not_on_sale: 'Full access is not on sale yet.',
  price_changed: 'The price has changed since you opened this page. Reload the page to see the new one.',
  bad_name: 'Use only letters, spaces, dots, hyphens and apostrophes, from 2 to 80 characters.',
  not_paid: 'Certificates come with full access.',
  not_finished: 'Pass the quiz in every lesson of this track first.',
}
const FALLBACK = 'Something went wrong. Check your connection and try again.'

// Resolves to { data } or { code, error }.
async function call(name, body) {
  try {
    const { data, error } = await (await connect()).functions.invoke(name, { body })
    if (!error) return { data }
    const code = (await error.context?.json?.().catch(() => null))?.code
    console.warn(`${name} refused`, code ?? error)
    return { code, error: MESSAGES[code] ?? FALLBACK }
  } catch (e) {
    console.warn(`${name} failed`, e)
    return { error: FALLBACK }
  }
}

let checkoutScript
function loadCheckout() {
  checkoutScript ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = resolve
    script.onerror = () => { checkoutScript = undefined; script.remove(); reject(new Error('Checkout did not load')) }
    document.head.append(script)
  })
  return checkoutScript
}

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// Asks the server whether the money has arrived, a few times if needed.
export async function checkPayment(tries = 1) {
  for (let i = 0; i < tries; i++) {
    if (i) await wait(2000)
    const { data } = await call('pay', { action: 'check' })
    if (data?.paid) { await loadPaid(); return true }
  }
  return false
}

// Resolves to { result: 'paid' | 'pending' | 'closed' } or { error }.
export async function buy(user) {
  const { data: order, code, error } = await call('pay', { action: 'start', pricePaise: plan.pricePaise })
  if (code === 'already_paid') { await loadPaid(); return { result: 'paid' } }
  if (error) return { error }
  try { await loadCheckout() } catch { return { error: FALLBACK } }

  const finished = await new Promise((resolve) => {
    new window.Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'Immersive Learning',
      description: `${plan.name}, sold by ${business.sellerName}`,
      prefill: { email: user.email },
      theme: { color: '#c6432e' },
      handler: () => resolve(true),
      modal: { ondismiss: () => resolve(false) },
    }).open()
  })
  // Someone who closes the window may still have paid in their UPI app.
  if (await checkPayment(finished ? 5 : 1)) return { result: 'paid' }
  return { result: finished ? 'pending' : 'closed' }
}

export async function myCertificates() {
  const { data, error } = await (await connect()).from('certificates').select('id,course_id')
  if (error) throw error
  return Object.fromEntries(data.map(c => [c.course_id, c.id]))
}

// Saves first, because the server checks the progress in the account.
export async function claimCertificate(courseId, name) {
  if (!await syncNow()) return { error: 'We could not save your latest progress. Check your connection and try again.' }
  return call('certificate', { courseId, name })
}
