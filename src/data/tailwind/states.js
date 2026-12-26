// Tailwind lessons: variants, parents and siblings, forms, ARIA states, motion, accessibility.
import { checks } from './check.js'

const file = 'index.html'
const mode = 'tailwind'

export const variants = {
  id: 'variants',
  title: 'Variants: hover, focus & friends',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'A button that does not react feels broken. In plain CSS each reaction is a new rule such as .button:hover. In Tailwind you put the state in front of the class, with a colon. This prefix is called a variant.' },
    { t: 'code', lang: 'html', code: `<button class="rounded-lg bg-slate-800 px-4 py-2 text-white transition-colors
  hover:bg-slate-700
  active:bg-slate-900
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600
  disabled:cursor-not-allowed disabled:opacity-50">
  Save
</button>`, explain: [
      'hover: — while the mouse is over it. Tailwind only applies it on devices that can really hover',
      'active: — while it is being pressed',
      'focus-visible: — when it is reached with the keyboard, so people can see where they are',
      'outline-offset-2 — leaves a small space between the button and its outline',
      'disabled: — when the button has the disabled attribute',
      'transition-colors — fades between the colours instead of snapping',
    ]},
    { t: 'h', text: 'Focus is not optional' },
    { t: 'p', text: 'Many people use Tab to move around a page. If you remove the outline, they are lost. focus-visible: shows the outline for keyboards and not for mouse clicks, so nobody has a reason to remove it any more.' },
    { t: 'h', text: 'Styling by position' },
    { t: 'code', lang: 'html', code: `<li class="border-t border-slate-200 py-3 first:border-t-0 odd:bg-slate-50">…</li>
<ul class="*:rounded-lg *:p-4">…</ul>`, explain: [
      'first: — only for the first child, so there is no line above the top row. last: exists too',
      'odd: — every second row, for striped tables',
      '*: — applies to all direct children, for markup that you cannot edit',
    ]},
    { t: 'h', text: 'Parts of an element' },
    { t: 'list', items: [
      'placeholder:text-slate-500 colours the hint text in an input',
      'file:rounded-md file:border-0 styles the button of a file input',
      'marker:text-sky-600 colours the bullets of a list',
      'selection:bg-amber-200 changes the colour of selected text',
      'before: and after: add decoration. Tailwind fills in the empty content for you',
    ]},
    { t: 'h', text: 'Stacking' },
    { t: 'p', text: 'Variants combine, and all of them have to be true. dark:hover:bg-slate-700 is for hovering in dark mode. not- turns one around: hover:not-disabled:bg-slate-700 leaves a disabled button alone.' },
    { t: 'tip', text: 'In DevTools, click :hov in the Styles panel to hold an element in its hover or focus state while you look at it.' },
  ],
  exercise: {
    task: 'Give this button all its states: a visible background, a different background on hover, an outline of at least 2px on keyboard focus, a faded look when disabled, and a smooth colour change.',
    hint: 'bg-sky-700 hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 transition-colors. Put them on both buttons.',
    file, mode,
    starter: `<button id="go" class="rounded-lg px-4 py-2">Send</button>
<button id="off" class="rounded-lg px-4 py-2" disabled>Send</button>`,
    tests: checks('variants', [
      ['the button has a background and readable text', `rgba(css('#go', 'backgroundColor'))[3] > .9 && contrast('#go') >= 4.5`],
      ['hovering changes the background', `css('#go', 'backgroundColor') !== sim({ hover: '#go' }, () => css('#go', 'backgroundColor'))`],
      ['keyboard focus shows an outline of 2px or more', `sim({ focus: '#go' }, () => px('#go', 'outlineWidth') >= 2 && css('#go', 'outlineStyle') !== 'none')`],
      ['the disabled button is faded', `px('#off', 'opacity') < .9 && css('#go', 'opacity') === '1'`],
      ['the colour change is animated', `css('#go', 'transitionDuration').split(',').some(d => parseFloat(d) > 0)`],
    ]),
    solution: `<button id="go" class="rounded-lg px-4 py-2 bg-sky-700 text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:opacity-50">Send</button>
<button id="off" class="rounded-lg px-4 py-2 bg-sky-700 text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:opacity-50" disabled>Send</button>`,
  },
}

