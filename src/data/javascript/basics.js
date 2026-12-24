// JavaScript lessons: the core skills, rewritten in more depth.
export const conditionalsLoops = {
  id: 'conditionals-loops',
  title: 'Conditionals & loops',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'So far your code runs every line, top to bottom. Real programs decide and repeat: show the discount only to members, send a reminder to every customer. Conditionals make the decisions and loops do the repeating.' },
    { t: 'h', text: 'Deciding with if, else if and else' },
    { t: 'p', text: 'An if statement asks a yes-or-no question. JavaScript checks the conditions from top to bottom, runs the first block whose condition is true, and skips all the rest. The else block is the safety net for when nothing matched.' },
    { t: 'code', lang: 'js', code: `const score = 85;

if (score >= 90) {
  console.log("A grade");
} else if (score >= 75) {
  console.log("B grade");
} else {
  console.log("Keep practicing");
}`, explain: [
      'score >= 90 — 85 is not 90 or more, so this block is skipped',
      'score >= 75 — true, so "B grade" is logged and the chain ends here',
      'else — runs only when every condition above it was false',
    ]},
    { t: 'p', text: 'Order matters. If you checked score >= 75 first, someone with 95 would get a B, because the first match wins. Put the strictest condition at the top.' },
    { t: 'h', text: 'Comparing values' },
    { t: 'code', lang: 'js', code: `5 === 5       // true: same value and same type
5 === "5"     // false: a number is not a string
5 == "5"      // true: == converts types first, which hides bugs
5 !== 3       // true: not equal
7 >= 7        // true: greater than or equal` },
    { t: 'p', text: 'Use === and !== every time. Values from forms and URLs arrive as strings, so a loose == can seem to work today and surprise you next month.' },
    { t: 'h', text: 'Repeating with loops' },
    { t: 'p', text: 'Pick the loop that matches what you know. Use for...of to visit every item in a list, a counting for loop when you need the number itself, and while when you only know the condition for stopping.' },
    { t: 'code', lang: 'js', code: `const topics = ["html", "css", "js"];
for (const topic of topics) {
  console.log(topic.toUpperCase());
}

for (let i = 1; i <= 5; i++) {
  console.log(\`rep \${i}\`);
}

let lives = 3;
while (lives > 0) {
  lives--;
}`, explain: [
      'for (const topic of topics) — topic holds a different item on each pass',
      'let i = 1 — runs once, before the loop starts',
      'i <= 5 — checked before every pass; when it is false the loop ends',
      'i++ — runs after every pass and adds 1 to i',
      'lives-- — moves toward the stopping point; without it the loop never ends',
    ]},
    { t: 'p', text: 'Two keywords change the flow inside a loop. break leaves the loop at once, and continue skips to the next pass.' },
    { t: 'code', lang: 'js', code: `for (const topic of topics) {
  if (topic === "css") continue;   // skip this one
  console.log(topic);              // "html", then "js"
}` },
    { t: 'tip', text: 'Before you run a while loop, find the line that will make its condition false. If you cannot find one, the page will freeze.' },
  ],
  exercise: {
    task: 'FizzBuzz, a classic interview warm-up: log the numbers 1 to 30, but log "Fizz" for multiples of 3, "Buzz" for multiples of 5, and "FizzBuzz" for multiples of both.',
    hint: 'Check the "both" case first (i % 15 === 0). The % operator gives the remainder of a division.',
    starter: `for (let i = 1; i <= 30; i++) {
  // decide what to log for this number
}`,
    tests: [
      { id: 'conditionals-loops-1', label: 'logs exactly 30 lines', expr: `window.__logs.length === 30` },
      { id: 'conditionals-loops-2', label: '1 and 2 are logged as numbers', expr: `window.__logs[0] === '1' && window.__logs[1] === '2'` },
      { id: 'conditionals-loops-3', label: '3 is Fizz and 5 is Buzz', expr: `window.__logs[2] === 'Fizz' && window.__logs[4] === 'Buzz'` },
      { id: 'conditionals-loops-4', label: '15 and 30 are FizzBuzz', expr: `window.__logs[14] === 'FizzBuzz' && window.__logs[29] === 'FizzBuzz'` },
    ],
    solution: `for (let i = 1; i <= 30; i++) {
  if (i % 15 === 0) console.log("FizzBuzz");
  else if (i % 3 === 0) console.log("Fizz");
  else if (i % 5 === 0) console.log("Buzz");
  else console.log(i);
}`,
  },
}

