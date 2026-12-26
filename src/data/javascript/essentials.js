// JavaScript lessons: the first steps, the to-do app, waiting, fetch and modules.
export const variablesTypes = {
  id: 'variables-types',
  title: 'Variables & types',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'Every program works with values: a name, a price, whether someone is logged in. A variable is a name for a value, so you can use it again later. You can try everything in this lesson right now: open DevTools in your browser (F12), click Console and type.' },
    { t: 'h', text: 'Your first variables' },
    { t: 'code', lang: 'js', code: `const name = "Ada";        // text, called a string
let score = 42;            // a number
const isLearning = true;   // a boolean: true or false

score = 43;                // fine, let allows a new value
name = "Grace";            // error: Assignment to constant variable`, explain: [
      'const name = "Ada" — makes a variable that always keeps this value; text goes in quotes',
      'let score = 42 — makes a variable that may get a new value later; numbers have no quotes',
      'score = 43 — gives it a new value; no let this time, because the variable already exists',
      'name = "Grace" — not allowed, because name was made with const',
    ]},
    { t: 'p', text: 'Use const unless you know that the value has to change. Then anyone who reads your code can trust that a const stays the same. You will also see var in old code and old tutorials. It has confusing rules, so do not write it yourself.' },
    { t: 'h', text: 'Values have a type' },
    { t: 'p', text: 'The type decides what you can do with a value. This matters early, because "5" and 5 look alike and behave differently.' },
    { t: 'code', lang: 'js', code: `5 + 5            // 10
"5" + 5          // "55"
Number("5") + 5  // 10

typeof "5"       // "string"
typeof 5         // "number"
typeof true      // "boolean"`, explain: [
      '"5" + 5 — with text on one side, + joins the two instead of adding them',
      'Number("5") — turns the text into a number first',
      'typeof — tells you the type of any value, which is the first thing to check when a sum looks strange',
    ]},
    { t: 'p', text: 'Everything a visitor types into a form arrives as text, even in a number field. Sooner or later a total of "2050" instead of 70 happens to everyone, and now you know why.' },
    { t: 'h', text: 'Two kinds of empty' },
    { t: 'code', lang: 'js', code: `let next;               // undefined: no value yet
const winner = null;    // null: empty on purpose` },
    { t: 'p', text: 'undefined is what JavaScript gives you when there is no value. null is what a person writes to say "nothing here". If you see undefined on your page, you probably misspelled a name or forgot to set a value.' },
    { t: 'h', text: 'Putting values into text' },
    { t: 'code', lang: 'js', code: `const course = "JavaScript";
const lessons = 42;

console.log(\`\${course} has \${lessons} lessons\`);
console.log(\`Half of that is \${lessons / 2}\`);`, explain: [
      '`…` — backticks, usually next to the 1 key; normal quotes would print the ${…} as it is',
      '${course} — drops the value into the text; any calculation works in there too',
      'console.log(…) — prints to the console, and is the quickest way to see what your code is doing',
    ]},
    { t: 'h', text: 'Good names' },
    { t: 'p', text: 'JavaScript names start with a small letter, and each new word gets a capital: daysPracticed, not days_practiced or dp. Capital letters count, so score and Score are two different variables. Booleans read best as a question: isLearning, hasPaid.' },
    { t: 'tip', text: 'Read error messages from the start of the line. "name is not defined" means that no variable has that name, and a typo is the usual reason.' },
  ],
  exercise: {
    task: 'Make a const called myName, a const called goal and a let called daysPracticed, which is a number. Then add 1 to daysPracticed and log one sentence that contains all three.',
    hint: 'To add 1, give daysPracticed a new value made from the old one. Use backticks and ${…} for the sentence, and log it last.',
    starter: `// your name, your goal and the days you have practiced so far


// one more day


// a sentence with all three
`,
    tests: [
      { id: 'variables-types-2', label: 'daysPracticed is a number', expr: `typeof daysPracticed === 'number' && !Number.isNaN(daysPracticed)` },
      { id: 'variables-types-3', label: 'myName and goal are text', expr: `[myName, goal].every(v => typeof v === 'string' && v.length > 0)` },
      { id: 'variables-types-1', label: 'one logged sentence has your name, goal and the new number of days', expr: `[myName, goal, daysPracticed].every(v => String(v).length > 0) && window.__logs.some(l => l.includes(myName) && l.includes(goal) && l.includes(String(daysPracticed)))` },
      { id: 'variables-types-4', label: 'myName and goal cannot be changed, and daysPracticed can', expr: `(() => { const locked = (code) => { try { (0, eval)(code); return false } catch (e) { return e instanceof TypeError } }; return locked('myName = myName') && locked('goal = goal') && !locked('daysPracticed = daysPracticed') })()` },
    ],
    solution: `const myName = "Sam";
const goal = "frontend developer";
let daysPracticed = 3;

daysPracticed = daysPracticed + 1;

console.log(\`\${myName} has practiced \${daysPracticed} days to become a \${goal}\`);`,
  },
}

