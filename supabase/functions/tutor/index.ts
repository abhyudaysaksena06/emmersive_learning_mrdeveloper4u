// The AI tutor. Reads a signed-in learner's code for one exercise and returns a
// hint. The Anthropic key lives in the project's secrets and never reaches the browser.
import Anthropic from '@anthropic-ai/sdk'
import { withSupabase } from '@supabase/server'
import { buildPrompt, givesAnswer, readWork, REWRITE, SYSTEM } from './hint.js'

const setting = (name: string, fallback: number) => {
  const value = parseInt(Deno.env.get(name) ?? '', 10)
  return Number.isNaN(value) ? fallback : value
}
const fail = (error: string, status: number) => Response.json({ error }, { status })

async function writeHint(client: Anthropic, work: Exclude<ReturnType<typeof readWork>, string>) {
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: buildPrompt(work) }]
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await client.beta.messages.create({
      model: Deno.env.get('TUTOR_MODEL') || 'claude-opus-5-6',
      max_tokens: 4000,
      output_config: { effort: 'low' },
      // another model answers if a safety filter declines harmless beginner code
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages,
    })
    if (response.stop_reason !== 'end_turn') {
      console.warn('No hint', response.stop_reason)
      return null
    }
    const hint = response.content.map(b => b.type === 'text' ? b.text : '').join('').trim()
    if (hint && !givesAnswer(hint, work)) return hint
    messages.push({ role: 'assistant', content: response.content }, { role: 'user', content: REWRITE })
  }
  console.warn('No hint: both tries contained code')
  return null
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    if (req.method !== 'POST') return fail('bad_request', 405)
    const apiKey = Deno.env.get('ANTHROPIC_API_KEY')
    if (!apiKey) return fail('off', 503)

    const work = readWork(await req.json().catch(() => null))
    if (typeof work === 'string') return fail(work, 400)

    const { data: taken, error } = await ctx.supabaseAdmin.rpc('take_tutor_hint', {
      learner: ctx.userClaims!.id,
      daily_limit: setting('TUTOR_DAILY_HINTS', 10),
      monthly_limit: setting('TUTOR_MONTHLY_HINTS', 1000),
    })
    if (error) {
      console.error('Could not count the hint', error)
      return fail('failed', 500)
    }
    if (taken.limit) return fail(taken.limit, 429)

    try {
      const hint = await writeHint(new Anthropic({ apiKey, timeout: 30_000, maxRetries: 1 }), work)
      // still counted: the model was paid for even though nothing usable came back
      if (!hint) return fail('no_hint', 502)
      return Response.json({ hint, left: taken.left })
    } catch (e) {
      // the learner got nothing and it cost nothing, so give the hint back
      console.error('The model call failed', e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e)
      await ctx.supabaseAdmin.from('tutor_hints').delete().eq('id', taken.id)
      return fail('failed', 502)
    }
  }),
}
