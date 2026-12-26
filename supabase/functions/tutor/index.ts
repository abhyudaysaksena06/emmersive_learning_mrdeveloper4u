// The AI tutor. Reads a signed-in learner's code for one exercise and returns a
// hint. It runs on Groq's free plan; the key lives in the project's secrets and
// never reaches the browser. Whenever this returns an error, the page shows the
// task's written hint instead.
import { withSupabase } from '@supabase/server'
import { buildPrompt, givesAnswer, readWork, REWRITE, SYSTEM } from './hint.js'

type Work = Exclude<ReturnType<typeof readWork>, string>

const setting = (name: string, fallback: number) => {
  const value = parseInt(Deno.env.get(name) ?? '', 10)
  return Number.isNaN(value) ? fallback : value
}
const fail = (error: string, status: number) => Response.json({ error }, { status })

async function writeHint(apiKey: string, work: Work) {
  const messages = [{ role: 'system', content: SYSTEM }, { role: 'user', content: buildPrompt(work) }]
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: Deno.env.get('TUTOR_MODEL') || 'openai/gpt-oss-120b',
        messages,
        reasoning_effort: 'low',
        include_reasoning: false,
        max_completion_tokens: 2000,
      }),
      signal: AbortSignal.timeout(20_000),
    })
    // 429 means the free plan's limit is used up for this minute or this day
    if (!response.ok) throw new Error(`Groq answered ${response.status}: ${(await response.text()).slice(0, 300)}`)
    const choice = (await response.json()).choices?.[0]
    const hint = (choice?.message?.content ?? '').trim()
    if (choice?.finish_reason !== 'stop' || !hint) {
      console.warn('No hint', choice?.finish_reason)
      return null
    }
    if (!givesAnswer(hint, work)) return hint
    messages.push({ role: 'assistant', content: hint }, { role: 'user', content: REWRITE })
  }
  console.warn('No hint: both tries contained code')
  return null
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    if (req.method !== 'POST') return fail('bad_request', 405)
    const apiKey = Deno.env.get('GROQ_API_KEY')
    if (!apiKey) return fail('off', 503)

    const work = readWork(await req.json().catch(() => null))
    if (typeof work === 'string') return fail(work, 400)

    const { data: taken, error } = await ctx.supabaseAdmin.rpc('take_tutor_hint', {
      learner: ctx.userClaims!.id,
      daily_limit: setting('TUTOR_DAILY_HINTS', 10),
      monthly_limit: setting('TUTOR_MONTHLY_HINTS', 3000),
    })
    if (error) {
      console.error('Could not count the hint', error)
      return fail('failed', 500)
    }
    if (taken.limit) return fail(taken.limit, 429)

    try {
      const hint = await writeHint(apiKey, work)
      // still counted, because it used up some of the free plan
      if (!hint) return fail('no_hint', 502)
      return Response.json({ hint, left: taken.left })
    } catch (e) {
      console.error('The model call failed', e)
      await ctx.supabaseAdmin.from('tutor_hints').delete().eq('id', taken.id)
      return fail('failed', 502)
    }
  }),
}
