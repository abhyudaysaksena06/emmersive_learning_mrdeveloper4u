// JavaScript lessons: delegation, forms, storage, URLs and keyboard use.
export const eventDelegation = {
  id: 'event-delegation',
  title: 'Event bubbling & delegation',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'In the to-do app you added a listener to every item. With 500 rows that is 500 listeners, and a row added later has none unless you remember to attach one. There is a better pattern, and it comes from how events travel.' },
    { t: 'h', text: 'Events bubble up' },
    { t: 'p', text: 'When you click a button inside a list item, the click does not stop at the button. It goes on to the li, then the ul, then up to the document. Each of them gets a chance to respond. This is called bubbling.' },
    { t: 'code', lang: 'js', code: `document.querySelector("ul").addEventListener("click", (e) => {
  console.log(e.target);          // the exact element that was clicked
  console.log(e.currentTarget);   // the ul, where the listener lives
});` },
    { t: 'h', text: 'One listener for the whole list' },
    { t: 'p', text: 'So put a single listener on the parent and work out which child was clicked. That is delegation. Data attributes in the HTML tell you what to do and to which item.' },
    { t: 'code', lang: 'html', code: `<ul id="jobs">
  <li>Acme <button data-action="delete" data-id="7"><span>✕</span> Delete</button></li>
  <li>Mint <button data-action="delete" data-id="9"><span>✕</span> Delete</button></li>
</ul>` },
    { t: 'code', lang: 'js', code: `const list = document.querySelector("#jobs");

list.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-action]");
  if (!button) return;

  if (button.dataset.action === "delete") {
    removeJob(button.dataset.id);
  }
});`, explain: [
      'e.target.closest(…) — walks up from the clicked element to the nearest match, itself included',
      'if (!button) return — the click landed on something else in the list, so ignore it',
      'button.dataset.id — reads data-id from the HTML; it is always a string',
    ]},
    { t: 'p', text: 'Why closest and not e.target alone? Click exactly on the ✕ and the target is the span, not the button. closest finds the button either way. New rows work straight away, because the listener belongs to the list.' },
    { t: 'h', text: 'Stopping an event' },
    { t: 'list', items: [
      "e.preventDefault() cancels the browser's own action, such as following a link or sending a form",
      'e.stopPropagation() stops the event from travelling further up',
    ]},
    { t: 'p', text: 'You will rarely need the second one. It can quietly break other code that listens higher up, such as a menu that closes when you click elsewhere. Check e.target instead when you can.' },
    { t: 'tip', text: 'dataset values are text. If your ids are numbers, compare with Number(button.dataset.id), or === will never match.' },
  ],
  exercise: {
    task: 'Add one listener to #cart so that each + button raises the number next to it and each Remove button deletes its row. It must also work for rows that are added later.',
    hint: `Use closest("button") to find the button and closest("li") to find its row. The number is in the row's .qty element.`,
    html: `<ul id="cart">
  <li>Mug <span class="qty">1</span>
    <button data-action="add"><b>+</b></button>
    <button data-action="remove">Remove</button></li>
  <li>Pen <span class="qty">1</span>
    <button data-action="add"><b>+</b></button>
    <button data-action="remove">Remove</button></li>
</ul>`,
    starter: `const cart = document.querySelector("#cart");

cart.addEventListener("click", (e) => {
  // find the button, then its row, then act
});`,
    tests: [
      { id: 'event-delegation-1', label: 'clicking the + sign itself adds one', expr: `(() => { const li = document.querySelector('#cart li'); li.querySelector('b').click(); return li.querySelector('.qty').textContent === '2' })()` },
      { id: 'event-delegation-2', label: 'a row added later also works', expr: `(() => { const li = document.querySelector('#cart li').cloneNode(true); li.querySelector('.qty').textContent = '5'; document.querySelector('#cart').append(li); li.querySelector('[data-action=add]').click(); return li.querySelector('.qty').textContent === '6' })()` },
      { id: 'event-delegation-3', label: 'Remove deletes only its own row', expr: `(() => { const n = document.querySelectorAll('#cart li').length; document.querySelector('#cart li:last-child [data-action=remove]').click(); return document.querySelectorAll('#cart li').length === n - 1 })()` },
    ],
    solution: `const cart = document.querySelector("#cart");

cart.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const row = button.closest("li");

  if (button.dataset.action === "add") {
    const qty = row.querySelector(".qty");
    qty.textContent = Number(qty.textContent) + 1;
  }
  if (button.dataset.action === "remove") row.remove();
});`,
  },
}

