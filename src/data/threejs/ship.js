// Three.js lessons: speed, cleaning up, fallbacks, structure, React Three Fiber and WebGPU.
import { html, STAGE, LIGHTS } from './stage.js'

export const performance = {
  id: 'performance',
  title: 'Make it fast',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Your scene runs at 60 frames per second on your laptop. On a three-year-old phone it runs at 12. Most of your visitors have the phone. Speed is not something to add at the end, but it is not magic either: measure, find the one thing that is slow, fix that, measure again.' },
    { t: 'h', text: 'Measure' },
    { t: 'code', lang: 'js', code: `import Stats from 'three/addons/libs/stats.module.js'

const stats = new Stats()
document.body.append(stats.dom)
// in the loop: stats.update()

console.log(renderer.info.render.calls)      // draw calls in the last frame
console.log(renderer.info.render.triangles)
console.log(renderer.info.memory)            // geometries and textures` },
    { t: 'p', text: 'You have about 16 milliseconds for each frame. Two very different workers share them: the processor, which runs your JavaScript and sends draw calls, and the graphics card, which paints pixels.' },
    { t: 'h', text: 'Which one is slow?' },
    { t: 'p', text: 'Make the browser window tiny. If it is suddenly fast, the graphics card had too many pixels to paint. If nothing changes, the processor has too much to do.' },
    { t: 'list', items: [
      'Graphics card: lower the pixel ratio, use fewer lights and shadows, fewer effects, less glass',
      'Processor: fewer draw calls through instancing and merging, less work in the loop, no new objects in the loop',
    ]},
    { t: 'h', text: 'Do not create things in the loop' },
    { t: 'code', lang: 'js', code: `// slow: 60 new vectors a second, for each object
function animate() {
  const target = new THREE.Vector3(0, 1, 0)
  camera.position.lerp(target, 0.1)
}

// fast: one vector, used again and again
const target = new THREE.Vector3()
function animate() {
  target.set(0, 1, 0)
  camera.position.lerp(target, 0.1)
}` },
    { t: 'p', text: 'Everything you throw away has to be collected by the browser, and while it cleans up your animation stops for a moment. That is the small, regular stutter you may have seen.' },
    { t: 'h', text: 'Paint only when something changed' },
    { t: 'p', text: 'A product that nobody touches does not need 60 frames per second. Paint after a change and the fan stays quiet. This is the biggest saving for shop pages.' },
    { t: 'code', lang: 'js', code: `let requested = false

function requestRender() {
  if (requested) return
  requested = true
  requestAnimationFrame(() => {
    requested = false
    renderer.render(scene, camera)
  })
}

controls.addEventListener('change', requestRender)
addEventListener('resize', requestRender)
requestRender()                       // the first picture`, explain: [
      'requested — ten changes in one moment still give only one frame',
      "'change' — OrbitControls fires this when the camera moved",
      'call requestRender() — also after a colour change, or when a model or a texture has loaded',
    ]},
    { t: 'h', text: 'Stop when nobody is looking' },
    { t: 'code', lang: 'js', code: `new IntersectionObserver(([entry]) => {
  renderer.setAnimationLoop(entry.isIntersecting ? animate : null)
}).observe(renderer.domElement)` },
    { t: 'h', text: 'Less detail in the distance' },
    { t: 'code', lang: 'js', code: `const tree = new THREE.LOD()
tree.addLevel(detailedTree, 0)     // up close
tree.addLevel(simpleTree, 15)      // from 15 units away
tree.addLevel(flatPicture, 50)
scene.add(tree)` },
    { t: 'tip', text: 'Test on a real, cheap phone. Connect it with a cable and open chrome://inspect on your computer, and you get DevTools for the page on the phone.' },
  ],
  exercise: {
    task: 'This product page paints 60 frames a second for a chair that does not move. Replace the loop with requestRender(): it paints once at the start, once after each click on a colour, and never more than once per frame, even when it is called ten times.',
    hint: 'Keep a variable requested. Return early when it is true. Set it back to false inside the requestAnimationFrame callback.',
    mode: 'module',
    html: `<style>
  body { margin: 0; overflow: hidden }
  #colors { position: fixed; top: 12px; left: 12px }
</style>
<div id="colors"><button>tomato</button> <button>gold</button> <button>teal</button></div>`,
    starter: `${STAGE}${LIGHTS}
const seat = new THREE.Mesh(new THREE.BoxGeometry(2, 0.3, 2), new THREE.MeshStandardMaterial({ color: 'teal' }))
const back = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 0.3), seat.material)
back.position.set(0, 1, -0.85)
scene.add(seat, back)
camera.position.set(2, 2, 5)
camera.lookAt(0, 0.5, 0)

function requestRender() {
  // paint in the next frame, once
}

document.querySelector('#colors').addEventListener('click', (event) => {
  if (event.target.tagName !== 'BUTTON') return
  seat.material.color.set(event.target.textContent)
})

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
    tests: [
      { id: 'performance-1', label: 'the first picture is painted', expr: `__until(() => renderer.info.render.frame > 0, 1500)` },
      { id: 'performance-2', label: 'it paints nothing while nothing changes', expr: `(async () => { await new Promise(r => setTimeout(r, 200)); const f = renderer.info.render.frame; await new Promise(r => setTimeout(r, 500)); return f > 0 && renderer.info.render.frame === f })()` },
      { id: 'performance-3', label: 'a click on a colour paints one new frame', expr: `(async () => { const f = renderer.info.render.frame; document.querySelector('#colors button').click(); await new Promise(r => setTimeout(r, 400)); return renderer.info.render.frame === f + 1 && seat.material.color.getHex() === new THREE.Color('tomato').getHex() })()` },
      { id: 'performance-4', label: 'ten requests at once still paint one frame', expr: `(async () => { const f = renderer.info.render.frame; for (let i = 0; i < 10; i++) requestRender(); await new Promise(r => setTimeout(r, 400)); return renderer.info.render.frame === f + 1 })()` },
    ],
    solution: `${STAGE}${LIGHTS}
const seat = new THREE.Mesh(new THREE.BoxGeometry(2, 0.3, 2), new THREE.MeshStandardMaterial({ color: 'teal' }))
const back = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 0.3), seat.material)
back.position.set(0, 1, -0.85)
scene.add(seat, back)
camera.position.set(2, 2, 5)
camera.lookAt(0, 0.5, 0)

