// Everything the playground can open: guided missions, one-off challenges and blank projects.
// A challenge is a mission with a single step, so the workspace treats them all alike.
import { missions, stepKey } from './missions.js'
import { challenges } from './challenges/index.js'

// Missions written before `track` existed.
const TRACK_OF_MODE = { tailwind: 'tailwind', react: 'react', module: 'threejs' }
const trackOf = (m) => m.track ?? (m.type === 'terminal' ? 'git' : TRACK_OF_MODE[m.mode] ?? (m.id.startsWith('js-') ? 'javascript' : 'html'))

export const LEVELS = { 1: 'warm-up', 2: 'core', 3: 'stretch' }

const asItem = ({ text, hint, start, tests, solution, cmd, edits, ...c }) => ({
  type: 'code', ...c, kind: 'challenge', heading: c.title, steps: [{ title: c.title, text, hint, snippet: start, tests, solution, cmd, edits }],
})

export const items = [
  ...missions.map(m => ({ ...m, kind: 'mission', track: trackOf(m) })),
  ...challenges.map(asItem),
]
const itemMap = new Map(items.map(i => [i.id, i]))

// ── blank projects ──
const page = (body, head = '') => `${head}<h1>My project</h1>\n<p>Change anything. The preview follows as you type.</p>\n${body}`

export const PROJECT_KINDS = {
  web: {
    name: 'HTML, CSS and JavaScript', track: 'javascript', mode: 'plain',
    files: {
      'index.html': page('<button id="hello">Say hello</button>\n'),
      'styles.css': `body {\n  font-family: system-ui, sans-serif;\n  max-width: 40rem;\n  margin: 2rem auto;\n  padding: 0 1rem;\n}\n`,
      'main.js': `document.querySelector("#hello").addEventListener("click", () => {\n  console.log("Hello!");\n});\n`,
    },
    ideas: [
      'A tip calculator: bill, tip and number of people in, amount per person out.',
      'A personal page with your photo, three facts and links that work on a phone.',
      'A countdown to a date you pick, updated every second.',
      'A quiz with five questions that shows the score at the end.',
      'A memory game with eight pairs of cards.',
    ],
  },
  react: {
    name: 'React', track: 'react', mode: 'react',
    files: {
      'app.jsx': `import { useState } from "react";\n\nexport default function App() {\n  const [count, setCount] = useState(0);\n\n  return (\n    <main>\n      <h1>My project</h1>\n      <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>\n    </main>\n  );\n}\n`,
      'styles.css': `body {\n  font-family: system-ui, sans-serif;\n  margin: 2rem;\n}\n`,
    },
    ideas: [
      'A shopping list where items can be added, ticked off and removed.',
      'A search box that filters a list of films as you type.',
      'A tabs component that also works with the arrow keys.',
      'A colour mixer with three sliders and a preview.',
      'A tic-tac-toe game that knows who won.',
    ],
  },
  tailwind: {
    name: 'Tailwind CSS', track: 'tailwind', mode: 'tailwind',
    files: { 'index.html': `<main class="mx-auto max-w-xl p-8">\n  <h1 class="text-3xl font-bold">My project</h1>\n  <p class="mt-2 text-slate-600">Style everything with classes.</p>\n</main>\n` },
    ideas: [
      'A pricing table with three plans, the middle one standing out.',
      'A navbar whose links move below the logo on a phone.',
      'A profile card that also looks good in dark mode.',
      'A photo gallery with one, two or four columns depending on the width.',
      'A sign-in form with clear focus styles.',
    ],
  },
  three: {
    name: 'Three.js', track: 'threejs', mode: 'module',
    files: {
      'index.html': `<style>body { margin: 0; }</style>\n`,
      'main.js': `import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color("#0b0d14");
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
camera.position.set(2, 2, 4);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshStandardMaterial({ color: "#d97d5a" }),
);
scene.add(cube, new THREE.AmbientLight("white", 0.6));
const sun = new THREE.DirectionalLight("white", 2);
sun.position.set(3, 5, 2);
scene.add(sun);

const controls = new OrbitControls(camera, renderer.domElement);

renderer.setAnimationLoop(() => {
  cube.rotation.y += 0.01;
  controls.update();
  renderer.render(scene, camera);
});

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
`,
    },
    ideas: [
      'A tiny solar system with a sun, a planet and a moon.',
      'A field of 200 stars that turns slowly.',
      'A room with a floor, a table and one warm lamp.',
      'A cube that changes colour when you click it.',
      'A bouncing ball with a shadow.',
    ],
  },
}

const PROJECT_ID = /^free-(web|react|tailwind|three)-[a-z0-9]+$/
export const newProjectId = (kind) => `free-${kind}-${Date.now().toString(36)}`
export const kindOfMode = (mode) => Object.keys(PROJECT_KINDS).find(k => PROJECT_KINDS[k].mode === (mode ?? 'plain'))

export function findItem(id) {
  const kind = id.match(PROJECT_ID)?.[1]
  if (!kind) return itemMap.get(id)
  return { ...PROJECT_KINDS[kind], id, kind: 'project', projectKind: kind, type: 'code', heading: 'Untitled project', steps: [] }
}

// ── how far the learner is ──
// paid: the `steps` map from saved progress
export function statusOf(item, paid) {
  const passed = item.steps.filter(s => paid[stepKey(item, s)]).length
  return passed === 0 ? 'new' : passed === item.steps.length ? 'done' : 'started'
}

// The next thing to practise: first what follows in the same track, then what was skipped.
export function nextItem(item, paid) {
  const same = items.filter(i => i.track === item.track && i.id !== item.id && statusOf(i, paid) !== 'done')
  const after = items.indexOf(item)
  return same.find(i => items.indexOf(i) > after) ?? same[0] ?? null
}