export const groupPeerHas = {
  id: 'group-peer-has',
  title: 'React to a parent, a sibling or a child',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'You hover a card and its arrow moves. You tick a box and the text beside it is crossed out. The element that changes is not the one you touched. Three tools connect them, and none needs JavaScript.' },
    { t: 'h', text: 'group: the parent tells its children' },
    { t: 'code', lang: 'html', code: `<a href="/guide" class="group block rounded-xl border border-slate-200 p-6 hover:border-sky-600">
  <h3 class="font-bold group-hover:text-sky-700">Read the guide</h3>
  <span class="inline-block transition-transform group-hover:translate-x-1">→</span>
</a>`, explain: [
      'group — marks the parent. On its own it changes nothing',
      'group-hover:text-sky-700 — "when my group is hovered, turn blue"',
      'inline-block — a plain span ignores movement, so it needs a box first',
    ]},
    { t: 'p', text: 'Any state works: group-focus-visible:, group-disabled:, group-open:. With one group inside another, give them names: group/card on the parent and group-hover/card: on the child.' },
    { t: 'h', text: 'peer: one sibling tells the next' },
    { t: 'code', lang: 'html', code: `<label class="flex items-center gap-3">
  <input type="checkbox" class="peer size-5 accent-sky-700">
  <span class="peer-checked:text-slate-500 peer-checked:line-through">Buy milk</span>
</label>` },
    { t: 'p', text: 'The peer has to come first in the HTML. CSS can look at what came before an element, not at what comes after.' },
    { t: 'h', text: 'has: a child tells its parent' },
    { t: 'code', lang: 'html', code: `<label class="flex gap-3 rounded-lg border border-slate-300 p-4 has-checked:border-sky-700 has-checked:bg-sky-50">
  <input type="radio" name="plan" class="accent-sky-700">
  <span>Pro, £12 a month</span>
</label>`, explain: [
      'has-checked: — "when something inside me is checked". The whole card lights up',
      'has-[img]: — brackets take any selector, here "when I contain an image"',
      'group-has-checked: — the two ideas together: style one child because another is checked',
    ]},
    { t: 'h', text: 'Which one do I need?' },
    { t: 'list', items: [
      'The changed element is inside the touched one: group',
      'It comes after the touched one, with the same parent: peer',
      'It is around the touched one: has',
    ]},
    { t: 'p', text: 'Remember people without a mouse. If a delete button only appears with group-hover:, a keyboard user cannot see it and a phone user may never find it. Add group-focus-within: next to it, and leave it visible on touch screens with pointer-coarse:opacity-100.' },
    { t: 'tip', text: 'Radio cards like the one above are real radio buttons. Arrow keys work and forms send the value, with no script at all.' },
  ],
  exercise: {
    task: 'Finish both parts. In the link card, hovering anywhere on the card moves the arrow. In the plan picker, the border colour of the selected card changes, and selecting another card moves the highlight.',
    hint: 'group on the link, inline-block group-hover:translate-x-1 on the arrow. On each label: has-checked:border-sky-700.',
    file, mode,
    starter: `<a id="link" href="#" class="block rounded-xl border p-6">
  <h3>Read the guide</h3>
  <span id="arrow">→</span>
</a>

<fieldset class="mt-6 flex gap-4">
  <label class="rounded-lg border border-slate-300 p-4">
    <input type="radio" name="plan" value="free" checked> Free
  </label>
  <label class="rounded-lg border border-slate-300 p-4">
    <input type="radio" name="plan" value="pro"> Pro
  </label>
</fieldset>`,
    tests: checks('group-peer-has', [
      ['hovering the card moves the arrow', `(() => { const at = box('#arrow').left; return sim({ hover: '#link' }, () => box('#arrow').left) - at >= 2 })()`],
      ['the arrow is still when nothing is hovered', `css('#arrow', 'translate') === 'none' || /^0/.test(css('#arrow', 'translate'))`],
      ['the selected card has a different border colour', `(() => { const [a, b] = $$('label'); return css(a, 'borderTopColor') !== css(b, 'borderTopColor') })()`],
      ['choosing Pro moves the highlight', `sim({}, () => { const [a, b] = $$('label'), on = css(a, 'borderTopColor'), [free, pro] = $$('input'); pro.checked = true; const ok = css(b, 'borderTopColor') === on && css(a, 'borderTopColor') !== on; free.checked = true; return ok })`],
    ]),
    solution: `<a id="link" href="#" class="group block rounded-xl border p-6 hover:border-sky-700">
  <h3>Read the guide</h3>
  <span id="arrow" class="inline-block transition-transform group-hover:translate-x-1">→</span>
</a>

<fieldset class="mt-6 flex gap-4">
  <label class="rounded-lg border border-slate-300 p-4 has-checked:border-sky-700 has-checked:bg-sky-50">
    <input type="radio" name="plan" value="free" checked> Free
  </label>
  <label class="rounded-lg border border-slate-300 p-4 has-checked:border-sky-700 has-checked:bg-sky-50">
    <input type="radio" name="plan" value="pro"> Pro
  </label>
</fieldset>`,
  },
}