let requested = false
function requestRender() {
  if (requested) return
  requested = true
  requestAnimationFrame(() => {
    requested = false
    renderer.render(scene, camera)
  })
}

document.querySelector('#colors').addEventListener('click', (event) => {
  if (event.target.tagName !== 'BUTTON') return
  seat.material.color.set(event.target.textContent)
  requestRender()
})

requestRender()`,
  },
}

export const cleanUp = {
  id: 'clean-up-memory',
  title: 'Clean up after yourself',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'JavaScript throws away objects you no longer use. The graphics card does not. Remove a mesh from the scene and its geometry and textures stay in the memory of the card until you say otherwise. A shop where visitors open twenty products one after another gets slower and slower, and then the tab crashes.' },
    { t: 'h', text: 'remove hides, dispose frees' },
    { t: 'code', lang: 'js', code: `scene.remove(mesh)            // no longer drawn, still in memory

mesh.geometry.dispose()       // frees the points
mesh.material.dispose()       // frees the shader
mesh.material.map?.dispose()  // frees the picture; the material does not do it for you` },
    { t: 'h', text: 'A whole model' },
    { t: 'code', lang: 'js', code: `function disposeModel(model) {
  model.removeFromParent()
  model.traverse((part) => {
    if (!part.isMesh) return
    part.geometry.dispose()
    for (const material of [part.material].flat()) {
      for (const value of Object.values(material)) {
        if (value?.isTexture) value.dispose()
      }
      material.dispose()
    }
  })
}`, explain: [
      'removeFromParent() — take it out of the scene first',
      '[part.material].flat() — a mesh can have one material or a list; this handles both',
      'Object.values(material) — look at everything on the material and free each picture: map, normalMap and so on',
    ]},
    { t: 'p', text: 'Careful with things you share. If ten trees use one geometry, dispose of it when the last tree is gone. Should you free something that is still in use, Three.js quietly uploads it again. Nothing breaks, but it costs time.' },
    { t: 'h', text: 'When the whole viewer closes' },
    { t: 'code', lang: 'js', code: `function destroyViewer() {
  renderer.setAnimationLoop(null)     // stop painting
  observer.disconnect()               // stop listening
  controls.dispose()
  disposeModel(scene)
  renderer.dispose()
  renderer.forceContextLoss()         // give the graphics card back
  renderer.domElement.remove()
}` },
    { t: 'p', text: 'In a single-page app this matters a lot. Browsers allow about 16 WebGL canvases at a time and then switch off the oldest one. If your canvas goes black after a few page changes, you forgot this function.' },
    { t: 'h', text: 'Prove it' },
    { t: 'code', lang: 'js', code: `console.log(renderer.info.memory)   // { geometries: 12, textures: 5 }` },
    { t: 'p', text: 'Open and close the same product ten times. The numbers should return to where they were. If they climb, something is not being freed.' },
    { t: 'tip', text: 'React Three Fiber frees most things for you when a component disappears. That is one of the best reasons to use it.' },
  ],
  exercise: {
    task: 'Every click on "next" replaces the product, and the memory keeps growing. Write disposeModel(model) so it takes the model out of the scene and frees its geometries, materials and textures, and use it in next().',
    hint: 'traverse the model. For each mesh: geometry.dispose(), material.map?.dispose() and material.dispose().',
    mode: 'module',
    html: `<style>
  body { margin: 0; overflow: hidden }
  #next { position: fixed; top: 12px; left: 12px }
</style>
<button id="next">next product</button>`,
    starter: `${STAGE}${LIGHTS}
function makeProduct() {
  const model = new THREE.Group()
  for (let i = 0; i < 3; i++) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'hsl(' + Math.random() * 360 + ' 70% 60%)'
    ctx.fillRect(0, 0, 64, 64)
    const part = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(canvas) })
    )
    part.position.x = (i - 1) * 1.4
    model.add(part)
  }
  return model
}

function disposeModel(model) {
  // take it out of the scene and free everything
}

let current = makeProduct()
scene.add(current)

function next() {
  scene.remove(current)
  current = makeProduct()
  scene.add(current)
}
document.querySelector('#next').addEventListener('click', next)

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
    tests: [
      { id: 'clean-up-memory-1', label: 'after ten products only one is in the scene', expr: `(() => { for (let i = 0; i < 10; i++) { next(); renderer.render(scene, camera) } return scene.children.filter(c => c.isGroup).length === 1 && current.parent === scene })()` },
      { id: 'clean-up-memory-2', label: 'the memory holds only 3 geometries', expr: `(() => { renderer.render(scene, camera); return renderer.info.memory.geometries === 3 })()` },
      { id: 'clean-up-memory-3', label: 'the number of textures stays the same', expr: `(() => { renderer.render(scene, camera); const n = renderer.info.memory.textures; for (let i = 0; i < 5; i++) { next(); renderer.render(scene, camera) } return renderer.info.memory.textures === n })()` },
      { id: 'clean-up-memory-4', label: 'the materials are freed as well', expr: `(() => { const model = makeProduct(); scene.add(model); let freed = 0; model.children.forEach(p => p.material.addEventListener('dispose', () => freed++)); disposeModel(model); return freed === 3 && !model.parent })()` },
    ],
    solution: `${STAGE}${LIGHTS}
function makeProduct() {
  const model = new THREE.Group()
  for (let i = 0; i < 3; i++) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'hsl(' + Math.random() * 360 + ' 70% 60%)'
    ctx.fillRect(0, 0, 64, 64)
    const part = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(canvas) })
    )
    part.position.x = (i - 1) * 1.4
    model.add(part)
  }
  return model
}