export const formsSafeRendering = {
  id: 'forms-safe-rendering',
  title: 'Form validation & safe rendering',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Forms are where strangers type into your program. That gives you two jobs. Help people get it right, and make sure that nothing they type can harm the page.' },
    { t: 'h', text: 'Let the browser help first' },
    { t: 'p', text: 'Attributes such as required, type="email", minlength and max give you checks with no JavaScript. Read a whole form at once with FormData, which uses the name attribute of each field.' },
    { t: 'code', lang: 'js', code: `form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  // { email: "ada@example.com", age: "30" }: every value is text
});` },
    { t: 'h', text: 'Your own messages' },
    { t: 'p', text: "The browser's bubbles vanish quickly and show one problem at a time. For a friendlier form, add novalidate to it, write a function that returns every problem, and show each message beside its field." },
    { t: 'code', lang: 'js', code: `function validate(data) {
  const errors = {};
  if (!data.email.includes("@")) errors.email = "Enter an email address with an @";
  if (Number(data.age) < 18) errors.age = "You must be 18 or older";
  return errors;
}` },
    { t: 'code', lang: 'html', code: `<label for="email">Email</label>
<input id="email" name="email" aria-describedby="email-error">
<p id="email-error"></p>` },
    { t: 'code', lang: 'js', code: `function showErrors(form, errors) {
  for (const input of form.querySelectorAll("input")) {
    const message = errors[input.name] ?? "";
    form.querySelector(\`#\${input.name}-error\`).textContent = message;
    input.setAttribute("aria-invalid", String(message !== ""));
  }
  form.querySelector('[aria-invalid="true"]')?.focus();
}`, explain: [
      'return errors — an empty object means the form is fine, so the function is easy to test',
      'aria-describedby — links the message to the field, so a screen reader reads both',
      'aria-invalid — marks the field as wrong, for screen readers and for your CSS',
      '?.focus() — moves the person to the first field that needs fixing',
    ]},
    { t: 'p', text: 'Say what to do, not what they did wrong. "Enter a date after today" is better than "Invalid date".' },
    { t: 'h', text: 'Never trust text as HTML' },
    { t: 'code', lang: 'js', code: `const name = \`<img src=x onerror="alert('hacked')">\`;

box.innerHTML = \`<p>Hello \${name}</p>\`;   // runs the attacker's code
box.textContent = \`Hello \${name}\`;        // shows it as plain text` },
    { t: 'p', text: "innerHTML turns text into real elements. If any part came from a person, a URL or an API, they can add code that runs as your site and reads your visitors' data. This attack is called cross-site scripting, or XSS. It is one of the most common security holes on the web." },
    { t: 'p', text: 'The rule is simple. Build elements with createElement and fill them with textContent. Use innerHTML only for HTML that you wrote yourself, with nothing dropped into it.' },
    { t: 'p', text: 'Links need one more check. An address that starts with javascript: runs code when someone clicks it, so allow only http and https.' },
    { t: 'code', lang: 'js', code: `function isSafeLink(text) {
  try {
    return ["http:", "https:"].includes(new URL(text).protocol);
  } catch {
    return false;   // not a full web address
  }
}` },
    { t: 'tip', text: 'Checks in the browser are for kindness, not for safety. Anyone can skip them, so the server must check everything again.' },
  ],
  exercise: {
    task: 'Write validate(data) for a sign-up form with name and password. A blank name gives errors.name, and a password under 8 characters gives errors.password. Then write addComment(text), which adds an li with that text to #comments safely, whatever the text contains.',
    hint: 'Use data.name.trim() to catch a name made of spaces. For the comment, use createElement, textContent and append.',
    html: `<ul id="comments"></ul>`,
    starter: `function validate(data) {
  return {};
}

function addComment(text) {
  document.querySelector("#comments").innerHTML += \`<li>\${text}</li>\`;
}

addComment("First!");`,
    tests: [
      { id: 'forms-safe-rendering-1', label: 'a good form has no errors, a bad one has two', expr: `Object.keys(validate({ name: 'Ada', password: 'longenough' })).length === 0 && Object.keys(validate({ name: '', password: 'x' })).length === 2` },
      { id: 'forms-safe-rendering-2', label: 'a name made of spaces is an error', expr: `!!validate({ name: '   ', password: 'longenough' }).name` },
      { id: 'forms-safe-rendering-3', label: 'a 7 character password is too short', expr: `!!validate({ name: 'Ada', password: '1234567' }).password` },
      { id: 'forms-safe-rendering-4', label: 'HTML in a comment shows as text', expr: `(() => { addComment('<b>hi</b>'); const li = document.querySelector('#comments li:last-child'); return li.textContent === '<b>hi</b>' && !li.querySelector('b') })()` },
    ],
    solution: `function validate(data) {
  const errors = {};
  if (data.name.trim() === "") errors.name = "Enter your name";
  if (data.password.length < 8) errors.password = "Use at least 8 characters";
  return errors;
}

function addComment(text) {
  const li = document.createElement("li");
  li.textContent = text;
  document.querySelector("#comments").append(li);
}

addComment("First!");`,
  },
}

