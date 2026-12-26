import { meaningOf } from '../../playground/diagnose.js'

function why(r) {
  if (r.error) return meaningOf(r.error) ?? r.error
  if (r.got === undefined) return null
  const more = r.got === 'undefined' ? ' Does your function return its result?' : ''
  return `It should give ${r.wanted}, but it gave ${r.got}.${more}`
}

// asked: the learner pressed "Check my code". Until then a check that doesn't pass yet is
// simply still to do, so nobody is told off in the middle of typing.
export default function Checks({ tests, results, asked }) {
  return (
    <ul className="mt-3 space-y-1.5">
      {tests.map(t => {
        const r = results[t.id]
        const failed = asked && r && !r.pass
        const reason = failed && why(r)
        return (
          <li key={t.id} className={`flex gap-2 text-[13px] leading-snug ${failed ? 'font-bold text-accent' : r?.pass ? 'font-bold text-good' : ''}`}>
            <span aria-hidden="true" className="font-mono">{r?.pass ? '✓' : failed ? '✗' : '○'}</span>
            <span className="min-w-0">
              <span className="sr-only">{r?.pass ? 'Passed: ' : failed ? 'Not yet: ' : 'To do: '}</span>
              {t.label}
              {reason && <span className="mt-0.5 block break-words font-normal text-paper">{reason}</span>}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
