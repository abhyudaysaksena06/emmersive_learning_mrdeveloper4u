// Final project. Code blocks marked with a file come from examples/product-viewer,
// which has the full tested app. `npm test` fails if they drift apart.
export const projectPlan = {
  id: 'project-plan',
  title: 'Final project: plan & set up',
  minutes: 45,
  blocks: [
    { t: 'p', text: 'You are going to build what companies pay for: a product viewer. A visitor looks at a product from every side, chooses its colours, sees the price change, and shares the exact version they like. Furniture shops, bike makers and sneaker brands all have one.' },
    { t: 'p', text: 'The example is a desk lamp. Choose your own product: a chair, a pair of headphones, a guitar, or something made by a friend who sells things. A real product makes a far better story in an interview.' },
    { t: 'h', text: 'What it must do' },
    { t: 'list', items: [
      'Load a real .glb model, with progress, and a way to try again when it fails',
      'Offer at least two sets of options, such as colour and material, that change the model and the price',
      'Have one thing that moves or changes smoothly: a light, a lid, a wheel',
      'Keep the choice in the address, so it can be shared and survives a refresh',
      'Turn and zoom by dragging and with buttons, and work from the keyboard alone',
      'Show a photo when there is no WebGL, and still let people choose',
      'Paint only when something changes',
      'Have unit tests for the rules, browser tests, a README and a public link',
    ]},
    { t: 'h', text: 'Plan before you type' },
    { t: 'p', text: 'Draw the page on paper, for a phone and for a desktop. Then write down the options as data. What can be chosen, what is it called, and what does it cost? None of this has anything to do with 3D, and that is the point.' },
    { t: 'code', file: 'src/options.js', code: `export const BASE_PRICE = 8900 // in cents

export const SHADES = {
  coral: { name: 'Coral', color: '#e4572e', price: 0 },
  sage: { name: 'Sage', color: '#7a9e7e', price: 0 },
  ink: { name: 'Ink', color: '#27364f', price: 0 },
  sun: { name: 'Sun', color: '#f2b134', price: 500 },
}

export const FINISHES = {
  black: { name: 'Black', color: '#23252b', roughness: 0.35, price: 0 },
  brass: { name: 'Brass', color: '#c9a04e', roughness: 0.22, price: 2000 },
}`, explain: [
      '8900 — money in whole cents, so that adding it up is exact',
      'coral, sage, … — the keys go into the address, so keep them short and do not change them later',
      'price: 500 — what this option adds',
      'roughness — an option may change more than the colour; brass is shinier than the black paint',
    ]},
    { t: 'h', text: 'Set it up' },
    { t: 'code', lang: 'bash', code: `npm create vite@latest product-viewer -- --template vanilla
cd product-viewer
npm install three
npm install -D vitest oxlint @playwright/test @types/three
npx playwright install chromium
git init -b main
git add .
git commit -m "Start from the Vite template"` },
    { t: 'p', text: '@types/three gives your editor the names and descriptions of everything in Three.js, also when you write plain JavaScript.' },
    { t: 'h', text: 'Split the work' },
    { t: 'list', items: [
      'Milestone 1: the rules with their tests, and the model',
      'Milestone 2: the stage. Camera, light, floor and controls',
      'Milestone 3: the options, and what happens while loading and when it fails',
      'Milestone 4: browser tests, publishing and showing it',
    ]},
    { t: 'p', text: 'Open a GitHub issue for each one, work on a branch, and close the issue from the pull request.' },
    { t: 'h', text: 'The finished example' },
    { t: 'code', lang: 'text', code: `https://github.com/abhyudaysaksena06/emmersive_learning_mrdeveloper4u/tree/main/examples/product-viewer` },
    { t: 'tip', text: 'Do not search for the perfect model for three days. Start with a simple one, and swap it when everything works. That is one line of code.' },
  ],
  exercise: {
    task: 'Choose a product and write its options down as data. Set up the project, push it to a public GitHub repo and open the four issues. Then add the page below, with your own texts, and merge it with your first pull request.',
    hint: 'The photo in #viewer comes first in the HTML on purpose. Until your model works, any picture of the right size will do.',
    solution: `// ──── index.html ────
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Choose the colours of the Arc desk lamp and look at it from every side." />
    <link rel="icon" href="data:image/svg+xml,<svg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 100 100%27><text y=%27.9em%27 font-size=%2790%27>💡</text></svg>" />
    <title>Arc desk lamp</title>
    <link rel="stylesheet" href="/src/style.css" />
    <script type="module" src="/src/main.js"></script>
  </head>
  <body>
    <main>
      <section class="stage" aria-label="Lamp preview">
        <div id="viewer">
          <img id="poster" src="/poster.jpg" width="1200" height="900" alt="The Arc desk lamp in coral and black" />
        </div>
        <div id="tools" role="group" aria-label="Move the view" hidden>
          <button type="button" data-turn="-0.5">Turn left</button>
          <button type="button" data-turn="0.5">Turn right</button>
          <button type="button" data-zoom="0.8">Closer</button>
          <button type="button" data-zoom="1.25">Further</button>
        </div>
        <p id="status" role="status"></p>
        <button type="button" id="retry" hidden>Try again</button>
      </section>

      <form id="options">
        <h1>Arc desk lamp</h1>
        <p>A lamp for late work. About half a metre tall, in steel and painted aluminium, with a warm light.</p>
        <fieldset id="shades"><legend>Shade</legend></fieldset>
        <fieldset id="finishes"><legend>Metal</legend></fieldset>
        <label class="switch"><input type="checkbox" name="on" /> Light on</label>
        <p class="price" aria-live="polite">Price: <span id="price"></span></p>
        <p class="note">Your choice is saved in the address, so you can share this exact lamp.</p>
      </form>
    </main>
  </body>
</html>

// ──── vite.config.js ────
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.js'], // leave e2e/ to Playwright
  },
})

// ──── playwright.config.js ────
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: 'http://localhost:4173',
    // test machines have no graphics card, so let the processor draw
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})`,
  },
}