export const storageUrls = {
  id: 'storage-urls',
  title: 'Saving state: storage & the URL',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Someone filters a list, refreshes the page, and their filter is gone. Someone else copies the address to a colleague, who sees a different page. Both problems come down to one question: where should this piece of state live?' },
    { t: 'h', text: 'Three places' },
    { t: 'list', items: [
      'A variable, for things that can vanish, such as whether a menu is open',
      'localStorage, for things one person wants to keep on this device, such as a theme or a draft',
      'The URL, for things worth sharing or bookmarking, such as a search, a filter or a page number',
    ]},
    { t: 'h', text: 'localStorage, carefully' },
    { t: 'code', lang: 'js', code: `const KEY = "jobs-v1";

function save(jobs) {
  localStorage.setItem(KEY, JSON.stringify(jobs));
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}`, explain: [
      '"jobs-v1" — a version in the name lets you change the format later without breaking old data',
      'JSON.stringify(jobs) — storage holds only text, so turn the array into text first',
      '?? [] — on a first visit getItem gives null, so start with an empty list',
      'catch — saved text can be damaged or edited, and storage can be blocked',
    ]},
    { t: 'p', text: 'Anyone with access to the browser can read localStorage, and so can any script on your page. Never keep passwords or payment details there. sessionStorage works the same way but is emptied when the tab closes.' },
    { t: 'h', text: 'State in the URL' },
    { t: 'p', text: 'The part of an address after the question mark is the query. URLSearchParams reads and writes it, and takes care of spaces and symbols for you.' },
    { t: 'code', lang: 'js', code: `const params = new URLSearchParams("?search=web+dev&page=2");
params.get("search")          // "web dev"
Number(params.get("page"))    // 2: values are always text
params.get("sort")            // null: not there

params.set("page", "3");
params.toString();            // "search=web+dev&page=3"` },
    { t: 'p', text: 'On a real page, read location.search when it loads, and update the address when a filter changes.' },
    { t: 'code', lang: 'js', code: `let filters = readFilters(location.search);

function setFilters(next) {
  filters = next;
  history.replaceState(null, "", \`?\${new URLSearchParams(filters)}\`);
  render();
}`, explain: [
      'history.replaceState — changes the address without reloading or adding a history entry',
    ]},
    { t: 'p', text: 'Use replaceState for small changes such as typing in a search box. Use pushState when the Back button should undo the step, then listen for the popstate event to redraw when someone goes back.' },
    { t: 'tip', text: 'A URL is user input. Someone can type ?page=banana, so check every value and fall back to a default.' },
  ],
  exercise: {
    task: 'Write readFilters(query), which turns a query such as "?search=mug&page=2" into { search, page }. A missing search becomes "", and page becomes 1 unless it is a whole number of 1 or more. Then write toQuery(filters), which returns the query without the default values: { search: "mug", page: 1 } gives "search=mug".',
    hint: 'Number("banana") is NaN, and Number.isInteger(NaN) is false. In toQuery, start with an empty URLSearchParams and only set what differs from the default.',
    starter: `function readFilters(query) {
  return { search: "", page: 1 };
}

function toQuery(filters) {
  return "";
}`,
    tests: [
      { id: 'storage-urls-1', label: 'reads both values', expr: `(() => { const f = readFilters('?search=mug&page=2'); return f.search === 'mug' && f.page === 2 })()` },
      { id: 'storage-urls-2', label: 'bad page values become 1', expr: `readFilters('?page=3').page === 3 && ['?page=banana', '?page=-4', '?page=1.5', ''].every(q => readFilters(q).page === 1)` },
      { id: 'storage-urls-3', label: 'default values are left out', expr: `toQuery({ search: 'mug', page: 1 }) === 'search=mug'` },
      { id: 'storage-urls-4', label: 'symbols survive a round trip', expr: `readFilters(toQuery({ search: 'tea & cake', page: 2 })).search === 'tea & cake'` },
    ],
    solution: `function readFilters(query) {
  const params = new URLSearchParams(query);
  const page = Number(params.get("page"));
  return {
    search: params.get("search") ?? "",
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

function toQuery({ search, page }) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (page !== 1) params.set("page", page);
  return params.toString();
}`,
  },
}