function disposeModel(model) {
  model.removeFromParent()
  model.traverse((part) => {
    if (!part.isMesh) return
    part.geometry.dispose()
    part.material.map?.dispose()
    part.material.dispose()
  })
}

let current = makeProduct()
scene.add(current)

function next() {
  disposeModel(current)
  current = makeProduct()
  scene.add(current)
}
document.querySelector('#next').addEventListener('click', next)

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
  },
}

export const fallbacks = {
  id: 'fallbacks-accessibility',
  title: '3D for everyone',
  minutes: 17,
  blocks: [
    { t: 'p', text: 'Some of your visitors have a browser without 3D, cannot use a mouse, cannot see the picture, or feel sick when things move. A canvas on its own gives every one of them nothing. Four small additions fix that, and they are the first thing an experienced reviewer will look for.' },
    { t: 'h', text: '1. No WebGL? Show a picture' },
    { t: 'code', lang: 'js', code: `import WebGL from 'three/addons/capabilities/WebGL.js'

if (WebGL.isWebGL2Available()) {
  startViewer()
} else {
  document.querySelector('#fallback').hidden = false
}` },
    { t: 'p', text: 'Start with the picture in the HTML and hide it once the 3D version runs. Then a visitor sees something from the first moment, even if your JavaScript fails to load.' },
    { t: 'h', text: '2. Respect "less motion"' },
    { t: 'code', lang: 'js', code: `const lessMotion = matchMedia('(prefers-reduced-motion: reduce)')

function applyMotion() {
  controls.autoRotate = !lessMotion.matches
  controls.enableDamping = !lessMotion.matches
}
lessMotion.addEventListener('change', applyMotion)
applyMotion()`, explain: [
      'prefers-reduced-motion — a setting in Windows, macOS, iOS and Android; people switch it on because motion makes them ill',
      "'change' — reacts at once when they switch it while your page is open",
    ]},
    { t: 'p', text: 'Turning the object by hand is still fine, because the visitor is in control. It is motion that starts by itself, large camera flights and moving backgrounds that cause trouble.' },
    { t: 'h', text: '3. Say what it is' },
    { t: 'code', lang: 'js', code: `const canvas = renderer.domElement
canvas.setAttribute('role', 'img')
canvas.setAttribute('aria-label', 'A desk lamp with an orange shade, seen from the front')` },
    { t: 'p', text: 'Change the text when the picture changes. And repeat important facts, such as size, material and price, as normal text on the page.' },
    { t: 'h', text: '4. Buttons for everything' },
    { t: 'p', text: 'Anything a mouse can do in the canvas needs a real button beside it: turn left, turn right, zoom in, choose a colour. Buttons work with the keyboard, with a switch and with speech. They also help the many people who never discover that they can drag.' },
    { t: 'code', lang: 'html', code: `<div role="group" aria-label="Turn the lamp">
  <button data-turn="-0.4">Turn left</button>
  <button data-turn="0.4">Turn right</button>
</div>` },
    { t: 'h', text: 'When the graphics card gives up' },
    { t: 'p', text: 'Phones take the graphics card away from pages in the background, and drivers crash. The browser then sends an event. Three.js restores your scene by itself when the card comes back. You only have to tell the visitor.' },
    { t: 'code', lang: 'js', code: `canvas.addEventListener('webglcontextlost', () => { message.textContent = '3D has paused. One moment…' })
canvas.addEventListener('webglcontextrestored', () => { message.textContent = '' })` },
    { t: 'tip', text: 'Try your own page once with the mouse unplugged. It takes two minutes and you will find something every single time.' },
  ],
  exercise: {
    task: 'Make this viewer usable for everyone. Give the canvas a role and a label. Let the buttons turn the lamp by their data-turn amount. Write applyMotion(reduce) so the lamp turns by itself only when reduce is false, and call it with the setting of the visitor, now and whenever it changes.',
    hint: 'One click listener on #turn is enough: read event.target.dataset.turn and turn it into a number. matchMedia(…).matches tells you the setting.',
    mode: 'module',
    html: `<style>
  body { margin: 0; overflow: hidden }
  #turn { position: fixed; top: 12px; left: 12px }
</style>
<div id="turn" role="group" aria-label="Turn the lamp">
  <button data-turn="-0.4">Turn left</button>
  <button data-turn="0.4">Turn right</button>
</div>`,
    starter: `${STAGE}${LIGHTS}
const lamp = new THREE.Group()
const shade = new THREE.Mesh(new THREE.ConeGeometry(1, 1.2, 6), new THREE.MeshStandardMaterial({ color: '#f97316', flatShading: true }))
const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.5, 2, 24), new THREE.MeshStandardMaterial({ color: '#cbd5e1' }))
shade.position.y = 1
foot.position.y = -0.4
lamp.add(shade, foot)
scene.add(lamp)

const canvas = renderer.domElement
// what is it? role and aria-label

let turning = true

function applyMotion(reduce) {
  // turning is only true when the visitor does not mind motion
}
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)')
// use the setting, now and when it changes

document.querySelector('#turn').addEventListener('click', (event) => {
  // turn the lamp
})

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  if (turning) lamp.rotation.y += 0.5 * timer.getDelta()
  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'fallbacks-accessibility-1', label: 'the canvas says what it shows', expr: `canvas.getAttribute('role') === 'img' && (canvas.getAttribute('aria-label') ?? '').trim().length > 8` },
      { id: 'fallbacks-accessibility-2', label: 'applyMotion(true) stops the turning, applyMotion(false) starts it', expr: `(async () => { applyMotion(true); await new Promise(r => setTimeout(r, 60)); const y = lamp.rotation.y; await new Promise(r => setTimeout(r, 250)); const still = lamp.rotation.y === y; applyMotion(false); return still && await __until(() => lamp.rotation.y > y) })()` },
      { id: 'fallbacks-accessibility-3', label: 'it listens for a change of the setting', expr: `(() => { applyMotion(!lessMotion.matches); const before = turning; const event = new Event('change'); Object.defineProperty(event, 'matches', { value: lessMotion.matches }); lessMotion.dispatchEvent(event); return before === lessMotion.matches && turning === !lessMotion.matches })()` },
      { id: 'fallbacks-accessibility-4', label: 'the buttons turn the lamp', expr: `(() => { applyMotion(true); const [left, right] = document.querySelectorAll('#turn button'); const y = lamp.rotation.y; right.click(); const a = lamp.rotation.y - y; left.click(); left.click(); const b = lamp.rotation.y - y; applyMotion(lessMotion.matches); return Math.abs(a - 0.4) < 0.01 && Math.abs(b + 0.4) < 0.01 })()` },
    ],
    solution: `${STAGE}${LIGHTS}
const lamp = new THREE.Group()
const shade = new THREE.Mesh(new THREE.ConeGeometry(1, 1.2, 6), new THREE.MeshStandardMaterial({ color: '#f97316', flatShading: true }))
const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.5, 2, 24), new THREE.MeshStandardMaterial({ color: '#cbd5e1' }))
shade.position.y = 1
foot.position.y = -0.4
lamp.add(shade, foot)
scene.add(lamp)

