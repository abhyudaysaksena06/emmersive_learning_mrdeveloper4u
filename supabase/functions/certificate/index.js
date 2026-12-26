// Issues a certificate once every lesson of a track is complete. Learners can
// write to the certificates table only through here.
import { db, hasPaid, Refusal, serveLearner, unwrap } from '../_shared/server.js'

serveLearner(async (user, { courseId, name }) => {
  const learnerName = String(name ?? '').trim().replace(/\s+/g, ' ')
  if (!/^[\p{L}\p{M}.'’ -]{2,80}$/u.test(learnerName)) throw new Refusal('bad_name')
  if (!await hasPaid(user.id)) throw new Refusal('not_paid')

  // The site lists its own lessons, so this stays right when lessons are added.
  const res = await fetch(`${Deno.env.get('SITE_URL')}/tracks.json`)
  if (!res.ok) throw new Error(`tracks.json answered ${res.status}`)
  const track = (await res.json()).find(t => t.id === courseId)
  if (!track) throw new Refusal('no_track')

  const saves = unwrap(await db.from('user_saves').select('data').eq('user_id', user.id).eq('key', 'progress'))
  const done = saves[0]?.data.done ?? {}
  if (!track.lessons.every(id => done[`${courseId}/${id}`])) throw new Refusal('not_finished')

  // Asking twice returns the first certificate unchanged.
  unwrap(await db.from('certificates').upsert({
    user_id: user.id, course_id: courseId, course_name: track.name, learner_name: learnerName, lessons: track.lessons.length,
  }, { onConflict: 'user_id,course_id', ignoreDuplicates: true }))
  const [certificate] = unwrap(await db.from('certificates').select('id').eq('user_id', user.id).eq('course_id', courseId))
  return certificate
})