export const formStyles = {
  id: 'form-styles',
  title: 'Forms people can fill in',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Forms are where a site earns money or loses people. Preflight removes the default look of inputs, so until you style them they are invisible boxes. Here is a field you can reuse everywhere.' },
    { t: 'code', lang: 'html', code: `<div class="grid gap-1.5">
  <label for="email" class="text-sm font-medium">Email</label>
  <input id="email" name="email" type="email" required autocomplete="email"
    aria-describedby="email-help"
    class="peer h-11 rounded-lg border border-slate-500 bg-white px-3 text-base
      placeholder:text-slate-500
      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700
      user-invalid:border-red-700">
  <p id="email-help" class="hidden text-sm text-red-700 peer-user-invalid:block">
    Enter an address like ada@example.com.
  </p>
</div>`, explain: [
      'label for="email" — a real label. Clicking it puts the cursor in the field',
      'h-11 text-base — big enough for a thumb, and iPhones do not zoom in on 16px text',
      'border-slate-500 — a border needs a contrast of 3 to 1, so slate-200 is too faint here',
      'user-invalid: — only after the person has used the field',
      'peer-user-invalid:block — shows the message below at the same moment',
    ]},
    { t: 'h', text: 'invalid or user-invalid?' },
    { t: 'p', text: 'An empty required field is invalid from the very first second. With invalid:, your form greets people with red borders before they have typed anything. user-invalid: waits until they have tried.' },
    { t: 'h', text: 'Checkboxes, radios and ranges' },
    { t: 'p', text: 'accent-sky-700 recolours the browser\'s own checkbox, radio and slider, and everything keeps working. Start there. Build a custom one only if the design really needs it.' },
    { t: 'h', text: 'A switch from a checkbox' },
    { t: 'code', lang: 'html', code: `<label class="flex items-center gap-3">
  <input type="checkbox" role="switch" class="peer sr-only">
  <span aria-hidden="true" class="flex h-6 w-11 items-center rounded-full bg-slate-500 p-0.5 transition-colors
    after:size-5 after:rounded-full after:bg-white after:transition-transform
    peer-checked:bg-sky-700 peer-checked:after:translate-x-5
    peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky-700"></span>
  Email me updates
</label>`, explain: [
      'sr-only — hides the checkbox from sight, but keyboards and screen readers still use it. hidden would remove it for everyone',
      'after: — the white knob, drawn without an extra element',
      'peer-checked:after:translate-x-5 — slides the knob when the box is checked',
      'peer-focus-visible:outline-2 — the real input is invisible, so its picture has to show the focus',
    ]},
    { t: 'h', text: 'Small things that help' },
    { t: 'list', items: [
      'field-sizing-content makes a textarea grow while someone types. Add min-h-24 as a starting size',
      'Never use a placeholder as the label. It disappears as soon as someone types',
      'On a phone, put labels above the fields and make the main button w-full',
      'file:mr-4 file:rounded-md file:bg-slate-200 file:px-3 file:py-2 makes a file input presentable',
    ]},
    { t: 'tip', text: 'Test a form by filling it in with the keyboard only, once with mistakes. It takes a minute and finds most of the problems.' },
  ],
  exercise: {
    task: 'Style this sign-up field. The input gets a visible border, padding, a height of at least 40px and text of at least 16px. It shows an outline on focus. When its value is wrong after someone has used it, the border turns red and the message appears.',
    hint: 'Input: peer h-11 rounded-lg border border-slate-500 px-3 text-base focus-visible:outline-2 user-invalid:border-red-700. Message: hidden peer-user-invalid:block.',
    file, mode,
    starter: `<form class="grid max-w-sm gap-2">
  <label for="email">Email</label>
  <input id="email" type="email" name="email" required aria-describedby="help">
  <p id="help" class="text-red-700">Enter an address like ada@example.com.</p>
</form>`,
    tests: checks('form-styles', [
      ['the input has a border, padding and room for a finger', `px('input', 'borderTopWidth') >= 1 && px('input', 'paddingLeft') >= 8 && $('input').offsetHeight >= 40`],
      ['the border is dark enough to see (3 to 1)', `(() => { const a = lum(rgba(css('input', 'borderTopColor')).slice(0, 3)), b = lum(backdrop($('form'))); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 3 })()`],
      ['the text is at least 16px', `px('input', 'fontSize') >= 16`],
      ['focus shows an outline', `sim({ focus: 'input' }, () => px('input', 'outlineWidth') >= 2 && css('input', 'outlineStyle') !== 'none')`],
      ['the message is hidden before anyone types', `css('#help', 'display') === 'none'`],
      ['both changes wait until the field has been used', `$('input').className.includes('user-invalid:border-') && /peer-user-invalid:(block|flex|grid|inline)/.test($('#help').className) && $('input').classList.contains('peer')`],
    ]),
    solution: `<form class="grid max-w-sm gap-2">
  <label for="email" class="text-sm font-medium">Email</label>
  <input id="email" type="email" name="email" required aria-describedby="help"
    class="peer h-11 rounded-lg border border-slate-500 px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 user-invalid:border-red-700">
  <p id="help" class="hidden text-sm text-red-700 peer-user-invalid:block">Enter an address like ada@example.com.</p>
</form>`,
  },
}