const canvas = renderer.domElement
canvas.setAttribute('role', 'img')
canvas.setAttribute('aria-label', 'A lamp with an orange shade on a grey foot')

let turning = true

function applyMotion(reduce) {
  turning = !reduce
}
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)')
lessMotion.addEventListener('change', () => applyMotion(lessMotion.matches))
applyMotion(lessMotion.matches)

document.querySelector('#turn').addEventListener('click', (event) => {
  const amount = Number(event.target.dataset.turn)
  if (amount) lamp.rotation.y += amount
})

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  if (turning) lamp.rotation.y += 0.5 * timer.getDelta()
  renderer.render(scene, camera)
})`,
  },
}

export const organising = {
  id: 'organise-3d-code',
  title: 'Organise a growing scene',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Three.js examples are one long file. That is fine for 80 lines. At 800 lines you scroll for a minute to find the light. Split the file before it hurts, along lines that every 3D project shares.' },
    { t: 'code', lang: 'text', code: `src/
  main.js          connects everything, 20 lines
  viewer.js        scene, camera, renderer, resize, loop
  lights.js        createLights()
  lamp.js          createLamp(): the object and what it can do
  ui.js            buttons and texts on the page
public/models/     the .glb files` },
    { t: 'h', text: 'Things that update themselves' },
    { t: 'p', text: 'The loop is where everything gets tangled up. Let each part of your world bring its own update function, and the loop only has to call them all.' },
    { t: 'code', file: 'viewer.js', code: `export function createViewer(container) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  const timer = new THREE.Timer()
  const updates = new Set()
  container.append(renderer.domElement)

  const start = () => renderer.setAnimationLoop((ms) => {
    timer.update(ms)
    for (const update of updates) update(timer.getDelta(), timer.getElapsed())
    renderer.render(scene, camera)
  })
  const stop = () => renderer.setAnimationLoop(null)

  return { scene, camera, renderer, updates, start, stop }
}`, explain: [
      'createViewer(container) — no global variables, so two viewers can live on one page',
      'updates — a Set of functions that want to run every frame',
      'return { … } — only what the others need; timer stays private',
    ]},
    { t: 'code', file: 'lamp.js', code: `export function createLamp() {
  const object = new THREE.Group()
  // … meshes
  let glow = 0
  let target = 0

  return {
    object,
    toggle() { target = target ? 0 : 1 },
    update(delta) {
      glow = THREE.MathUtils.damp(glow, target, 6, delta)
      bulb.material.emissiveIntensity = glow * 4
    },
  }
}` },
    { t: 'code', file: 'main.js', code: `const viewer = createViewer(document.querySelector('#viewer'))