export const functions = {
  id: 'functions',
  title: 'Functions & arrow functions',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Imagine a shop that works out the price with tax in five places. When the tax changes, you have to find all five. A function puts the steps in one place and gives them a name. You then use the name wherever you need the result.' },
    { t: 'h', text: 'Making one and using it' },
    { t: 'code', lang: 'js', code: `function withTax(price) {
  const tax = price * 0.2;
  return price + tax;
}

const total = withTax(50);
console.log(total);         // 60
console.log(withTax(10));   // 12`, explain: [
      'function withTax(price) — makes the function; price is a parameter, a name for the value it will receive',
      'const tax — exists only inside the function, so it cannot clash with anything outside',
      'return price + tax — hands this value back and ends the function',
      'withTax(50) — calls the function; the brackets are what make it run',
    ]},
    { t: 'p', text: 'Writing a function does nothing yet. The code inside runs each time you call it, with the value that you pass in.' },
    { t: 'h', text: 'return is not console.log' },
    { t: 'p', text: 'console.log shows a value to you. return gives it to the rest of your program. A function that only logs gives back undefined, so you cannot calculate with its result.' },
    { t: 'code', lang: 'js', code: `function add(a, b) {
  console.log(a + b);
}
const sum = add(2, 3);   // prints 5
sum * 2;                 // NaN, because sum is undefined` },
    { t: 'p', text: 'NaN means "not a number". When you see it, look for a missing return first.' },
    { t: 'h', text: 'Arrow functions' },
    { t: 'code', lang: 'js', code: `const withTax = (price) => price * 1.2;

const label = (name, price) => {
  const total = withTax(price);
  return \`\${name}: $\${total}\`;
};`, explain: [
      '(price) => price * 1.2 — takes price and gives back the result; without braces there is no need to write return',
      'const label = … — the function is a value, so it is stored in a variable like any other',
      '=> { … } — several lines need braces, and then you have to write return yourself',
    ]},
    { t: 'p', text: 'Both forms do the same job here. Arrow functions are common in modern code, most of all for short functions. You will see the older form in every codebase too, so learn to read both.' },
    { t: 'h', text: 'Default values' },
    { t: 'code', lang: 'js', code: `const power = (base, exp = 2) => base ** exp;
power(3);       // 9
power(2, 10);   // 1024`, explain: [
      'exp = 2 — used when the caller leaves this value out',
      'base ** exp — "to the power of", so 2 ** 10 is 1024',
    ]},
    { t: 'h', text: 'Functions as values' },
    { t: 'p', text: 'You can pass a function into another function. It is then called a callback, because the other function calls it back when it needs to.' },
    { t: 'code', lang: 'js', code: `const sayHi = () => console.log("Hi!");
setTimeout(sayHi, 1000);     // one second later: Hi!
setTimeout(sayHi(), 1000);   // wrong: says hi now, and nothing later` },
    { t: 'p', text: 'Look at the brackets. sayHi is the function itself, and sayHi() runs it on the spot. Clicks, timers and lists all work with callbacks, so this small difference will come up again and again.' },
    { t: 'tip', text: 'Name a function after what it does, starting with a verb: calculateXP, showMenu, isValid. If you need the word "and" in the name, it is probably two functions.' },
  ],
  exercise: {
    task: 'Write two functions. calculateXP(lessons, bonus) gives back 25 points per lesson plus the bonus, and the bonus is 0 when it is left out. xpMessage(name, lessons) uses calculateXP and gives back a sentence such as "Ada earned 100 XP".',
    hint: 'A default value goes in the brackets, after the name and an equals sign. Give the sentence back with return, not with console.log.',
    starter: `const calculateXP = (lessons) => 0;

const xpMessage = (name, lessons) => "";

console.log(xpMessage("Ada", 4));   // should be: Ada earned 100 XP
`,
    tests: [
      { id: 'functions-1', label: 'calculateXP(4) is 100', expr: `calculateXP(4)`, equals: 100 },
      { id: 'functions-2', label: 'calculateXP(4, 50) is 150', expr: `calculateXP(4, 50)`, equals: 150 },
      { id: 'functions-3', label: 'xpMessage("Ada", 4) is "Ada earned 100 XP"', expr: `xpMessage("Ada", 4)`, equals: 'Ada earned 100 XP' },
      { id: 'functions-4', label: 'xpMessage works for other people too', expr: `xpMessage("Lin", 2)`, equals: 'Lin earned 50 XP' },
    ],
    solution: `const calculateXP = (lessons, bonus = 0) => lessons * 25 + bonus;

const xpMessage = (name, lessons) => \`\${name} earned \${calculateXP(lessons)} XP\`;

console.log(xpMessage("Ada", 4));   // Ada earned 100 XP`,
  },
}