export const ariaDataStates = {
  id: 'aria-data-states',
  title: 'Style from aria, data & open states',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'A menu is open or closed. A tab is selected or not. You could swap a pile of classes from JavaScript, but there is a cleaner way: the script changes one attribute, and the classes react to it.' },
    { t: 'h', text: 'aria: say it once, for everyone' },
    { t: 'code', lang: 'html', code: `<button type="button" aria-expanded="false" aria-controls="menu"
  class="group flex items-center gap-2 aria-expanded:font-bold">
  Menu
  <svg class="size-4 transition-transform group-aria-expanded:rotate-180">…</svg>
</button>`, explain: [
      'aria-expanded="false" — tells a screen reader that this button opens something, and that it is closed',
      'aria-expanded: — applies when the attribute is "true"',
      'group-aria-expanded:rotate-180 — turns the arrow inside the button',
    ]},
    { t: 'code', lang: 'js', code: `button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!open));
  menu.hidden = open;
});` },
    { t: 'p', text: 'This has a bonus. If you forget the attribute, the design does not change either, so you notice. The accessible version and the pretty version can no longer drift apart.' },
    { t: 'list', items: [
      'aria-selected: for tabs, aria-checked: for custom switches, aria-invalid: for fields',
      'aria-[current=page]: for the current link in a menu. Brackets match any other value',
    ]},
    { t: 'h', text: 'data: for states without an aria attribute' },
    { t: 'code', lang: 'html', code: `<div data-state="saving" class="data-[state=saving]:opacity-60 data-[state=error]:border-red-700">…</div>
<div data-active class="data-active:bg-sky-100">…</div>` },
    { t: 'p', text: 'Component libraries tell you their state this way. Radix UI sets data-state="open" on its parts, and Base UI sets data-open. Now you know how to style both.' },
    { t: 'h', text: 'open: what the browser already does' },
    { t: 'code', lang: 'html', code: `<details class="group rounded-lg border border-slate-300 p-4 open:bg-slate-50" name="faq">
  <summary class="flex cursor-pointer list-none justify-between font-medium">
    Can I cancel at any time?
    <span class="transition-transform group-open:rotate-45" aria-hidden="true">+</span>
  </summary>
  <p class="mt-3 text-slate-600">Yes. You keep access until the end of the month.</p>
</details>`, explain: [
      'details and summary — an accordion with no script, which also works from the keyboard',
      'name="faq" — details with the same name close each other',
      'open: and group-open: — style the box and the icon while it is open',
      'list-none — removes the default triangle',
    ]},
    { t: 'p', text: 'open: also works on dialog and on popovers.' },
    { t: 'tip', text: 'Before you write a toggle in JavaScript, check whether details, dialog or popover already does it. Less code, and the keyboard works from the start.' },
  ],
  exercise: {
    task: 'The script already switches aria-selected when you click a tab. Use that attribute to style the tabs: the selected one gets a visible underline border in a different colour, and text that differs from the others.',
    hint: 'On every tab: border-b-2 border-transparent text-slate-600 aria-selected:border-sky-700 aria-selected:text-sky-700.',
    file, mode,
    starter: `<div role="tablist" aria-label="Account" class="flex gap-2">
  <button role="tab" aria-selected="true" class="px-4 py-2">Profile</button>
  <button role="tab" aria-selected="false" class="px-4 py-2">Billing</button>
  <button role="tab" aria-selected="false" class="px-4 py-2">Team</button>
</div>

<script>
  const tabs = document.querySelectorAll('[role=tab]');
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const t of tabs) t.setAttribute('aria-selected', String(t === tab));
    });
  }
</script>`,
    tests: checks('aria-data-states', [
      ['the selected tab has a bottom border', `px('[aria-selected=true]', 'borderBottomWidth') >= 1 && rgba(css('[aria-selected=true]', 'borderBottomColor'))[3] > .5`],
      ['the border stands out from the other tabs', `css('[aria-selected=true]', 'borderBottomColor') !== css('[aria-selected=false]', 'borderBottomColor') || px('[aria-selected=false]', 'borderBottomWidth') === 0`],
      ['the text colour differs too, and all tabs are readable', `css('[aria-selected=true]', 'color') !== css('[aria-selected=false]', 'color') && $$('[role=tab]').every(t => contrast(t) >= 4.5)`],
      ['clicking another tab moves the style', `sim({}, () => { const [a, b] = $$('[role=tab]'), on = css(a, 'color'); b.click(); const ok = css(b, 'color') === on && css(a, 'color') !== on; a.click(); return ok })`],
      ['nothing jumps: every tab has the same height', `new Set($$('[role=tab]').map(t => t.offsetHeight)).size === 1 && new Set($$('[role=tab]').map(t => css(t, 'borderBottomWidth'))).size === 1`],
    ]),
    solution: `<div role="tablist" aria-label="Account" class="flex gap-2">
  <button role="tab" aria-selected="true" class="border-b-2 border-transparent px-4 py-2 text-slate-600 aria-selected:border-sky-700 aria-selected:text-sky-700">Profile</button>
  <button role="tab" aria-selected="false" class="border-b-2 border-transparent px-4 py-2 text-slate-600 aria-selected:border-sky-700 aria-selected:text-sky-700">Billing</button>
  <button role="tab" aria-selected="false" class="border-b-2 border-transparent px-4 py-2 text-slate-600 aria-selected:border-sky-700 aria-selected:text-sky-700">Team</button>
</div>

<script>
  const tabs = document.querySelectorAll('[role=tab]');
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const t of tabs) t.setAttribute('aria-selected', String(t === tab));
    });
  }
</script>`,
  },
}