const lamp = createLamp()

viewer.scene.add(lamp.object)
viewer.updates.add(lamp.update)
button.addEventListener('click', lamp.toggle)
viewer.start()` },
    { t: 'p', text: 'Read main.js aloud and it tells you what the page does. Nobody outside lamp.js needs to know that a glow is a number between 0 and 1.' },
    { t: 'h', text: 'Keep the rules out of the picture' },
    { t: 'p', text: 'The price of an option, whether a move in a game is allowed, which colours exist: none of that needs Three.js. Put it in plain functions and you can test it without a graphics card. Most bugs live there, not in the lights.' },
    { t: 'tip', text: 'Resist the wish to build your own engine. If your viewer.js grows a plugin system, you have stopped working on your product.' },
  ],
  exercise: {
    task: 'Write createSpinner(color, speed). It returns an object with object (a mesh of that colour), update(delta), which turns the mesh around y at that speed, and toggle(), which pauses and continues it. Two spinners must not influence each other.',
    hint: 'Keep let paused = false inside createSpinner. Each call makes its own, which is the closure you know from JavaScript.',
    mode: 'module', html,
    starter: `${STAGE}${LIGHTS}
const updates = new Set()

function createSpinner(color, speed) {

}

const left = createSpinner('tomato', 1)
const right = createSpinner('gold', 3)
left.object.position.x = -1.5
right.object.position.x = 1.5

for (const spinner of [left, right]) {
  scene.add(spinner.object)
  updates.add(spinner.update)
}
renderer.domElement.addEventListener('click', () => right.toggle())

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  for (const update of updates) update(timer.getDelta())
  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'organise-3d-code-1', label: 'object is a mesh in the right colour', expr: `(() => { const s = createSpinner('tomato', 1); return s.object.isMesh && s.object.material.color.getHex() === new THREE.Color('tomato').getHex() })()` },
      { id: 'organise-3d-code-2', label: 'update turns it at its speed', expr: `(() => { const s = createSpinner('red', 3); const { update } = s; update(0.5); update(0.5); return Math.abs(s.object.rotation.y - 3) < 0.001 })()` },
      { id: 'organise-3d-code-3', label: 'toggle pauses and continues', expr: `(() => { const s = createSpinner('red', 1); const { toggle, update } = s; toggle(); update(1); const paused = s.object.rotation.y === 0; toggle(); update(1); return paused && Math.abs(s.object.rotation.y - 1) < 0.001 })()` },
      { id: 'organise-3d-code-4', label: 'pausing one leaves the other alone', expr: `(() => { const a = createSpinner('red', 1), b = createSpinner('blue', 1); a.toggle(); a.update(1); b.update(1); return a.object.rotation.y === 0 && b.object.rotation.y > 0.9 })()` },
    ],
    solution: `${STAGE}${LIGHTS}
const updates = new Set()

function createSpinner(color, speed) {
  const object = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 1.2, 1.2),
    new THREE.MeshStandardMaterial({ color })
  )
  let paused = false

  return {
    object,
    toggle() { paused = !paused },
    update(delta) {
      if (!paused) object.rotation.y += speed * delta
    },
  }
}

const left = createSpinner('tomato', 1)
const right = createSpinner('gold', 3)
left.object.position.x = -1.5
right.object.position.x = 1.5

for (const spinner of [left, right]) {
  scene.add(spinner.object)
  updates.add(spinner.update)
}
renderer.domElement.addEventListener('click', () => right.toggle())

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  for (const update of updates) update(timer.getDelta())
  renderer.render(scene, camera)
})`,
  },
}