export const projectModel = {
  id: 'project-model',
  title: 'Milestone 1: rules & model',
  minutes: 60,
  blocks: [
    { t: 'p', text: 'Two jobs that do not need each other, so you can do them in any order: the rules of the shop, and a model that is ready for the web.' },
    { t: 'h', text: 'The rules' },
    { t: 'p', text: 'The address is something that anyone can type into. Read it as you would read a letter from a stranger, and only accept options that exist.' },
    { t: 'code', file: 'src/options.js', code: `export const DEFAULT_CHOICE = { shade: 'coral', finish: 'black', on: false }

// The address can hold anything, so only accept options that exist.
export function readChoice(search) {
  const params = new URLSearchParams(search)
  const pick = (key, options) => Object.hasOwn(options, params.get(key)) ? params.get(key) : DEFAULT_CHOICE[key]
  return { shade: pick('shade', SHADES), finish: pick('finish', FINISHES), on: params.get('on') === '1' }
}

export function writeChoice({ shade, finish, on }) {
  return '?' + new URLSearchParams({ shade, finish, on: on ? '1' : '0' })
}

export function priceOf({ shade, finish }) {
  return BASE_PRICE + SHADES[shade].price + FINISHES[finish].price
}`, explain: [
      'new URLSearchParams(search) — reads ?shade=sage&finish=brass',
      'Object.hasOwn(options, …) — true only for keys you wrote; a plain options[key] would also accept words such as toString',
      "params.get('on') === '1' — everything in an address is text",
      'writeChoice — the way back; the test checks that the two fit together',
    ]},
    { t: 'code', file: 'src/options.test.js', code: `test('a choice survives the trip through the address', () => {
  const choice = { shade: 'sun', finish: 'brass', on: true }
  expect(readChoice(writeChoice(choice))).toEqual(choice)
})

test('unknown or missing options fall back to the default', () => {
  expect(readChoice('')).toEqual(DEFAULT_CHOICE)
  expect(readChoice('?shade=plaid&finish=toString&on=maybe')).toEqual(DEFAULT_CHOICE)
})` },
    { t: 'p', text: 'These tests run in a fraction of a second and need no browser and no graphics card. The mistakes that would cost a shop money are all in this file.' },
    { t: 'h', text: 'The model' },
    { t: 'p', text: 'Find one, make one in Blender, or let a friend make it. Check it against this list before you write any code for it.' },
    { t: 'list', items: [
      'The licence allows it. Note the author and the link in your README now, not later',
      'Each part that should change has its own material, with a clear name: "Shade", not "Material.003"',
      'The size is right: a lamp is half a unit tall, a chair about one',
      'It stands on the floor, in the middle, and faces positive z',
      'It is under 3 MB. The lesson on preparing models shows how',
    ]},
    { t: 'p', text: 'The lamp in the example was built in code, in scripts/make-lamp.js, so that it has no licence to worry about. Have a look: the arms are nested groups, exactly like the robot arm from the pivots lesson.' },
    { t: 'code', file: 'scripts/make-lamp.js', code: `const lower = joint('LowerArm', lamp, [0, 0.05, 0], 0.4)
part('LowerRod', rod(0.26), metal, lower)
part('LowerKnuckle', knuckle(), metal, lower, [0, 0.26, 0])

const upper = joint('UpperArm', lower, [0, 0.26, 0], -1.25)
part('UpperRod', rod(0.24), metal, upper)
part('UpperKnuckle', knuckle(), metal, upper, [0, 0.24, 0])

const head = joint('Head', upper, [0, 0.24, 0], 0.55)
part('Shade', profile([[0.02, 0.03], [0.034, 0.028], [0.04, 0.01], [0.05, -0.015], [0.095, -0.1], [0.097, -0.104], [0.092, -0.102], [0.047, -0.016], [0.034, 0.008]]), paint, head)
part('Bulb', new THREE.SphereGeometry(0.028, 32, 24), glass, head, [0, -0.05, 0])`, explain: [
      'joint(name, parent, place, angle) — a group that acts as a hinge',
      'rod and knuckle — the visible parts, hanging in the joint',
      "'Head' — the light will be attached here later, so the name matters",
      'profile([…]) — a list of points, spun around the y axis with LatheGeometry',
    ]},
    { t: 'tip', text: 'Put the finished .glb into gltf-viewer.donmccurdy.com. If it looks right there, every problem you meet from now on is in your code, and that is good to know.' },
  ],
  exercise: {
    task: 'Write src/options.js with its tests until npm test is green. Then get your model ready, save it as public/models/, and write its file size and number of triangles into your README.',
    hint: 'Write the test for unknown options first. ?shade=plaid is what happens when you rename a colour and someone opens an old link.',
    solution: `// ──── src/options.js ────
// What can be ordered and what it costs. No page and no 3D in here, so it is easy to test.
export const BASE_PRICE = 8900 // in cents

export const SHADES = {
  coral: { name: 'Coral', color: '#e4572e', price: 0 },
  sage: { name: 'Sage', color: '#7a9e7e', price: 0 },
  ink: { name: 'Ink', color: '#27364f', price: 0 },
  sun: { name: 'Sun', color: '#f2b134', price: 500 },
}

export const FINISHES = {
  black: { name: 'Black', color: '#23252b', roughness: 0.35, price: 0 },
  brass: { name: 'Brass', color: '#c9a04e', roughness: 0.22, price: 2000 },
}

export const DEFAULT_CHOICE = { shade: 'coral', finish: 'black', on: false }

// The address can hold anything, so only accept options that exist.
export function readChoice(search) {
  const params = new URLSearchParams(search)
  const pick = (key, options) => Object.hasOwn(options, params.get(key)) ? params.get(key) : DEFAULT_CHOICE[key]
  return { shade: pick('shade', SHADES), finish: pick('finish', FINISHES), on: params.get('on') === '1' }
}

export function writeChoice({ shade, finish, on }) {
  return '?' + new URLSearchParams({ shade, finish, on: on ? '1' : '0' })
}

export function priceOf({ shade, finish }) {
  return BASE_PRICE + SHADES[shade].price + FINISHES[finish].price
}

export const formatPrice = (cents) =>
  new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' }).format(cents / 100)

export function describe({ shade, finish, on }) {
  const colour = SHADES[shade].name.toLowerCase()
  const metal = FINISHES[finish].name.toLowerCase()
  return \`Desk lamp in \${colour} and \${metal}, switched \${on ? 'on' : 'off'}\`
}

// ──── src/options.test.js ────
import { expect, test } from 'vitest'
import { DEFAULT_CHOICE, describe as inWords, formatPrice, priceOf, readChoice, writeChoice } from './options.js'

test('a choice survives the trip through the address', () => {
  const choice = { shade: 'sun', finish: 'brass', on: true }
  expect(readChoice(writeChoice(choice))).toEqual(choice)
})

test('unknown or missing options fall back to the default', () => {
  expect(readChoice('')).toEqual(DEFAULT_CHOICE)
  expect(readChoice('?shade=plaid&finish=toString&on=maybe')).toEqual(DEFAULT_CHOICE)
})

test('extras are added to the price', () => {
  expect(priceOf({ shade: 'coral', finish: 'black' })).toBe(8900)
  expect(priceOf({ shade: 'sun', finish: 'brass' })).toBe(11400)
  expect(formatPrice(11400)).toBe('€114.00')
})

test('the lamp can be described in words', () => {
  expect(inWords({ shade: 'ink', finish: 'brass', on: true })).toBe('Desk lamp in ink and brass, switched on')
})`,
  },
}

