import { conditionalsLoops, arraysObjects, dom, events } from './javascript/basics.js'
import { operatorsTruthiness, destructuringSpread, scopeClosures, copiesReferences, objectsClasses } from './javascript/foundations.js'
import { sortingNested, mapSet, datesNumbers, textPatterns } from './javascript/data.js'
import { readingErrors, devtoolsBreakpoints, errorHandling } from './javascript/bugs.js'
import { eventDelegation, formsSafeRendering, storageUrls, keyboardWidgets } from './javascript/browser.js'
import { eventLoop, parallelRequests, sendingDataAuth, requestStates } from './javascript/apis.js'
import { npmViteLinting, unitTests, browserTests } from './javascript/team.js'
import { tsBasics, tsUnionsApi, tsConvert } from './javascript/typescript.js'
import { projectPlan, projectData, projectInterface, projectLoading, projectShip } from './javascript/project.js'

export default {
  id: 'javascript',
  name: 'JavaScript',
  color: 'js',
  emoji: '⚡',
  tagline: 'The language that makes the web think, react, and move.',
  level: 'Beginner → Portfolio project',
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
            task: 'Create a const called myName, a const called goal and a let called daysPracticed, then log a sentence combining all three with a template literal.',
            hint: 'Backticks ` and ${...} for interpolation.',
            starter: `// const myName, const goal, let daysPracticed\n`,
            tests: [
              { id: 'variables-types-1', label: 'one logged sentence has your name, goal and days', expr: `[myName, goal, daysPracticed].every(v => String(v).length > 0 && window.__logs.some(l => l.includes(myName) && l.includes(goal) && l.includes(String(daysPracticed))))` },
              { id: 'variables-types-2', label: 'daysPracticed is a number', expr: `typeof daysPracticed === 'number'` },
            ],
            solution: `const myName = "Sam";\nconst goal = "frontend developer";\nlet daysPracticed = 3;\nconsole.log(\`\${myName} has practiced \${daysPracticed} days toward becoming a \${goal}\`);`,
          },
        },
        conditionalsLoops,
        operatorsTruthiness,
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
            starter: `const calculateXP = () => 0;\n`,
            tests: [
              { id: 'functions-1', label: 'calculateXP(4) is 100', expr: `calculateXP(4) === 100` },
              { id: 'functions-2', label: 'calculateXP(4, 50) is 150', expr: `calculateXP(4, 50) === 150` },
            ],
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
            starter: `const initials = (fullName) => "";\n`,
            tests: [
              { id: 'strings-numbers-1', label: '"ada lovelace" gives "A.L."', expr: `initials("ada lovelace") === "A.L."` },
              { id: 'strings-numbers-2', label: 'extra spaces do not matter', expr: `initials("  grace   brewster hopper ") === "G.B.H."` },
            ],
            solution: `const initials = (fullName) =>\n  fullName.trim().split(/\\s+/)\n    .map(w => w[0].toUpperCase())\n    .join(".") + ".";\ninitials("ada lovelace");   // "A.L."`,
          },
        },
        arraysObjects,
      ],
    },
    {
      title: 'Deeper into the language',
      lessons: [destructuringSpread, scopeClosures, copiesReferences, objectsClasses],
    },
    {
      title: 'Working with real data',
      lessons: [sortingNested, mapSet, datesNumbers, textPatterns],
    },
    {
      title: 'Finding & fixing bugs',
      lessons: [readingErrors, devtoolsBreakpoints, errorHandling],
    },
    {
      title: 'JavaScript in the browser',
      lessons: [
        dom,
        events,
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
        eventDelegation,
        formsSafeRendering,
        storageUrls,
        keyboardWidgets,
      ],
    },
    {
      title: 'Async JavaScript & APIs',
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
            starter: `const wait = (ms) => new Promise(res => setTimeout(res, ms));\n\n// write load() and call it\n`,
            tests: [
              { id: 'async-await-1', label: 'loading... appears first', expr: `window.__logs[0] === 'loading...'` },
              { id: 'async-await-2', label: 'done! appears about 2 seconds later', expr: `window.__logs.includes('loading...') && !window.__logs.includes('done!') && new Promise(res => setTimeout(() => res(window.__logs.includes('done!')), 2300))` },
            ],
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
        eventLoop,
        parallelRequests,
        sendingDataAuth,
        requestStates,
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
    {
      title: 'Working like a team',
      lessons: [npmViteLinting, unitTests, browserTests],
    },
    {
      title: 'TypeScript',
      lessons: [tsBasics, tsUnionsApi, tsConvert],
    },
    {
      title: 'Final project: job application tracker',
      lessons: [projectPlan, projectData, projectInterface, projectLoading, projectShip],
    },
  ],
}