export const stringsNumbers = {
  id: 'strings-numbers',
  title: 'Working with strings & numbers',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'People type names with extra spaces, emails with capital letters and prices with a comma. A large part of everyday programming is tidying up text and showing numbers properly. JavaScript has a small tool for each job, and these are the ones you will use most.' },
    { t: 'h', text: 'Tidying text' },
    { t: 'code', lang: 'js', code: `const typed = "  Ada@Example.com ";

const email = typed.trim().toLowerCase();
email;                    // "ada@example.com"
email.length;             // 15
email.includes("@");      // true
email.endsWith(".com");   // true`, explain: [
      '.trim() — removes the spaces at both ends',
      '.toLowerCase() — makes every letter small; the dot after trim() means "now do this with the result"',
      '.length — the number of characters; it is a value and not a function, so it has no brackets',
      '.includes("@") — is this text somewhere inside? True or false',
    ]},
    { t: 'p', text: 'Text never changes in place. Every one of these gives you a new string and leaves the old one as it was.' },
    { t: 'code', lang: 'js', code: `let city = "paris";
city.toUpperCase();          // makes "PARIS", and nobody keeps it
city;                        // "paris"
city = city.toUpperCase();   // now it is kept` },
    { t: 'h', text: 'Taking text apart' },
    { t: 'p', text: 'Characters are numbered from 0, not from 1. So the first letter is at position 0.' },
    { t: 'code', lang: 'js', code: `const name = "Ada Lovelace";

name[0];                          // "A"
name.at(-1);                      // "e"
name.slice(0, 3);                 // "Ada"
name.split(" ");                  // ["Ada", "Lovelace"]
["Ada", "Lovelace"].join("-");    // "Ada-Lovelace"
name.replaceAll("a", "4");        // "Ad4 Lovel4ce"`, explain: [
      'name.at(-1) — counts from the end, so -1 is the last character',
      '.slice(0, 3) — from position 0 up to, but not including, position 3',
      '.split(" ") — cuts the text at every space and gives you a list of the parts',
      '.join("-") — the opposite: glues a list into one text, with this between the parts',
      '.replaceAll("a", "4") — every small a; plain replace changes only the first one',
    ]},
    { t: 'h', text: 'Rounding and formatting numbers' },
    { t: 'code', lang: 'js', code: `Math.round(4.5);        // 5
Math.floor(4.9);        // 4, always down
Math.ceil(4.1);         // 5, always up
Math.max(3, 7, 2);      // 7

(49.956).toFixed(2);            // "49.96", and this is text
(1234567).toLocaleString("en"); // "1,234,567"`, explain: [
      '.toFixed(2) — two decimals for showing a price; the result is text, so format last and calculate first',
      '.toLocaleString("en") — writes a number the way readers of a language expect',
    ]},
    { t: 'h', text: 'From text to number' },
    { t: 'code', lang: 'js', code: `Number("42");             // 42
Number("42 apples");      // NaN, not a number
parseFloat("3.14 km");    // 3.14
Number.isNaN(Number("hello"));   // true`, explain: [
      'Number(…) — strict: the whole text has to be a number',
      'parseFloat(…) — reads as far as it can and ignores the rest',
      'Number.isNaN(…) — the way to check, because NaN is not even equal to itself',
    ]},
    { t: 'p', text: 'One surprise to know about: 0.1 + 0.2 gives 0.30000000000000004. Computers store decimals in a way that cannot hold every value exactly. For money, count in cents and divide by 100 only when you show the price.' },
    { t: 'h', text: 'Random numbers' },
    { t: 'code', lang: 'js', code: `const dice = Math.floor(Math.random() * 6) + 1;`, explain: [
      'Math.random() — a decimal from 0 up to, but not including, 1',
      '* 6 — now it is from 0 up to just below 6',
      'Math.floor(…) + 1 — cut off the decimals to get 0 to 5, then add 1 to get 1 to 6',
    ]},
    { t: 'tip', text: 'Nobody knows all of these by heart. Search for "MDN string" and keep that page open. Looking things up is a normal part of the job.' },
  ],
  exercise: {
    task: 'Write initials(fullName), which turns "ada lovelace" into "A.L.", also when there are extra spaces. Then write formatPrice(cents), which turns 129950 into "$1299.50".',
    hint: 'For the initials: trim, split at the spaces, then loop over the parts and add each first letter and a dot to a text that starts out empty. Splitting at /\\s+/ treats several spaces as one. For the price, calculate first and format last.',
    starter: `const initials = (fullName) => {
  const parts = fullName.split(" ");
  return "";
};

const formatPrice = (cents) => "";

console.log(initials("ada lovelace"), formatPrice(129950));
`,
    tests: [
      { id: 'strings-numbers-1', label: '"ada lovelace" gives "A.L."', expr: `initials("ada lovelace")`, equals: 'A.L.' },
      { id: 'strings-numbers-2', label: 'extra spaces do not matter', expr: `initials("  grace   brewster hopper ")`, equals: 'G.B.H.' },
      { id: 'strings-numbers-3', label: 'formatPrice(129950) is "$1299.50"', expr: `formatPrice(129950)`, equals: '$1299.50' },
      { id: 'strings-numbers-4', label: 'formatPrice(5) is "$0.05"', expr: `formatPrice(5)`, equals: '$0.05' },
    ],
    solution: `const initials = (fullName) => {
  const parts = fullName.trim().split(/\\s+/);
  let result = "";
  for (const part of parts) {
    result = result + part[0].toUpperCase() + ".";
  }
  return result;
};

const formatPrice = (cents) => \`$\${(cents / 100).toFixed(2)}\`;

console.log(initials("ada lovelace"), formatPrice(129950));`,
  },
}

const todoHtml = `<h1>My tasks</h1>
<form id="form">
  <label for="input">New task</label>
  <input id="input" autocomplete="off">
  <button>Add</button>
</form>
<ul id="list"></ul>
<p id="left"></p>`

