import { file, starter, rules } from './helpers.js'

export const transforms = {
  id: 'transforms',
  title: 'Transforms: move, turn, scale & flip',
  minutes: 13,
  blocks: [
    { t: 'p', text: 'A transform changes how an element is drawn, after the layout is finished. Its neighbours do not notice, so nothing jumps. That makes transforms the best material for effects and animation.' },
    { t: 'code', lang: 'css', code: `.move  { translate: 0 -10px; }
.turn  { rotate: 8deg; }
.grow  { scale: 1.2; }
.lean  { transform: skewX(-12deg); }`, demo: { html: `<style>div{display:inline-grid;place-items:center;width:76px;height:60px;background:#0369a1;color:#fff;margin:14px 12px;border-radius:8px}</style><div class="move">move</div><div class="turn">turn</div><div class="grow">grow</div><div class="lean">lean</div>`, height: 125, phone: 210 }, explain: [
      'translate: 0 -10px — sideways and down. A negative number goes the other way',
      'rotate: 8deg — clockwise. Use turn for full rotations: 1turn',
      'scale: 1.2 — 120%. Two numbers scale the width and height separately',
      'transform: … — the older way, needed for skew and still common everywhere: transform: translateY(-10px) rotate(8deg)',
    ]},
    { t: 'p', text: 'The three short properties work independently, so a hover can change scale without repeating the rotation. In the older transform, one line replaces everything, and the order matters: turning first and then moving goes somewhere else.' },
    { t: 'h', text: 'Percentages refer to the element itself' },
    { t: 'code', lang: 'css', code: `/* centers something whose size you do not know */
.dot { position: absolute; left: 50%; top: 50%; translate: -50% -50%; }

/* a panel that is exactly out of view, however wide it is */
.panel { translate: 100% 0; }` },
    { t: 'h', text: 'The point it turns around' },
    { t: 'code', lang: 'css', code: `.door { width: 70px; height: 90px; background: #b45309; transition: rotate 0.4s; }
.door:hover { rotate: 20deg; }
.hinge { transform-origin: top left; }`, demo: { html: `<div style="display:flex;gap:80px"><div class="door"></div><div class="door hinge"></div></div><p>Hover both: around the middle, and around the top left corner.</p>`, height: 180 } },
    { t: 'h', text: 'A card that flips' },
    { t: 'code', lang: 'css', code: `.scene { perspective: 700px; width: 200px; height: 120px; }
.card { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: rotate 0.6s; }
.scene:is(:hover, :focus-within) .card { rotate: y 180deg; }

.side { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 12px; color: white; background: #7c3aed; backface-visibility: hidden; }
.back { background: #db2777; rotate: y 180deg; }`, demo: { html: `<div class="scene" tabindex="0"><div class="card"><div class="side">Capital of Peru?</div><div class="side back">Lima</div></div></div>`, height: 160 }, explain: [
      'perspective — how strong the depth is. Smaller is more dramatic. It goes on the parent',
      'transform-style: preserve-3d — the two sides share one space, instead of being pressed flat',
      'rotate: y 180deg — turns around the vertical axis',
      'backface-visibility: hidden — a side that faces away is not drawn. Without it, you see mirrored text',
      ':focus-within — flips for keyboard users too',
    ]},
    { t: 'tip', text: 'A transformed element still takes up its old place. If it should really be bigger, change its size or the layout, not its scale.' },
  ],
  exercise: {
    task: 'Style this stack of photos. The first photo is turned a little to the left, the second a little to the right (less than 20 degrees each). On hover, a photo becomes larger with scale. The change takes time. The label is centered exactly on its photo with left and top 50% and translate.',
    hint: 'A negative number of degrees turns to the left. The label needs position: absolute.',
    file, starter,
    html: `<figure class="photo one" style="position: relative; width: 160px; height: 110px; background: #7dd3fc; margin: 24px">\n  <span class="label">Sea</span>\n</figure>\n<figure class="photo two" style="width: 160px; height: 110px; background: #fdba74; margin: 24px"></figure>`,
    tests: [
      { id: 'angles', label: 'one photo leans left and the other right', expr: `(() => { const angle = q => { const s = getComputedStyle(document.querySelector(q)); if (s.rotate !== 'none') return parseFloat(s.rotate); if (s.transform === 'none') return 0; const m = new DOMMatrix(s.transform); return Math.atan2(m.b, m.a) * 180 / Math.PI }; const a = angle('.one'), b = angle('.two'); return a < 0 && a > -20 && b > 0 && b < 20 })()` },
      { id: 'hover', label: 'a photo grows on hover', expr: `${rules}.some(r => /:hover/.test(r.selectorText) && (parseFloat(r.style.scale) > 1 || /scale/.test(r.style.transform)))` },
      { id: 'time', label: 'the change takes time', expr: `getComputedStyle(document.querySelector('.photo')).transitionDuration.split(',').some(d => parseFloat(d) > 0)` },
      { id: 'label', label: 'the label is exactly in the middle', expr: `(() => { const l = document.querySelector('.label'), p = document.querySelector('.one'), s = getComputedStyle(l); const a = l.getBoundingClientRect(), b = p.getBoundingClientRect(); return s.position === 'absolute' && Math.abs((a.left + a.right) - (b.left + b.right)) < 3 && Math.abs((a.top + a.bottom) - (b.top + b.bottom)) < 3 })()` },
    ],
    solution: `.photo { transition: scale 0.2s; }
.one { rotate: -4deg; }
.two { rotate: 5deg; }
.photo:hover { scale: 1.08; }

.label {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
}`,
  },
}