export const arraysObjects = {
  id: 'arrays-objects',
  title: 'Arrays, objects & modern methods',
  minutes: 22,
  blocks: [
    { t: 'p', text: 'Almost all the data you will handle comes in two shapes. An object describes one thing with named properties. An array holds many things in order. Put them together, as an array of objects, and you have the shape of nearly every list you will ever show on a page: products, messages, users.' },
    { t: 'h', text: 'Objects: one thing, many facts' },
    { t: 'code', lang: 'js', code: `const student = {
  name: "Ada",
  xp: 150,
  topics: ["html", "css"],
};

student.name            // "Ada"
student.xp += 25;       // change a property
student.level = 2;      // add a new one
student["name"]         // "Ada" again: useful when the key is in a variable
student.email           // undefined: missing properties do not cause an error` },
    { t: 'p', text: 'Notice that const did not stop us changing xp. const means the variable always points at the same object. The contents of that object can still change.' },
    { t: 'h', text: 'Arrays: many things, in order' },
    { t: 'code', lang: 'js', code: `const topics = ["html", "css", "js"];

topics[0]               // "html": counting starts at 0
topics.length           // 3
topics.at(-1)           // "js": count from the end
topics.push("react");   // add to the end
topics.includes("css")  // true` },
    { t: 'h', text: 'The big three: map, filter, reduce' },
    { t: 'p', text: 'These methods replace most loops you would write by hand. Each one takes a function and calls it once per item. Learn to choose between them by what you want back.' },
    { t: 'list', items: [
      'map gives you a new array of the same length, with each item transformed',
      'filter gives you a new array with only the items that pass a test',
      'reduce boils the whole array down to one value, such as a total',
    ]},
    { t: 'code', lang: 'js', code: `const courses = [
  { title: "HTML", hours: 6, done: true },
  { title: "CSS", hours: 10, done: false },
  { title: "JS", hours: 20, done: false },
];

const titles = courses.map(c => c.title);          // ["HTML", "CSS", "JS"]
const todo = courses.filter(c => !c.done);         // the CSS and JS objects
const total = courses.reduce((sum, c) => sum + c.hours, 0);   // 36`, explain: [
      'c => c.title — called for each course; whatever it returns goes in the new array',
      'c => !c.done — ! means "not", so this keeps courses that are not done',
      '(sum, c) => sum + c.hours — takes the running total and one item, returns the new total',
      ', 0) — the starting value of sum; leave it out and an empty array throws an error',
    ]},
    { t: 'h', text: 'Smaller helpers you will use daily' },
    { t: 'code', lang: 'js', code: `courses.find(c => c.title === "CSS")     // the first match, or undefined
courses.some(c => c.done)                // true: at least one is done
courses.every(c => c.done)               // false: not all of them
titles.join(", ")                        // "HTML, CSS, JS"` },
    { t: 'p', text: 'You can chain these methods, because map and filter both return arrays. Read a chain top to bottom, like a recipe: take the courses, keep the unfinished ones, then take their titles.' },
    { t: 'tip', text: 'map, filter and reduce never change the original array. That habit keeps bugs away now and is required in React later.' },
  ],
  exercise: {
    task: 'Using the courses array, create three variables: unfinished (an array of titles of courses that are not done), hoursLeft (total hours of those courses) and hasBigCourse (true if any course takes more than 15 hours).',
    hint: 'Chain filter then map for the first, filter then reduce for the second, and use some for the third.',
    starter: `const courses = [
  { title: "HTML", hours: 6, done: true },
  { title: "CSS", hours: 10, done: false },
  { title: "JS", hours: 20, done: false },
];

const unfinished = [];
const hoursLeft = 0;
const hasBigCourse = false;`,
    tests: [
      { id: 'arrays-objects-1', label: 'unfinished is ["CSS", "JS"]', expr: `JSON.stringify(unfinished) === '["CSS","JS"]'` },
      { id: 'arrays-objects-2', label: 'hoursLeft is 30', expr: `hoursLeft === 30` },
      { id: 'arrays-objects-3', label: 'hasBigCourse is true', expr: `hasBigCourse === true` },
    ],
    solution: `const courses = [
  { title: "HTML", hours: 6, done: true },
  { title: "CSS", hours: 10, done: false },
  { title: "JS", hours: 20, done: false },
];

const unfinished = courses.filter(c => !c.done).map(c => c.title);
const hoursLeft = courses.filter(c => !c.done).reduce((sum, c) => sum + c.hours, 0);
const hasBigCourse = courses.some(c => c.hours > 15);`,
  },
}