const todoApp = `let todos = JSON.parse(localStorage.getItem("todos")) ?? [];

const form = document.querySelector("#form");
const input = document.querySelector("#input");
const list = document.querySelector("#list");

function save() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function render() {
  list.replaceChildren();
  for (const todo of todos) {
    const li = document.createElement("li");
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = todo.done;
    box.addEventListener("change", () => {
      todo.done = box.checked;
      save();
      render();
    });
    label.append(box, " ", todo.text);
    li.append(label);
    list.append(li);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  input.value = "";
  save();
  render();
});

render();
`

const todoSolution = todoApp
  .replace('const list = document.querySelector("#list");\n', 'const list = document.querySelector("#list");\nconst left = document.querySelector("#left");\n')
  .replace(`    li.append(label);
    list.append(li);
  }
`, `    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", \`Delete \${todo.text}\`);
    remove.addEventListener("click", () => {
      todos = todos.filter(t => t !== todo);
      save();
      render();
    });

    li.append(label, " ", remove);
    list.append(li);
  }
  left.textContent = \`\${todos.filter(t => !t.done).length} left\`;
`)

// the finished app is also what the browser test lesson tests
export const todoFiles = { 'index.html': todoHtml, 'main.js': todoSolution }

export const todoProject = {
  id: 'todo-project',
  title: 'Mini-project: to-do list',
  minutes: 35,
  blocks: [
    { t: 'p', text: 'Now you put it all together in your first complete app: a task list that you can add to, tick off and close, and that is still there tomorrow. It is small, but bigger apps are built in the same way.' },
    { t: 'h', text: 'The plan' },
    { t: 'p', text: 'Beginners often change the page directly: add an item here, cross one out there. Soon the page and the data tell different stories. This app has one rule that prevents it.' },
    { t: 'list', items: [
      'The todos array is the truth. Every change happens there first',
      'save() writes the array to the browser',
      'render() clears the list and draws it again from the array',
    ]},
    { t: 'p', text: 'So every event does the same three things: change the array, save, render.' },
    { t: 'h', text: 'Loading and saving' },
    { t: 'code', file: 'main.js', code: `let todos = JSON.parse(localStorage.getItem("todos")) ?? [];

function save() {
  localStorage.setItem("todos", JSON.stringify(todos));
}`, explain: [
      'localStorage — a small store in the browser that survives closing the tab; it can only hold text',
      'JSON.stringify(todos) — turns the array into text, so it can be stored',
      'JSON.parse(…) — turns the text back into an array',
      '?? [] — on the first visit there is nothing saved and you get null, so start with an empty list',
    ]},
    { t: 'h', text: 'Drawing the list' },
    { t: 'code', file: 'main.js', code: `function render() {
  list.replaceChildren();
  for (const todo of todos) {
    const li = document.createElement("li");
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = todo.done;
    box.addEventListener("change", () => {
      todo.done = box.checked;
      save();
      render();
    });
    label.append(box, " ", todo.text);
    li.append(label);
    list.append(li);
  }
}`, explain: [
      'list.replaceChildren() — with nothing in the brackets, it empties the list',
      'for (const todo of todos) — every turn of the loop has its own todo, and the listener below remembers it',
      'box.checked = todo.done — the page shows what the data says, never the other way round',
      'label.append(box, " ", todo.text) — inside the label, so clicking the text ticks the box too',
    ]},
    { t: 'p', text: 'A real checkbox also works with the keyboard, and a screen reader announces it. You get both for free by choosing the right element.' },
    { t: 'h', text: 'Adding a task' },
    { t: 'code', file: 'main.js', code: `form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  input.value = "";
  save();
  render();
});

render();`, explain: [
      '"submit" — happens for a click on Add and for the Enter key, so one listener covers both',
      'event.preventDefault() — stops the browser from reloading the page, which is what forms normally do',
      'if (!text) return — an empty task is ignored',
      '{ text, done: false } — short for { text: text, done: false }',
      'render() — the last line draws the saved tasks when the page opens',
    ]},
    { t: 'h', text: 'When something does not work' },
    { t: 'p', text: 'Ask which of the three steps failed. Log todos after your change: is the array right? Open DevTools, Application, Local storage: was it saved? If both are fine, the problem is in render(). Splitting a problem like this is quicker than staring at the whole file.' },
    { t: 'tip', text: 'React, the most used library in this field, is built on this same idea: change the data, and let the page be drawn from it. You will feel at home there.' },
  ],
  exercise: {
    task: 'The app from this lesson is in the editor. Add two things. Every task gets a Delete button, and its accessible name says which task it deletes, such as "Delete Buy milk". Under the list, the paragraph with the id left says how many tasks are still open, such as "2 left".',
    hint: 'Both belong in render(). For deleting, give todos a new array without this task, then save and draw again. aria-label sets the accessible name, and filter helps with counting.',
    mode: 'program',
    html: todoHtml,
    starter: todoApp,
    tests: [
      { id: 'todo-project-1', label: 'tasks can be added, and empty ones are ignored', expr: `(async () => { await $.fill('New task', 'Buy milk'); await $.click('Add'); await $.fill('New task', '   '); await $.click('Add'); return $.all('#list li').length === 1 && $.sees('Buy milk') })()` },
      { id: 'todo-project-2', label: 'each task has its own Delete button, named after the task', expr: `(async () => { for (const t of ['Milk', 'Bread']) { await $.fill('New task', t); await $.click('Add') } return !!$.button('Delete Milk') && !!$.button('Delete Bread') })()` },
      { id: 'todo-project-3', label: 'Delete removes that task and keeps the others', expr: `(async () => { for (const t of ['Milk', 'Bread', 'Eggs']) { await $.fill('New task', t); await $.click('Add') } await $.click('Delete Bread'); const items = $.all('#list li'); return items.length === 2 && items[0].textContent.includes('Milk') && items[1].textContent.includes('Eggs') })()` },
      { id: 'todo-project-4', label: 'the number of open tasks is right after adding, ticking and deleting', expr: `(async () => { const left = () => $.one('#left').textContent.trim(); const start = left(); for (const t of ['Milk', 'Bread', 'Eggs']) { await $.fill('New task', t); await $.click('Add') } const three = left(); await $.click($.all('#list input')[0]); const two = left(); await $.click('Delete Bread'); return [start, three, two, left()].join() === '0 left,3 left,2 left,1 left' })()` },
      { id: 'todo-project-5', label: 'everything is still right after a reload', expr: `(async () => { for (const t of ['Milk', 'Bread', 'Eggs']) { await $.fill('New task', t); await $.click('Add') } await $.click('Delete Milk'); await $.click($.all('#list input')[1]); await $.reload(); const boxes = $.all('#list input'); return boxes.length === 2 && !boxes[0].checked && boxes[1].checked && $.one('#left').textContent.trim() === '1 left' })()` },
    ],
    solution: todoSolution,
  },
}