export const loadingMotion = {
  id: 'keyframes-in-practice',
  title: 'Keyframes in practice: loaders & entrances',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'Three animations cover most of what a real product needs: something that shows it is busy, a grey shape while content loads, and a gentle entrance. Build them once and you can use them for years.' },
    { t: 'h', text: 'A spinner' },
    { t: 'code', lang: 'css', code: `.spinner {
  width: 36px;
  height: 36px;
  border: 4px solid #cbd5e1;
  border-top-color: #0369a1;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { rotate: 1turn; } }`, demo: { html: `<div class="spinner" role="status" aria-label="Loading"></div>`, height: 80 }, explain: [
      'border-top-color — one coloured side of a round border is the whole trick',
      'linear — the same speed all the time. With ease, it would stutter once per turn',
      'infinite — never stops',
      '@keyframes with only to — the start is whatever the element looks like now',
    ]},
    { t: 'h', text: 'A skeleton' },
    { t: 'code', lang: 'css', code: `.skeleton {
  height: 14px;
  margin-bottom: 10px;
  border-radius: 6px;
  background: linear-gradient(90deg, #e2e8f0 40%, #f8fafc 50%, #e2e8f0 60%) 100% 0 / 300% 100%;
  animation: shimmer 1.4s linear infinite;
}
@keyframes shimmer { to { background-position: 0 0; } }`, demo: { html: `<div class="skeleton" style="width:40%"></div><div class="skeleton"></div><div class="skeleton" style="width:80%"></div>`, height: 105 } },
    { t: 'p', text: 'A skeleton has the shape of what is coming, so the page does not jump when it arrives. Use it for content, and a spinner for short actions such as saving.' },
    { t: 'h', text: 'Entrances one after another' },
    { t: 'code', lang: 'css', code: `.list li { animation: rise 0.5s ease-out both; animation-delay: calc(var(--i) * 80ms); }
@keyframes rise { from { opacity: 0; translate: 0 16px; } }`, demo: { html: `<ul class="list"><li style="--i:0">First<li style="--i:1">Second<li style="--i:2">Third<li style="--i:3">Fourth</ul>`, height: 120 }, explain: [
      'var(--i) — each item has its number in the HTML: style="--i: 2"',
      'calc(var(--i) * 80ms) — every item starts a little later than the one before',
      'both — the item already looks like the first keyframe while it waits. Without it, it flashes',
      'ease-out — fast at first, then slowing down. Natural for things that arrive',
    ]},
    { t: 'h', text: 'All the parts of an animation' },
    { t: 'code', lang: 'text', code: `animation:  rise    0.5s      ease-out  80ms   1      normal     both
            name    duration  easing    delay  times  direction  before and after

alternate   goes there and back again
steps(8)    jumps in 8 steps: a typewriter, or a film strip
paused      animation-play-state: paused stops it, for example on hover` },
    { t: 'h', text: 'How much is right?' },
    { t: 'list', items: [
      'Small reactions such as hover: 100 to 200 ms. Things that appear: 200 to 400 ms. Longer feels slow',
      'Do not make people wait for an animation, and do not repeat an entrance each time they scroll back',
      'Anything that moves for more than five seconds next to text needs a way to stop it',
      'Nothing may flash more than three times per second. It can trigger seizures',
    ]},
    { t: 'code', lang: 'css', code: `/* people who asked their device for less motion */
@media (prefers-reduced-motion: reduce) {
  .list li { animation: none; }
  .spinner { animation-duration: 3s; }   /* slower, but still visibly busy */
}` },
    { t: 'tip', text: 'The Animations panel in Chrome DevTools plays every animation at 10% speed. You then see exactly where one feels wrong.' },
  ],
  exercise: {
    task: 'Build a spinner on .spinner: round, one side in another colour, turning evenly without end. Let the .item elements rise and fade in, each a little later than the one before, using --i. Stop the entrance for people who prefer less motion.',
    hint: 'animation-delay: calc(var(--i) * 80ms), and a @media (prefers-reduced-motion: reduce) block.',
    file, starter,
    html: `<div class="spinner"></div>\n<div class="item" style="--i: 0">One</div>\n<div class="item" style="--i: 1">Two</div>\n<div class="item" style="--i: 2">Three</div>`,
    tests: [
      { id: 'round', label: 'the spinner is round and one side differs', expr: `(() => { const e = document.querySelector('.spinner'), s = getComputedStyle(e), r = s.borderTopLeftRadius; const colours = new Set(['Top', 'Right', 'Bottom', 'Left'].map(d => s['border' + d + 'Color'])); return e.offsetWidth === e.offsetHeight && e.offsetWidth >= 16 && (r.endsWith('%') ? parseFloat(r) >= 50 : parseFloat(r) >= e.offsetWidth / 2) && colours.size > 1 && parseFloat(s.borderTopWidth) > 0 })()` },
      { id: 'spins', label: 'it turns evenly without end', expr: `(() => { const s = getComputedStyle(document.querySelector('.spinner')); return s.animationIterationCount === 'infinite' && s.animationTimingFunction === 'linear' && ${rules}.some(r => r instanceof CSSKeyframesRule && r.name === s.animationName && /rotate/.test(r.cssText)) })()` },
      { id: 'delay', label: 'each item starts later than the one before', expr: `(() => { const d = [...document.querySelectorAll('.item')].map(i => parseFloat(getComputedStyle(i).animationDelay)); return d[0] < d[1] && d[1] < d[2] })()` },
      { id: 'enter', label: 'the items fade in while they move', expr: `(() => { const s = getComputedStyle(document.querySelector('.item')); return ['both', 'backwards'].includes(s.animationFillMode) && ${rules}.some(r => r instanceof CSSKeyframesRule && r.name === s.animationName && /opacity/.test(r.cssText) && /translate/.test(r.cssText)) })()` },
      { id: 'reduced', label: 'less motion switches the entrance off', expr: `${rules}.some(r => r instanceof CSSMediaRule && /prefers-reduced-motion/.test(r.conditionText) && /animation/.test(r.cssText))` },
    ],
    solution: `.spinner {
  width: 36px;
  height: 36px;
  box-sizing: border-box;
  border: 4px solid #cbd5e1;
  border-top-color: #0369a1;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { rotate: 1turn; } }

.item { animation: rise 0.5s ease-out both; animation-delay: calc(var(--i) * 80ms); }
@keyframes rise { from { opacity: 0; translate: 0 16px; } }

@media (prefers-reduced-motion: reduce) {
  .item { animation: none; }
}`,
  },
}

