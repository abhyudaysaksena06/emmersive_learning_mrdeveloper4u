// Helpers for checking Tailwind exercises inside the sandbox.
//
// Classes such as md:flex, dark:bg-black and hover:underline only show up in computed
// styles on a wide screen, in dark mode, or under a real mouse. sim() rewrites the
// stylesheet Tailwind generated, so a check can ask "what if?" and measure the result:
//   sim({ w: 1024 }, () => css('nav', 'display'))
//   sim({ dark: true, hover: 'button' }, () => css('button', 'color'))
// Everything is put back before the check ends.
const HELPERS = `
const $ = (s) => typeof s === 'string' ? document.querySelector(s) : s;
const $$ = (s) => [...document.querySelectorAll(s)];
const css = (s, prop) => getComputedStyle($(s))[prop];
const px = (s, prop) => parseFloat(css(s, prop)) || 0;
const box = (s) => $(s).getBoundingClientRect();
const classes = () => $$('[class]').flatMap(e => [...e.classList]);
const rgba = (color) => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.fillStyle = color; c.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a / 255];
};
const lum = (rgb) => {
  const [r, g, b] = rgb.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b;
};
const backdrop = (el) => {
  const stack = [];
  for (let e = el; e; e = e.parentElement) stack.push(rgba(getComputedStyle(e).backgroundColor));
  return stack.reverse().reduce((under, [r, g, b, a]) => [r, g, b].map((v, i) => v * a + under[i] * (1 - a)), [255, 255, 255]);
};
const contrast = (s) => {
  const el = $(s), [r, g, b, a] = rgba(getComputedStyle(el).color), bg = backdrop(el);
  const x = lum([r, g, b].map((v, i) => v * a + bg[i] * (1 - a))), y = lum(bg);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
};
const sim = (o, fn) => {
  const sheets = [...document.querySelectorAll('style')].filter(s => !s.type || s.type === 'text/css');
  const before = sheets.map(s => s.textContent), root = document.documentElement, width = root.style.width;
  const marked = [];
  const mark = (target, state, up) => {
    for (let e = $(target); e; e = up ? e.parentElement : null) {
      e.setAttribute('data-sim', (e.getAttribute('data-sim') ?? '') + ' ' + state); marked.push(e);
    }
  };
  if (o.hover) mark(o.hover, 'hover', true);
  if (o.active) mark(o.active, 'active', true);
  if (o.focus) { mark(o.focus, 'focus'); mark(o.focus, 'within', true); }
  const still = '*, ::before, ::after { transition: none !important }';
  const yes = '(min-width: 0px)', no = '(max-width: 0px)';
  const pick = (on) => on ? yes : no;
  const media = (head) => {
    head = head.replace(/\\(hover: hover\\)/g, yes)
      .replace(/\\(prefers-reduced-motion: reduce\\)/g, pick(o.reduce))
      .replace(/\\(prefers-reduced-motion: no-preference\\)/g, pick(!o.reduce))
      .replace(/\\(pointer: coarse\\)/g, pick(o.coarse));
    if ('dark' in o) head = head.replace(/\\(prefers-color-scheme: dark\\)/g, pick(o.dark));
    if (o.w) head = head.replace(/\\(width (>=|<) ([\\d.]+)(rem|px)\\)/g, (all, op, n, unit) => {
      const edge = n * (unit === 'rem' ? 16 : 1);
      return pick(op === '<' ? o.w < edge : o.w >= edge);
    });
    return head;
  };
  try {
    sheets.forEach((s, i) => {
      s.textContent = before[i].replace(/@media[^{]*/g, media)
        .replace(/(?<!\\\\):(hover|active|focus-visible|focus-within|focus)(?![\\w\\\\-])/g,
          (all, state) => '[data-sim~=' + ({ 'focus-visible': 'focus', 'focus-within': 'within' }[state] ?? state) + ']')
        + (o.motion ? '' : still);
    });
    if (o.w) root.style.width = o.w + 'px';
    return fn();
  } finally {
    // settle without transitions first, or the way back would animate during later checks
    marked.forEach(e => e.removeAttribute('data-sim'));
    root.style.width = width;
    sheets.forEach((s, i) => { s.textContent = before[i] + still; });
    $$('*').forEach(e => getComputedStyle(e).translate);
    sheets.forEach((s, i) => { s.textContent = before[i]; });
  }
};
`

export const expr = (check) => `(() => { ${HELPERS} return ${check} })()`

// checks('spacing-sizing', [['the card has padding', `px('#card', 'paddingTop') >= 16`]])
export const checks = (id, list) =>
  list.map(([label, check], i) => ({ id: `${id}-${i + 1}`, label, expr: expr(check) }))