export const reactThreeFiber = {
  id: 'react-three-fiber',
  title: 'Three.js in React: React Three Fiber',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'If your site is built with React, you do not have to leave it for the 3D part. React Three Fiber lets you write a scene as components. It is the same Three.js underneath, so everything you have learned still counts. Finish the React track first if props and state are new to you.' },
    { t: 'code', lang: 'bash', code: `npm create vite@latest my-3d-app -- --template react
cd my-3d-app
npm install three @react-three/fiber @react-three/drei` },
    { t: 'h', text: 'The same scene, as components' },
    { t: 'code', file: 'src/App.jsx', code: `import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'

export default function App() {
  return (
    <div style={{ height: '100vh' }}>
      <Canvas camera={{ position: [0, 1, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 5, 4]} intensity={2} />

        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="hotpink" />
        </mesh>

        <OrbitControls enableDamping />
      </Canvas>
    </div>
  )
}`, explain: [
      '<Canvas> — makes the scene, camera, renderer and loop, and handles resizing and the pixel ratio',
      '<mesh> — a lowercase tag is a Three.js class: new THREE.Mesh()',
      'args={[1, 1, 1]} — what goes between the brackets of the constructor',
      'position={[0, 0.5, 0]} — short for position.set(0, 0.5, 0)',
      '<OrbitControls> — uppercase, so a component; it comes from drei, a box full of ready-made helpers',
      "height: '100vh' — the Canvas fills its parent, and a parent without a height gives you a blank page",
    ]},
    { t: 'h', text: 'Move something' },
    { t: 'code', lang: 'jsx', code: `import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

function Spinner({ speed = 1, ...props }) {
  const mesh = useRef(null)

  useFrame((state, delta) => {
    mesh.current.rotation.y += speed * delta
  })

  return (
    <mesh ref={mesh} {...props}>
      <boxGeometry />
      <meshStandardMaterial color="orange" />
    </mesh>
  )
}`, explain: [
      'useRef — gives you the real Three.js mesh, in mesh.current',
      'useFrame((state, delta) => …) — runs every frame; state holds the camera, the pointer and more',
      '{...props} — so you can write <Spinner position={[2, 0, 0]} />',
    ]},
    { t: 'h', text: 'The one rule' },
    { t: 'p', text: 'Never call setState inside useFrame. It would make React compare your whole component tree 60 times a second. State is for things that change now and then, such as the chosen colour. For motion, change the ref directly.' },
    { t: 'h', text: 'What you no longer have to do' },
    { t: 'list', items: [
      'No resize handler and no pixel ratio',
      'No raycaster: a mesh simply takes onClick',
      'No dispose for most things. When a component goes away, its geometry and material are freed',
    ]},
    { t: 'tip', text: 'useFrame only works in a component inside <Canvas>. If you see "R3F: Hooks can only be used within the Canvas component", move that code into a child component. A warning about THREE.Clock comes from the library itself, so you can ignore it.' },
  ],
  exercise: {
    task: 'On your computer, rebuild your solar system in React Three Fiber. Make one component, <Planet distance speed size color />, that orbits by itself and accepts children, so that a moon can go inside the earth.',
    hint: 'A <group ref> that turns, with an inner <group position={[distance, 0, 0]}> that holds the mesh and the children.',
    solution: `import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'

function Planet({ distance, speed, size, color, children }) {
  const orbit = useRef(null)
  useFrame((state, delta) => {
    orbit.current.rotation.y += speed * delta
  })
  return (
    <group ref={orbit}>
      <group position={[distance, 0, 0]}>
        <mesh>
          <sphereGeometry args={[size, 32, 32]} />
          <meshStandardMaterial color={color} />
        </mesh>
        {children}
      </group>
    </group>
  )
}

export default function App() {
  return (
    <div style={{ height: '100vh', background: 'black' }}>
      <Canvas camera={{ position: [0, 6, 10], fov: 50 }}>
        <ambientLight intensity={0.15} />
        <pointLight intensity={150} />
        <mesh>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color="gold" />
        </mesh>
        <Planet distance={2.5} speed={1.2} size={0.2} color="tomato" />
        <Planet distance={4.5} speed={0.6} size={0.4} color="royalblue">
          <Planet distance={0.8} speed={2.5} size={0.1} color="lightgray" />
        </Planet>
        <Stars />
        <OrbitControls enableDamping />
      </Canvas>
    </div>
  )
}`,
  },
}

