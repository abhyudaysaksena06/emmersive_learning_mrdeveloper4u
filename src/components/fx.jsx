import { useEffect, useRef, useState } from 'react'

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const touchDevice = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/* Trailing cursor: a sharp dot that snaps to the pointer and a lazy ring that
   chases it, swelling over anything interactive. Desktop pointers only. */
export function Cursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    if (reducedMotion() || touchDevice()) return
    const dot = dotRef.current, ring = ringRef.current
    let x = -100, y = -100, rx = -100, ry = -100, raf

    const onMove = (e) => {
      x = e.clientX; y = e.clientY
      const interactive = e.target.closest?.('a, button, [role="button"], input, textarea, select, .monaco-editor')
      ring.classList.toggle('is-hover', !!interactive)
    }
    const loop = () => {
      rx += (x - rx) * 0.16
      ry += (y - ry) * 0.16
      dot.style.transform = `translate(${x - 3}px, ${y - 3}px)`
      ring.style.transform = `translate(${rx - ring.offsetWidth / 2}px, ${ry - ring.offsetHeight / 2}px)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf) }
  }, [])

  return (
    <div aria-hidden="true" className="hidden lg:block">
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </div>
  )
}

/* Hairline scroll progress across the very top of the viewport. */
export function ScrollProgress() {
  const barRef = useRef(null)
  useEffect(() => {
    const bar = barRef.current
    const onScroll = () => {
      const h = document.documentElement
      const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)
      bar.style.transform = `scaleX(${p})`
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return <div ref={barRef} className="scroll-progress w-full" style={{ transform: 'scaleX(0)' }} />
}

/* Scroll-triggered reveal. Wrap anything; stagger with delay (ms). */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { el.classList.add('is-in'); io.disconnect() }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ '--reveal-delay': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}

/* Infinite marquee band. Content is duplicated for the seamless loop. */
export function Marquee({ children, speed = 30, className = '' }) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className="marquee-track" style={{ '--speed': `${speed}s` }}>
        {children}
        {children}
      </div>
    </div>
  )
}

/* Pointer-tracked 3D tilt with glare. Wrap a card; keep position:relative. */
export function Tilt({ className = '', children, max = 7 }) {
  const ref = useRef(null)
  const onMove = (e) => {
    if (reducedMotion()) return
    const el = ref.current
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(px - 0.5) * max * 2}deg`)
    el.style.setProperty('--rx', `${(0.5 - py) * max * 2}deg`)
    el.style.setProperty('--mx', `${px * 100}%`)
    el.style.setProperty('--my', `${py * 100}%`)
  }
  const onLeave = () => {
    const el = ref.current
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`tilt relative ${className}`}>
      {children}
      <div className="glare" />
    </div>
  )
}

/* Text scramble on demand — glitchy decode effect for wordmarks. */
export function useScramble(finalText) {
  const [text, setText] = useState(finalText)
  const timer = useRef(null)
  const CHARS = '!<>-_\\/[]{}—=+*^?#$%'
  const play = () => {
    if (reducedMotion()) return
    let frame = 0
    clearInterval(timer.current)
    timer.current = setInterval(() => {
      frame++
      const settled = Math.floor((frame / 14) * finalText.length)
      setText(finalText.split('').map((c, i) =>
        c === ' ' || c === '.' ? c :
        i < settled ? c : CHARS[Math.floor(Math.random() * CHARS.length)]
      ).join(''))
      if (settled >= finalText.length) { clearInterval(timer.current); setText(finalText) }
    }, 28)
  }
  useEffect(() => () => clearInterval(timer.current), [])
  return [text, play]
}

/* Terminal that types itself when scrolled into view. */
export function TypingTerminal({ lines, className = '' }) {
  const [shown, setShown] = useState([])
  const ref = useRef(null)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started.current) return
      started.current = true
      io.disconnect()
      if (reducedMotion()) { setShown(lines.map(l => l.text)); return }
      let li = 0, ci = 0
      const tick = () => {
        if (li >= lines.length) return
        const line = lines[li]
        if (line.instant) {
          setShown(s => [...s.slice(0, li), line.text])
          li++; ci = 0
          setTimeout(tick, line.pause ?? 260)
          return
        }
        ci++
        setShown(s => [...s.slice(0, li), line.text.slice(0, ci)])
        if (ci >= line.text.length) { li++; ci = 0; setTimeout(tick, line.pause ?? 300) }
        else setTimeout(tick, 34)
      }
      setTimeout(tick, 400)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [lines])

  return (
    <div ref={ref} className={`overflow-hidden rounded-xl border border-[#3a2f27] bg-code shadow-xl ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-[#3a2f27] bg-code2 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-git" />
        <span className="size-2.5 rounded-full bg-css" />
        <span className="size-2.5 rounded-full bg-threejs" />
        <span className="ml-3 font-mono text-[11px] text-[#8a7d6b]">~/your-future — zsh</span>
      </div>
      <div className="min-h-52 p-5 font-mono text-[13px] leading-relaxed">
        {shown.map((l, i) => (
          <p key={i} className={lines[i]?.tone === 'ok' ? 'text-accent2' : lines[i]?.tone === 'dim' ? 'text-[#8a7d6b]' : 'text-[#ddd5c5]'}>
            {l}
            {i === shown.length - 1 && <span className="cursor-blink text-accent2">▊</span>}
          </p>
        ))}
        {shown.length === 0 && <span className="cursor-blink text-accent2">▊</span>}
      </div>
    </div>
  )
}