export const dom = {
  id: 'dom',
  title: 'The DOM: reading & changing the page',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'When the browser loads your HTML, it builds a live model of the page in memory: the DOM, or Document Object Model. Every tag becomes an object, nested the same way as your HTML. The screen always shows the current DOM, so when JavaScript changes the model, the page changes straight away.' },
    { t: 'p', text: 'That gives you a simple routine for almost everything: find an element, then read it or change it.' },
    { t: 'h', text: 'Find' },
    { t: 'code', lang: 'js', code: `const title = document.querySelector("h1");         // first match
const cards = document.querySelectorAll(".card");   // every match

for (const card of cards) {
  console.log(card.textContent);
}`, explain: [
      'querySelector("h1") — takes any CSS selector and returns the FIRST match',
      'querySelectorAll(".card") — returns every match, as a list you can loop over',
      'card.textContent — the text inside the element',
    ]},
    { t: 'p', text: 'If nothing matches, querySelector returns null. Using null like an element gives you the most common error a beginner sees: Cannot read properties of null. When you meet it, check the spelling of your selector, then check that your script runs after the HTML. Adding defer to the script tag takes care of the second one.' },
    { t: 'h', text: 'Change' },
    { t: 'code', lang: 'js', code: `title.textContent = "Level 2 unlocked";
title.classList.add("glow");
title.classList.toggle("dark");                    // on if off, off if on

const link = document.querySelector("a");
link.setAttribute("href", "/next");` },
    { t: 'p', text: 'Prefer switching classes to setting title.style.color by hand. The look stays in your CSS file, where the next person will search for it, and JavaScript only decides when it applies.' },
    { t: 'h', text: 'Create and remove' },
    { t: 'code', lang: 'js', code: `const li = document.createElement("li");
li.textContent = "New quest";
document.querySelector("ul").append(li);

li.remove();`, explain: [
      'createElement("li") — builds the element in memory; nothing shows on the page yet',
      '.append(li) — puts it inside the list as the last child, and now it appears',
      'li.remove() — takes it off the page again',
    ]},
    { t: 'tip', text: 'Use textContent for text, not innerHTML. innerHTML reads the string as HTML, so text typed by a stranger could run code on your page. A later lesson shows how.' },
  ],
  exercise: {
    task: 'The page has an h1 and a list. Add " ✅" to the end of the heading, give the list the class "quests", and add a new list item with the text "Learned the DOM".',
    hint: 'Use textContent += for the heading, classList.add for the class, and createElement followed by append for the item.',
    html: `<h1>My quests</h1>
<ul>
  <li>Learned variables</li>
</ul>`,
    starter: `const h1 = document.querySelector("h1");
const list = document.querySelector("ul");

// change the heading, the list and add an item`,
    tests: [
      { id: 'dom-1', label: 'the heading ends with ✅', expr: `document.querySelector('h1').textContent === 'My quests ✅'` },
      { id: 'dom-2', label: 'the list has the class quests', expr: `document.querySelector('ul').classList.contains('quests')` },
      { id: 'dom-3', label: 'the new item is last in the list', expr: `document.querySelectorAll('ul li').length === 2 && document.querySelector('ul li:last-child').textContent.trim() === 'Learned the DOM'` },
    ],
    solution: `const h1 = document.querySelector("h1");
const list = document.querySelector("ul");

h1.textContent += " ✅";
list.classList.add("quests");

const li = document.createElement("li");
li.textContent = "Learned the DOM";
list.append(li);`,
  },
}