export const motion = {
  id: 'motion',
  title: 'Transitions, animation & reduced motion',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Movement explains what just happened: this panel came from there, that button heard you. Good movement is short and small. You should feel it more than see it.' },
    { t: 'h', text: 'Transitions: from one state to another' },
    { t: 'code', lang: 'html', code: `<a href="#" class="block rounded-xl bg-white p-6 shadow-sm
  transition duration-200 ease-out hover:-translate-y-1 hover:shadow-lg">
  Lifts a little when hovered
</a>`, explain: [
      'transition — animates colours, opacity, shadow and movement. transition-colors or transition-transform limit it',
      'duration-200 — takes 200 milliseconds. Between 150 and 300 suits most things',
      'ease-out — starts fast and lands softly. Good for things that appear',
      'hover:-translate-y-1 — 4px up. It moves the picture of the element, not the layout around it',
    ]},
    { t: 'p', text: 'Animate movement (translate, scale, rotate) and opacity. Animating width, height or margin makes the browser lay out the page again for every frame, and slow phones stutter.' },
    { t: 'h', text: 'Ready-made animations' },
    { t: 'list', items: [
      'animate-spin turns forever: loading circles',
      'animate-pulse fades in and out: grey boxes that stand in for content while it loads',
      'animate-ping sends out a ring: a live dot',
      'animate-bounce jumps. Use it rarely',
    ]},
    { t: 'h', text: 'Your own animation' },
    { t: 'code', file: 'src/style.css', code: `@import "tailwindcss";

@theme {
  --animate-fade-up: fade-up 0.4s ease-out both;

  @keyframes fade-up {
    from { opacity: 0; transform: translateY(1rem); }
  }
}` },
    { t: 'p', text: 'Now animate-fade-up is a normal class, and it combines with everything else: md:animate-fade-up works too.' },
    { t: 'h', text: 'Fade in when something appears' },
    { t: 'code', lang: 'html', code: `<dialog class="opacity-0 transition-all transition-discrete duration-200 open:opacity-100 starting:open:opacity-0">…</dialog>`, explain: [
      'open:opacity-100 — fully visible while open',
      'starting:open:opacity-0 — where to begin on the first frame. Without it there is nothing to fade from',
      'transition-discrete — keeps it on screen until the fade out is finished',
    ]},
    { t: 'h', text: 'Some people get sick from this' },
    { t: 'p', text: 'Large movement can cause dizziness and nausea. Phones and computers have a "reduce motion" setting, and your site should listen to it. motion-reduce: applies when it is on, and motion-safe: when it is off.' },
    { t: 'code', lang: 'html', code: `<div class="motion-safe:animate-fade-up">…</div>
<div class="transition hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">…</div>` },
    { t: 'p', text: 'Reduced does not have to mean none. A fade is usually fine. Sliding, zooming and parallax are the things to switch off.' },
    { t: 'tip', text: 'Watch your animation twenty times in a row. If it starts to annoy you, it is too slow or too big.' },
  ],
  exercise: {
    task: 'Make the card rise by at least 2px on hover, smoothly, in 100 to 400 milliseconds. Make the grey box pulse while it loads. When someone prefers reduced motion, the card does not move and the box does not pulse.',
    hint: 'Card: transition duration-200 hover:-translate-y-1 motion-reduce:hover:translate-y-0. Box: motion-safe:animate-pulse.',
    file, mode,
    starter: `<a id="card" href="#" class="mt-6 block w-64 rounded-xl border p-6">Hover me</a>
<div id="loading" class="mt-6 h-6 w-64 rounded bg-slate-300"></div>`,
    tests: checks('motion', [
      ['the card rises on hover', `box('#card').top - sim({ hover: '#card' }, () => box('#card').top) >= 2`],
      ['it takes between 100 and 400 milliseconds', `css('#card', 'transitionDuration').split(',').some(d => parseFloat(d) >= .1 && parseFloat(d) <= .4)`],
      ['the box pulses', `sim({ motion: true }, () => css('#loading', 'animationName')) !== 'none'`],
      ['with reduced motion the card stays put', `Math.abs(sim({ reduce: true }, () => box('#card').top) - sim({ reduce: true, hover: '#card' }, () => box('#card').top)) < 1`],
      ['with reduced motion the box does not pulse', `sim({ reduce: true, motion: true }, () => css('#loading', 'animationName')) === 'none'`],
    ]),
    solution: `<a id="card" href="#" class="mt-6 block w-64 rounded-xl border p-6 transition duration-200 ease-out hover:-translate-y-1 hover:shadow-lg motion-reduce:hover:translate-y-0">Hover me</a>
<div id="loading" class="mt-6 h-6 w-64 rounded bg-slate-300 motion-safe:animate-pulse"></div>`,
  },
}

