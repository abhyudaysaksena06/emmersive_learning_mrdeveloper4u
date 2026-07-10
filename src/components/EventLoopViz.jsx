import { useEffect, useRef, useState } from 'react'

// A step-through animation of how V8 + the browser run this exact snippet:
//   console.log('A'); setTimeout(C); Promise.then(B); console.log('D')
// Precomputed frames keep it deterministic and honest about ordering.
const SNIPPET = `console.log('A');
setTimeout(() => console.log('C'), 0);
Promise.resolve().then(() => console.log('B'));
console.log('D');`

const FRAMES = [
  { stack: ['main()'], web: [], micro: [], macro: [], out: [], cap: 'The whole script starts running as one frame on the Call Stack.' },
  { stack: ['main()', "log('A')"], web: [], micro: [], macro: [], out: [], cap: "console.log('A') is pushed onto the stack…" },
  { stack: ['main()'], web: [], micro: [], macro: [], out: ['A'], cap: '…runs instantly, prints A, and pops off.' },
  { stack: ['main()', 'setTimeout'], web: [], micro: [], macro: [], out: ['A'], cap: 'setTimeout is called — but the browser handles the waiting, not JS.' },
  { stack: ['main()'], web: ['timer (0ms)'], micro: [], macro: [], out: ['A'], cap: 'The timer parks in the Web APIs. Even at 0ms, the callback must wait its turn.' },
  { stack: ['main()', '.then(...)'], web: ['timer (0ms)'], micro: [], macro: [], out: ['A'], cap: 'The promise resolves immediately; its .then callback is scheduled…' },
  { stack: ['main()'], web: ['timer (0ms)'], micro: ['log B'], macro: [], out: ['A'], cap: '…into the MICROtask queue — the VIP lane.' },
  { stack: ['main()', "log('D')"], web: ['timer (0ms)'], micro: ['log B'], macro: [], out: ['A'], cap: "console.log('D') runs synchronously like A did…" },
  { stack: [], web: ['timer (0ms)'], micro: ['log B'], macro: [], out: ['A', 'D'], cap: '…prints D, and main() finishes. The stack is EMPTY — now the event loop wakes up.' },
  { stack: [], web: [], micro: ['log B'], macro: ['log C'], out: ['A', 'D'], cap: 'Meanwhile the timer expired: its callback moved to the MACROtask queue.' },
  { stack: ['log B'], web: [], micro: [], macro: ['log C'], out: ['A', 'D'], cap: 'Event loop rule #1: drain ALL microtasks first. B jumps the queue…' },
  { stack: [], web: [], micro: [], macro: ['log C'], out: ['A', 'D', 'B'], cap: '…prints B. Microtasks empty. Only now may a macrotask run.' },
  { stack: ['log C'], web: [], micro: [], macro: [], out: ['A', 'D', 'B'], cap: 'The timeout callback finally gets the stack…' },
  { stack: [], web: [], micro: [], macro: [], out: ['A', 'D', 'B', 'C'], cap: 'Final order: A, D, B, C. Sync first, then microtasks, then macrotasks. 🎉' },
]

function Zone({ name, items, tone }) {
  return (
    <div className={`rounded-lg border p-2 ${tone}`}>
      <p className="font-mono text-[10px] uppercase tracking-widest opacity-70">{name}</p>
      <div className="mt-1 flex min-h-8 flex-wrap gap-1.5">
        {items.map((it, i) => (
          <span key={`${it}-${i}`} className="rounded bg-ink/60 px-2 py-1 font-mono text-[11px]">{it}</span>
        ))}
        {items.length === 0 && <span className="font-mono text-[10px] opacity-40">empty</span>}
      </div>
    </div>
  )
}

export default function EventLoopViz() {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const timer = useRef(null)
  const f = FRAMES[i]

  useEffect(() => {
    if (!playing) return
    timer.current = setInterval(() => {
      setI(prev => {
        if (prev >= FRAMES.length - 1) { setPlaying(false); return prev }
        return prev + 1
      })
    }, 1400)
    return () => clearInterval(timer.current)
  }, [playing])

  return (
    <div className="slim-scroll h-full overflow-auto p-3">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-widest text-fog">event loop simulator</p>
        <div className="flex gap-2">
          <button onClick={() => { setPlaying(false); setI(0) }} className="rounded border border-line px-2 py-1 font-mono text-[11px] hover:bg-panel2">⏮</button>
          <button onClick={() => { setPlaying(false); setI(v => Math.max(0, v - 1)) }} className="rounded border border-line px-2 py-1 font-mono text-[11px] hover:bg-panel2">←</button>
          <button onClick={() => setPlaying(p => !p)} className="rounded border border-js/40 bg-js/10 px-2 py-1 font-mono text-[11px] text-js hover:bg-js/20">
            {playing ? '⏸ pause' : '▶ play'}
          </button>
          <button onClick={() => { setPlaying(false); setI(v => Math.min(FRAMES.length - 1, v + 1)) }} className="rounded border border-line px-2 py-1 font-mono text-[11px] hover:bg-panel2">→</button>
        </div>
      </div>

      <pre className="mt-2 rounded-lg border border-[#3a2f27] bg-code p-2 font-mono text-[11px] leading-relaxed text-[#d6cebd]">{SNIPPET}</pre>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <Zone name="call stack" items={f.stack} tone="border-js/30 bg-js/5 text-js" />
        <Zone name="web apis" items={f.web} tone="border-css/30 bg-css/5 text-css" />
        <Zone name="microtask queue" items={f.micro} tone="border-react/30 bg-react/5 text-react" />
        <Zone name="macrotask queue" items={f.macro} tone="border-git/30 bg-git/5 text-git" />
      </div>

      <div className="mt-2 rounded-lg border border-line bg-panel2 p-2">
        <p className="font-mono text-[10px] uppercase tracking-widest text-fog">console</p>
        <p className="mt-1 font-mono text-[12px] text-paper">{f.out.join('  ')}{f.out.length === 0 && <span className="opacity-40">…</span>}</p>
      </div>

      <p className="mt-2 min-h-10 text-[12px] leading-relaxed text-fog">
        <span className="font-mono text-[10px] text-js">frame {i + 1}/{FRAMES.length} · </span>{f.cap}
      </p>
    </div>
  )
}
