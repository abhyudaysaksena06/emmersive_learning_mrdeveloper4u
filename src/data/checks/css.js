const starter = '/* Write your CSS here */\n'
const file = 'styles.css'
const card = `<div class="profile-card">
  <h1>Ada Lovelace</h1>
  <p>Learning CSS one box at a time.</p>
</div>`
// the rules a stylesheet declares for a selector, for things computed styles can't show
const rules = `[...document.styleSheets].flatMap(s => [...s.cssRules])`

export default {
  'syntax-selectors': { file, starter,
    html: '<h1>My page</h1>\n<p>A normal paragraph.</p>\n<p class="highlight">A highlighted paragraph.</p>',
    tests: [
      { id: 'font', label: 'the body uses a sans-serif font', expr: `getComputedStyle(document.body).fontFamily.includes('sans-serif')` },
      { id: 'h1', label: 'the h1 has a color of its own', expr: `getComputedStyle(document.querySelector('h1')).color !== getComputedStyle(document.body).color` },
      { id: 'highlight', label: '.highlight has a yellow background', expr: `(() => { const [r, g, b] = getComputedStyle(document.querySelector('.highlight')).backgroundColor.match(/[\\d.]+/g).map(Number); return r > 180 && g > 160 && b < Math.min(r, g) - 30 })()` },
      { id: 'only', label: 'the normal paragraph has no background', expr: `getComputedStyle(document.querySelector('p:not(.highlight)')).backgroundColor === 'rgba(0, 0, 0, 0)'` },
    ] },
  'box-model': { file, starter, html: card, tests: [
    { id: 'width', label: 'the card has a fixed width', expr: `(() => { const c = document.querySelector('.profile-card'); const w = c.offsetWidth; c.parentElement.style.width = '3000px'; const same = c.offsetWidth === w; c.parentElement.style.width = ''; return same })()` },
    { id: 'border', label: 'the card has a visible border', expr: `(() => { const s = getComputedStyle(document.querySelector('.profile-card')); return parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' })()` },
    { id: 'padding', label: 'the padding is at least 12px on every side', expr: `(() => { const s = getComputedStyle(document.querySelector('.profile-card')); return ['Top', 'Right', 'Bottom', 'Left'].every(d => parseFloat(s['padding' + d]) >= 12) })()` },
    { id: 'centered', label: 'the card is centered on a wide page', expr: `(() => { const c = document.querySelector('.profile-card'); document.body.style.width = '3000px'; const b = document.body.getBoundingClientRect(), r = c.getBoundingClientRect(); const ok = Math.abs((r.left - b.left) - (b.right - r.right)) < 2 && r.left - b.left > 50; document.body.style.width = ''; return ok })()` },
  ] },
  'units-display': { file, starter,
    html: `<header>My site</header>\n<div class="profile-card">\n  <span class="badge">NEW</span>\n  <h2>Ada Lovelace</h2>\n  <p>Learning CSS one box at a time.</p>\n</div>`,
    tests: [
      { id: 'anchor', label: 'the badge is positioned inside the card', expr: `getComputedStyle(document.querySelector('.badge')).position === 'absolute' && document.querySelector('.badge').offsetParent === document.querySelector('.profile-card')` },
      { id: 'corner', label: 'the badge sits in the top-right corner', expr: `(() => { const b = document.querySelector('.badge').getBoundingClientRect(), c = document.querySelector('.profile-card').getBoundingClientRect(); return Math.abs(c.right - b.right) <= 24 && Math.abs(b.top - c.top) <= 24 })()` },
      { id: 'sticky', label: 'the header sticks to the top', expr: `(() => { const s = getComputedStyle(document.querySelector('header')); return s.position === 'sticky' && s.top === '0px' })()` },
    ] },
  'flexbox': { file, starter,
    html: `<nav class="navbar">\n  <strong class="logo">Logo</strong>\n  <ul class="nav-links">\n    <li><a href="#">Home</a></li>\n    <li><a href="#">Work</a></li>\n    <li><a href="#">Contact</a></li>\n  </ul>\n</nav>`,
    tests: [
      { id: 'flex', label: 'the navbar is a flex container', expr: `getComputedStyle(document.querySelector('.navbar')).display === 'flex'` },
      { id: 'sides', label: 'the logo is on the left and the links are on the right', expr: `(() => { const n = document.querySelector('.navbar'), s = getComputedStyle(n), r = n.getBoundingClientRect(); return document.querySelector('.logo').getBoundingClientRect().left - r.left - parseFloat(s.paddingLeft) < 2 && r.right - parseFloat(s.paddingRight) - document.querySelector('.nav-links').getBoundingClientRect().right < 2 })()` },
      { id: 'row', label: 'the three links sit in one row with a gap', expr: `(() => { const l = document.querySelector('.nav-links'), s = getComputedStyle(l), tops = [...l.children].map(c => c.getBoundingClientRect().top); return s.display === 'flex' && parseFloat(s.columnGap) > 0 && tops.every(t => t === tops[0]) })()` },
      { id: 'middle', label: 'everything is vertically centered', expr: `getComputedStyle(document.querySelector('.navbar')).alignItems === 'center'` },
    ] },
  'colors-typography': { file, starter, html: card, tests: [
    { id: 'vars', label: ':root defines at least three variables', expr: `${rules}.filter(r => r.selectorText === ':root').flatMap(r => [...r.style]).filter(p => p.startsWith('--')).length >= 3` },
    { id: 'used', label: 'at least three properties use var()', expr: `${rules}.filter(r => r.style && r.selectorText !== ':root').flatMap(r => r.cssText.match(/var\\(--/g) ?? []).length >= 3` },
    { id: 'radius', label: 'the card has rounded corners', expr: `parseFloat(getComputedStyle(document.querySelector('.profile-card')).borderTopLeftRadius) > 0` },
  ] },
  'transitions-animations': { file, starter, html: card,
    solution: `@keyframes fade-up {
  from { opacity: 0; transform: translateY(20px); }
}
.profile-card {
  animation: fade-up .5s ease both;
  transition: transform .15s ease, box-shadow .15s ease;
}
.profile-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0,0,0,.12);
}`,
    tests: [
    { id: 'transition', label: 'the card has a transition that takes time', expr: `getComputedStyle(document.querySelector('.profile-card')).transitionDuration.split(',').some(d => parseFloat(d) > 0)` },
    { id: 'hover', label: 'hovering changes the transform and the shadow', expr: `(() => { const r = ${rules}.filter(r => r.selectorText?.includes('.profile-card:hover')); return r.some(x => x.style.transform || x.style.translate) && r.some(x => x.style.boxShadow) })()` },
    { id: 'entrance', label: 'an animation plays when the card appears', expr: `(() => { const s = getComputedStyle(document.querySelector('.profile-card')); return ${rules}.some(r => r instanceof CSSKeyframesRule && r.name === s.animationName) && parseFloat(s.animationDuration) > 0 })()` },
  ] },
}