export const r3fModels = {
  id: 'r3f-models-events',
  title: 'React Three Fiber: models, clicks & state',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Here is where React pays off. A colour picker on the page and a model in the canvas share the same state, and you write no code to keep them in step.' },
    { t: 'h', text: 'Clicks and hovers' },
    { t: 'code', lang: 'jsx', code: `import { useState } from 'react'
import { useCursor } from '@react-three/drei'

function Cube({ onSelect }) {
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  return (
    <mesh
      scale={hovered ? 1.1 : 1}
      onClick={(event) => { event.stopPropagation(); onSelect() }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry />
      <meshStandardMaterial color={hovered ? 'hotpink' : 'orange'} />
    </mesh>
  )
}`, explain: [
      'onClick on a mesh — the library does the raycasting for you',
      'event.stopPropagation() — a click goes through to the objects behind; this stops it at the first one',
      'useCursor(hovered) — changes the mouse pointer to a hand',
    ]},
    { t: 'h', text: 'Load a model' },
    { t: 'code', lang: 'jsx', code: `import { Suspense, useEffect } from 'react'
import { useGLTF, Environment, ContactShadows } from '@react-three/drei'

function Lamp({ shade }) {
  const { scene, nodes } = useGLTF('/models/lamp.glb')

  useEffect(() => {
    nodes.Shade.material.color.set(shade)
  }, [nodes, shade])

  return <primitive object={scene} />
}
useGLTF.preload('/models/lamp.glb')

// inside <Canvas>
<Suspense fallback={null}>
  <Lamp shade={color} />
  <Environment preset="studio" />
  <ContactShadows opacity={0.5} blur={2} />
</Suspense>`, explain: [
      'useGLTF — loads once and remembers it, even if ten components ask',
      'nodes — every part by its name, so good names in Blender pay off again',
      '<primitive object={scene} /> — puts a finished Three.js object into the scene, with every part in its place',
      'useEffect — runs when shade changes, and paints that one part',
      '<Suspense> — waits until everything inside is loaded',
      '<Environment preset> — good light in one line; it downloads from a public server, so use your own file for a real shop',
    ]},
    { t: 'p', text: 'For a loading message, call const { active, progress } = useProgress() in a component outside the canvas, and show the percentage as ordinary HTML while active is true.' },
    { t: 'code', lang: 'bash', code: `npx gltfjsx public/models/lamp.glb` },
    { t: 'p', text: 'This command writes the component for you, with every part of the model as its own tag in the right place. That is handy when several parts need clicks or materials of their own.' },
    { t: 'h', text: 'State on the page, colour in the canvas' },
    { t: 'code', lang: 'jsx', code: `const [color, setColor] = useState('tomato')

<>
  <Canvas>{/* … <Lamp shade={color} /> … */}</Canvas>
  <fieldset>
    <legend>Shade</legend>
    {['tomato', 'gold', 'teal'].map((name) => (
      <label key={name}>
        <input type="radio" name="shade" checked={color === name} onChange={() => setColor(name)} />
        {name}
      </label>
    ))}
  </fieldset>
</>` },
    { t: 'h', text: 'Slow, and why' },
    { t: 'list', items: [
      'Too many draw calls: <Instances> from drei',
      'Nothing moves most of the time: <Canvas frameloop="demand">',
      'Too many pixels: <Canvas dpr={[1, 2]}> limits the pixel ratio, and it is the default',
      'Geometries or materials made inside a component on every render: move them outside, or use useMemo',
    ]},
    { t: 'tip', text: 'Physics: @react-three/rapier. Glow and other effects: @react-three/postprocessing. Both work with the versions you installed in the last lesson.' },
  ],
  exercise: {
    task: 'Build a small colour picker for a model in React Three Fiber. Three radio buttons change the colour of one part. Clicking that part goes to the next colour. Show the percentage while loading. Use your own lamp, or copy lamp.glb from examples/product-viewer/public/models in this site\'s repository.',
    hint: 'Keep the colours in an array and the index in state. The next one is (index + 1) % colors.length.',
    solution: `import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls, useCursor, useGLTF, useProgress } from '@react-three/drei'

const colors = ['tomato', 'gold', 'teal']

function Lamp({ shade, onNext }) {
  const { scene, nodes } = useGLTF('/models/lamp.glb')
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  useEffect(() => {
    nodes.Shade.material.color.set(shade)
  }, [nodes, shade])

  return (
    <primitive
      object={scene}
      onClick={(event) => {
        event.stopPropagation()
        if (event.object === nodes.Shade) onNext()
      }}
      onPointerMove={(event) => {
        event.stopPropagation()
        setHovered(event.object === nodes.Shade)
      }}
      onPointerLeave={() => setHovered(false)}
    />
  )
}

function Loading() {
  const { active, progress } = useProgress()
  return active ? <p role="status">Loading {Math.round(progress)}%</p> : null
}

export default function App() {
  const [index, setIndex] = useState(0)
  return (
    <>
      <div style={{ height: '70vh' }}>
        <Canvas camera={{ position: [0.6, 0.6, 1.5], fov: 40 }}>
          <Suspense fallback={null}>
            <Lamp shade={colors[index]} onNext={() => setIndex((i) => (i + 1) % colors.length)} />
            <Environment preset="studio" />
            <ContactShadows opacity={0.5} blur={2} />
          </Suspense>
          <OrbitControls enablePan={false} target={[0, 0.25, 0]} />
        </Canvas>
      </div>
      <Loading />
      <fieldset>
        <legend>Shade</legend>
        {colors.map((name, i) => (
          <label key={name}>
            <input type="radio" name="shade" checked={index === i} onChange={() => setIndex(i)} />
            {name}
          </label>
        ))}
      </fieldset>
    </>
  )
}`,
  },
}