export const keyboardWidgets = {
  id: 'keyboard-widgets',
  title: 'Keyboard-friendly widgets',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Some people cannot use a mouse, some have a broken trackpad, and many simply type faster than they point. If your menu only opens with a click, they are stuck. Try it now: put your mouse aside and use a website with only Tab, Enter, Space, Escape and the arrow keys.' },
    { t: 'h', text: 'Start with the right element' },
    { t: 'p', text: 'A button can be focused with Tab, works with Enter and Space, and is announced as a button. A div with a click listener does none of that. Most keyboard problems disappear when you use the real element.' },
    { t: 'code', lang: 'html', code: `<div class="btn" onclick="save()">Save</div>       <!-- mouse only -->
<button type="button" id="save">Save</button>      <!-- works for everyone -->` },
    { t: 'p', text: 'Never remove the focus outline without adding another one. Without it, keyboard users cannot see where they are. Style :focus-visible to match your design instead.' },
    { t: 'h', text: 'Showing and hiding' },
    { t: 'p', text: 'A button that opens something should say so, and say whether it is open now.' },
    { t: 'code', lang: 'js', code: `const button = document.querySelector("#menu-button");
const menu = document.querySelector("#menu");

function setOpen(open) {
  menu.hidden = !open;
  button.setAttribute("aria-expanded", String(open));
}

button.addEventListener("click", () => setOpen(menu.hidden));

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !menu.hidden) {
    setOpen(false);
    button.focus();
  }
});`, explain: [
      'setOpen(open) — one function changes everything, so the parts never disagree',
      'menu.hidden = !open — hidden takes it off the screen and out of the Tab order',
      'aria-expanded — a screen reader says "expanded" or "collapsed"',
      'button.focus() — puts the person back where they started, not at the top of the page',
    ]},
    { t: 'h', text: 'Dialogs: use the built-in one' },
    { t: 'p', text: 'Writing your own pop-up means trapping Tab inside it, closing on Escape, hiding the page behind it and restoring focus. The dialog element does all of that.' },
    { t: 'code', lang: 'js', code: `const dialog = document.querySelector("dialog");
openButton.addEventListener("click", () => dialog.showModal());
closeButton.addEventListener("click", () => dialog.close());` },
    { t: 'h', text: 'Moving with arrow keys' },
    { t: 'p', text: 'In a set of tabs, Tab should enter the group once and the arrow keys should move inside it. Only the active tab has tabindex 0 and the rest have -1. This is called a roving tabindex.' },
    { t: 'code', lang: 'js', code: `tablist.addEventListener("keydown", (e) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  const next = (current + step + tabs.length) % tabs.length;
  selectTab(next);
  tabs[next].focus();
});`, explain: [
      '{ ArrowRight: 1, ArrowLeft: -1 }[e.key] — looks up the step; any other key gives undefined',
      '(… + tabs.length) % tabs.length — wraps round from the last tab to the first, and back',
    ]},
    { t: 'h', text: 'Announce changes' },
    { t: 'p', text: 'When something changes away from the focus, such as "Saved" or "3 results", a screen reader stays silent. Put the message in an element with role="status" that is already on the page, and updates to its text are read out.' },
    { t: 'tip', text: 'Before you call any feature done, use it once from start to finish without the mouse. It takes a minute and finds most problems.' },
  ],
  exercise: {
    task: 'Finish the help panel. The button opens and closes the panel and keeps aria-expanded correct. Escape closes the panel and moves focus back to the button.',
    hint: 'Write one setOpen(open) function that sets hidden and aria-expanded together, then call it from both listeners.',
    html: `<button id="help" aria-expanded="false" aria-controls="panel">Help</button>
<div id="panel" hidden>
  <p>Email us any time.</p>
  <a href="#contact">Contact page</a>
</div>`,
    starter: `const button = document.querySelector("#help");
const panel = document.querySelector("#panel");

button.addEventListener("click", () => {
  panel.hidden = false;
});`,
    tests: [
      { id: 'keyboard-widgets-1', label: 'a click opens the panel and updates aria-expanded', expr: `(() => { const b = document.querySelector('#help'), p = document.querySelector('#panel'); if (!p.hidden) b.click(); b.click(); return !p.hidden && b.getAttribute('aria-expanded') === 'true' })()` },
      { id: 'keyboard-widgets-2', label: 'a second click closes it', expr: `(() => { const b = document.querySelector('#help'), p = document.querySelector('#panel'); if (p.hidden) b.click(); b.click(); return p.hidden && b.getAttribute('aria-expanded') === 'false' })()` },
      { id: 'keyboard-widgets-3', label: 'Escape closes it and focuses the button', expr: `(() => { const b = document.querySelector('#help'), p = document.querySelector('#panel'); if (p.hidden) b.click(); let focused = false; b.focus = () => { focused = true }; p.querySelector('a').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return p.hidden && focused })()` },
    ],
    solution: `const button = document.querySelector("#help");
const panel = document.querySelector("#panel");

function setOpen(open) {
  panel.hidden = !open;
  button.setAttribute("aria-expanded", String(open));
}

button.addEventListener("click", () => setOpen(panel.hidden));

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !panel.hidden) {
    setOpen(false);
    button.focus();
  }
});`,
  },
}
