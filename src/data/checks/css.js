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
  'cascade-specificity': { file,
    starter: `/* the note should be #1d4ed8 */
.note { color: #1d4ed8; }
.content p { color: #64748b; }

/* the active link should be bold */
.active { font-weight: 700; }
.link { font-weight: 400; }

/* the link in the box should have the colour of its text */
.box { color: #be123c; }
`,
    html: `<div class="content">\n  <p>A normal paragraph</p>\n  <p class="note">An important note</p>\n</div>\n<a class="link" href="#">Home</a>\n<a class="link active" href="#">Shop</a>\n<div class="box">Text with a <a href="#">link</a></div>`,
    tests: [
      { id: 'note', label: 'the note is blue, and the normal paragraph is still grey', expr: `getComputedStyle(document.querySelector('.note')).color === 'rgb(29, 78, 216)' && getComputedStyle(document.querySelector('.content p')).color === 'rgb(100, 116, 139)'` },
      { id: 'active', label: 'only the active link is bold', expr: `[...document.querySelectorAll('.link')].map(l => getComputedStyle(l).fontWeight).join() === '400,700'` },
      { id: 'inherit', label: 'the link in the box follows the text', expr: `(() => { const b = document.querySelector('.box'), a = b.querySelector('a'), c = () => getComputedStyle(a).color; const now = c() === 'rgb(190, 18, 60)'; b.style.color = 'rgb(1, 2, 3)'; const follows = c() === 'rgb(1, 2, 3)'; b.style.color = ''; return now && follows })()` },
      { id: 'clean', label: 'no !important and no ids', expr: `!${rules}.some(r => /!important/.test(r.cssText) || /#/.test(r.selectorText ?? ''))` },
    ] },
  'grid': { file, starter,
    html: `<style>.card { background: #bae6fd; padding: 24px; }</style>\n<div class="gallery">\n  <div class="card">1</div>\n  <div class="card">2</div>\n  <div class="card">3</div>\n  <div class="card">4</div>\n  <div class="card">5</div>\n  <div class="card">6</div>\n</div>`,
    tests: [
      { id: 'grid', label: 'the gallery is a grid with a gap', expr: `(() => { const s = getComputedStyle(document.querySelector('.gallery')); return s.display === 'grid' && parseFloat(s.columnGap) > 0 })()` },
      { id: 'desktop', label: 'on a wide page there are 3 columns', expr: `(() => { const b = document.body; b.style.width = '1400px'; const n = getComputedStyle(document.querySelector('.gallery')).gridTemplateColumns.split(' ').length; b.style.width = ''; return n === 3 })()` },
      { id: 'reflow', label: 'in a narrow space there are fewer columns, with no media query for them', expr: `(() => { const g = document.querySelector('.gallery'); g.style.width = '480px'; const n = getComputedStyle(g).gridTemplateColumns.split(' ').length; g.style.width = ''; return n === 2 })()` },
      { id: 'span', label: 'the first card spans 2 columns, only on screens with room for it', expr: `(() => { const all = [...document.styleSheets].flatMap(s => [...s.cssRules]); const spans = r => /span 2|1 \\/ 3/.test(r.cssText); return all.some(r => r instanceof CSSMediaRule && spans(r)) && !all.some(r => r instanceof CSSStyleRule && spans(r)) })()` },
    ] },
  'responsive': { file, starter, html: card, tests: [
    { id: 'base', label: 'without a media query the card fills the width', expr: `(() => { const top = [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r instanceof CSSStyleRule && r.selectorText.includes('.profile-card')); return top.length > 0 && !top.some(r => /px|rem|em/.test(r.style.width) || r.style.maxWidth) })()` },
    { id: 'side', label: 'there is space on both sides', expr: `(() => { const b = getComputedStyle(document.body), c = getComputedStyle(document.querySelector('.profile-card')); return parseFloat(b.paddingLeft) + parseFloat(b.marginLeft) >= 12 && document.documentElement.scrollWidth <= document.documentElement.clientWidth })()` },
    { id: 'query', label: 'from 480px, the card is 320px wide', expr: `[...document.styleSheets].flatMap(s => [...s.cssRules]).some(r => r instanceof CSSMediaRule && /min-width:\\s*480px|width\\s*>=\\s*480px/.test(r.conditionText) && [...r.cssRules].some(x => x.selectorText.includes('.profile-card') && (x.style.width === '320px' || x.style.maxWidth === '320px')))` },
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