export const events = {
  id: 'events',
  title: 'Events: responding to the user',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'A page spends most of its life waiting. When someone clicks, types or submits a form, the browser announces it as an event. You attach a listener that says "when this happens to that element, run this function".' },
    { t: 'h', text: 'Listening for a click' },
    { t: 'code', lang: 'js', code: `const btn = document.querySelector("#counter");
let count = 0;

btn.addEventListener("click", () => {
  count++;
  btn.textContent = \`Clicked \${count} times\`;
});`, explain: [
      'addEventListener — takes the name of the event and the function to run',
      '() => { … } — the listener; it runs later, once per click, not right now',
      'let count = 0 — sits outside the listener, so it survives from click to click',
    ]},
    { t: 'p', text: 'You hand over the function itself. If you write addEventListener("click", save()) with brackets, save runs immediately and the button does nothing. Without the brackets, addEventListener("click", save) waits for the click.' },
    { t: 'h', text: 'The event object' },
    { t: 'p', text: 'The browser passes your listener an object describing what happened. Most people call it e or event. Its target property is the element the event started on.' },
    { t: 'code', lang: 'js', code: `const form = document.querySelector("form");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.querySelector("#name").value;
  console.log(\`Welcome, \${name}\`);
});`, explain: [
      '"submit" — fires for the button and for the Enter key, so listen here, not on the button',
      "e.preventDefault() — stops the browser's own action, which is to reload the page",
      '.value — what is in the field right now, always as a string',
    ]},
    { t: 'h', text: 'Events you will use most' },
    { t: 'list', items: [
      'click works for a mouse, a finger, and the Enter or Space key on a real button',
      'input fires on every change to a field, which suits live search',
      'change fires when a choice is finished, which suits a select or checkbox',
      'keydown tells you which key was pressed, through e.key',
    ]},
    { t: 'code', lang: 'js', code: `document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") console.log("closing the menu");
});` },
    { t: 'tip', text: 'Put click listeners on button elements, not on a div. A button can be reached with Tab and pressed from the keyboard with no extra work from you.' },
  ],
  exercise: {
    task: 'Make the counter work: the +1 button adds one to the number on the page, and the reset button sets it back to 0.',
    hint: 'Keep the count in a let variable outside both listeners, and write it into #out after every change.',
    html: `<button id="inc">+1</button>
<button id="reset">reset</button>
<p id="out">0</p>`,
    starter: `let count = 0;
const out = document.querySelector("#out");

// add one listener for #inc and one for #reset`,
    tests: [
      { id: 'events-1', label: 'two clicks on +1 show 2', expr: `(() => { const b = document.querySelector('#inc'); document.querySelector('#reset').click(); b.click(); b.click(); return document.querySelector('#out').textContent === '2' })()` },
      { id: 'events-2', label: 'reset shows 0', expr: `(() => { document.querySelector('#inc').click(); document.querySelector('#reset').click(); return document.querySelector('#out').textContent === '0' })()` },
      { id: 'events-3', label: 'counting starts again from 1 after a reset', expr: `(() => { document.querySelector('#inc').click(); document.querySelector('#reset').click(); document.querySelector('#inc').click(); return document.querySelector('#out').textContent === '1' })()` },
    ],
    solution: `let count = 0;
const out = document.querySelector("#out");

document.querySelector("#inc").addEventListener("click", () => {
  count++;
  out.textContent = count;
});

document.querySelector("#reset").addEventListener("click", () => {
  count = 0;
  out.textContent = count;
});`,
  },
}