export const asyncAwait = {
  id: 'async-await',
  title: 'Promises & async/await',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Loading data from a server takes time. If JavaScript stood still until the answer arrived, the whole page would freeze: no scrolling, no clicks. So it starts the slow job, carries on with other work and comes back when the answer is there. This lesson shows how to write code that waits without freezing anything.' },
    { t: 'h', text: 'A promise is a receipt' },
    { t: 'p', text: 'You order at a food truck and get a number. The number is not your lunch, but it stands for the lunch that is coming. A promise is that number. It is in one of three states:' },
    { t: 'list', items: [
      'pending: still waiting',
      'fulfilled: it worked, and here is the value',
      'rejected: it failed, and here is the error',
    ]},
    { t: 'code', lang: 'js', code: `const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const order = wait(1000);
console.log(order);   // Promise { <pending> }`, explain: [
      'new Promise(resolve => …) — makes a promise by hand; calling resolve says "done"',
      'setTimeout(resolve, ms) — calls resolve after this many milliseconds, and 1000 is one second',
      'console.log(order) — you hold the receipt here, not the result',
    ]},
    { t: 'p', text: 'You will rarely make promises yourself. You mostly receive them, from fetch and many other functions.' },
    { t: 'h', text: 'await: wait for the value' },
    { t: 'code', lang: 'js', code: `async function countdown() {
  console.log("3");
  await wait(1000);
  console.log("2");
  await wait(1000);
  console.log("1, go!");
}

countdown();
console.log("hi");`, explain: [
      'async function — allows await inside; it also means that the function always gives back a promise',
      'await wait(1000) — pauses this function until the promise is done, while the page keeps working',
      'console.log("hi") — runs right after "3", because countdown pauses and the code after the call carries on',
    ]},
    { t: 'p', text: 'So the console shows 3, hi, 2 and then 1, go! Say it out loud once: await pauses the function it is in, and nothing else.' },
    { t: 'h', text: 'The mistake everyone makes' },
    { t: 'code', lang: 'js', code: `async function getScore() {
  await wait(500);
  return 42;
}

const wrong = getScore();         // a promise, not 42
const score = await getScore();   // 42`, explain: [
      'getScore() — an async function hands you a promise, whatever it returns inside',
      'await getScore() — this gives you the value; it needs to be in an async function, or at the top of a module',
    ]},
    { t: 'p', text: 'If your page shows [object Promise], an await is missing.' },
    { t: 'h', text: 'When it fails' },
    { t: 'code', lang: 'js', code: `async function show() {
  try {
    const score = await getScore();
    console.log("Your score:", score);
  } catch (error) {
    console.log("Could not load your score");
  } finally {
    console.log("Finished");
  }
}`, explain: [
      'try { … } — the part that might fail',
      'catch (error) — if an awaited promise is rejected, the code jumps here, just as with a normal error',
      'finally — runs either way, which is a good place to hide a loading message',
    ]},
    { t: 'p', text: 'You will also meet the older style, getScore().then(score => …).catch(error => …). It does the same thing with callbacks. await is easier to read, so prefer it in new code.' },
    { t: 'tip', text: 'Waiting for one thing after another adds up: three times one second is three seconds. When the jobs do not need each other, they can run side by side. A later lesson, on parallel requests, shows how.' },
  ],
  exercise: {
    task: 'Write load(job). It logs "loading...", waits for job(), which gives back a promise, and then logs "done: " followed by the result. If the job fails, it logs "failed: " and the message of the error. In both cases it logs "finished" at the end.',
    hint: 'job is a function that you receive, so call it and wait for what it gives back. Three blocks do the rest: one for the attempt, one for the failure and one that always runs.',
    starter: `const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function load(job) {
  console.log("loading...");
}

// try it with a job that works
load(async () => {
  await wait(1000);
  return "3 messages";
});
`,
    tests: [
      { id: 'async-await-1', label: 'loading... appears first, then the result, then finished', expr: `(async () => { const from = window.__logs.length; await load(async () => { await wait(50); return 'cake' }); return window.__logs.slice(from).filter(l => !l.includes('3 messages')).join('|').startsWith('loading...|done: cake|finished') })()` },
      { id: 'async-await-2', label: 'it really waits for the job', expr: `(async () => { let ready; const from = window.__logs.length; const running = load(() => new Promise(r => { ready = r })); await wait(150); const early = window.__logs.slice(from).some(l => l === 'done: tea' || l === 'done: undefined'); ready('tea'); await running; return !early && window.__logs.slice(from).includes('done: tea') })()` },
      { id: 'async-await-3', label: 'a job that fails is logged as failed, with its message', expr: `(async () => { const from = window.__logs.length; await load(async () => { throw new Error('no internet') }); const l = window.__logs.slice(from); return l.includes('failed: no internet') && l.includes('finished') && l.indexOf('finished') > l.indexOf('failed: no internet') })()` },
    ],
    solution: `const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function load(job) {
  console.log("loading...");
  try {
    const result = await job();
    console.log(\`done: \${result}\`);
  } catch (error) {
    console.log(\`failed: \${error.message}\`);
  } finally {
    console.log("finished");
  }
}

// try it with a job that works
load(async () => {
  await wait(1000);
  return "3 messages";
});`,
  },
}

