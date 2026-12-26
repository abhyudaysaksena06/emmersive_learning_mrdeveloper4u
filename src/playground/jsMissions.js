// JavaScript missions that go with the later modules of the JavaScript track.
// Each `hint` points the way without code; the AI tutor falls back to it.
// Snippets here are starting points with the thinking left out, not answers.
// Same shape as missions.js; each step's first test id names it in saved progress.

export const jsMissions = [
  {
    id: 'js-data',
    title: '07 · JS data',
    type: 'code',
    mode: 'plain',
    heading: 'Mission 07 · Orders into answers',
    blurb: 'A shop hands you its raw orders. Turn them into the numbers the owner asks for.',
    files: {
      'main.js': `const orders = [
  { id: 1, customer: "Ada", paid: true, items: [{ name: "Mug", price: 8, quantity: 2 }] },
  { id: 2, customer: "Bo", paid: false, items: [{ name: "Pen", price: 3, quantity: 1 }] },
  { id: 3, customer: "Ada", paid: true, items: [{ name: "Pen", price: 3, quantity: 4 }, { name: "Cap", price: 12, quantity: 1 }] },
];
`,
    },
    steps: [
      {
        title: 'Who still owes us?',
        text: 'Write unpaidCustomers(orders). It returns an array with the names of customers whose order is not paid.',
        hint: 'Work in two stages: first keep only the orders you want, then turn each order into just the name. What has to be true of `paid` for an order to stay?',
        snippet: { file: 'main.js', code: `function unpaidCustomers(orders) {\n  // filter, then map\n}\n` },
        tests: [
          { id: 'unpaid', label: 'only Bo has an unpaid order', expr: `unpaidCustomers(orders).join() === 'Bo'` },
          { id: 'unpaid-none', label: 'no orders gives an empty array', expr: `unpaidCustomers([]).length === 0` },
        ],
      },
      {
        title: 'What is an order worth?',
        text: 'Write orderTotal(order): the price times the quantity of every item, added up.',
        hint: 'Each item adds its own amount to a running total. Check what the total starts as, because that is also the answer for an order without items. Does your function hand the result back?',
        snippet: { file: 'main.js', code: `function orderTotal(order) {\n  // reduce over order.items, starting from 0\n}\n` },
        tests: [
          { id: 'order-total', label: 'order 3 is worth 24', expr: `orderTotal(orders[2]) === 24` },
          { id: 'order-total-empty', label: 'an order without items is worth 0', expr: `orderTotal({ items: [] }) === 0` },
        ],
      },
      {
        title: 'Money per customer',
        text: 'Write spentBy(orders). It returns a Map from each customer name to the total of their paid orders. Leave out customers who have paid nothing.',
        hint: 'The first time you meet a customer, the map has nothing for them yet, so decide what to add to in that case. Skip unpaid orders before you touch the map. You already have a function that works out what one order is worth.',
        snippet: { file: 'main.js', code: `function spentBy(orders) {\n  const totals = new Map();\n  // loop over the paid orders and add each total\n  return totals;\n}\n` },
        tests: [
          { id: 'spent-by', label: 'Ada has paid 40', expr: `spentBy(orders).get('Ada') === 40` },
          { id: 'spent-by-unpaid', label: 'Bo is not in the map', expr: `spentBy(orders).size === 1` },
        ],
      },
      {
        title: 'Boss check: change without breaking',
        text: 'Write markPaid(orders, id). It returns a new array in which that order is paid. The original array and its orders must stay as they were.',
        hint: 'Every order goes into the new array, but only one of them should be a changed copy. If the original changes too, you are editing the order itself. Compare each order with `id` to decide which kind it is.',
        snippet: { file: 'main.js', code: `function markPaid(orders, id) {\n  // map, and spread the one order that changes\n}\n` },
        tests: [
          { id: 'mark-paid', label: 'order 2 is paid in the new array', expr: `markPaid(orders, 2)[1].paid === true && markPaid(orders, 2).length === 3` },
          { id: 'mark-paid-original', label: 'the original order 2 is still unpaid', expr: `(() => { const copy = structuredClone(orders); const next = markPaid(copy, 2); return next !== copy && copy[1].paid === false })()` },
        ],
      },
    ],
  },
  {
    id: 'js-debug',
    title: '08 · JS bugs',
    type: 'code',
    mode: 'plain',
    heading: 'Mission 08 · Bug hunt',
    blurb: 'This code was written in a hurry. Each step has one bug to find and fix in main.js.',
    files: {
      'main.js': `// Step 1: count the words in a text
function countWords(text) {
  return text.split(" ").length;
}

// Step 2: the cheapest price in a list
function cheapest(prices) {
  let lowest = 0;
  for (const price of prices) {
    if (price < lowest) lowest = price;
  }
  return lowest;
}

// Step 3: the three best scores, highest first
function topThree(scores) {
  return scores.sort().slice(0, 3);
}

// Step 4: settings saved as text
function readSettings(text) {
  return JSON.parse(text);
}
`,
    },
    steps: [
      {
        title: 'The extra words',
        text: 'countWords("hello  big   world") says 6. It should say 3, and an empty text has 0 words. Find out what split(" ") really returns, then fix it.',
        hint: 'Log the array you get before its length is taken. What sits between two spaces that are next to each other? Either split on whole runs of spaces or throw away the pieces that are empty.',
        tests: [
          { id: 'words-spaces', label: 'extra spaces are not words', expr: `countWords('  hello  big   world ') === 3` },
          { id: 'words-empty', label: 'an empty text has 0 words', expr: `countWords('') === 0 && countWords('   ') === 0` },
        ],
      },
      {
        title: 'Everything is free',
        text: 'cheapest([5, 3, 9]) gives 0. Follow the value of lowest through the loop. Where does it start, and can any price beat that?',
        hint: '`lowest` begins at a value that no real price can beat. What could it start as, so that the first price always counts?',
        tests: [
          { id: 'cheapest', label: 'the cheapest of 5, 3 and 9 is 3', expr: `cheapest([5, 3, 9]) === 3` },
          { id: 'cheapest-one', label: 'it works for a single price', expr: `cheapest([7]) === 7` },
        ],
      },
      {
        title: 'The wrong winners',
        text: 'topThree([10, 9, 100, 25]) gives the wrong scores in the wrong order, and it also shuffles the list it was given. Fix both problems.',
        hint: 'There are two separate problems. Without instructions, sorting compares numbers as if they were text, so tell it how to compare two scores. Then look for a way to sort a copy and leave the list you were given alone.',
        tests: [
          { id: 'top-three', label: 'the best three are 100, 25 and 10', expr: `topThree([10, 9, 100, 25]).join() === '100,25,10'` },
          { id: 'top-three-original', label: 'the original list keeps its order', expr: `(() => { const s = [10, 9, 100, 25]; topThree(s); return s.join() === '10,9,100,25' })()` },
        ],
      },
      {
        title: 'Boss check: damaged data',
        text: 'readSettings crashes when the saved text is damaged. Return { theme: "light" } when the text is not valid JSON, or when nothing was saved and text is null.',
        hint: 'There are two different cases. Damaged text makes the reading step throw an error, which you can catch. Reading null does not throw at all, so look at what you get back in that case.',
        tests: [
          { id: 'settings-damaged', label: 'damaged text gives the light theme', expr: `readSettings('{oops').theme === 'light'` },
          { id: 'settings-null', label: 'null gives the light theme', expr: `readSettings(null).theme === 'light'` },
          { id: 'settings-good', label: 'good settings still work', expr: `readSettings('{"theme":"dark"}').theme === 'dark'` },
        ],
      },
    ],
  },
  {
    id: 'js-interface',
    title: '09 · JS interface',
    type: 'code',
    mode: 'plain',
    heading: 'Mission 09 · A list people can use',
    blurb: 'Build a small guest list that is safe, handles any number of rows, and works from the keyboard.',
    files: {
      'index.html': `<form id="form" novalidate>
  <label for="guest">Guest name</label>
  <input id="guest" name="guest" aria-describedby="error">
  <button>Add</button>
  <p id="error"></p>
</form>
<p id="status" role="status"></p>
<ul id="guests"></ul>
`,
      'main.js': `let guests = ["Ada", "Bo"];

const form = document.querySelector("#form");
const input = document.querySelector("#guest");
const error = document.querySelector("#error");
const statusLine = document.querySelector("#status");
const list = document.querySelector("#guests");
`,
    },
    steps: [
      {
        title: 'Draw the list safely',
        text: 'Write render(). It fills #guests with one <li> per guest. Each li holds the name and a button with the text Remove and data-index set to its position. Guest names are typed by strangers, so never use innerHTML for them.',
        hint: 'Build each row from real elements: make the row, make its button, then put the name and the button inside the row. Add the name as plain text. Is the finished row attached to `list`?',
        snippet: { file: 'main.js', code: `function render() {\n  list.replaceChildren();\n  guests.forEach((name, index) => {\n    // create the li and its button, then append them\n  });\n}\nrender();\n` },
        tests: [
          { id: 'render-rows', label: 'two guests give two rows with a Remove button', expr: `(() => { guests = ['Ada', 'Bo']; render(); return list.querySelectorAll('li').length === 2 && list.querySelectorAll('li button[data-index]').length === 2 && list.textContent.includes('Ada') })()` },
          { id: 'render-safe', label: 'HTML in a name shows as text', expr: `(() => { guests = ['<i>x</i>']; render(); const ok = list.textContent.includes('<i>x</i>') && !list.querySelector('i'); guests = ['Ada', 'Bo']; render(); return ok })()` },
        ],
      },
      {
        title: 'One listener for every row',
        text: 'Add a single click listener to #guests. When a Remove button is clicked, take that guest out of the array and render again.',
        hint: 'The button carries its position in `data-index`, but values read from the page are always text. Change the `guests` array first, then draw again. What should happen when the click did not land on a button?',
        snippet: { file: 'main.js', code: `list.addEventListener("click", (e) => {\n  const button = e.target.closest("button");\n  // no button? stop. Otherwise remove the guest and render\n});\n` },
        tests: [
          { id: 'remove', label: 'removing Ada leaves only Bo', expr: `(() => { guests = ['Ada', 'Bo']; render(); list.querySelector('button').click(); return guests.join() === 'Bo' && list.children.length === 1 })()` },
          { id: 'remove-miss', label: 'a click next to the button does nothing', expr: `(() => { guests = ['Ada', 'Bo']; render(); list.querySelector('li').click(); return guests.length === 2 })()` },
        ],
      },
      {
        title: 'Check what was typed',
        text: 'Handle the form. A blank name shows "Enter a name" in #error, sets aria-invalid to "true" on the input and moves the focus there. A good name is trimmed, added and drawn, the error is cleared, aria-invalid becomes "false" and the input is emptied.',
        hint: 'Treat it as two paths. Deal with a blank name first and leave the function there, so the rest only runs for a good name. Then go through the task and check that each path sets both the message and `aria-invalid`.',
        snippet: { file: 'main.js', code: `form.addEventListener("submit", (e) => {\n  e.preventDefault();\n  const name = input.value.trim();\n  // blank: show the error and stop. Otherwise add the guest\n});\n` },
        tests: [
          { id: 'form-blank', label: 'a blank name shows an error on the field', expr: `(() => { let focused = false; guests = []; render(); input.value = '   '; input.focus = () => { focused = true }; form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); return error.textContent === 'Enter a name' && input.getAttribute('aria-invalid') === 'true' && focused && guests.length === 0 })()` },
          { id: 'form-good', label: 'a good name is added and the error is cleared', expr: `(() => { guests = []; render(); input.value = '  Cy '; form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); return guests.join() === 'Cy' && list.children.length === 1 && error.textContent === '' && input.getAttribute('aria-invalid') === 'false' && input.value === '' })()` },
        ],
      },
      {
        title: 'Boss check: say what happened',
        text: 'Make render() also write to #status, which screen readers announce. Show "No guests yet" for an empty list, "1 guest" for one, and for example "3 guests" for more.',
        hint: 'There are three cases, and the number of guests decides which one applies. Write the message inside `render`, so that it is right after every change. Check the exact wording for a single guest.',
        tests: [
          { id: 'status-empty', label: 'an empty list says "No guests yet"', expr: `(() => { guests = []; render(); return statusLine.textContent === 'No guests yet' })()` },
          { id: 'status-one', label: 'one guest is "1 guest"', expr: `(() => { guests = ['Ada']; render(); return statusLine.textContent === '1 guest' })()` },
          { id: 'status-many', label: 'three guests are "3 guests"', expr: `(() => { guests = ['A', 'B', 'C']; render(); return statusLine.textContent === '3 guests' })()` },
        ],
      },
    ],
  },
  {
    id: 'js-requests',
    title: '10 · JS requests',
    type: 'code',
    mode: 'plain',
    heading: 'Mission 10 · A server on a bad day',
    blurb: 'Practise with a pretend server that is slow and sometimes fails. No internet needed.',
    files: {
      'index.html': `<p id="message" role="status"></p>\n<button id="retry" hidden>Try again</button>\n`,
      'main.js': `// A pretend server. Set server.broken = true to make it fail.
const server = { broken: false, jobs: ["Web Developer", "Designer"] };

async function fakeFetch(path) {
  await new Promise(resolve => setTimeout(resolve, 30));
  return {
    ok: !server.broken,
    status: server.broken ? 500 : 200,
    json: async () => server.jobs,
  };
}

const message = document.querySelector("#message");
const retry = document.querySelector("#retry");
`,
    },
    steps: [
      {
        title: 'Ask, check, read',
        text: 'Write an async function getJobs(). It awaits fakeFetch("/jobs"), throws an Error with the message "Server error 500" (using the real status) when ok is false, and otherwise returns the parsed jobs.',
        hint: 'A failed reply still arrives like any other, so you have to look at `ok` yourself before you read the data. The number in the message comes from the reply. Reading the data takes time too, so wait for it.',
        snippet: { file: 'main.js', code: `async function getJobs() {\n  const res = await fakeFetch("/jobs");\n  // check res.ok, then return the data\n}\n` },
        tests: [
          { id: 'get-jobs', label: 'returns the two jobs', expr: `(async () => { server.broken = false; return (await getJobs()).length === 2 })()` },
          { id: 'get-jobs-error', label: 'throws "Server error 500" when it fails', expr: `(async () => { server.broken = true; try { await getJobs(); return false } catch (e) { return e.message === 'Server error 500' } finally { server.broken = false } })()` },
        ],
      },
      {
        title: 'Show every state',
        text: 'Write an async function load(). Show "Loading…" in #message first. Then show "2 jobs" (the real number), "No jobs yet" for an empty list, or "Could not load jobs" if it fails.',
        hint: 'You have already written a function that gets the jobs or throws, so use it here and wait for it. When it succeeds there are two possible messages, depending on how many jobs came back. A failure ends up in the catch part.',
        snippet: { file: 'main.js', code: `async function load() {\n  message.textContent = "Loading…";\n  try {\n    // get the jobs and show the right message\n  } catch (err) {\n    // tell the visitor\n  }\n}\n` },
        tests: [
          { id: 'load-ready', label: 'shows Loading…, then 2 jobs', expr: `(async () => { const p = load(); const first = message.textContent; await p; return first === 'Loading…' && message.textContent === '2 jobs' })()` },
          { id: 'load-empty', label: 'an empty list says "No jobs yet"', expr: `(async () => { const jobs = server.jobs; server.jobs = []; await load(); server.jobs = jobs; return message.textContent === 'No jobs yet' })()` },
          { id: 'load-error', label: 'a failure says "Could not load jobs"', expr: `(async () => { server.broken = true; await load(); server.broken = false; return message.textContent === 'Could not load jobs' })()` },
        ],
      },
      {
        title: 'Offer a second chance',
        text: 'Show the #retry button only after a failure, and hide it again while loading. Clicking it calls load().',
        hint: 'Follow the button through one full attempt. It should disappear as soon as loading starts, and come back in only one place. Which part of `load` runs only after a failure?',
        snippet: { file: 'main.js', code: `retry.addEventListener("click", load);\n// now set retry.hidden inside load()\n` },
        tests: [
          { id: 'retry-shown', label: 'the button appears after a failure', expr: `(async () => { server.broken = true; await load(); server.broken = false; return retry.hidden === false })()` },
          { id: 'retry-works', label: 'clicking it loads the jobs and hides it', expr: `(async () => { server.broken = true; await load(); server.broken = false; retry.click(); const hiddenNow = retry.hidden; await new Promise(r => setTimeout(r, 120)); return hiddenNow && retry.hidden && message.textContent === '2 jobs' })()` },
        ],
      },
      {
        title: 'Boss check: together, not in turn',
        text: 'Write an async function loadAll(tasks). Each task is a function that returns a promise. Start them all at once and return an array with each result, or null for each one that failed.',
        hint: 'Log `results` to see its shape. Each entry says whether its task worked, and keeps the value under a different name from the error. Turn every entry into one thing, in the same order, and return the new array.',
        snippet: { file: 'main.js', code: `async function loadAll(tasks) {\n  const results = await Promise.allSettled(tasks.map(task => task()));\n  // turn each result into its value or null\n}\n` },
        tests: [
          { id: 'load-all', label: 'failed tasks become null, in the same order', expr: `(async () => JSON.stringify(await loadAll([async () => 1, async () => { throw new Error('no') }, async () => 3])) === '[1,null,3]')()` },
          { id: 'load-all-together', label: 'all tasks start before the first one ends', expr: `(async () => { const log = []; const t = n => async () => { log.push('start'); await new Promise(r => setTimeout(r, 10)); log.push('end'); return n }; await loadAll([t(1), t(2), t(3)]); return log.slice(0, 3).join() === 'start,start,start' })()` },
        ],
      },
    ],
  },
]
