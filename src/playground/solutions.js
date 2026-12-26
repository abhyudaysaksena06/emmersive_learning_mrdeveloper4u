// Solutions for the missions in missions.js and jsMissions.js, by step key (see stepKey).
// Each is the learner's whole file after that step, so a later step contains the earlier ones.

// builds the solutions of a mission whose steps each add something to the end of one file
function growing(missionId, file, start, steps) {
  let code = start
  return Object.fromEntries(steps.map(([testId, more]) => {
    code = `${code}${code ? '\n' : ''}${more}`
    return [`${missionId}/${testId}`, { [file]: code }]
  }))
}

const page = {
  hello: `<h1>Hello, world!</h1>\n`,
  about: (cls = '') => `<h1>Hello, world!</h1>\n<h2>About me</h2>\n<p>I'm learning web development.</p>\n<ul${cls}>\n  <li>Build a portfolio</li>\n  <li>Build a game</li>\n</ul>\n`,
  css: `body { font-family: system-ui, sans-serif; }\nh1 { color: #0369a1; }\n`,
}

const title = `<h1 class="text-4xl font-bold text-sky-500">Tailwind speed-run</h1>\n`
const card = `<div id="card" class="rounded-xl p-6 shadow-lg bg-slate-100">\n  <p>A plain box, for now.</p>\n</div>\n`
const indent = (html) => html.replace(/^(?=.)/gm, '  ')
const layout = (more = '') => `<main class="flex flex-col items-center gap-6 p-8">\n${indent(title + card + more)}</main>\n`

const app = (inside, { before = '', inApp = '' } = {}) => `${before}export default function App() {\n${inApp}  return (\n    <div>\n${inside}    </div>\n  )\n}\n`
const skill = `function Skill({ name }) {\n  return <li>{name}</li>\n}\n\n`
const list = `      <h1>Hello, {name}!</h1>\n      <p>XP: {5 * 25}</p>\n      <ul>\n        {["HTML", "CSS", "JS"].map(s => <Skill key={s} name={s} />)}\n      </ul>\n`
const ada = `  const name = "Ada"\n`

const three = ({ material = 'new THREE.MeshBasicMaterial({ color: 0xa78bfa })', mesh = true, loop = false, lights = '' }) => `import * as THREE from 'three'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0b0d14')
window.scene = scene

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000)
camera.position.z = 5

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)
${mesh ? `
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  ${material}
)
scene.add(cube)
` : ''}${lights}${loop ? `
function animate() {
  requestAnimationFrame(animate)
  cube.rotation.x += 0.01
  cube.rotation.y += 0.01
  renderer.render(scene, camera)
}
animate()
` : `
renderer.render(scene, camera)
`}`

const orders = `const orders = [
  { id: 1, customer: "Ada", paid: true, items: [{ name: "Mug", price: 8, quantity: 2 }] },
  { id: 2, customer: "Bo", paid: false, items: [{ name: "Pen", price: 3, quantity: 1 }] },
  { id: 3, customer: "Ada", paid: true, items: [{ name: "Pen", price: 3, quantity: 4 }, { name: "Cap", price: 12, quantity: 1 }] },
];
`

const bugs = {
  words: [`  return text.split(" ").length;`, `  return text.split(" ").filter(word => word !== "").length;`],
  cheapest: [`  let lowest = 0;`, `  let lowest = Infinity;`],
  top: [`  return scores.sort().slice(0, 3);`, `  return [...scores].sort((a, b) => b - a).slice(0, 3);`],
  settings: [`  return JSON.parse(text);`, `  try {\n    return JSON.parse(text) ?? { theme: "light" };\n  } catch {\n    return { theme: "light" };\n  }`],
}
const bugHunt = (...fixed) => {
  const line = (name) => bugs[name][fixed.includes(name) ? 1 : 0]
  return { 'main.js': `// Step 1: count the words in a text
function countWords(text) {
${line('words')}
}

// Step 2: the cheapest price in a list
function cheapest(prices) {
${line('cheapest')}
  for (const price of prices) {
    if (price < lowest) lowest = price;
  }
  return lowest;
}

// Step 3: the three best scores, highest first
function topThree(scores) {
${line('top')}
}

// Step 4: settings saved as text
function readSettings(text) {
${line('settings')}
}
` }
}

const guestList = ({ click = false, form = false, status = false }) => ({ 'main.js': `let guests = ["Ada", "Bo"];

const form = document.querySelector("#form");
const input = document.querySelector("#guest");
const error = document.querySelector("#error");
const statusLine = document.querySelector("#status");
const list = document.querySelector("#guests");

function render() {
  list.replaceChildren();
  guests.forEach((name, index) => {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.dataset.index = index;
    row.append(name, " ", button);
    list.append(row);
  });
${status ? `
  if (guests.length === 0) statusLine.textContent = "No guests yet";
  else if (guests.length === 1) statusLine.textContent = "1 guest";
  else statusLine.textContent = \`\${guests.length} guests\`;
` : ''}}
render();
${click ? `
list.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  guests.splice(Number(button.dataset.index), 1);
  render();
});
` : ''}${form ? `
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = input.value.trim();
  if (!name) {
    error.textContent = "Enter a name";
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }
  guests.push(name);
  render();
  error.textContent = "";
  input.setAttribute("aria-invalid", "false");
  input.value = "";
});
` : ''}` })

const requests = ({ load = false, again = false, all = false }) => ({ 'main.js': `// A pretend server. Set server.broken = true to make it fail.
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