export const projectStage = {
  id: 'project-stage',
  title: 'Milestone 2: the stage',
  minutes: 75,
  blocks: [
    { t: 'p', text: 'Now build the photo studio: a floor, good light, a camera with limits. Put a plain box in it for now. When a box looks good in your studio, your product will too.' },
    { t: 'h', text: 'Light that sells' },
    { t: 'code', file: 'src/viewer.js', code: `  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#d9d4cb')
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.6
  pmrem.dispose()

  const sun = new THREE.DirectionalLight('white', 1.2)
  sun.position.set(0.8, 1.5, 1)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 6
  sun.shadow.bias = -0.0005
  Object.assign(sun.shadow.camera, { left: -0.6, right: 0.6, top: 0.6, bottom: -0.6, near: 0.5, far: 4 })
  scene.add(sun)`, explain: [
      'environmentIntensity = 0.6 — the room gives reflections and soft light, but leaves something for the sun to do',
      'pmrem.dispose() — the helper has done its job, so free it',
      'one light with a shadow — it ties the product to the floor',
      'left: -0.6 … — the shadow area is just bigger than the lamp, so its edge stays fine',
    ]},
    { t: 'p', text: 'The background, the floor and the fog have the same colour. The edge of the floor disappears, and you get the endless background you know from product photos.' },
    { t: 'h', text: 'Paint only when something changed' },
    { t: 'code', file: 'src/viewer.js', code: `  function requestRender() {
    if (requested) return
    requested = true
    requestAnimationFrame(paint)
  }

  function paint(now) {
    requested = false
    const delta = Math.min((now - last) / 1000, 0.05)
    last = now
    let busy = false
    for (const update of updates) busy = update(delta) || busy
    renderer.render(scene, camera)
    if (busy) requestRender()
  }
  controls.addEventListener('change', requestRender)`, explain: [
      'if (requested) return — many changes, one frame',
      'Math.min(…, 0.05) — after a long pause the first step would be huge, and a fading light would jump',
      'busy = update(delta) || busy — each part says whether it is still moving; every update runs, because it stands on the left',
      'if (busy) requestRender() — the loop keeps itself alive only as long as something moves',
    ]},
    { t: 'p', text: 'Compare that with a loop that runs forever. A visitor who reads your text for three minutes would have paid for 10,000 identical pictures with their battery.' },
    { t: 'h', text: 'Controls that do not annoy' },
    { t: 'code', file: 'src/viewer.js', code: `  const controls = new OrbitControls(camera, canvas)
  controls.target.set(0.08, 0.21, 0)
  controls.enablePan = false
  controls.enableZoom = false // the wheel scrolls the page; there are buttons for zooming
  controls.minDistance = MIN_DISTANCE
  controls.maxDistance = MAX_DISTANCE
  controls.maxPolarAngle = Math.PI / 2 - 0.05
  canvas.style.touchAction = 'pan-y' // a finger moving up or down scrolls the page too
  controls.update()`, explain: [
      'enableZoom = false — on a page that scrolls, the wheel belongs to the page',
      'maxPolarAngle — a little above the floor, so nobody looks at the lamp from below',
      "touchAction = 'pan-y' — on a phone, sideways turns the lamp, and up and down scrolls the page",
    ]},
    { t: 'p', text: 'OrbitControls sets touch-action to none, so set yours after creating the controls.' },
    { t: 'h', text: 'Buttons do the same as the mouse' },
    { t: 'code', file: 'src/viewer.js', code: `    turn(angle) {
      offset.subVectors(camera.position, controls.target).applyAxisAngle(up, angle)
      camera.position.copy(controls.target).add(offset)
      controls.update()
    },`, explain: [
      'offset — the arrow from the lamp to the camera',
      'applyAxisAngle(up, angle) — swings that arrow around the lamp',
      'controls.update() — notices the new place and fires "change", which asks for a frame',
    ]},
    { t: 'tip', text: 'Take a screenshot of your studio and put it next to a photo from a shop you like. Then change one thing at a time: the angle, the brightness, the background.' },
  ],
  exercise: {
    task: 'Write createViewer(container) with the light, the floor, controls with limits, turn and zoom, and requestRender. Put a box in the middle. Then check with console.count in paint that nothing is painted while you do nothing.',
    hint: 'Give the container a height in CSS first. If you see one frame and then nothing when you drag, the change listener on the controls is missing.',
    solution: `// ──── src/viewer.js ────
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const MIN_DISTANCE = 0.7
const MAX_DISTANCE = 2

// The stage: camera, light, floor and controls. It only paints when something changed.
export function createViewer(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  const canvas = renderer.domElement
  canvas.setAttribute('role', 'img')

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#d9d4cb')
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.6
  pmrem.dispose()

  const sun = new THREE.DirectionalLight('white', 1.2)
  sun.position.set(0.8, 1.5, 1)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 6
  sun.shadow.bias = -0.0005
  Object.assign(sun.shadow.camera, { left: -0.6, right: 0.6, top: 0.6, bottom: -0.6, near: 0.5, far: 4 })
  scene.add(sun)

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(6, 64),
    new THREE.MeshStandardMaterial({ color: '#d9d4cb', roughness: 0.9 })
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)
  scene.fog = new THREE.Fog('#d9d4cb', 2, 5)

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 10)
  camera.position.set(0.35, 0.45, 1.25)

  const controls = new OrbitControls(camera, canvas)
  controls.target.set(0.08, 0.21, 0)
  controls.enablePan = false
  controls.enableZoom = false // the wheel scrolls the page; there are buttons for zooming
  controls.minDistance = MIN_DISTANCE
  controls.maxDistance = MAX_DISTANCE
  controls.maxPolarAngle = Math.PI / 2 - 0.05
  canvas.style.touchAction = 'pan-y' // a finger moving up or down scrolls the page too
  controls.update()

  const updates = new Set()
  let requested = false
  let last = 0

  function requestRender() {
    if (requested) return
    requested = true
    requestAnimationFrame(paint)
  }

  function paint(now) {
    requested = false
    const delta = Math.min((now - last) / 1000, 0.05)
    last = now
    let busy = false
    for (const update of updates) busy = update(delta) || busy
    renderer.render(scene, camera)
    if (busy) requestRender()
  }
  controls.addEventListener('change', requestRender)

  new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = container
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height)
    requestRender()
  }).observe(container)

  const offset = new THREE.Vector3()
  const up = new THREE.Vector3(0, 1, 0)

  return {
    canvas,
    requestRender,
    describe: (text) => canvas.setAttribute('aria-label', text),

    add({ object, update }) {
      scene.add(object)
      updates.add(update)
      requestRender()
    },

    turn(angle) {
      offset.subVectors(camera.position, controls.target).applyAxisAngle(up, angle)
      camera.position.copy(controls.target).add(offset)
      controls.update()
    },

    zoom(factor) {
      offset.subVectors(camera.position, controls.target)
      offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, MIN_DISTANCE, MAX_DISTANCE))
      camera.position.copy(controls.target).add(offset)
      controls.update()
    },
  }
}

// ──── src/style.css ────
* { box-sizing: border-box }
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #22242a; background: #f3f0ea }
main { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; min-height: 100vh }
[hidden] { display: none !important }

.stage { position: relative; background: #d9d4cb }
#viewer { height: 60vh; overflow: hidden }
#viewer canvas { display: block }
#poster { display: block; width: 100%; height: 100%; object-fit: cover }
#tools { position: absolute; inset: auto 0 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding: 12px }
#status { position: absolute; inset: 0 0 auto; margin: 0; padding: 12px 16px; text-align: center }
#retry { position: absolute; top: 48px; left: 50%; translate: -50% }

button { min-height: 44px; padding: 0 16px; font: inherit; color: inherit; background: #fff; border: 1px solid #8b8579; border-radius: 8px; cursor: pointer }
button:hover { background: #efe9dd }
:focus-visible { outline: 3px solid #1d5fd1; outline-offset: 2px }

form { padding: 24px; max-width: 480px }
h1 { margin: 0; line-height: 1.2 }
fieldset { display: grid; gap: 4px; margin: 0 0 16px; padding: 0; border: 0 }
legend { margin-bottom: 4px; font-weight: 600 }
label { display: flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer }
input { width: 20px; height: 20px; accent-color: #1d5fd1 }
.dot { width: 24px; height: 24px; border-radius: 50%; border: 1px solid #0004 }
.switch { font-weight: 600 }
.price { font-size: 1.5rem; font-weight: 700 }
.note { color: #55514a }

@media (min-width: 800px) {
  main { grid-template-columns: minmax(0, 1fr) 400px }
  #viewer { height: 100vh }
  .stage { position: sticky; top: 0; height: 100vh }
}`,
  },
}

