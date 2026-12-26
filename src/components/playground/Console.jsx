import { useEffect, useRef, useState } from 'react'
import { meaningOf } from '../../playground/diagnose.js'

const MARK = { input: '›', result: '←', error: '✗', warn: '!', log: ' ', info: ' ' }
const TONE = { error: 'text-[#f2a08a]', warn: 'text-[#e8c37a]', input: 'text-[#a99b87]', result: 'text-[#b8d3a8]' }

function Place({ place, onJump }) {
  if (!place.file) return null
  return (
    <button type="button" onClick={() => onJump(place)} className="ml-2 underline underline-offset-2 hover:text-white">
      {place.file} line {place.line}
    </button>
  )
}

// Mistakes found in the code, what the code printed, and a line to try things out in.
export default function Console({ logs, problems, onJump, onEvaluate, onClear }) {
  const [input, setInput] = useState('')
  const [past, setPast] = useState([])
  const [at, setAt] = useState(null)
  const listRef = useRef(null)

  useEffect(() => { listRef.current.scrollTop = listRef.current.scrollHeight }, [logs])

  const submit = (e) => {
    e.preventDefault()
    const code = input.trim()
    if (!code) return
    onEvaluate(code)
    setPast(p => [...p.filter(x => x !== code), code])
    setAt(null)
    setInput('')
  }
  const onKeyDown = (e) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key]
    if (!step || !past.length) return
    e.preventDefault()
    const next = Math.max(0, (at ?? past.length) + step)
    setAt(next < past.length ? next : null)
    setInput(past[next] ?? '')
  }

  return (
    <div className="flex h-full flex-col bg-code font-mono text-[13px] text-[#ddd5c5]">
      <div ref={listRef} className="slim-scroll min-h-0 flex-1 overflow-y-auto p-3">
        {problems.map((p, i) => (
          <p key={i} className="mb-2 rounded border border-[#8a5a35] bg-[#3a2a1c] p-2 leading-relaxed">
            <span className="font-bold">Check this:</span> {p.message}
            <Place place={p} onJump={onJump} />
          </p>
        ))}
        {!logs.length && !problems.length && <p className="text-[#a99b87]">Anything you console.log shows up here.</p>}
        {logs.map((l, i) => {
          const meaning = l.level === 'error' && meaningOf(l.text)
          return (
            <div key={i} className={`flex gap-2 py-0.5 ${TONE[l.level] ?? ''}`}>
              <span aria-hidden="true" className="w-2 shrink-0">{MARK[l.level]}</span>
              <div className="min-w-0">
                <span className="whitespace-pre-wrap break-words">{l.text}</span>
                <Place place={l} onJump={onJump} />
                {meaning && <p className="mt-0.5 font-body text-[#ddd5c5]">{meaning}</p>}
              </div>
            </div>
          )
        })}
      </div>
      <form onSubmit={submit} className="flex shrink-0 items-center gap-2 border-t border-[#3a2f27] bg-code2 px-3">
        <span aria-hidden="true">›</span>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKeyDown}
          aria-label="Try a line of JavaScript" placeholder="try a line of JavaScript, like 2 + 2"
          autoComplete="off" autoCapitalize="off" spellCheck={false}
          className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-[#a99b87] lg:text-[13px]" />
        <button type="button" onClick={onClear} className="py-2 text-xs text-[#a99b87] hover:text-white">clear</button>
      </form>
    </div>
  )
}