async function getJobs() {
  const res = await fakeFetch("/jobs");
  if (!res.ok) throw new Error(\`Server error \${res.status}\`);
  return await res.json();
}
${load ? `
async function load() {
  message.textContent = "Loading…";
${again ? '  retry.hidden = true;\n' : ''}  try {
    const jobs = await getJobs();
    message.textContent = jobs.length ? \`\${jobs.length} jobs\` : "No jobs yet";
  } catch {
    message.textContent = "Could not load jobs";
${again ? '    retry.hidden = false;\n' : ''}  }
}
` : ''}${again ? `
retry.addEventListener("click", load);
load();
` : ''}${all ? `
async function loadAll(tasks) {
  const results = await Promise.allSettled(tasks.map(task => task()));
  return results.map(result => result.status === "fulfilled" ? result.value : null);
}
` : ''}` })

export const solutions = {
  'first-page/h1-exists': { 'index.html': page.hello },
  'first-page/h2-exists': { 'index.html': page.about() },
  'first-page/h1-color': { 'index.html': page.about(), 'styles.css': page.css },
  'first-page/class-set': {
    'index.html': page.about(' class="goals"'),
    'styles.css': `${page.css}.goals { background: #eef6ff; padding: 16px; border-radius: 8px; }\n`,
  },

  ...growing('js-logic', 'main.js', '', [
    ['count-exists', `let count = 0;\n`],
    ['click-works', `document.querySelector('#btn').addEventListener('click', () => {\n  count++;\n  document.querySelector('#out').textContent = count;\n});\n`],
    ['factory', `function makeCounter() {\n  let n = 0;\n  return () => ++n;\n}\n`],
    ['async-order', `console.log('A');\nsetTimeout(() => console.log('C'), 0);\nPromise.resolve().then(() => console.log('B'));\nconsole.log('D');\n`],
  ]),

  'tailwind-speed/size': { 'index.html': `${title}<div id="card">\n  <p>A plain box, for now.</p>\n</div>\n` },
  'tailwind-speed/radius': { 'index.html': title + card },
  'tailwind-speed/flex': { 'index.html': layout() },
  'tailwind-speed/btn': { 'index.html': layout(`<button class="bg-sky-500 hover:bg-sky-600 px-5 py-2 rounded-lg text-white font-semibold">\n  Deploy\n</button>\n`) },

  'react-components/mounted': { 'app.jsx': app(`      <h1>Hello, React!</h1>\n      <p>My first component</p>\n`) },
  'react-components/expr': { 'app.jsx': app(`      <h1>Hello, {name}!</h1>\n      <p>XP: {5 * 25}</p>\n`, { inApp: ada }) },
  'react-components/list': { 'app.jsx': app(list, { inApp: ada, before: skill }) },
  'react-components/state': { 'app.jsx': app(`${list}      <Counter />\n`, {
    inApp: ada,
    before: `import { useState } from "react"\n\n${skill}function Counter() {\n  const [count, setCount] = useState(0)\n  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>\n}\n\n`,
  }) },

  'three-scene/canvas': { 'main.js': three({ mesh: false }) },
  'three-scene/mesh': { 'main.js': three({}) },
  'three-scene/spins': { 'main.js': three({ loop: true }) },
  'three-scene/lights': { 'main.js': three({
    loop: true,
    material: 'new THREE.MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.3, metalness: 0.6 })',
    lights: `\nscene.add(new THREE.AmbientLight(0xffffff, 0.4))\nconst light = new THREE.PointLight(0x58a6ff, 40)\nlight.position.set(3, 3, 3)\nscene.add(light)\n`,
  }) },

  ...growing('js-data', 'main.js', orders, [
    ['unpaid', `function unpaidCustomers(orders) {\n  return orders.filter(order => !order.paid).map(order => order.customer);\n}\n`],
    ['order-total', `function orderTotal(order) {\n  return order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);\n}\n`],
    ['spent-by', `function spentBy(orders) {\n  const totals = new Map();\n  for (const order of orders) {\n    if (!order.paid) continue;\n    const before = totals.get(order.customer) ?? 0;\n    totals.set(order.customer, before + orderTotal(order));\n  }\n  return totals;\n}\n`],
    ['mark-paid', `function markPaid(orders, id) {\n  return orders.map(order => order.id === id ? { ...order, paid: true } : order);\n}\n`],
  ]),

  'js-debug/words-spaces': bugHunt('words'),
  'js-debug/cheapest': bugHunt('words', 'cheapest'),
  'js-debug/top-three': bugHunt('words', 'cheapest', 'top'),
  'js-debug/settings-damaged': bugHunt('words', 'cheapest', 'top', 'settings'),

  'js-interface/render-rows': guestList({}),
  'js-interface/remove': guestList({ click: true }),
  'js-interface/form-blank': guestList({ click: true, form: true }),
  'js-interface/status-empty': guestList({ click: true, form: true, status: true }),

  'js-requests/get-jobs': requests({}),
  'js-requests/load-ready': requests({ load: true }),
  'js-requests/retry-shown': requests({ load: true, again: true }),
  'js-requests/load-all': requests({ load: true, again: true, all: true }),
}