export const fetchApi = {
  id: 'fetch-api',
  title: 'fetch: talking to APIs',
  minutes: 25,
  blocks: [
    { t: 'p', text: 'The weather on your phone, the posts in your feed and the price of a flight all come from a server somewhere. An API is an address that answers with data instead of a page. With fetch, your own page can ask for that data and show it.' },
    { t: 'h', text: 'Look at the data first' },
    { t: 'p', text: 'Open api.github.com/users/torvalds in a new tab. You see text like this, called JSON:' },
    { t: 'code', lang: 'json', code: `{
  "login": "torvalds",
  "name": "Linus Torvalds",
  "public_repos": 8,
  "location": "Portland, OR"
}` },
    { t: 'p', text: 'It looks like a JavaScript object, and one line of code will turn it into one. Before you write any code for a new API, look at an answer like this. You need to know the names of the fields.' },
    { t: 'h', text: 'Ask for it in code' },
    { t: 'code', lang: 'js', code: `async function getUser(username) {
  const res = await fetch(\`https://api.github.com/users/\${username}\`);
  if (!res.ok) throw new Error(\`The server answered with \${res.status}\`);
  return res.json();
}

const user = await getUser("torvalds");
console.log(user.name, user.public_repos);`, explain: [
      'await fetch(…) — sends the request and waits for the start of the answer',
      'res — the response: a status and a body, not the data yet',
      'res.ok — true when the status is between 200 and 299, which means that it worked',
      'res.json() — reads the body and turns the JSON into an object; it takes time too, so it gives a promise',
      'return res.json() — the caller waits for it with the await in front of getUser',
    ]},
    { t: 'h', text: 'Two ways to fail' },
    { t: 'p', text: 'This is the part most tutorials leave out. A request can go wrong in two ways, and fetch treats them differently.' },
    { t: 'list', items: [
      'No answer at all: you are offline or the address is wrong. fetch rejects, so your code jumps to catch',
      'An answer that says no: 404 for not found, 500 for a broken server. For fetch this is a success, because there was an answer. Only res.ok tells you',
    ]},
    { t: 'p', text: 'If you skip the check of res.ok, your code tries to use an error page as data. The message you then get, such as "Cannot read properties of undefined", points to the wrong place.' },
    { t: 'h', text: 'Show it on the page' },
    { t: 'code', lang: 'js', code: `const box = document.querySelector("#result");

async function show(username) {
  box.textContent = "Loading…";
  try {
    const user = await getUser(username);
    box.textContent = \`\${user.name} has \${user.public_repos} projects\`;
  } catch (error) {
    console.error(error);
    box.textContent = "Could not load this person. Please try again.";
  }
}`, explain: [
      '"Loading…" — say at once that something is happening',
      'console.error(error) — the details, for you',
      'textContent = "Could not load…" — plain words for the visitor, who cannot do anything with "404"',
    ]},
    { t: 'p', text: 'Note the split. getUser gets the data and knows nothing about the page. show deals with the page and knows nothing about addresses. You can change or test one without touching the other.' },
    { t: 'h', text: 'Addresses with what someone typed' },
    { t: 'code', lang: 'js', code: `fetch(\`https://example.com/search?q=\${encodeURIComponent(text)}\`);` },
    { t: 'p', text: 'A space, a & or a # has a meaning in an address. encodeURIComponent turns them into safe codes, so a search for "salt & pepper" works. Use it for everything that people type.' },
    { t: 'h', text: 'Watch it happen' },
    { t: 'p', text: 'Open DevTools, click Network and run your code. Every request is listed with its address, status and answer. When a request fails, look here first: is the address right, what is the status, what does the answer say?' },
    { t: 'list', items: [
      'APIs to practice with, free and without a key: pokeapi.co, api.github.com and dummyjson.com',
      'A message about CORS means that the server does not allow requests from other sites. You cannot fix that in your page, so choose another API or ask through a server of your own',
      'Never put a secret key in browser code. Everyone who visits the page can read it',
    ]},
    { t: 'tip', text: 'Log the whole object once with console.log(data) and click through it in the console. That is quicker and safer than guessing the names of the fields.' },
  ],
  exercise: {
    task: 'Finish this Pokémon search. getPokemon(name) asks https://pokeapi.co/api/v2/pokemon/ followed by the name, and throws an error when the answer is not ok. show(name) writes "pikachu weighs 6 kg and can use static" into #result, with the first ability. If anything goes wrong, it writes "Could not find" and the name. The API gives the weight in tenths of a kilogram.',
    hint: 'Log the whole object first and look for the weight and the abilities. The name of an ability is two levels deep. Put the part that can fail in a try block.',
    mode: 'program',
    server: {
      'https://pokeapi.co/api/v2/pokemon/pikachu': { id: 25, name: 'pikachu', height: 4, weight: 60, abilities: [{ ability: { name: 'static' }, is_hidden: false, slot: 1 }, { ability: { name: 'lightning-rod' }, is_hidden: true, slot: 3 }], types: [{ slot: 1, type: { name: 'electric' } }] },
      'https://pokeapi.co/api/v2/pokemon/snorlax': { id: 143, name: 'snorlax', height: 21, weight: 4600, abilities: [{ ability: { name: 'immunity' }, is_hidden: false, slot: 1 }, { ability: { name: 'thick-fat' }, is_hidden: false, slot: 2 }], types: [{ slot: 1, type: { name: 'normal' } }] },
      'https://pokeapi.co/api/v2/pokemon/gengar': { id: 94, name: 'gengar', height: 15, weight: 405, abilities: [{ ability: { name: 'cursed-body' }, is_hidden: false, slot: 1 }], types: [{ slot: 1, type: { name: 'ghost' } }, { slot: 2, type: { name: 'poison' } }] },
      'https://pokeapi.co/api/v2/pokemon/missingno': 500,
    },
    html: `<form id="search">
  <label for="name">Pokémon</label>
  <input id="name" value="pikachu" autocomplete="off">
  <button>Search</button>
</form>
<p id="result" role="status"></p>`,
    starter: `// While you practice, this page answers for pokeapi.co itself, so it works
// without internet. It knows pikachu, snorlax and gengar.
const form = document.querySelector("#search");
const input = document.querySelector("#name");
const result = document.querySelector("#result");

async function getPokemon(name) {
  // ask the API, check the answer, give back the data
}

async function show(name) {
  result.textContent = "Loading…";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  show(input.value.trim().toLowerCase());
});
`,
    tests: [
      { id: 'fetch-api-1', label: 'searching for pikachu shows its weight and first ability', expr: `(async () => { await $.fill('Pokémon', 'pikachu'); await $.click('Search'); return $.sees('pikachu weighs 6 kg and can use static') })()` },
      { id: 'fetch-api-2', label: 'it works for snorlax too', expr: `(async () => { await $.fill('Pokémon', 'Snorlax'); await $.click('Search'); return $.sees('snorlax weighs 460 kg and can use immunity') })()` },
      { id: 'fetch-api-3', label: 'a name that does not exist gives a clear message', expr: `(async () => { await $.fill('Pokémon', 'pikachoo'); await $.click('Search'); return $.sees('Could not find pikachoo') })()` },
      { id: 'fetch-api-4', label: 'a broken server and no internet give the message too', expr: `(async () => { await $.fill('Pokémon', 'missingno'); await $.click('Search'); if (!await $.sees('Could not find missingno')) return false; $.offline = true; await $.fill('Pokémon', 'gengar'); await $.click('Search'); return $.sees('Could not find gengar') })()` },
    ],
    solution: `// While you practice, this page answers for pokeapi.co itself, so it works
// without internet. It knows pikachu, snorlax and gengar.
const form = document.querySelector("#search");
const input = document.querySelector("#name");
const result = document.querySelector("#result");

async function getPokemon(name) {
  const address = "https://pokeapi.co/api/v2/pokemon/";
  const res = await fetch(address + encodeURIComponent(name));
  if (!res.ok) throw new Error(\`The server answered with \${res.status}\`);
  return res.json();
}

async function show(name) {
  result.textContent = "Loading…";
  try {
    const pokemon = await getPokemon(name);
    const ability = pokemon.abilities[0].ability.name;
    result.textContent =
      \`\${pokemon.name} weighs \${pokemon.weight / 10} kg and can use \${ability}\`;
  } catch (error) {
    console.error(error);
    result.textContent = \`Could not find \${name}\`;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  show(input.value.trim().toLowerCase());
});`,
  },
}