export const projectOptions = {
  id: 'project-options',
  title: 'Milestone 3: options, light & failure',
  minutes: 75,
  blocks: [
    { t: 'p', text: 'The pieces meet. The form changes the choice, and one function brings the page and the lamp in line with it.' },
    { t: 'h', text: 'The lamp and what it can do' },
    { t: 'code', file: 'src/lamp.js', code: `  const materials = {}
  object.traverse((part) => {
    if (!part.isMesh) return
    part.castShadow = true
    part.receiveShadow = true
    materials[part.material.name] = part.material
  })
  const { Shade: shade, Metal: metal, Bulb: bulb } = materials

  // The light hangs in the head of the lamp, so it shines wherever the head points.
  const light = new THREE.SpotLight('#ffcf8a', 0, 2, 1, 0.6)
  light.position.y = -0.05
  light.target.position.y = -1
  object.getObjectByName('Head').add(light, light.target)`, explain: [
      'traverse — every part throws a shadow and catches one, so the arm darkens the base',
      'materials[part.material.name] — collected once, so changing a colour later needs no search',
      "getObjectByName('Head').add(light) — the light hangs in the head and moves with it",
      'light.target — a spot light looks at its target; as part of the head, it always shines out of the shade',
    ]},
    { t: 'code', file: 'src/lamp.js', code: `    show(choice) {
      shade.color.set(SHADES[choice.shade].color)
      metal.color.set(FINISHES[choice.finish].color)
      metal.roughness = FINISHES[choice.finish].roughness
      target = choice.on ? 1 : 0
    },

    // Returns true while the lamp is still changing and needs another frame.
    update(delta) {
      glow = THREE.MathUtils.damp(glow, target, 8, delta)
      if (Math.abs(glow - target) < 0.001) glow = target
      light.intensity = glow * BRIGHTNESS
      bulb.emissiveIntensity = glow * 5
      return glow !== target
    },
  }
}`, explain: [
      'show(choice) — sets the goal; colours change at once, the light fades',
      'damp(glow, target, 8, delta) — on and off within half a second',
      'if (Math.abs(…) < 0.001) — damp comes closer and closer but never arrives, so finish it by hand',
      'return glow !== target — "I am still moving", which keeps the frames coming',
    ]},
    { t: 'h', text: 'One place that shows the state' },
    { t: 'code', file: 'src/main.js', code: `form.addEventListener('change', () => {
  const { shade, finish, on } = form.elements
  choice = { shade: shade.value, finish: finish.value, on: on.checked }
  history.replaceState(null, '', writeChoice(choice))
  show()
})

// One place that brings the page and the lamp in line with the choice.
function show() {
  $('#price').textContent = formatPrice(priceOf(choice))
  if (!lamp) return
  lamp.show(choice)
  viewer.describe(describe(choice))
  viewer.requestRender()
}`, explain: [
      'history.replaceState — changes the address without a new entry, so the back button still leaves the page',
      'if (!lamp) return — choosing works while the model is still loading, or when it never arrives',
      'viewer.describe(…) — the text for screen readers follows the picture',
    ]},
    { t: 'p', text: 'There is no code that says "when sage is clicked, paint it green". The form writes the choice, and show() reads it. Add a third set of options and nothing here changes.' },
    { t: 'h', text: 'Loading, failure and no 3D at all' },
    { t: 'code', file: 'src/main.js', code: `async function start() {
  retry.hidden = true
  status.textContent = 'Loading the 3D lamp…'
  try {
    viewer ??= createViewer($('#viewer'))
    lamp = await loadLamp('/models/lamp.glb', (part) => {
      status.textContent = \`Loading the 3D lamp… \${Math.round(part * 100)}%\`
    })
  } catch (error) {
    console.error(error)
    status.textContent = 'The 3D lamp could not be loaded. You can still choose your colours.'
    retry.hidden = false
    return
  }
  viewer.add(lamp)
  $('#poster').hidden = true
  $('#viewer').append(viewer.canvas)
  $('#tools').hidden = false
  status.textContent = ''
  show()`, explain: [
      'viewer ??= createViewer(…) — when they try again, keep the stage that is already there',
      'the photo is hidden last — only when there is something better to show',
      'You can still choose your colours — tell people what does work, not only what is broken',
    ]},
    { t: 'tip', text: 'Break it on purpose. Rename the .glb and look at the page. Set the network in DevTools to "Offline" and reload. Turn off hardware acceleration in the browser settings.' },
  ],
  exercise: {
    task: 'Load your model and connect the options, the price, the address and the light or whatever your product can do. Then go through every bad case: a slow network, a missing file, no WebGL. Each one must leave a page that makes sense.',
    hint: 'Write show() first and call it from three places: at the start, after each change, and when the model has arrived.',
    solution: `// ──── src/lamp.js ────
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { FINISHES, SHADES } from './options.js'

const BRIGHTNESS = 6

// Loads the model and returns the lamp with the things it can do.
export async function loadLamp(url, onProgress) {
  const { scene: object } = await new GLTFLoader().loadAsync(url, (event) => {
    if (event.lengthComputable) onProgress(event.loaded / event.total)
  })

  const materials = {}
  object.traverse((part) => {
    if (!part.isMesh) return
    part.castShadow = true
    part.receiveShadow = true
    materials[part.material.name] = part.material
  })
  const { Shade: shade, Metal: metal, Bulb: bulb } = materials

  // The light hangs in the head of the lamp, so it shines wherever the head points.
  const light = new THREE.SpotLight('#ffcf8a', 0, 2, 1, 0.6)
  light.position.y = -0.05
  light.target.position.y = -1
  object.getObjectByName('Head').add(light, light.target)

  let glow = 0
  let target = 0

  return {
    object,

    show(choice) {
      shade.color.set(SHADES[choice.shade].color)
      metal.color.set(FINISHES[choice.finish].color)
      metal.roughness = FINISHES[choice.finish].roughness
      target = choice.on ? 1 : 0
    },

    // Returns true while the lamp is still changing and needs another frame.
    update(delta) {
      glow = THREE.MathUtils.damp(glow, target, 8, delta)
      if (Math.abs(glow - target) < 0.001) glow = target
      light.intensity = glow * BRIGHTNESS
      bulb.emissiveIntensity = glow * 5
      return glow !== target
    },
  }
}

// ──── src/main.js ────
import WebGL from 'three/addons/capabilities/WebGL.js'
import { describe, FINISHES, formatPrice, priceOf, readChoice, SHADES, writeChoice } from './options.js'
import { createViewer } from './viewer.js'
import { loadLamp } from './lamp.js'

const $ = (selector) => document.querySelector(selector)
const form = $('#options')
const status = $('#status')
const retry = $('#retry')

let choice = readChoice(location.search)
let viewer = null
let lamp = null

// ── the form ──
function addRadios(fieldset, name, options) {
  for (const [value, option] of Object.entries(options)) {
    const label = document.createElement('label')
    const input = Object.assign(document.createElement('input'), { type: 'radio', name, value })
    const dot = document.createElement('span')
    dot.className = 'dot'
    dot.style.background = option.color
    label.append(input, dot, option.price ? \`\${option.name} (+\${formatPrice(option.price)})\` : option.name)
    fieldset.append(label)
  }
}
addRadios($('#shades'), 'shade', SHADES)
addRadios($('#finishes'), 'finish', FINISHES)
form.elements.shade.value = choice.shade
form.elements.finish.value = choice.finish
form.elements.on.checked = choice.on

form.addEventListener('submit', (event) => event.preventDefault())
form.addEventListener('change', () => {
  const { shade, finish, on } = form.elements
  choice = { shade: shade.value, finish: finish.value, on: on.checked }
  history.replaceState(null, '', writeChoice(choice))
  show()
})

// One place that brings the page and the lamp in line with the choice.
function show() {
  $('#price').textContent = formatPrice(priceOf(choice))
  if (!lamp) return
  lamp.show(choice)
  viewer.describe(describe(choice))
  viewer.requestRender()
}

// ── the 3D part ──
async function start() {
  retry.hidden = true
  status.textContent = 'Loading the 3D lamp…'
  try {
    viewer ??= createViewer($('#viewer'))
    lamp = await loadLamp('/models/lamp.glb', (part) => {
      status.textContent = \`Loading the 3D lamp… \${Math.round(part * 100)}%\`
    })
  } catch (error) {
    console.error(error)
    status.textContent = 'The 3D lamp could not be loaded. You can still choose your colours.'
    retry.hidden = false
    return
  }
  viewer.add(lamp)
  $('#poster').hidden = true
  $('#viewer').append(viewer.canvas)
  $('#tools').hidden = false
  status.textContent = ''
  show()

  viewer.canvas.addEventListener('webglcontextlost', () => { status.textContent = 'The 3D view has paused. One moment…' })
  viewer.canvas.addEventListener('webglcontextrestored', () => {
    status.textContent = ''
    viewer.requestRender()
  })
}

$('#tools').addEventListener('click', ({ target }) => {
  if (target.dataset.turn) viewer.turn(Number(target.dataset.turn))
  if (target.dataset.zoom) viewer.zoom(Number(target.dataset.zoom))
})
retry.addEventListener('click', start)

show()
if (WebGL.isWebGL2Available()) start()
else status.textContent = 'Your browser cannot show 3D, so this is a photo of the lamp.'`,
  },
}

