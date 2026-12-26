import { Link } from 'react-router-dom'
import { Rich } from './QuestionList.jsx'

// The pieces that the resource pages and their search results share.

export function OutsideLink({ url, children }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="text-accent underline">
      {children}<span aria-hidden> ↗</span><span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

export function CheatRows({ rows }) {
  return (
    <dl className="space-y-3">
      {rows.map(([code, meaning]) => (
        <div key={code} className="break-inside-avoid">
          <dt><code className="font-mono text-[13px] font-semibold text-accent [overflow-wrap:anywhere]">{code}</code></dt>
          <dd className="text-sm leading-relaxed">{meaning}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Fix({ item }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-5">
      <h3 className="font-semibold leading-relaxed [overflow-wrap:anywhere]"><Rich text={item.see} /></h3>
      <p className="mt-2 text-sm leading-relaxed"><strong>Why:</strong> <Rich text={item.why} /></p>
      <p className="mt-1 text-sm leading-relaxed [overflow-wrap:anywhere]"><strong>Fix:</strong> <Rich text={item.fix} /></p>
      {item.url && <p className="mt-2 text-sm"><OutsideLink url={item.url}>Read more about this</OutsideLink></p>}
    </div>
  )
}

export function LinkRow({ item }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-5">
      <p className="font-semibold"><OutsideLink url={item.url}>{item.title}</OutsideLink></p>
      <p className="mt-1 text-sm leading-relaxed">{item.note}</p>
    </div>
  )
}

export function Word({ item: [word, meaning, lesson] }) {
  return (
    <div>
      <dt className="font-semibold">{word}</dt>
      <dd className="text-sm leading-relaxed">
        {meaning}{lesson && <> <Link to={`/learn/${lesson}`} className="text-accent underline" aria-label={`Lesson about ${word}`}>Lesson</Link></>}
      </dd>
    </div>
  )
}