export const modules = {
  id: 'modules',
  title: 'Modules: organizing real projects',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Your to-do app fits in one file. A real app has thousands of lines, and nobody can find anything in a file that long. Modules let you split the code into files, where each one has a single job and says openly what it offers and what it needs.' },
    { t: 'h', text: 'Give and take' },
    { t: 'code', file: 'format.js', code: `export const formatXP = (xp) => \`\${xp} XP\`;

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en", { dateStyle: "medium" });
}

const secret = 42;   // no export, so it stays in this file` },
    { t: 'code', file: 'main.js', code: `import { formatXP, formatDate } from "./format.js";

console.log(formatXP(150), formatDate("2026-03-01"));`, explain: [
      'export — makes this name available to other files; everything else stays private',
      'import { formatXP, formatDate } — takes exactly these two, by the names they were exported with',
      '"./format.js" — the ./ means "next to this file"; ../ goes up one folder',
    ]},
    { t: 'p', text: 'These are named exports, and a file can have as many as you like. If you get a name wrong, you hear about it at once, before any code runs. A clash of names is easy to solve as well: import { formatXP as format }.' },
    { t: 'h', text: 'The default export' },
    { t: 'code', file: 'greet.js', code: `export default function greet(name) {
  return \`Welcome back, \${name}\`;
}` },
    { t: 'code', file: 'main.js', code: `import greet from "./greet.js";                    // no braces
import greet, { greetings } from "./greet.js";     // default and named together` },
    { t: 'p', text: 'A file can have one default export. You import it without braces and may give it any name. When an import is undefined or fails, check the braces first: named exports need them and the default one must not have them.' },
    { t: 'h', text: 'Turning it on' },
    { t: 'code', lang: 'html', code: `<script type="module" src="main.js"></script>`, explain: [
      'type="module" — without it, the browser stops at the first import with an error',
      'src="main.js" — only the first file goes here; the browser follows the imports to the others',
    ]},
    { t: 'p', text: 'Modules need a server, even on your own computer. If you double-click index.html, the browser refuses to load them. Use the Live Server extension in VS Code, or Vite, which you will set up in the next module of this course.' },
    { t: 'h', text: 'Good to know' },
    { t: 'list', items: [
      'A module runs once, however many files import it. They all share the same copy',
      'Variables at the top of a module are not visible to other scripts, so files cannot clash',
      'Modules wait until the HTML is ready, so document.querySelector finds everything',
      'An imported value is read-only. To change it, call a function that its own file exports',
    ]},
    { t: 'h', text: 'Where to cut' },
    { t: 'p', text: 'Split by job, not by size. In the to-do app, saving is one job, working with the list is another and drawing the page is a third. Then storage.js can change from localStorage to a real server, and no other file needs to know.' },
    { t: 'code', lang: 'text', code: `main.js       connects everything and listens for events
storage.js    load() and save()
todos.js      add, remove and count: no page, no storage
view.js       draws the list` },
    { t: 'p', text: 'Imports should point in one direction. If todos.js imports view.js and view.js imports todos.js, they go round in a circle. Move the part that both need into a third file.' },
    { t: 'tip', text: 'Keep rules, such as "an order over 50 ships for free", in files that do not touch the page. They are the easiest ones to test, and the lessons on testing build on that.' },
  ],
  exercise: {
    task: 'This small shop is split into three files, and cart.js is missing its content. Import formatPrice from format.js, which has a default export. Then export two functions by name: total(items) adds up price times quantity, and receipt(items) gives back text such as "3 items, $25.00", using both total and formatPrice. main.js already uses them.',
    hint: 'Open the other two files and look at how they export and import. A default export is imported without braces. The number of items is the sum of the quantities.',
    mode: 'program',
    file: 'cart.js',
    html: '<h1>Your cart</h1>\n<p id="receipt"></p>',
    files: {
      'format.js': `// prices are in cents
export default function formatPrice(cents) {
  return \`$\${(cents / 100).toFixed(2)}\`;
}`,
      'main.js': `import { receipt } from "./cart.js";

const items = [
  { name: "Mug", price: 1000, quantity: 1 },
  { name: "Pen", price: 750, quantity: 2 },
];

document.querySelector("#receipt").textContent = receipt(items);`,
    },
    starter: `// 1. import formatPrice

// 2. export total(items), in cents

// 3. export receipt(items)
`,
    tests: [
      { id: 'modules-1', label: 'cart.js exports total by name, and it adds up price times quantity', expr: `$.exports.total([{ price: 200, quantity: 3 }, { price: 50, quantity: 1 }])`, equals: 650 },
      { id: 'modules-2', label: 'an empty cart has a total of 0', expr: `$.exports.total([])`, equals: 0 },
      { id: 'modules-3', label: 'cart.js exports receipt by name', expr: `$.exports.receipt([{ price: 199, quantity: 2 }])`, equals: '2 items, $3.98' },
      { id: 'modules-4', label: 'formatPrice is imported, not written again', expr: `/import\\s+\\w+\\s+from\\s+['"]\\.\\/format(\\.js)?['"]/.test($.source) && !$.source.includes('toFixed')` },
      { id: 'modules-5', label: 'the page shows the receipt', expr: `$.sees('3 items, $25.00')` },
    ],
    solution: `import formatPrice from "./format.js";

export function total(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function receipt(items) {
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return \`\${count} items, \${formatPrice(total(items))}\`;
}`,
  },
}