export const projectShip = {
  id: 'project-ship',
  title: 'Milestone 4: test, publish & show it',
  minutes: 75,
  blocks: [
    { t: 'p', text: 'It works on your computer. Now make sure it keeps working, put it online, and present it so that people understand in ten seconds what you can do.' },
    { t: 'h', text: 'Test a page full of pixels' },
    { t: 'p', text: 'A test cannot say whether a lamp is beautiful. It can check that the lamp appears, that the picture changes when it should, and that the bad cases are handled.' },
    { t: 'code', file: 'e2e/viewer.spec.js', code: `test('works with the keyboard alone', async ({ page }) => {
  await page.goto('/')
  await expect(canvas(page)).toBeVisible()
  await page.getByRole('radio', { name: 'Coral' }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio', { name: 'Sage' })).toBeChecked()

  const before = await canvas(page).screenshot()
  await page.getByRole('button', { name: 'Turn right' }).focus()
  await page.keyboard.press('Enter')
  await expect.poll(async () => (await canvas(page).screenshot()).equals(before)).toBe(false)
})

test('a failed download can be tried again', async ({ page }) => {
  await page.route('**/lamp.glb', (route) => route.abort(), { times: 1 })
  await page.goto('/')
  await expect(page.getByRole('status')).toContainText('could not be loaded')
  await expect(page.locator('#poster')).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(canvas(page)).toBeVisible()
})`, explain: [
      'canvas(page) — found by the label you wrote for screen readers, so this tests the label as well',
      'screenshot().equals(before) — not "is it right" but "did it change", which survives different graphics cards',
      'expect.poll — asks again and again, because the frame needs a moment',
      'route.abort(), { times: 1 } — the first download fails and the second works, just like on a train',
    ]},
    { t: 'code', file: 'e2e/viewer.spec.js', code: `test('without 3D there is a photo, and choosing still works', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await page.goto('/')
  await expect(page.locator('#poster')).toBeVisible()
  await expect(page.getByRole('status')).toContainText('cannot show 3D')
  await page.getByRole('radio', { name: /^Sun/ }).check()
  await expect(page.locator('#price')).toHaveText('€94.00')
})`, explain: [
      'getContext = () => null — pretends that this browser has no 3D',
    ]},
    { t: 'p', text: 'Test machines have no graphics card. The setting --enable-unsafe-swiftshader in the Playwright config lets the processor draw instead. It is slow, but correct.' },
    { t: 'h', text: 'Run them on every push' },
    { t: 'code', file: '.github/workflows/ci.yml', code: `name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e` },
    { t: 'h', text: 'Publish' },
    { t: 'list', items: [
      'Connect the repo to Vercel or Netlify. The build command is npm run build and the folder is dist',
      'Open the link on a real phone, with mobile data. Is something on the screen within two seconds?',
      'Run Lighthouse in DevTools. Three.js itself is about 160 KB packed, so the model and the pictures are where you can win',
      'Look at the page with the zoom at 200% and with the keyboard only',
    ]},
    { t: 'h', text: 'Show it' },
    { t: 'p', text: 'Put a ten-second video at the top of the README, then the link, then what it does. Below that, write two or three decisions and why you made them. "It only paints when something changes, which takes the load from constant to nothing" tells an employer more than a list of libraries.' },
    { t: 'h', text: 'Questions you will be asked' },
    { t: 'list', items: [
      'How did you make it fast, and how did you measure that?',
      'What happens on a phone without WebGL?',
      'How would you add fifty products? (Hint: the model, the options and the prices become data)',
      'Why did you, or did you not, use React Three Fiber?',
    ]},
    { t: 'h', text: 'If you want more' },
    { t: 'list', items: [
      'Hotspots with details, using CSS2DObject and real buttons',
      'A button that saves a picture of the chosen version. Render, then call canvas.toBlob in the same moment',
      'Move the camera to the part that is being changed',
      'See it on your own desk: renderer.xr and an AR button for phones',
    ]},
    { t: 'tip', text: 'You have finished the Three.js track. Send the link to three people who do not write code and ask them to choose a lamp for you. What they struggle with is your next issue.' },
  ],
  exercise: {
    task: 'Write the browser tests for your viewer, let them run on every push, publish the site, and finish the README with a video, the link, your decisions and the credit for the model. Then send it to someone.',
    hint: 'Start with one test: the page opens and the canvas with your label is visible. Then add one for each bad case.',
    solution: `// ──── e2e/viewer.spec.js ────
import { expect, test } from '@playwright/test'

const canvas = (page) => page.getByRole('img', { name: /^Desk lamp/ })

test('shows the lamp and hides the photo', async ({ page }) => {
  const errors = []
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  await page.goto('/')
  await expect(canvas(page)).toBeVisible()
  await expect(page.locator('#poster')).toBeHidden()
  await expect(page.getByRole('status')).toBeEmpty()
  expect(errors).toEqual([])
})

test('a choice changes the picture, the price and the address, and survives a reload', async ({ page }) => {
  await page.goto('/')
  await expect(canvas(page)).toBeVisible()
  const before = await canvas(page).screenshot()

  await page.getByRole('radio', { name: 'Sage' }).check()
  await page.getByRole('radio', { name: /^Brass/ }).check()
  await expect(page.locator('#price')).toHaveText('€109.00')
  await expect(page).toHaveURL(/shade=sage&finish=brass/)
  await expect.poll(async () => (await canvas(page).screenshot()).equals(before)).toBe(false)

  await page.reload()
  await expect(page.getByRole('radio', { name: 'Sage' })).toBeChecked()
  await expect(page.getByRole('img', { name: 'Desk lamp in sage and brass, switched off' })).toBeVisible()
})

test('works with the keyboard alone', async ({ page }) => {
  await page.goto('/')
  await expect(canvas(page)).toBeVisible()
  await page.getByRole('radio', { name: 'Coral' }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio', { name: 'Sage' })).toBeChecked()

  const before = await canvas(page).screenshot()
  await page.getByRole('button', { name: 'Turn right' }).focus()
  await page.keyboard.press('Enter')
  await expect.poll(async () => (await canvas(page).screenshot()).equals(before)).toBe(false)
})

test('a failed download can be tried again', async ({ page }) => {
  await page.route('**/lamp.glb', (route) => route.abort(), { times: 1 })
  await page.goto('/')
  await expect(page.getByRole('status')).toContainText('could not be loaded')
  await expect(page.locator('#poster')).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(canvas(page)).toBeVisible()
})

test('without 3D there is a photo, and choosing still works', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await page.goto('/')
  await expect(page.locator('#poster')).toBeVisible()
  await expect(page.getByRole('status')).toContainText('cannot show 3D')
  await page.getByRole('radio', { name: /^Sun/ }).check()
  await expect(page.locator('#price')).toHaveText('€94.00')
})

test('nothing is cut off at the side', async ({ page }) => {
  await page.goto('/')
  await expect(canvas(page)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

// ──── .github/workflows/ci.yml ────
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e`,
  },
}
