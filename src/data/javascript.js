export default {
  id: 'javascript',
  name: 'JavaScript',
  color: 'js',
  emoji: '⚡',
  tagline: 'The language that makes the web think, react, and move.',
  level: 'Beginner → Intermediate',
  modules: [
    {
      title: 'Language fundamentals',
      lessons: [
        {
          id: 'variables-types',
          title: 'Variables & types',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'JavaScript runs in every browser — open DevTools (F12) → Console and you have a playground. Variables are declared with const (cannot be reassigned — your default) and let (can be).' },
            { t: 'code', lang: 'js', code: `const name = "Ada";        // string\nlet score = 42;            // number\nconst isLearning = true;   // boolean\nlet next;                  // undefined — declared, no value yet\nconst nothing = null;      // deliberately empty\n\n// template literals: strings with holes in them\nconsole.log(\`\${name} has \${score} points\`);`, explain: [
              'const name = "Ada" — const creates a variable that can never be reassigned; text goes in quotes',
              'let score = 42 — let allows reassignment later (score = 43 is fine); numbers need no quotes',
              'const isLearning = true — booleans are just true or false, no quotes',
              'let next; — declared but given no value → it holds undefined',
              'const nothing = null — null means "intentionally empty" (you chose emptiness)',
              '`${name} has ${score}` — backtick string: ${…} drops any JS value straight into the text',
              'console.log(…) — prints to the DevTools console — your best friend while learning',
            ]},
            { t: 'list', items: [
              'Use const by default; switch to let only when you must reassign',
              'var is the old way — you will see it in tutorials; avoid writing it',
              'typeof x tells you a value\'s type in the console',
            ]},
          ],
          exercise: {
            task: 'In the console: create const variables for your name and goal, a let for daysPracticed, then log a sentence combining all three with a template literal.',
            hint: 'Backticks ` and ${...} for interpolation.',
            solution: `const myName = "Sam";\nconst goal = "frontend developer";\nlet daysPracticed = 3;\nconsole.log(\`\${myName} has practiced \${daysPracticed} days toward becoming a \${goal}\`);`,
          },
        },
        {
          id: 'conditionals-loops',
          title: 'Conditionals & loops',
          minutes: 12,
          blocks: [
            { t: 'code', lang: 'js', code: `const score = 85;\n\nif (score >= 90) {\n  console.log("A grade");\n} else if (score >= 75) {\n  console.log("B grade");\n} else {\n  console.log("Keep practicing");\n}\n\n// always compare with === (checks type too). 5 == "5" is true; 5 === "5" is false.` },
            { t: 'h', text: 'Loops' },
            { t: 'code', lang: 'js', code: `for (let i = 1; i <= 5; i++) {\n  console.log(\`rep \${i}\`);\n}\n\nconst topics = ["html", "css", "js"];\nfor (const topic of topics) {   // the loop you'll use most\n  console.log(topic.toUpperCase());\n}\n\nlet lives = 3;\nwhile (lives > 0) { lives--; }` },
          ],
          exercise: {
            task: 'FizzBuzz — the classic: print 1 to 30, but multiples of 3 print "Fizz", of 5 "Buzz", of both "FizzBuzz".',
            hint: 'Check the "both" case first (i % 15 === 0).',
            solution: `for (let i = 1; i <= 30; i++) {\n  if (i % 15 === 0) console.log("FizzBuzz");\n  else if (i % 3 === 0) console.log("Fizz");\n  else if (i % 5 === 0) console.log("Buzz");\n  else console.log(i);\n}`,
          },
        },
        {
          id: 'functions',
          title: 'Functions & arrow functions',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'Functions are reusable machines: values in, value out. Modern JS mostly uses arrow functions.' },
            { t: 'code', lang: 'js', code: `// classic declaration\nfunction greet(name) {\n  return \`Hello, \${name}!\`;\n}\n\n// arrow function — same machine, shorter\nconst greet2 = (name) => \`Hello, \${name}!\`;\n\n// default parameters\nconst power = (base, exp = 2) => base ** exp;\npower(3);     // 9\npower(2, 10); // 1024`, explain: [
              'function greet(name) — declares a function; name is the input slot (parameter)',
              'return … — the value the function hands back; without return you get undefined',
              '(name) => … — arrow form: parameters, arrow, then the result; one-liners skip {braces} and the return keyword',
              'exp = 2 — a default: if the caller omits it, exp is 2',
              'base ** exp — the exponent operator: 2 ** 10 = 1024',
              'power(3) — CALLS the machine with base=3; the parentheses are what run it',
            ]},
            { t: 'p', text: 'Functions are values: you can store them in variables and pass them into other functions. That idea ("callbacks") powers everything from array methods to event handling.' },
          ],
          exercise: {
            task: 'Write calculateXP(lessons, bonus = 0) that returns lessons * 25 + bonus, as an arrow function. Test it with and without a bonus.',
            hint: 'One expression — you can skip the braces and return.',
            solution: `const calculateXP = (lessons, bonus = 0) => lessons * 25 + bonus;\ncalculateXP(4);       // 100\ncalculateXP(4, 50);   // 150`,
          },
        },
        {
          id: 'strings-numbers',
          title: 'Working with strings & numbers',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'Before arrays and objects, get fluent with the methods you will reach for daily on strings and numbers.' },
            { t: 'code', lang: 'js', code: `const name = "  Ada Lovelace  ";\nname.trim()                  // "Ada Lovelace" — strip spaces\nname.trim().toLowerCase()    // "ada lovelace"\nname.includes("Ada")         // true\nname.trim().split(" ")       // ["Ada", "Lovelace"]\nname.trim().slice(0, 3)      // "Ada"\nname.replace("Ada", "A.")    // "  A. Lovelace  "\n"ha".repeat(3)               // "hahaha"\nname.trim().length           // 12` },
            { t: 'code', lang: 'js', code: `const price = 49.956;\nprice.toFixed(2)             // "49.96" (a string!)\nMath.round(4.5)              // 5\nMath.floor(4.9)              // 4  (chop down)\nMath.ceil(4.1)               // 5  (push up)\nMath.max(3, 7, 2)            // 7\nMath.random()                // 0 ≤ n < 1\nMath.floor(Math.random() * 6) + 1   // a dice roll 1–6\nNumber("42")                 // string → number\nparseFloat("3.14 meters")    // 3.14` },
            { t: 'tip', text: 'Strings are immutable: every method returns a NEW string. name.toUpperCase() does nothing unless you store the result.' },
          ],
          exercise: {
            task: 'Write a function initials(fullName) that returns the initials: initials("ada lovelace") → "A.L." — handle extra spaces and any casing.',
            hint: 'trim → split(" ") → take [0] of each part → toUpperCase → join with dots.',
            solution: `const initials = (fullName) =>\n  fullName.trim().split(/\\s+/)\n    .map(w => w[0].toUpperCase())\n    .join(".") + ".";\ninitials("ada lovelace");   // "A.L."`,
          },
        },
        {
          id: 'arrays-objects',
          title: 'Arrays, objects & modern methods',
          minutes: 15,
          blocks: [
            { t: 'code', lang: 'js', code: `const student = {\n  name: "Ada",\n  xp: 150,\n  topics: ["html", "css"],\n};\nstudent.xp += 25;                 // dot access\nconst { name, xp } = student;     // destructuring\n\nconst courses = [\n  { title: "HTML", hours: 6, done: true },\n  { title: "CSS", hours: 10, done: false },\n  { title: "JS", hours: 20, done: false },\n];` },
            { t: 'h', text: 'The big three: map, filter, reduce' },
            { t: 'code', lang: 'js', code: `// map: transform every item → new array\nconst titles = courses.map(c => c.title);        // ["HTML","CSS","JS"]\n\n// filter: keep items that pass the test\nconst todo = courses.filter(c => !c.done);       // CSS, JS\n\n// reduce: boil array down to one value\nconst total = courses.reduce((sum, c) => sum + c.hours, 0);  // 36\n\n// friends: find, some, includes, sort\ncourses.find(c => c.title === "CSS");` },
            { t: 'tip', text: 'map/filter/reduce return NEW arrays instead of mutating — that habit will pay off massively in React.' },
          ],
          exercise: {
            task: 'From the courses array: (1) array of titles of unfinished courses, (2) total hours remaining, (3) does any course take more than 15 hours?',
            hint: 'Chain filter→map for (1); filter→reduce for (2); some for (3).',
            solution: `const unfinished = courses.filter(c => !c.done).map(c => c.title);\nconst hoursLeft = courses.filter(c => !c.done).reduce((s, c) => s + c.hours, 0);\nconst hasBigCourse = courses.some(c => c.hours > 15);`,
          },
        },
      ],
    },
    {
      title: 'JavaScript in the browser',
      lessons: [
        {
          id: 'dom',
          title: 'The DOM: reading & changing the page',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'The DOM (Document Object Model) is the live, in-memory version of your HTML. JavaScript can find any element, change it, delete it, or create new ones — that is how pages come alive.' },
            { t: 'code', lang: 'js', code: `// find elements\nconst title = document.querySelector("h1");          // first match, CSS selectors!\nconst cards = document.querySelectorAll(".card");    // all matches\n\n// change them\ntitle.textContent = "Level 2 unlocked";\ntitle.style.color = "tomato";\ntitle.classList.add("glow");       // prefer toggling classes over inline styles\n\n// create & insert\nconst li = document.createElement("li");\nli.textContent = "New quest";\ndocument.querySelector("ul").append(li);`, explain: [
              'document — the whole page, as an object JS can touch',
              'querySelector("h1") — finds the FIRST element matching a CSS selector (same syntax as CSS!)',
              'querySelectorAll(".card") — finds ALL matches, as a list you can loop over',
              '.textContent = … — replaces the text inside the element',
              '.style.color = … — sets an inline style (fine for quick tests)',
              '.classList.add("glow") — adds a CSS class — the cleaner way to change looks',
              'createElement("li") — builds a new element in memory (not on the page yet)',
              '.append(li) — attaches it inside the <ul>, and NOW it appears on screen',
            ]},
          ],
          exercise: {
            task: 'On any page of yours: select the h1 and append " ✅" to it, then add a new list item to your ul — all from the console.',
            hint: 'textContent += for appending text.',
            solution: `const h1 = document.querySelector("h1");\nh1.textContent += " ✅";\nconst li = document.createElement("li");\nli.textContent = "Learned the DOM";\ndocument.querySelector("ul")?.append(li);`,
          },
        },
        {
          id: 'events',
          title: 'Events: responding to the user',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Events fire when things happen — clicks, keys, form submits, scrolling. You attach listeners: "when THIS happens, run THAT function."' },
            { t: 'code', lang: 'js', code: `const btn = document.querySelector("#counter");\nlet count = 0;\n\nbtn.addEventListener("click", () => {\n  count++;\n  btn.textContent = \`Clicked \${count} times\`;\n});\n\n// forms: stop the page reload, read the values\nconst form = document.querySelector("form");\nform.addEventListener("submit", (e) => {\n  e.preventDefault();\n  const name = form.querySelector("#name").value;\n  console.log(\`Welcome, \${name}\`);\n});\n\n// keyboard\ndocument.addEventListener("keydown", (e) => {\n  if (e.key === "Escape") console.log("closing modal…");\n});`, explain: [
              'addEventListener("click", fn) — "when THIS element is clicked, run THAT function"',
              '() => { count++; … } — the callback: runs on every click; the variable outside remembers between clicks',
              '"submit" — fires when the form sends (Enter key or submit button)',
              '(e) — the event object: details about what just happened',
              'e.preventDefault() — cancels the browser default (forms reload the page without this!)',
              '.value — the current text inside an input field',
              'e.key === "Escape" — which keyboard key was pressed, by name',
            ]},
          ],
          exercise: {
            task: 'Build a click counter: an HTML button + a paragraph showing the count. Bonus: a reset button.',
            hint: 'Keep count in a let variable; update the paragraph textContent on every click.',
            solution: `<button id="inc">+1</button>\n<button id="reset">reset</button>\n<p id="out">0</p>\n<script>\n  let n = 0;\n  const out = document.querySelector("#out");\n  document.querySelector("#inc").addEventListener("click", () => out.textContent = ++n);\n  document.querySelector("#reset").addEventListener("click", () => out.textContent = n = 0);\n</script>`,
          },
        },
        {
          id: 'todo-project',
          title: 'Mini-project: to-do list',
          minutes: 25,
          blocks: [
            { t: 'p', text: 'Time to combine everything: DOM creation, events, arrays, and localStorage so tasks survive a refresh. This tiny app contains the DNA of every bigger app you will ever build: state → render → events → update state.' },
            { t: 'code', file: 'todo.js', code: `let todos = JSON.parse(localStorage.getItem("todos")) ?? [];\n\nconst list = document.querySelector("#list");\nconst form = document.querySelector("#form");\nconst input = document.querySelector("#input");\n\nfunction save() { localStorage.setItem("todos", JSON.stringify(todos)); }\n\nfunction render() {\n  list.innerHTML = "";\n  todos.forEach((todo, i) => {\n    const li = document.createElement("li");\n    li.textContent = todo.text;\n    li.style.textDecoration = todo.done ? "line-through" : "none";\n    li.addEventListener("click", () => { todos[i].done = !todos[i].done; save(); render(); });\n    list.append(li);\n  });\n}\n\nform.addEventListener("submit", (e) => {\n  e.preventDefault();\n  if (!input.value.trim()) return;\n  todos.push({ text: input.value.trim(), done: false });\n  input.value = "";\n  save(); render();\n});\n\nrender();` },
            { t: 'tip', text: 'Notice the pattern: one source of truth (the todos array), one render() that redraws from it. React formalizes exactly this idea.' },
          ],
          exercise: {
            task: 'Build the to-do app (HTML: form + input + button + ul with the right ids). Then add a delete button to each item.',
            hint: 'In render(), create a second element (an ✕ button) per li; its click handler splices the array.',
            solution: `// inside the forEach in render():\nconst del = document.createElement("button");\ndel.textContent = "✕";\ndel.addEventListener("click", (e) => {\n  e.stopPropagation();          // don't also toggle done\n  todos.splice(i, 1);\n  save(); render();\n});\nli.append(del);`,
          },
        },
      ],
    },
    {
      title: 'Async JavaScript',
      lessons: [
        {
          id: 'async-await',
          title: 'Promises & async/await',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Some things take time — network requests, timers. JavaScript does not wait around; it hands you a Promise: "I\'ll have your value later." async/await lets you write that waiting code as if it were normal top-to-bottom code.' },
            { t: 'code', lang: 'js', code: `// a promise resolves (success) or rejects (failure)\nconst wait = (ms) => new Promise(res => setTimeout(res, ms));\n\nasync function countdown() {\n  console.log("3");\n  await wait(1000);\n  console.log("2");\n  await wait(1000);\n  console.log("1 — go!");\n}\ncountdown();\nconsole.log("this prints FIRST — async code doesn't block");` },
            { t: 'p', text: 'await pauses the async function (not the whole page) until the promise settles. Errors are caught with try/catch.' },
          ],
          exercise: {
            task: 'Write an async function that logs "loading...", waits 2 seconds, then logs "done!" — using the wait helper.',
            hint: 'Mark the function async, await wait(2000) between the logs.',
            solution: `const wait = (ms) => new Promise(res => setTimeout(res, ms));\nasync function load() {\n  console.log("loading...");\n  await wait(2000);\n  console.log("done!");\n}\nload();`,
          },
        },
        {
          id: 'fetch-api',
          title: 'fetch: talking to APIs',
          minutes: 18,
          blocks: [
            { t: 'p', text: 'APIs are URLs that return data (usually JSON) instead of pages. fetch() requests them. This is how apps show live weather, users, posts — anything.' },
            { t: 'code', lang: 'js', code: `async function getUser(username) {\n  try {\n    const res = await fetch(\`https://api.github.com/users/\${username}\`);\n    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n    const data = await res.json();   // parse JSON body\n    console.log(data.name, "—", data.public_repos, "repos");\n  } catch (err) {\n    console.error("Request failed:", err.message);\n  }\n}\ngetUser("torvalds");`, explain: [
              'async function — marks the function as one that can pause with await',
              'try { … } catch (err) { … } — attempt the risky part; if anything throws, jump to catch instead of crashing',
              'await fetch(url) — sends the request and PAUSES here until the server answers',
              'res.ok — false for errors like 404/500 — fetch does NOT throw on those, so you must check',
              'await res.json() — reads the response body and parses the JSON (also takes time → also await)',
              'data.name — the parsed JSON is now a normal object; use its fields like any other',
            ]},
            { t: 'list', items: [
              'res.ok is false for 404/500 — fetch only rejects on network failure, so check it',
              'await res.json() is a second await — parsing is async too',
              'Try free APIs: api.github.com, pokeapi.co, dummyjson.com',
            ]},
          ],
          exercise: {
            task: 'Fetch a Pokémon from https://pokeapi.co/api/v2/pokemon/pikachu and log its name, weight, and first ability.',
            hint: 'Inspect the shape by logging the whole data object first.',
            solution: `async function getPokemon(name) {\n  const res = await fetch(\`https://pokeapi.co/api/v2/pokemon/\${name}\`);\n  if (!res.ok) throw new Error(res.status);\n  const p = await res.json();\n  console.log(p.name, p.weight, p.abilities[0].ability.name);\n}\ngetPokemon("pikachu");`,
          },
        },
        {
          id: 'modules',
          title: 'Modules: organizing real projects',
          minutes: 10,
          blocks: [
            { t: 'p', text: 'Real apps split code into files. ES modules let each file export what it offers and import what it needs — the exact system Vite and React are built on.' },
            { t: 'code', file: 'utils.js', code: `export const formatXP = (xp) => \`\${xp} XP\`;\nexport default function greet(name) {\n  return \`Welcome back, \${name}\`;\n}` },
            { t: 'code', file: 'main.js', code: `import greet, { formatXP } from "./utils.js";\nconsole.log(greet("Ada"), formatXP(150));` },
            { t: 'tip', text: 'In plain HTML you need <script type="module" src="main.js"> for imports to work. Vite handles this automatically — which is your bridge to the React course.' },
          ],
          exercise: {
            task: 'Split your to-do app: move save/render helpers into storage.js and render.js, import them into main.js.',
            hint: 'Remember type="module" on the script tag.',
            solution: `// storage.js\nexport const load = () => JSON.parse(localStorage.getItem("todos")) ?? [];\nexport const save = (t) => localStorage.setItem("todos", JSON.stringify(t));\n\n// main.js\nimport { load, save } from "./storage.js";\nlet todos = load();`,
          },
        },
      ],
    },
  ],
}