export const scrollEffects = {
  id: 'scroll-effects',
  title: 'Scrolling: snap, sticky & progress',
  minutes: 13,
  blocks: [
    { t: 'p', text: 'Image carousels, smooth jumps and progress bars used to need a JavaScript library. Today a few lines of CSS do it, and they keep working when a script fails.' },
    { t: 'h', text: 'A carousel that snaps into place' },
    { t: 'code', lang: 'css', code: `.carousel {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 16px;
}
.carousel > * {
  flex: 0 0 70%;
  scroll-snap-align: start;
}`, demo: { html: `<style>.carousel>*{height:100px;border-radius:12px;display:grid;place-items:center;color:#fff}</style><div class="carousel" tabindex="0" role="region" aria-label="Photos"><div style="background:#0369a1">1</div><div style="background:#7c3aed">2</div><div style="background:#db2777">3</div><div style="background:#ea580c">4</div></div>`, height: 155 }, explain: [
      'overflow-x: auto — scrolls sideways with a finger, the trackpad or the arrow keys',
      'scroll-snap-type: x mandatory — always stops at an item. Use proximity to snap only when one is near',
      'scroll-snap-align: start — the left edge of each item is where it stops',
      'flex: 0 0 70% — the next item peeks out, which shows that there is more',
      'tabindex="0" in the HTML — lets the keyboard reach and scroll it',
    ]},
    { t: 'h', text: 'Smooth jumps that stop in the right place' },
    { t: 'code', lang: 'css', code: `html { scroll-padding-top: 80px; }    /* the height of your sticky header */

@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}` },
    { t: 'p', text: 'Without scroll-padding-top, a sticky header covers the heading you jumped to. This also applies to anything a keyboard user reaches with Tab.' },
    { t: 'h', text: 'Headings that stick' },
    { t: 'code', lang: 'css', code: `.names { height: 150px; overflow: auto; border: 1px solid #94a3b8; }
.names h4 { position: sticky; top: 0; margin: 0; padding: 6px 12px; background: #e0f2fe; }
.names p { margin: 0; padding: 8px 12px; }`, demo: { html: `<div class="names" tabindex="0" role="region" aria-label="Names"><section><h4>A</h4><p>Ada</p><p>Alan</p><p>Annie</p></section><section><h4>G</h4><p>Grace</p><p>Guido</p><p>Gwen</p></section><section><h4>L</h4><p>Linus</p><p>Lynn</p><p>Leslie</p><p>Lea</p></section></div>`, height: 185 } },
    { t: 'p', text: 'Each heading sticks only inside its own section, so the next one pushes it away.' },
    { t: 'h', text: 'Animations driven by scrolling' },
    { t: 'p', text: 'An animation can follow the scroll position instead of the clock. This is new: the last major browser added it in October 2026. Older browsers skip the @supports block, so use it for extras only.' },
    { t: 'code', lang: 'css', code: `.box { height: 170px; overflow: auto; scroll-timeline: --reading block; position: relative; }

@supports (animation-timeline: scroll()) {
  .bar {
    position: sticky; top: 0; height: 6px;
    background: #db2777;
    transform-origin: left;
    animation: fill linear both;
    animation-timeline: --reading;
  }
}
@keyframes fill { from { scale: 0 1; } to { scale: 1 1; } }`, demo: { html: `<div class="box" tabindex="0" role="region" aria-label="Story"><div class="bar"></div>${'<p>Scroll in this box and watch the line at the top fill up as you read on.</p>'.repeat(7)}</div>`, height: 205 }, explain: [
      'animation-timeline — replaces time with the scroll position: the top is 0%, the bottom is 100%',
      'scroll() — for a progress bar of the whole page, use animation-timeline: scroll() and position: fixed',
      'view() — follows an element on its way through the screen, for effects as it comes into view',
    ]},
    { t: 'tip', text: 'Never change how fast or in which direction the page scrolls. People notice immediately, and nobody likes it.' },
  ],
  exercise: {
    task: 'Turn .reel into a carousel. Its slides stand next to each other, each 80% as wide as the reel, and it scrolls sideways and stops at the start of a slide. On the page, jumps are smooth only for people who do not mind motion, and leave 72px for the sticky header.',
    hint: 'scroll-padding-top goes on html. scroll-behavior goes in a prefers-reduced-motion: no-preference block.',
    file, starter,
    html: `<div class="reel" tabindex="0">\n  <div class="slide" style="height: 100px; background: #7dd3fc">1</div>\n  <div class="slide" style="height: 100px; background: #c4b5fd">2</div>\n  <div class="slide" style="height: 100px; background: #f9a8d4">3</div>\n</div>`,
    tests: [
      { id: 'row', label: 'the slides are next to each other, each 80% wide', expr: `(() => { const r = document.querySelector('.reel'), s = [...document.querySelectorAll('.slide')].map(x => x.getBoundingClientRect()); return s[1].top === s[0].top && s[1].left >= s[0].right && s.every(x => Math.abs(x.width - r.clientWidth * 0.8) < 2) })()` },
      { id: 'scrolls', label: 'the reel scrolls, and the page does not', expr: `(() => { const r = document.querySelector('.reel'); return ['auto', 'scroll'].includes(getComputedStyle(r).overflowX) && r.scrollWidth > r.clientWidth && document.documentElement.scrollWidth <= document.documentElement.clientWidth })()` },
      { id: 'snap', label: 'it snaps to the start of a slide', expr: `getComputedStyle(document.querySelector('.reel')).scrollSnapType.startsWith('x') && getComputedStyle(document.querySelector('.slide')).scrollSnapAlign.startsWith('start')` },
      { id: 'padding', label: 'jumps leave 72px for the header', expr: `getComputedStyle(document.documentElement).scrollPaddingTop === '72px'` },
      { id: 'smooth', label: 'smooth jumps are only for people who do not mind motion', expr: `${rules}.some(r => r instanceof CSSMediaRule && /prefers-reduced-motion:\\s*no-preference/.test(r.conditionText) && /scroll-behavior:\\s*smooth/.test(r.cssText)) && ![...document.styleSheets].flatMap(s => [...s.cssRules]).some(r => r.style?.scrollBehavior === 'smooth')` },
    ],
    solution: `.reel {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}
.slide { flex: 0 0 80%; scroll-snap-align: start; }

html { scroll-padding-top: 72px; }
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}`,
  },
}
