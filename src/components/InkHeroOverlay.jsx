import { useEffect, useRef, useState } from 'react'
import { TitleText } from './InkTitle.jsx'

/* Hover-driven liquid ink across the whole hero.

   A small head blob rides the cursor; as the pointer travels, it constantly
   deposits ink "stamps" along its path — each stamp swells in, lingers, then
   soaks away. A goo filter (blur + contrast) melts head + stamps into one
   continuous liquid trail and feTurbulence roughens the edges into ink.

   The same blob field is used twice:
   - directly, as a faint terracotta spill over the hero
   - as a mask over a terracotta copy of the title (aligned each frame to the
     real title via its data-ink-title anchor), so letters fill with ink
     wherever the trail passes.

   Everything animates by mutating SVG attributes from rAF — CSS transforms
   don't reliably repaint inside SVG masks/filters. The loop runs only while
   ink is visible; it stops once the trail has fully soaked away. */

const TITLE_W = 1200

const HEAD_R = 46            // was 140 — now ⅓
const POOL = 34              // recycled trail stamps
const STAMP_EVERY_PX = 15    // deposit ink every N px of travel — dense trail

function BlobCircles() {
  return (
    <>
      <circle className="inkh-blob" data-i="head" cx="-500" cy="-500" r="0" />
      {Array.from({ length: POOL }).map((_, i) => (
        <circle key={i} className="inkh-blob" data-i={i} cx="-500" cy="-500" r="0" />
      ))}
    </>
  )
}

export default function InkHeroOverlay() {
  const svgRef = useRef(null)
  const [size, setSize] = useState({ w: 1, h: 1 })

  useEffect(() => {
    const svg = svgRef.current
    const host = svg?.parentElement
    if (!host) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let raf = null
    let hovering = false
    let lastMoveAt = 0
    let power = 0
    const target = { x: 0, y: 0 }
    const head = { x: 0, y: 0 }
    const lastStamp = { x: -1e4, y: -1e4, at: 0 }
    const stamps = new Array(POOL).fill(null)   // { x, y, r0, born, life }
    let slot = 0
    const t0 = performance.now()

    const measure = () => {
      const r = host.getBoundingClientRect()
      setSize({ w: Math.max(1, r.width), h: Math.max(1, r.height) })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(host)

    const deposit = (now, r0) => {
      stamps[slot] = {
        x: target.x + (Math.random() - 0.5) * 14,
        y: target.y + (Math.random() - 0.5) * 14,
        r0,
        born: now,
        life: reduced ? 700 : 2400 + Math.random() * 1200,
      }
      slot = (slot + 1) % POOL
      lastStamp.x = target.x
      lastStamp.y = target.y
      lastStamp.at = now
    }

    const tick = (now) => {
      const t = (now - t0) / 1000
      const hostRect = host.getBoundingClientRect()

      // keep the terracotta title copy glued to the real title
      const titleSvg = host.querySelector('svg[data-ink-title]')
      if (titleSvg) {
        const tr = titleSvg.getBoundingClientRect()
        const s = tr.width / TITLE_W
        const tf = `translate(${tr.left - hostRect.left} ${tr.top - hostRect.top}) scale(${s})`
        svg.querySelectorAll('.inkh-title').forEach(g => g.setAttribute('transform', tf))
      }

      // the head is active only while the cursor is actually moving —
      // it swells in on motion and drains away the moment you hold still
      const moving = hovering && (now - lastMoveAt < 110)
      power += ((moving ? 1 : 0) - power) * (reduced ? 1 : 0.18)

      // head chases the cursor closely
      const k = reduced ? 1 : 0.3
      head.x += (target.x - head.x) * k
      head.y += (target.y - head.y) * k

      // deposit ink only as the cursor travels — never while it rests
      if (moving) {
        const dist = Math.hypot(target.x - lastStamp.x, target.y - lastStamp.y)
        if (dist > STAMP_EVERY_PX) deposit(now, 32 + Math.random() * 26)
      }

      let anyAlive = false
      svg.querySelectorAll('.inkh-blob').forEach(el => {
        if (el.dataset.i === 'head') {
          const breathe = 1 + 0.14 * Math.sin(t * 1.6)
          el.setAttribute('cx', head.x)
          el.setAttribute('cy', head.y)
          el.setAttribute('r', Math.max(0.01, HEAD_R * breathe * power))
          return
        }
        const s = stamps[Number(el.dataset.i)]
        if (!s) { el.setAttribute('r', 0.01); return }
        const age = (now - s.born) / s.life
        if (age >= 1) { el.setAttribute('r', 0.01); return }
        anyAlive = true
        const attack = Math.min(1, age * 7)              // swells in fast
        const decay = Math.pow(1 - age, 1.35)            // soaks away slowly
        el.setAttribute('cx', s.x)
        el.setAttribute('cy', s.y)
        el.setAttribute('r', Math.max(0.01, s.r0 * attack * decay))
      })

      if (hovering || power > 0.006 || anyAlive) raf = requestAnimationFrame(tick)
      else raf = null
    }
    const kick = () => { if (raf === null) raf = requestAnimationFrame(tick) }

    const onMove = (e) => {
      const r = host.getBoundingClientRect()
      target.x = e.clientX - r.left
      target.y = e.clientY - r.top
      lastMoveAt = performance.now()
      if (!hovering) {
        hovering = true
        head.x = target.x
        head.y = target.y
        lastStamp.x = target.x
        lastStamp.y = target.y
        lastStamp.at = performance.now()
      }
      kick()
    }
    const onLeave = () => { hovering = false; kick() }

    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    return () => {
      ro.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      if (raf !== null) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${size.w} ${size.h}`}
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <filter id="inkh-goo" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
          <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -13" result="goo" />
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.026" numOctaves="2" seed="8" result="noise" />
          <feDisplacementMap in="goo" in2="noise" scale="34" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <mask id="inkh-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={size.w} height={size.h}>
          <rect width={size.w} height={size.h} fill="black" />
          <g filter="url(#inkh-goo)" fill="white">
            <BlobCircles />
          </g>
        </mask>
      </defs>

      {/* terracotta ink trail bleeding along the cursor path */}
      <g filter="url(#inkh-goo)" fill="var(--color-accent)" opacity="0.26">
        <BlobCircles />
      </g>

      {/* letters fill with ink where the trail passes */}
      <g mask="url(#inkh-mask)">
        <g className="inkh-title">
          <TitleText fill="var(--color-accent)" />
        </g>
      </g>
    </svg>
  )
}
