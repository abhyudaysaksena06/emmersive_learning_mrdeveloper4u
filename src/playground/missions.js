// Micro-step missions for the 3-pane workspace.
// type 'code' missions run in the sandboxed iframe (mode: plain/tailwind/react/module);
// their tests are expression strings evaluated INSIDE the sandbox.
// type 'terminal' missions run the git simulator; their tests are
// functions checked against the simulated repo state in the parent.
// A step unlocks only when every test of the previous step passes.
// `hint` is what learners see when the AI tutor is unavailable: point the way, never give the answer.

import { jsMissions } from './jsMissions.js'

export const missions = [
  {
    id: 'first-page',
    title: '01 · HTML+CSS',
    type: 'code',
    mode: 'plain',
    heading: 'Mission 01 · Your first page',
    blurb: 'Zero setup. Type in the editor, watch the page and the DOM tree react live.',
    files: {
      'index.html': `<!-- Your page starts empty. Follow the mission steps → -->\n`,
      'styles.css': `/* Step 3 will bring you here */\n`,
    },
    steps: [
      {
        title: 'Say hello',
        text: 'Add a big heading to the page: type an <h1> element with any greeting inside it in index.html.',
        hint: 'HTML tags come in pairs: one opens the element, one closes it, and your words go between them. Is everything typed in `index.html`, below the comment?',
        snippet: { file: 'index.html', code: `<h1>Hello, world!</h1>\n` },
        tests: [
          { id: 'h1-exists', label: 'page contains an <h1>', expr: `!!document.querySelector('h1')` },
          { id: 'h1-text', label: 'the <h1> has text inside', expr: `document.querySelector('h1')?.textContent.trim().length > 0` },
        ],
      },
      {
        title: 'Use the heading ladder',
        text: 'Headings h1–h6 form your page outline. Under your h1, add an <h2> section title, then a <p> introducing yourself, then a <ul> with two <li> goals.',
        hint: 'Work from top to bottom and check after each element. A list has one tag around the whole list and another around every item inside it.',
        snippet: { file: 'index.html', code: `<h2>About me</h2>\n<p>I'm learning web development.</p>\n<ul>\n  <li>Build a portfolio</li>\n  <li>Build a game</li>\n</ul>\n` },
        tests: [
          { id: 'h2-exists', label: 'an <h2> follows the h1', expr: `!!document.querySelector('h2')` },
          { id: 'p-exists', label: 'a <p> exists', expr: `!!document.querySelector('p')` },
          { id: 'li-count', label: 'the list has 2+ items', expr: `document.querySelectorAll('ul li').length >= 2` },
        ],
      },
      {
        title: 'Paint it',
        text: 'Switch to the styles.css tab and give the h1 a color and the body a font-family of your choice.',
        hint: 'Check that you are in the `styles.css` tab. A CSS rule names an element first, then lists its settings inside curly braces. You need one rule for the heading and one for the whole page.',
        snippet: { file: 'styles.css', code: `body { font-family: system-ui, sans-serif; }\nh1 { color: #38bdf8; }\n` },
        tests: [
          { id: 'h1-color', label: 'the h1 is no longer default black', expr: `getComputedStyle(document.querySelector('h1')).color !== 'rgb(0, 0, 0)'` },
          { id: 'body-font', label: 'body has a custom font-family', expr: `getComputedStyle(document.body).fontFamily.length > 0 && !getComputedStyle(document.body).fontFamily.startsWith('Times')` },
        ],
      },
      {
        title: 'Boss check',
        text: 'Final polish: give the <ul> a class of "goals", then style .goals in CSS with a background and some padding. Watch the DOM tree pane show your class.',
        hint: 'There are two files to change. The class goes on the list\'s opening tag in `index.html`, and the rule goes in `styles.css`. Class names start with a dot in CSS, but not in HTML.',
        snippet: { file: 'styles.css', code: `.goals { background: #eef6ff; padding: 16px; border-radius: 8px; }\n` },
        tests: [
          { id: 'class-set', label: 'the list has class "goals"', expr: `document.querySelector('ul')?.classList.contains('goals')` },
          { id: 'goals-styled', label: '.goals has padding applied', expr: `parseFloat(getComputedStyle(document.querySelector('.goals'))?.paddingLeft || 0) > 0` },
        ],
      },
    ],
  },
  {
    id: 'js-logic',
    title: '02 · JavaScript',
    type: 'code',
    mode: 'plain',
    heading: 'Mission 02 · Make it think',
    blurb: 'Variables, functions and DOM updates — your first real logic, checked automatically.',
    files: {
      'index.html': `<h1 id="title">Clicker</h1>\n<button id="btn">Click me</button>\n<p id="out">0</p>\n`,
      'main.js': `// Step 1: create the counter variable below\n`,
    },
    steps: [
      {
        title: 'Remember a number',
        text: 'In main.js, declare a variable named count starting at 0 using let.',
        hint: 'A variable needs a keyword, a name and a starting value. Check the spelling of `count`, and that the starting value is a number and not text in quotes.',
        snippet: { file: 'main.js', code: `let count = 0;\n` },
        tests: [
          { id: 'count-exists', label: 'count exists and is 0', expr: `typeof count === 'number' && count === 0` },
        ],
      },
      {
        title: 'React to clicks',
        text: 'Add a click listener to the #btn button that increases count by 1 and writes it into #out.',
        hint: 'There are three jobs: find the button, tell it what to do on every click, and show the new number. The page only shows the number if you write it into the `#out` element inside the click function, not after it.',
        snippet: { file: 'main.js', code: `document.querySelector('#btn').addEventListener('click', () => {\n  count++;\n  document.querySelector('#out').textContent = count;\n});\n` },
        tests: [
          { id: 'click-works', label: 'clicking twice shows 2', expr: `(() => { const b = document.querySelector('#btn'); b.click(); b.click(); return document.querySelector('#out').textContent === '2' })()` },
        ],
      },
      {
        title: 'Level up: a function factory',
        text: 'Write a function makeCounter() that returns a NEW function; each call of the returned function returns 1, then 2, then 3… (this is a closure — the inner function remembers its own count).',
        hint: 'Where the number is stored matters. It has to live inside `makeCounter` but outside the function you return, so that each counter keeps its own. Does your function return another function, or just a number?',
        snippet: { file: 'main.js', code: `function makeCounter() {\n  let n = 0;\n  return () => ++n;\n}\n` },
        tests: [
          { id: 'factory', label: 'makeCounter returns a function', expr: `typeof makeCounter === 'function' && typeof makeCounter() === 'function'` },
          { id: 'closure', label: 'counters count independently', expr: `(() => { const a = makeCounter(), b = makeCounter(); a(); a(); return a() === 3 && b() === 1 })()` },
        ],
      },
      {
        title: 'Boss check',
        text: 'Open the Event Loop tab on the right and press play — then recreate it: console.log("A"), a setTimeout logging "C", a promise .then logging "B", and console.log("D"). Predict the order before you run!',
        hint: 'Code that is not waiting for anything runs first. After that, promises go before timers, even a timer of zero. Is each letter logged exactly once?',
        snippet: { file: 'main.js', code: `console.log('A');\nsetTimeout(() => console.log('C'), 0);\nPromise.resolve().then(() => console.log('B'));\nconsole.log('D');\n` },
        tests: [
          { id: 'async-order', label: 'console shows A, D, B, C (async order!)', expr: `new Promise(res => setTimeout(() => res(window.__logs.join(',').includes('A,D,B,C')), 30))` },
        ],
      },
    ],
  },
  {
    id: 'git-basics',
    title: '03 · Git',
    type: 'terminal',
    heading: 'Mission 03 · Time machine',
    blurb: 'A safe, simulated terminal. Type real Git commands and watch the repository X-ray react.',
    files: {},
    steps: [
      {
        title: 'Create the time machine',
        text: 'Every project starts here: initialize a Git repository in this folder.',
        cmd: 'git init',
        tests: [
          { id: 'init', label: 'repository initialized', check: r => r.initialized },
        ],
      },
      {
        title: 'Create & stage a file',
        text: 'Create a file with echo "learning git" > notes.txt, then stage it with git add notes.txt. Watch it move zones in the X-ray →',
        cmd: 'echo "learning git" > notes.txt\ngit add notes.txt',
        tests: [
          { id: 'file', label: 'notes.txt exists in the working directory', check: r => 'notes.txt' in r.files },
          { id: 'staged', label: 'notes.txt is staged (or already committed)', check: r => r.staged.includes('notes.txt') || (r.branches[r.head] ?? []).some(c => 'notes.txt' in c.tree) },
        ],
      },
      {
        title: 'Commit the snapshot',
        text: 'Save the staged change forever with a described commit. Then look at git log.',
        cmd: 'git commit -m "Add first notes"',
        tests: [
          { id: 'commit', label: 'at least 1 commit on the current branch', check: r => (r.branches[r.head] ?? []).length >= 1 },
          { id: 'clean', label: 'staging area is empty again', check: r => r.staged.length === 0 },
        ],
      },
      {
        title: 'Branch off',
        text: 'Create AND switch to a branch called feature/ideas in one command (switch -c). The X-ray shows ★ on your current branch.',
        cmd: 'git switch -c feature/ideas',
        tests: [
          { id: 'branch', label: 'branch feature/ideas exists', check: r => !!r.branches['feature/ideas'] },
          { id: 'head', label: 'you are ON feature/ideas', check: r => r.head === 'feature/ideas' },
        ],
      },
      {
        title: 'Merge it back',
        text: 'On feature/ideas: create ideas.txt, add and commit it. Then switch back to main (run ls: ideas.txt is gone, it lives on the branch) and merge feature/ideas. main should gain the new commit, and the file with it.',
        cmd: 'echo "app idea" > ideas.txt\ngit add .\ngit commit -m "Add ideas"\ngit switch main\nls\ngit merge feature/ideas',
        tests: [
          { id: 'feature-commit', label: 'feature/ideas has 2+ commits', check: r => (r.branches['feature/ideas'] ?? []).length >= 2 },
          { id: 'back-main', label: 'you are back on main', check: r => r.head === 'main' },
          { id: 'merged', label: 'main received the merge', check: r => r.mergedFrom.includes('feature/ideas') && (r.branches.main ?? []).length >= 2 },
        ],
      },
      {
        title: 'Boss check: publish it',
        text: 'Your commits only exist on this machine until you push. Connect a remote named origin, then push main up with the -u flag (it remembers the pairing for next time).',
        cmd: 'git remote add origin https://github.com/you/practice-repo.git\ngit push -u origin main',
        tests: [
          { id: 'remote', label: 'a remote called origin is configured', check: r => !!r.remote },
          { id: 'pushed', label: 'every main commit is on the remote', check: r => (r.pushed.main ?? 0) >= 2 && r.pushed.main === (r.branches.main ?? []).length },
        ],
      },
    ],
  },
  {
    id: 'tailwind-speed',
    title: '04 · Tailwind',
    type: 'code',
    mode: 'tailwind',
    heading: 'Mission 04 · Utility speed-run',
    blurb: 'Tailwind loads from a CDN in the sandbox (needs internet). Style everything without writing a single CSS rule.',
    files: {
      'index.html': `<!-- Style me with class="..." utilities only -->\n<h1>Tailwind speed-run</h1>\n<div id="card">\n  <p>A plain box, for now.</p>\n</div>\n`,
    },
    steps: [
      {
        title: 'Type utilities',
        text: 'Make the h1 huge and colored using classes only: text-4xl, font-bold and a text color like text-sky-500.',
        hint: 'All three classes go in the one `class` attribute of the heading, with a space between them. You do not need any CSS file for this.',
        snippet: { file: 'index.html', replaces: /<h1[\s\S]*?<\/h1>/, code: `<h1 class="text-4xl font-bold text-sky-500">Tailwind speed-run</h1>\n` },
        tests: [
          { id: 'size', label: 'h1 renders at text-4xl (36px)', expr: `getComputedStyle(document.querySelector('h1')).fontSize === '36px'` },
          { id: 'color', label: 'h1 has a utility color', expr: `getComputedStyle(document.querySelector('h1')).color !== 'rgb(0, 0, 0)'` },
        ],
      },
      {
        title: 'Build a card',
        text: 'Turn #card into a real card: rounded-xl, p-6, shadow-lg and a light background like bg-slate-100.',
        hint: 'The classes go on the element that already has the id `card`, not on the paragraph inside it. Keep the id where it is.',
        snippet: { file: 'index.html', replaces: /<div id="card"[\s\S]*?<\/div>/, code: `<div id="card" class="rounded-xl p-6 shadow-lg bg-slate-100">\n  <p>A styled box!</p>\n</div>\n` },
        tests: [
          { id: 'radius', label: 'card has rounded corners', expr: `parseFloat(getComputedStyle(document.querySelector('#card')).borderRadius) > 4` },
          { id: 'pad', label: 'card has p-6 padding (24px)', expr: `getComputedStyle(document.querySelector('#card')).paddingLeft === '24px'` },
        ],
      },
      {
        title: 'Flex it',
        text: 'Wrap the h1 and card in a <main> with flex flex-col items-center gap-6 p-8 so everything centers with even spacing.',
        hint: 'The new element has to open above the heading and close below the card, so that both sit inside it. The layout classes belong on that outer element.',
        snippet: { file: 'index.html', replaces: /<h1[\s\S]*<\/div>/, code: `<main class="flex flex-col items-center gap-6 p-8">\n  <h1 class="text-4xl font-bold text-sky-500">Tailwind speed-run</h1>\n  <div id="card" class="rounded-xl p-6 shadow-lg bg-slate-100">\n    <p>A styled box!</p>\n  </div>\n</main>\n` },
        tests: [
          { id: 'flex', label: 'main is a flex column', expr: `getComputedStyle(document.querySelector('main')).flexDirection === 'column'` },
          { id: 'wrapped', label: 'the h1 and #card are inside main', expr: `!!document.querySelector('main h1') && !!document.querySelector('main #card')` },
          { id: 'centered', label: 'items are centered', expr: `getComputedStyle(document.querySelector('main')).alignItems === 'center'` },
        ],
      },
      {
        title: 'Boss check: hover state',
        text: 'Add a button with a background color class AND a hover: variant (e.g. bg-sky-500 hover:bg-sky-600), plus px-5 py-2 rounded-lg text-white.',
        hint: 'A hover class is a normal color class with a prefix in front of it. The button needs both: the normal color, and a slightly different one for when the mouse is over it.',
        snippet: { file: 'index.html', code: `<button class="bg-sky-500 hover:bg-sky-600 px-5 py-2 rounded-lg text-white font-semibold">\n  Deploy\n</button>\n` },
        tests: [
          { id: 'btn', label: 'button exists with a hover: class', expr: `!!document.querySelector('button') && document.querySelector('button').className.includes('hover:')` },
          { id: 'btn-styled', label: 'button is padded & rounded', expr: `parseFloat(getComputedStyle(document.querySelector('button')).paddingLeft) >= 16 && parseFloat(getComputedStyle(document.querySelector('button')).borderRadius) > 0` },
        ],
      },
    ],
  },
  {
    id: 'react-components',
    title: '05 · React',
    type: 'code',
    mode: 'react',
    heading: 'Mission 05 · Think in components',
    blurb: 'Real JSX compiled in the sandbox (needs internet). Build components, pass props, add state.',
    files: {
      'index.html': `<div id="root"></div>\n\n<style>\n  /* preview styling so your components look like a real app */\n  html { background: #0f1117; }\n  body {\n    margin: 0; min-height: 100vh;\n    display: grid; place-items: center;\n    background: #0f1117; color: #e8ebf4;\n    font-family: system-ui, sans-serif;\n    text-align: center;\n  }\n  h1 { font-size: 2.2rem; margin: 0.3em 0; }\n  p { color: #9aa3b8; }\n  ul { list-style: none; padding: 0; }\n  li { background: #1a2032; margin: 6px auto; padding: 10px 22px; border-radius: 10px; width: fit-content; }\n  button {\n    background: #56d4dd; color: #0f1117; border: 0;\n    padding: 12px 26px; border-radius: 999px;\n    font-size: 1rem; font-weight: 700; cursor: pointer;\n  }\n  button:hover { transform: scale(1.05); }\n</style>\n`,
      'app.jsx': `// React & ReactDOM are already loaded — no imports needed here.\n// The preview re-runs automatically ~1s after you stop typing.\n\nfunction App() {\n  return <h1>⚛️ edit me in app.jsx</h1>\n}\n\nReactDOM.createRoot(document.getElementById('root')).render(<App />)\n`,
    },
    steps: [
      {
        title: 'Render your first component',
        text: 'The starter already mounts <App /> into #root. Make it yours: change the h1 text, then add a <p> tagline under it (wrap both in a <div> — JSX needs one root element).',
        hint: 'A component can only return one outer element. Are your heading and your tagline both inside the same wrapper?',
        snippet: { file: 'app.jsx', replace: true, code: `function App() {\n  return (\n    <div>\n      <h1>Hello, React!</h1>\n      <p>My first component</p>\n    </div>\n  )\n}\n\nReactDOM.createRoot(document.getElementById('root')).render(<App />)\n` },
        tests: [
          { id: 'mounted', label: '#root contains an <h1>', expr: `!!document.querySelector('#root h1')` },
          { id: 'tagline', label: 'a <p> renders under it', expr: `!!document.querySelector('#root p')` },
        ],
      },
      {
        title: 'JSX is JavaScript',
        text: 'Inside App, create a const name = "yourname" and render it in the h1 with {curly braces}, plus a <p> that calculates {5 * 25}.',
        hint: 'Quotes make text, and curly braces make React work something out. If the page shows the sum itself instead of its result, look at what surrounds it.',
        snippet: { file: 'app.jsx', replace: true, code: `function App() {\n  const name = "Ada"\n  return (\n    <div>\n      <h1>Hello, {name}!</h1>\n      <p>XP: {5 * 25}</p>\n    </div>\n  )\n}\n\nReactDOM.createRoot(document.getElementById('root')).render(<App />)\n` },
        tests: [
          { id: 'expr', label: 'the page shows the result of 5 * 25 (125)', expr: `document.querySelector('#root').textContent.includes('125')` },
        ],
      },
      {
        title: 'Props & lists',
        text: 'Create a Skill component taking a {name} prop and rendering an <li>. In App, map over ["HTML","CSS","JS"] rendering a <Skill> for each (with key).',
        hint: 'Build it in two parts. First make one `Skill` show the name it is given. Then, inside the list in `App`, turn every item of the array into a `Skill`. Did the map return something for each item?',
        snippet: { file: 'app.jsx', code: `function Skill({ name }) {\n  return <li>{name}</li>\n}\n\n// inside App's JSX:\n// <ul>{["HTML","CSS","JS"].map(s => <Skill key={s} name={s} />)}</ul>\n` },
        tests: [
          { id: 'list', label: 'a <ul> renders 3 <li> items', expr: `document.querySelectorAll('#root ul li').length === 3` },
        ],
      },
      {
        title: 'Boss check: state',
        text: 'Add a counter with const [count, setCount] = React.useState(0) and a <button> that increments it. Then render <Counter /> inside App. The checker will click your button twice.',
        hint: 'Changing a normal variable does not redraw the page. The number has to change through `setCount`, from inside the button\'s click handler. Is `Counter` also placed inside `App`?',
        snippet: { file: 'app.jsx', code: `function Counter() {\n  const [count, setCount] = React.useState(0)\n  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>\n}\n// render <Counter /> inside App\n` },
        tests: [
          { id: 'state', label: 'two clicks make the button show 2', expr: `new Promise(res => { const b = document.querySelector('#root button'); if (!b) return res(false); b.click(); setTimeout(() => { document.querySelector('#root button')?.click(); setTimeout(() => res(/\\b2\\b/.test(document.querySelector('#root button')?.textContent)), 60) }, 60) })` },
        ],
      },
    ],
  },
  {
    id: 'three-scene',
    title: '06 · Three.js',
    type: 'code',
    mode: 'module',
    heading: 'Mission 06 · Enter the third dimension',
    blurb: 'Three.js imports from a CDN (needs internet). Build a live 3D scene step by step — assign window.scene so the checker can X-ray it.',
    files: {
      'index.html': `<!-- the canvas will be appended by your code -->\n<style>body { margin: 0; }</style>\n`,
      'main.js': `import * as THREE from 'three'\n\n// Step 1: scene, camera, renderer — and window.scene = scene\n`,
    },
    steps: [
      {
        title: 'Scene, camera, renderer',
        text: 'Create the movie set: a Scene (set window.scene = scene), a PerspectiveCamera at z = 5, a WebGLRenderer sized to the window and appended to document.body, then render once.',
        hint: 'Go through the parts in order: scene, camera, renderer, and then one render at the very end. If the screen stays empty, check that the renderer\'s canvas was added to the page and that the camera was moved back.',
        snippet: { file: 'main.js', code: `const scene = new THREE.Scene()\nscene.background = new THREE.Color('#0b0d14')\nwindow.scene = scene\n\nconst camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000)\ncamera.position.z = 5\n\nconst renderer = new THREE.WebGLRenderer({ antialias: true })\nrenderer.setSize(innerWidth, innerHeight)\ndocument.body.appendChild(renderer.domElement)\n\nrenderer.render(scene, camera)\n` },
        tests: [
          { id: 'canvas', label: 'a <canvas> is on the page', expr: `new Promise(res => setTimeout(() => res(!!document.querySelector('canvas')), 400))` },
          { id: 'scene', label: 'window.scene is a THREE.Scene', expr: `new Promise(res => setTimeout(() => res(!!window.scene?.isScene), 400))` },
        ],
      },
      {
        title: 'Add a mesh',
        text: 'Give the world an object: a BoxGeometry + MeshBasicMaterial mesh, added to the scene before the render call.',
        hint: 'A mesh is a shape plus a material. Creating it is not enough: it also has to be added to the scene, and that must happen before the scene is rendered.',
        snippet: { file: 'main.js', code: `const cube = new THREE.Mesh(\n  new THREE.BoxGeometry(1, 1, 1),\n  new THREE.MeshBasicMaterial({ color: 0xa78bfa })\n)\nscene.add(cube)\nrenderer.render(scene, camera)\n` },
        tests: [
          { id: 'mesh', label: 'the scene contains a mesh', expr: `new Promise(res => setTimeout(() => res(window.scene?.children.some(c => c.isMesh)), 400))` },
        ],
      },
      {
        title: 'Bring it alive',
        text: 'Replace the single render with an animation loop: requestAnimationFrame + rotate the cube a little each frame. The checker watches for movement.',
        hint: 'The function that draws a frame has to ask for the next frame itself, or it only runs once. In every frame, change the rotation first and render after it. Did you also start the loop?',
        snippet: { file: 'main.js', code: `function animate() {\n  requestAnimationFrame(animate)\n  cube.rotation.x += 0.01\n  cube.rotation.y += 0.01\n  renderer.render(scene, camera)\n}\nanimate()\n` },
        tests: [
          { id: 'spins', label: 'the cube is rotating', expr: `new Promise(res => setTimeout(() => { const m = window.scene?.children.find(c => c.isMesh); if (!m) return res(false); const r0 = m.rotation.y; setTimeout(() => res(m.rotation.y !== r0), 350) }, 400))` },
        ],
      },
      {
        title: 'Boss check: let there be light',
        text: 'Switch the cube to MeshStandardMaterial and add two lights: an AmbientLight and a colored PointLight positioned off to a side.',
        hint: 'The new material stays black without light, so it needs both lights in the scene. Did you add each light to the scene, and move the colored one away from the center?',
        snippet: { file: 'main.js', code: `// swap the material:\n// new THREE.MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.3, metalness: 0.6 })\nscene.add(new THREE.AmbientLight(0xffffff, 0.4))\nconst light = new THREE.PointLight(0x58a6ff, 40)\nlight.position.set(3, 3, 3)\nscene.add(light)\n` },
        tests: [
          { id: 'lights', label: 'the scene has 2+ lights', expr: `new Promise(res => setTimeout(() => res(window.scene?.children.filter(c => c.isLight).length >= 2), 400))` },
          { id: 'standard', label: 'the mesh uses MeshStandardMaterial', expr: `new Promise(res => setTimeout(() => res(window.scene?.children.find(c => c.isMesh)?.material?.type === 'MeshStandardMaterial'), 400))` },
        ],
      },
    ],
  },
  ...jsMissions,
]

// Names a step in saved progress. It uses the step's first test id, so steps can be
// reordered or added, but renaming that id would let the step pay its XP again.
export const stepKey = (mission, step) => `${mission.id}/${step.tests[0].id}`

export const missionMap = Object.fromEntries(missions.map(m => [m.id, m]))