export const accessibleUi = {
  id: 'accessible-ui',
  title: 'Accessible by default',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Tailwind styles whatever HTML you give it. A div with button classes looks like a button, but a keyboard cannot reach it and a screen reader does not announce it. Accessible interfaces start with the right element, and then a few classes help a lot.' },
    { t: 'h', text: 'Text for people who cannot see the icon' },
    { t: 'code', lang: 'html', code: `<button type="button" class="grid size-11 place-items-center rounded-full hover:bg-slate-100">
  <svg aria-hidden="true" class="size-5">…</svg>
  <span class="sr-only">Close menu</span>
</button>`, explain: [
      'size-11 — 44px, a comfortable size for a thumb. The guidelines ask for at least 24px',
      'aria-hidden="true" — the screen reader skips the drawing',
      'sr-only — the text is read aloud but not shown',
    ]},
    { t: 'h', text: 'Skip the menu' },
    { t: 'code', lang: 'html', code: `<a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2">
  Skip to content
</a>` },
    { t: 'p', text: 'It is invisible until someone presses Tab. Then it is the first thing they reach, and it saves them from tabbing through your whole menu on every page.' },
    { t: 'h', text: 'Outlines' },
    { t: 'p', text: 'If you must replace the default outline, put something at least as visible in its place. A ring drawn with box-shadow disappears in Windows high contrast mode, so prefer outline classes over ring classes for focus. If you do use a ring, combine it with outline-hidden, which keeps a real outline in that mode. outline-none removes it for everyone.' },
    { t: 'h', text: 'A quick check for every component' },
    { t: 'list', items: [
      'Contrast: 4.5 to 1 for text, 3 to 1 for large text, icons and input borders',
      'Keyboard: reach it, use it, leave it, and always see where you are',
      'Zoom: at 200% nothing overlaps or gets cut off. Text sizes in rem, which Tailwind uses, help here',
      'Colour: the meaning is still clear in black and white',
      'Motion: motion-reduce: for anything that slides or zooms',
      'Names: every button, link and field says what it does',
    ]},
    { t: 'h', text: 'Special situations' },
    { t: 'list', items: [
      'pointer-coarse:p-4 makes targets larger on touch screens only',
      'contrast-more:border-slate-900 helps people who ask their system for more contrast',
      'forced-colors:border adds an edge where backgrounds are removed by high contrast mode',
      'print:hidden removes the menu when someone prints your page',
    ]},
    { t: 'tip', text: 'The free axe DevTools extension finds many problems with one click. It cannot tell whether a label makes sense, so do the keyboard test as well.' },
  ],
  exercise: {
    task: 'Repair this toolbar. The skip link is only visible when focused. The close control is a real button of at least 44px, with a name for screen readers that is not visible. The note is readable. Every control shows an outline on focus.',
    hint: 'Skip link: sr-only focus:not-sr-only. Change the div into a button with size-11 and a span with sr-only inside. text-slate-300 is too light: try 600.',
    file, mode,
    starter: `<a id="skip" href="#main">Skip to content</a>
<div id="close" class="inline-block p-1 outline-none">✕</div>
<p id="note" class="text-slate-300">Changes are saved as you type.</p>
<main id="main">Content</main>`,
    tests: checks('accessible-ui', [
      ['the skip link is hidden, but still reachable', `(() => { const b = box('#skip'); return b.width <= 1 && b.height <= 1 && css('#skip', 'display') !== 'none' && css('#skip', 'visibility') !== 'hidden' })()`],
      ['the skip link shows up on focus', `sim({ focus: '#skip' }, () => box('#skip').width > 40 && box('#skip').height > 10)`],
      ['the close control is a real button, at least 44px', `$('#close').tagName === 'BUTTON' && box('#close').width >= 44 && box('#close').height >= 44`],
      ['the button has a name with words', `/[a-z]{4,}/i.test($('#close').getAttribute('aria-label') ?? '') || [...$('#close').querySelectorAll('.sr-only')].some(s => /[a-z]{4,}/i.test(s.textContent))`],
      ['the button shows an outline on focus', `sim({ focus: '#close' }, () => px('#close', 'outlineWidth') >= 2 && css('#close', 'outlineStyle') !== 'none')`],
      ['the note is readable', `contrast('#note') >= 4.5`],
    ]),
    solution: `<a id="skip" href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
<button id="close" type="button" class="grid size-11 place-items-center rounded-full hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700">
  <span aria-hidden="true">✕</span>
  <span class="sr-only">Close menu</span>
</button>
<p id="note" class="text-slate-600">Changes are saved as you type.</p>
<main id="main">Content</main>`,
  },
}