export const webgpu = {
  id: 'webgpu-tsl',
  title: 'What comes next: WebGPU & TSL',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'WebGL is from 2011. Its successor is WebGPU, a newer way to talk to the graphics card that wastes less time on each draw call and can also use the card for calculations. Chrome, Edge, Firefox and Safari all support it now, though not yet on every system.' },
    { t: 'h', text: 'Do you need it today?' },
    { t: 'p', text: 'For a product page or a portfolio: no. WebGL is not going away, and nearly all tutorials, tools and jobs still use it. It is worth a look if you want hundreds of thousands of moving particles, or if you like to write shaders. The Three.js documentation still calls its WebGPU renderer experimental.' },
    { t: 'h', text: 'Switching over' },
    { t: 'code', lang: 'js', code: `import * as THREE from 'three/webgpu'

const renderer = new THREE.WebGPURenderer({ antialias: true })
await renderer.init()`, explain: [
      "'three/webgpu' — a different build of the library; use it everywhere, and never mix it with 'three'",
      'WebGPURenderer — uses WebGPU when the browser has it, and WebGL 2 otherwise, all by itself',
      'await renderer.init() — starting is no longer instant; setAnimationLoop waits for it by itself',
    ]},
    { t: 'p', text: 'Scene, camera, meshes, lights, controls and models stay exactly the same. Two things you know do not carry over: ShaderMaterial and the EffectComposer.' },
    { t: 'h', text: 'Shaders written in JavaScript' },
    { t: 'p', text: 'WebGPU has its own shader language, so your GLSL would not run. Three.js has an answer called TSL. You write the shader in JavaScript, and it is translated to whatever the browser needs.' },
    { t: 'code', lang: 'js', code: `import * as THREE from 'three/webgpu'
import { color, mix, positionLocal, sin, step, time, uv, vec3 } from 'three/tsl'

const material = new THREE.MeshStandardNodeMaterial()

// stripes, as in your first shader
const stripes = step(0.5, uv().y.mul(8).add(time).fract())
material.colorNode = mix(color('#111827'), color('#f97316'), stripes)

// and a wave
const wave = sin(positionLocal.x.mul(3).add(time.mul(2))).mul(0.2)
material.positionNode = positionLocal.add(vec3(0, 0, wave))`, explain: [
      'MeshStandardNodeMaterial — the standard material, with slots you can fill with your own maths',
      '.mul(8).add(time) — times 8, plus the time; JavaScript cannot redefine * and +, so they are words here',
      'time — comes with the library, no uniform needed',
      'colorNode, positionNode — replace only the colour or only the place; light and shadows keep working',
    ]},
    { t: 'p', text: 'That last point is the real gain. With GLSL you had to choose between your own shader and the lights of Three.js. Here you get both.' },
    { t: 'h', text: 'How to keep up' },
    { t: 'list', items: [
      'Three.js releases often and changes things as it goes. Pin the version in package.json, and read the migration guide before you update',
      'The official examples at threejs.org/examples are the best documentation there is. Each has a button that shows its source',
      'When a tutorial does not work, look at its date first. THREE.Clock, RGBELoader and outputEncoding are signs of an older one',
      'The Three.js forum and its Discord answer beginner questions, especially if you bring a small example that runs',
    ]},
    { t: 'tip', text: 'You can check in one line whether your browser has it: "gpu" in navigator.' },
  ],
  exercise: {
    task: 'On your computer, make a copy of one of your scenes and switch it to WebGPURenderer. Give one object a TSL material with stripes or a wave. Log renderer.backend.isWebGPUBackend after init to see which one your browser uses.',
    hint: "Change every import from 'three' to 'three/webgpu'. If you see a warning about several copies of Three.js, one import still uses the old path.",
    solution: `import * as THREE from 'three/webgpu'
import { color, mix, step, time, uv } from 'three/tsl'

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100)
camera.position.z = 4

const renderer = new THREE.WebGPURenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)
await renderer.init()
console.log(renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2')

const material = new THREE.MeshStandardNodeMaterial({ roughness: 0.4 })
const stripes = step(0.5, uv().y.mul(8).add(time).fract())
material.colorNode = mix(color('#111827'), color('#f97316'), stripes)

const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), material)
scene.add(ball, new THREE.HemisphereLight('white', '#334155', 3))

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
  },
}
