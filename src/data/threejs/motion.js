// Three.js lessons: controls, groups, picking, dragging, easing, keyboard and scroll.
import { html, STAGE, stageWith, LIGHTS, pointTest } from './stage.js'

const ORBIT = "import { OrbitControls } from 'three/addons/controls/OrbitControls.js'"

export const orbitControls = {
  id: 'orbit-controls',
  title: 'OrbitControls & groups',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'OrbitControls lets the visitor drag to look around and scroll to zoom. It is an addon: part of the three package, but imported from its own file so that sites which do not need it do not download it.' },
    { t: 'code', lang: 'js', code: `import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true    // glides to a stop

renderer.setAnimationLoop(() => {
  controls.update()              // required with damping
  renderer.render(scene, camera)
})`, explain: [
      'new OrbitControls(camera, element) — moves this camera when someone drags on this element',
      'enableDamping — the view keeps gliding a little after you let go, which feels much better',
      'controls.update() — works out the glide, so it has to run every frame',
    ]},
    { t: 'h', text: 'Set limits' },
    { t: 'p', text: 'Without limits a visitor will zoom inside your product, look at it from under the floor, and leave thinking your site is broken. Limits are what separates a demo from a product.' },
    { t: 'code', lang: 'js', code: `controls.target.set(0, 1, 0)           // look at the middle of the object
controls.minDistance = 3
controls.maxDistance = 10
controls.maxPolarAngle = Math.PI / 2   // stop at the floor
controls.enablePan = false             // no sliding the object out of view
controls.autoRotate = true             // turns slowly by itself` },
    { t: 'p', text: 'From now on the controls own the camera. If you want it to look somewhere else, change controls.target. A camera.lookAt call would be overwritten in the next frame.' },
    { t: 'h', text: 'Scrolling a page with a canvas in it' },
    { t: 'p', text: 'The controls use the mouse wheel to zoom, so a visitor who scrolls down your page gets stuck on the canvas. Set controls.enableZoom = false for a canvas in the middle of a page, and offer zoom buttons if people need them.' },
    { t: 'h', text: 'Groups' },
    { t: 'p', text: 'A Group is an invisible box that holds other objects. Move or turn the group and everything inside follows.' },
    { t: 'code', lang: 'js', code: `const snowman = new THREE.Group()
snowman.add(body, head, hat)
scene.add(snowman)

snowman.position.x = 2      // all three move
snowman.rotation.y = 0.5    // all three turn together` },
    { t: 'tip', text: 'Other controls work the same way: MapControls for maps, PointerLockControls for first-person games, and TransformControls for editors with move and rotate arrows.' },
  ],
  exercise: {
    task: 'Add OrbitControls called controls, with damping. Do not let the visitor go closer than 3, further than 12 or below the floor. Then put the three shapes in a Group called group that turns slowly by itself.',
    hint: 'maxPolarAngle is measured from straight above, so Math.PI / 2 is level with the floor. Turn the group in the loop, and call controls.update() there too.',
    mode: 'module', html,
    starter: `${stageWith(ORBIT)}
camera.position.set(0, 3, 7)
scene.add(new THREE.GridHelper(20, 20))

const shapes = [
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.SphereGeometry(0.7, 32, 32),
  new THREE.TorusGeometry(0.6, 0.2, 16, 60),
].map((geometry, i) => {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshNormalMaterial())
  mesh.position.set((i - 1) * 2, 0.8, 0)
  return mesh
})

// the group

// the controls and their limits

renderer.setAnimationLoop(() => {
  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'orbit-controls-1', label: 'the controls glide to a stop', expr: `controls instanceof OrbitControls && controls.enableDamping` },
      { id: 'orbit-controls-2', label: 'they stop at 3, at 12 and at the floor', expr: `controls.minDistance === 3 && controls.maxDistance === 12 && controls.maxPolarAngle <= Math.PI / 2 + 0.001` },
      { id: 'orbit-controls-3', label: 'the shapes are in the group, and the group in the scene', expr: `group.isGroup && shapes.every(s => s.parent === group) && group.parent === scene` },
      { id: 'orbit-controls-4', label: 'the group turns by itself', expr: `(() => { const y = group.rotation.y; return __until(() => group.rotation.y !== y) })()` },
    ],
    solution: `${stageWith(ORBIT)}
camera.position.set(0, 3, 7)
scene.add(new THREE.GridHelper(20, 20))

const shapes = [
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.SphereGeometry(0.7, 32, 32),
  new THREE.TorusGeometry(0.6, 0.2, 16, 60),
].map((geometry, i) => {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshNormalMaterial())
  mesh.position.set((i - 1) * 2, 0.8, 0)
  return mesh
})

const group = new THREE.Group()
group.add(...shapes)
scene.add(group)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.minDistance = 3
controls.maxDistance = 12
controls.maxPolarAngle = Math.PI / 2

const timer = new THREE.Timer()
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  group.rotation.y += 0.3 * timer.getDelta()
  controls.update()
  renderer.render(scene, camera)
})`,
  },
}

export const groupsPivots = {
  id: 'groups-pivots',
  title: 'Solar systems, doors & robot arms',
  minutes: 17,
  blocks: [
    { t: 'p', text: 'A door does not spin around its middle, it swings on its hinge. The moon circles the earth while the earth circles the sun. Both problems have the same answer: put things inside other things.' },
    { t: 'h', text: 'Parents and children' },
    { t: 'p', text: 'Any object can hold other objects, not only groups. The position and rotation of a child are measured from its parent, not from the world. A wheel at (1, 0, 0) inside a car stays one unit to the right of the car, wherever the car drives.' },
    { t: 'code', lang: 'js', code: `const earthOrbit = new THREE.Group()   // sits at the sun, in the middle
sun.add(earthOrbit)

earth.position.x = 5                   // 5 away from the centre
earthOrbit.add(earth)

const moonOrbit = new THREE.Group()
earth.add(moonOrbit)
moon.position.x = 1
moonOrbit.add(moon)

// in the loop
earthOrbit.rotation.y += 0.4 * delta   // a year
moonOrbit.rotation.y += 2 * delta      // a month`, explain: [
      'earthOrbit — an empty group whose only job is to turn; that is called a pivot',
      'earth.position.x = 5 — inside the pivot, so turning the pivot swings the earth in a circle',
      'earth.add(moonOrbit) — the moon now follows the earth without any extra maths',
    ]},
    { t: 'h', text: 'Move the hinge' },
    { t: 'p', text: 'To turn something around its edge, put a group where the hinge should be and shift the object inside that group.' },
    { t: 'code', lang: 'js', code: `const hinge = new THREE.Group()
hinge.position.set(-0.5, 0, 0)   // where the door meets the wall

door.position.x = 0.5            // half the door width, away from the hinge
hinge.add(door)

hinge.rotation.y = -Math.PI / 2  // open` },
    { t: 'h', text: 'Where is it really?' },
    { t: 'p', text: 'moon.position only tells you where the moon is inside its parent. For the place in the world, which you need for distances and collisions, ask for the world position.' },
    { t: 'code', lang: 'js', code: `const place = new THREE.Vector3()
moon.getWorldPosition(place)

scene.attach(moon)   // change parent, but stay exactly where it is` },
    { t: 'p', text: 'add and attach both change the parent. add keeps the numbers, so the object jumps. attach keeps the place, so the numbers change. A character who picks up a sword needs attach, or an add followed by a fixed position in the hand.' },
    { t: 'tip', text: 'Scaling a parent scales its children too. If the sun has scale 5, its planets are five times bigger and five times further away. Size the sun with its geometry, or keep both in a separate group.' },
    { t: 'demo', title: 'a robot arm made of nested groups', text: 'Each joint is a group inside the previous one. Turn the shoulder and everything beyond it follows. Turn the wrist and only the hand moves.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#1b2030')
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100)
camera.position.set(3, 4, 9)
camera.lookAt(0, 2, 0)
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)
scene.add(new THREE.HemisphereLight('white', '#445', 2), new THREE.GridHelper(10, 10, '#666', '#333'))
const sun = new THREE.DirectionalLight('white', 2)
sun.position.set(3, 5, 4)
scene.add(sun)

// a joint is a group with a ball in it and an arm that starts at the joint
function joint(parent, y, length, color) {
  const group = new THREE.Group()
  group.position.y = y
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 24), new THREE.MeshStandardMaterial({ color: '#e2e8f0' }))
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.3, length, 0.3), new THREE.MeshStandardMaterial({ color }))
  arm.position.y = length / 2
  group.add(ball, arm)
  parent.add(group)
  return group
}
const shoulder = joint(scene, 0, 2, '#f97316')
const elbow = joint(shoulder, 2, 1.6, '#eab308')
const wrist = joint(elbow, 1.6, 0.6, '#22c55e')
elbow.rotation.z = -0.8
wrist.rotation.z = -0.5

const gui = new GUI({ title: 'joints' })
gui.add(shoulder.rotation, 'y', -Math.PI, Math.PI).name('shoulder turn')
gui.add(shoulder.rotation, 'z', -1.4, 1.4).name('shoulder bend')
gui.add(elbow.rotation, 'z', -2.4, 2.4).name('elbow')
gui.add(wrist.rotation, 'z', -1.6, 1.6).name('wrist')
renderer.setAnimationLoop(() => renderer.render(scene, camera))` },
    { t: 'tip', text: 'More practice: Mission 15 in the playground builds a sun, an earth and a moon with this trick, step by step.' },
  ],
  exercise: {
    task: 'Build a small solar system with pivots. earth circles the sun at a distance of 4 by turning earthOrbit, and moon circles the earth at a distance of 1 by turning moonOrbit. Do not set any position inside the loop.',
    hint: 'sun > earthOrbit > earth > moonOrbit > moon. Each orbit is a Group whose rotation.y grows in the loop.',
    mode: 'module', html,
    starter: `${STAGE}
camera.position.set(0, 6, 8)
camera.lookAt(0, 0, 0)

const ball = (radius, color) => new THREE.Mesh(
  new THREE.SphereGeometry(radius, 32, 32),
  new THREE.MeshBasicMaterial({ color })
)
const sun = ball(1, '#fbbf24')
const earth = ball(0.4, '#3b82f6')
const moon = ball(0.15, '#d1d5db')
const earthOrbit = new THREE.Group()
const moonOrbit = new THREE.Group()
scene.add(sun)

// put the pieces inside each other and set the two distances

const timer = new THREE.Timer()
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = timer.getDelta()
  // turn the two orbits

  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'groups-pivots-1', label: 'earth is in earthOrbit and moon is in moonOrbit', expr: `earth.parent === earthOrbit && moon.parent === moonOrbit && moonOrbit.parent === earth` },
      { id: 'groups-pivots-2', label: 'the distances are 4 and 1', expr: `(() => { const p = o => o.getWorldPosition(new THREE.Vector3()); return Math.abs(p(earth).distanceTo(p(sun)) - 4) < 0.05 && Math.abs(p(moon).distanceTo(p(earth)) - 1) < 0.05 })()` },
      { id: 'groups-pivots-3', label: 'the earth moves around the sun', expr: `(() => { const a = earth.getWorldPosition(new THREE.Vector3()); return __until(() => earth.getWorldPosition(new THREE.Vector3()).distanceTo(a) > 0.02) })()` },
      { id: 'groups-pivots-4', label: 'both orbits turn', expr: `(() => { const a = earthOrbit.rotation.y, b = moonOrbit.rotation.y; return __until(() => earthOrbit.rotation.y !== a && moonOrbit.rotation.y !== b) })()` },
    ],
    solution: `${STAGE}
camera.position.set(0, 6, 8)
camera.lookAt(0, 0, 0)

const ball = (radius, color) => new THREE.Mesh(
  new THREE.SphereGeometry(radius, 32, 32),
  new THREE.MeshBasicMaterial({ color })
)
const sun = ball(1, '#fbbf24')
const earth = ball(0.4, '#3b82f6')
const moon = ball(0.15, '#d1d5db')
const earthOrbit = new THREE.Group()
const moonOrbit = new THREE.Group()
scene.add(sun)

sun.add(earthOrbit)
earthOrbit.add(earth)
earth.position.x = 4
earth.add(moonOrbit)
moonOrbit.add(moon)
moon.position.x = 1

const timer = new THREE.Timer()
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = timer.getDelta()
  earthOrbit.rotation.y += 0.5 * delta
  moonOrbit.rotation.y += 2 * delta

  renderer.render(scene, camera)
})`,
  },
}

export const clickHover = {
  id: 'click-hover',
  title: 'Click & hover on objects',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'The browser knows that someone clicked on the canvas, but a canvas is one flat picture. Which cube was it? Shoot an invisible ray from the camera through the mouse and see what it hits. This is called raycasting.' },
    { t: 'code', lang: 'js', code: `const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()

function pick(event) {
  const rect = renderer.domElement.getBoundingClientRect()
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

  raycaster.setFromCamera(pointer, camera)
  return raycaster.intersectObjects(cubes)[0]
}

renderer.domElement.addEventListener('click', (event) => {
  const hit = pick(event)
  if (hit) hit.object.material.color.set('hotpink')
})`, explain: [
      'rect — where the canvas sits in the page; without it, clicks are off as soon as the canvas is not in the corner',
      '* 2 - 1 — the raycaster wants -1 on the left edge and 1 on the right edge',
      '-(…) * 2 + 1 — flipped, because the page counts down from the top and 3D counts up',
      'setFromCamera — aims the ray through that point',
      'intersectObjects(cubes) — everything the ray hits, nearest first; [0] is the front one, or undefined',
      'hit.object — the mesh; hit.point is the exact spot and hit.distance how far away it is',
    ]},
    { t: 'h', text: 'Hover' },
    { t: 'p', text: 'Hovering needs a memory: which object is under the mouse now, and which one was before? Reset the old one, then mark the new one. Change the cursor too, or nobody will know that things can be clicked.' },
    { t: 'code', lang: 'js', code: `let hovered = null

renderer.domElement.addEventListener('pointermove', (event) => {
  const next = pick(event)?.object ?? null
  if (next === hovered) return

  hovered?.scale.setScalar(1)
  next?.scale.setScalar(1.15)
  renderer.domElement.style.cursor = next ? 'pointer' : 'auto'
  hovered = next
})` },
    { t: 'h', text: 'Models have many parts' },
    { t: 'p', text: 'Search a loaded model with intersectObject(model, true). The hit is one part, such as a button of a coat, not the coat. Walk up through hit.object.parent until you reach the object you care about, or give each part a name and check that.' },
    { t: 'h', text: 'A click or a drag?' },
    { t: 'p', text: 'With OrbitControls, letting go after a drag also fires a click, so turning the view selects things by accident. Remember where the pointer went down and ignore the click if it moved more than a few pixels.' },
    { t: 'code', lang: 'js', code: `let downAt = null
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY] })
canvas.addEventListener('click', (e) => {
  if (Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return
  // a real click
})` },
    { t: 'tip', text: 'A canvas cannot be reached with the keyboard, and screen readers see nothing in it. If a click does something important, put a real button on the page that does the same.' },
    { t: 'tip', text: 'More practice: Mission 16 in the playground turns this into a clicking game with moving targets.' },
  ],
  exercise: {
    task: 'Make the cubes react. Clicking a cube turns its colour to hotpink. Hovering makes it 1.2 times bigger, and it goes back to 1 when the mouse leaves. Clicking the empty background must not throw an error.',
    hint: 'Write pick(event) once and use it for both events. pick(event)?.object is undefined when nothing was hit.',
    mode: 'module', html,
    starter: `${STAGE}
const cubes = [-2, 0, 2].map((x) => {
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({ color: '#58a6ff' })
  )
  cube.position.x = x
  scene.add(cube)
  return cube
})

const canvas = renderer.domElement
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()

function pick(event) {
  // the front object under the mouse, or undefined
}

canvas.addEventListener('click', (event) => {

})

canvas.addEventListener('pointermove', (event) => {

})

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
    tests: [
      { id: 'click-hover-1', label: 'clicking the middle cube colours only that one', expr: pointTest(`point(cubes[1], 'pointermove', 'pointerdown', 'pointerup', 'click'); await wait(50); const pink = new THREE.Color('hotpink').getHex(); return cubes.map(c => c.material.color.getHex() === pink).join() === 'false,true,false'`) },
      { id: 'click-hover-2', label: 'hovering makes a cube 1.2 times bigger', expr: pointTest(`point(cubes[2], 'pointermove'); return __until(() => Math.abs(cubes[2].scale.x - 1.2) < 0.02 && Math.abs(cubes[0].scale.x - 1) < 0.02, 1500)`) },
      { id: 'click-hover-3', label: 'it shrinks back when the mouse leaves', expr: pointTest(`point(cubes[2], 'pointermove'); await wait(50); const was = cubes[2].scale.x; point(new THREE.Vector3(0, 2.2, 0), 'pointermove'); return was > 1.1 && await __until(() => Math.abs(cubes[2].scale.x - 1) < 0.02, 1500)`) },
      { id: 'click-hover-4', label: 'clicking the background does nothing', expr: pointTest(`let failed = false; const onError = () => { failed = true }; addEventListener('error', onError); const colors = () => cubes.map(c => c.material.color.getHex()).join(); const before = colors(); point(new THREE.Vector3(0, 2.2, 0), 'pointermove', 'pointerdown', 'pointerup', 'click'); await wait(50); point(cubes[0], 'click'); await wait(50); return !failed && colors() !== before && cubes[2].material.color.getHex() !== new THREE.Color('hotpink').getHex()`) },
    ],
    solution: `${STAGE}
const cubes = [-2, 0, 2].map((x) => {
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({ color: '#58a6ff' })
  )
  cube.position.x = x
  scene.add(cube)
  return cube
})

const canvas = renderer.domElement
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()

function pick(event) {
  const rect = canvas.getBoundingClientRect()
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointer, camera)
  return raycaster.intersectObjects(cubes)[0]
}

canvas.addEventListener('click', (event) => {
  pick(event)?.object.material.color.set('hotpink')
})

let hovered = null
canvas.addEventListener('pointermove', (event) => {
  const next = pick(event)?.object ?? null
  if (next === hovered) return
  hovered?.scale.setScalar(1)
  next?.scale.setScalar(1.2)
  canvas.style.cursor = next ? 'pointer' : 'auto'
  hovered = next
})

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
  },
}

export const dragObjects = {
  id: 'drag-objects',
  title: 'Drag things across a floor',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Room planners, chess games and level editors all need the same trick: pick something up and slide it over the floor. A mouse has two directions and the world has three, so you decide on which flat surface the object may move.' },
    { t: 'h', text: 'Where does the ray meet the floor?' },
    { t: 'code', lang: 'js', code: `const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const spot = new THREE.Vector3()

raycaster.setFromCamera(pointer, camera)
raycaster.ray.intersectPlane(floorPlane, spot)  // spot is now a point on the floor`, explain: [
      'THREE.Plane — an endless flat surface for maths; it is never drawn',
      '(0, 1, 0), 0 — it faces up and goes through height 0',
      'intersectPlane(plane, target) — writes the meeting point into target; null when the ray misses',
    ]},
    { t: 'h', text: 'Down, move, up' },
    { t: 'code', lang: 'js', code: `let dragged = null
const offset = new THREE.Vector3()

canvas.addEventListener('pointerdown', (event) => {
  dragged = pick(event)?.object ?? null
  if (!dragged) return
  canvas.setPointerCapture(event.pointerId)
  offset.copy(dragged.position).sub(floorPoint(event))
})

canvas.addEventListener('pointermove', (event) => {
  if (!dragged) return
  const next = floorPoint(event).add(offset)
  dragged.position.x = next.x
  dragged.position.z = next.z
})

canvas.addEventListener('pointerup', () => { dragged = null })`, explain: [
      'setPointerCapture — keeps sending events to the canvas even when the mouse leaves it',
      'offset — where on the object you grabbed it; without it, the object jumps to the mouse',
      'only x and z — the height stays as it was',
      'pointerup — let go; also listen for pointercancel, which phones send when a call comes in',
    ]},
    { t: 'h', text: 'Snap and stay inside' },
    { t: 'code', lang: 'js', code: `const snap = (value, step = 1) => Math.round(value / step) * step
dragged.position.x = THREE.MathUtils.clamp(snap(next.x), -4, 4)` },
    { t: 'p', text: 'Snapping makes a planner feel tidy, and clamp keeps the sofa inside the room. Together they are two short lines.' },
    { t: 'h', text: 'Do not turn the camera at the same time' },
    { t: 'p', text: 'If you also use OrbitControls, set controls.enabled = false while something is being dragged and back to true afterwards. On touch screens, add touch-action: none to the canvas in CSS, or the page scrolls instead.' },
    { t: 'tip', text: 'Three.js has a ready-made DragControls addon. It moves things along the screen, not along a floor, so this small version is often what you really want.' },
  ],
  exercise: {
    task: 'Let the visitor drag the furniture. Finish the three handlers so a piece slides over the floor, keeps its height, snaps to whole units and stays between -4 and 4 on both x and z.',
    hint: 'floorPoint(event) already gives you the point under the mouse. Snap with Math.round, then use THREE.MathUtils.clamp(value, -4, 4).',
    mode: 'module', html: html.replace('hidden }', 'hidden }\n  canvas { touch-action: none }'),
    starter: `${STAGE}${LIGHTS}
camera.position.set(0, 9, 8)
camera.lookAt(0, 0, 0)
scene.add(new THREE.GridHelper(9, 9))

const piece = (w, h, d, color, x, z) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }))
  mesh.position.set(x, h / 2, z)
  scene.add(mesh)
  return mesh
}
const sofa = piece(2, 0.8, 1, '#8b5cf6', -2, 0)
const table = piece(1, 0.5, 1, '#f59e0b', 2, 0)
const furniture = [sofa, table]

const canvas = renderer.domElement
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

function aim(event) {
  const rect = canvas.getBoundingClientRect()
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointer, camera)
}
function floorPoint(event) {
  aim(event)
  return raycaster.ray.intersectPlane(floorPlane, new THREE.Vector3())
}

let dragged = null

canvas.addEventListener('pointerdown', (event) => {
  aim(event)
  // what did we grab?
})
canvas.addEventListener('pointermove', (event) => {
  if (!dragged) return
  // slide it
})
canvas.addEventListener('pointerup', () => {
  // let go
})

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
    tests: [
      { id: 'drag-objects-1', label: 'the table follows the mouse', expr: pointTest(`table.position.x = 2; table.position.z = 0; point(table, 'pointerdown'); point(new THREE.Vector3(2, 0, 3), 'pointermove'); await wait(30); const ok = Math.abs(table.position.z - 3) <= 1 && Math.abs(table.position.x - 2) <= 1; point(new THREE.Vector3(2, 0, 3), 'pointerup'); return ok`) },
      { id: 'drag-objects-2', label: 'it keeps its height and lands on whole units', expr: pointTest(`point(table, 'pointerdown'); point(new THREE.Vector3(0.6, 0, 2.3), 'pointermove', 'pointerup'); const p = table.position; const moved = Number.isInteger(p.x) && Number.isInteger(p.z) && Math.abs(p.y - 0.25) < 0.001; return moved && (p.x !== 2 || p.z !== 0)`) },
      { id: 'drag-objects-3', label: 'it cannot leave the room', expr: pointTest(`point(table, 'pointerdown'); point(new THREE.Vector3(9, 0, -9), 'pointermove', 'pointerup'); return table.position.x === 4 && table.position.z === -4`) },
      { id: 'drag-objects-4', label: 'after letting go it stays put, and the sofa never moved', expr: pointTest(`point(table, 'pointerdown', 'pointerup'); const x = table.position.x; const z = table.position.z; point(new THREE.Vector3(-1, 0, 3), 'pointermove'); return dragged === null && table.position.x === x && table.position.z === z && sofa.position.x === -2 && sofa.position.z === 0 && x === 4`) },
    ],
    solution: `${STAGE}${LIGHTS}
camera.position.set(0, 9, 8)
camera.lookAt(0, 0, 0)
scene.add(new THREE.GridHelper(9, 9))

const piece = (w, h, d, color, x, z) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }))
  mesh.position.set(x, h / 2, z)
  scene.add(mesh)
  return mesh
}
const sofa = piece(2, 0.8, 1, '#8b5cf6', -2, 0)
const table = piece(1, 0.5, 1, '#f59e0b', 2, 0)
const furniture = [sofa, table]

const canvas = renderer.domElement
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

function aim(event) {
  const rect = canvas.getBoundingClientRect()
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointer, camera)
}
function floorPoint(event) {
  aim(event)
  return raycaster.ray.intersectPlane(floorPlane, new THREE.Vector3())
}

let dragged = null
const offset = new THREE.Vector3()
const tidy = (value) => THREE.MathUtils.clamp(Math.round(value), -4, 4)

canvas.addEventListener('pointerdown', (event) => {
  aim(event)
  dragged = raycaster.intersectObjects(furniture)[0]?.object ?? null
  if (!dragged) return
  offset.copy(dragged.position).sub(floorPoint(event))
})
canvas.addEventListener('pointermove', (event) => {
  if (!dragged) return
  const next = floorPoint(event).add(offset)
  dragged.position.x = tidy(next.x)
  dragged.position.z = tidy(next.z)
})
canvas.addEventListener('pointerup', () => {
  dragged = null
})

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
  },
}

export const easing = {
  id: 'smooth-motion',
  title: 'Smooth motion & easing',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Set position.x = 3 and the object teleports. Real things speed up, slow down and settle. There are two ways to get that feeling, and you will use both.' },
    { t: 'h', text: 'Follow a target' },
    { t: 'p', text: 'Each frame, close part of the gap between where you are and where you want to be. It starts fast and slows down as it arrives. If the target changes halfway, it simply turns towards the new one.' },
    { t: 'code', lang: 'js', code: `let targetX = 0
button.addEventListener('click', () => { targetX = 3 })

// in the loop
box.position.x = THREE.MathUtils.damp(box.position.x, targetX, 5, delta)`, explain: [
      'targetX — where it should end up; events only change this number',
      'damp(now, target, speed, delta) — one step closer; a higher speed gets there sooner',
      'delta — makes it feel the same at 60 and at 144 frames per second',
    ]},
    { t: 'p', text: 'Many examples use lerp(now, target, 0.1) instead. It does the same job, but it moves faster on faster screens. damp fixes that.' },
    { t: 'h', text: 'From A to B in exactly one second' },
    { t: 'p', text: 'Following never quite says when it is finished. For an intro or a camera flight you want a start, an end and a duration. Turn time into a progress number from 0 to 1, bend it with an easing function, and mix start and end.' },
    { t: 'code', lang: 'js', code: `const easeInOut = (t) => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2

const from = new THREE.Vector3(0, 0, 8)
const to = new THREE.Vector3(4, 3, 4)
const duration = 1.5
let elapsed = 0

// in the loop
elapsed = Math.min(elapsed + delta, duration)
const progress = easeInOut(elapsed / duration)
camera.position.lerpVectors(from, to, progress)
camera.lookAt(0, 0, 0)`, explain: [
      'easeInOut — 0 stays 0 and 1 stays 1, but it starts and ends gently',
      'Math.min(…, duration) — stop at the end, instead of flying past it',
      'lerpVectors(from, to, progress) — 0 is from, 1 is to, 0.5 is halfway',
    ]},
    { t: 'h', text: 'Rotations and colours' },
    { t: 'code', lang: 'js', code: `material.color.lerp(targetColor, 1 - Math.exp(-5 * delta))
mesh.quaternion.slerp(targetQuaternion, 1 - Math.exp(-5 * delta))` },
    { t: 'p', text: 'A quaternion is how Three.js stores a rotation internally. You do not need to understand the four numbers. Just know that slerp turns the shortest way round, while mixing two rotation.y values can spin the wrong way when you cross 180°.' },
    { t: 'h', text: 'When it gets complicated' },
    { t: 'p', text: 'For sequences such as "fly in, then open the lid, then show the text", use a library. GSAP is the most common one, and it is free for commercial use.' },
    { t: 'code', lang: 'js', code: `import gsap from 'gsap'

gsap.timeline()
  .to(camera.position, { z: 4, duration: 1.2, ease: 'power2.inOut' })
  .to(lid.rotation, { x: -1.8, duration: 0.8 }, '-=0.3')` },
    { t: 'tip', text: 'Interface motion should take between 0.2 and 0.6 seconds. If you admire your own animation, it is probably too slow for someone who sees it for the tenth time.' },
    { t: 'demo', title: 'four ways to get there', text: 'All four balls travel the same distance in the same time. From top to bottom: constant speed, ease out, ease in and out, and a bounce.', code: `import * as THREE from 'three'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#1b2030')
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100)
camera.position.z = 9
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

const bounce = (t) => {
  const n = 7.5625, d = 2.75
  if (t < 1 / d) return n * t * t
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375
  return n * (t -= 2.625 / d) * t + 0.984375
}
const easings = [
  (t) => t,
  (t) => 1 - (1 - t) ** 3,
  (t) => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
  bounce,
]
const colors = ['#94a3b8', '#22c55e', '#3b82f6', '#f97316']
const balls = easings.map((_, i) => {
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 32), new THREE.MeshBasicMaterial({ color: colors[i] }))
  ball.position.y = 2.1 - i * 1.4
  scene.add(ball)
  return ball
})

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const t = timer.getElapsed() % 3
  const progress = Math.min(t / 1.5, 1)      // travel for 1.5 s, then wait
  balls.forEach((ball, i) => { ball.position.x = -3 + easings[i](progress) * 6 })
  renderer.render(scene, camera)
})` },
  ],
  exercise: {
    task: 'Clicking anywhere should send the box to the other side. Write the click handler so it switches targetX between -2 and 2, and make the box glide there with damp. It should arrive within about 2 seconds and never jump.',
    hint: 'Multiply targetX by -1 on each click. In the loop: box.position.x = THREE.MathUtils.damp(box.position.x, targetX, 5, delta).',
    mode: 'module', html,
    starter: `${STAGE}
const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshNormalMaterial())
box.position.x = -2
scene.add(box)

let targetX = -2

renderer.domElement.addEventListener('click', () => {
  // switch sides
})

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = timer.getDelta()
  // glide towards targetX

  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'smooth-motion-1', label: 'a click changes the target from -2 to 2', expr: `(() => { renderer.domElement.click(); return targetX === 2 })()` },
      { id: 'smooth-motion-2', label: 'the box glides instead of jumping', expr: `(async () => { targetX = -2; box.position.x = -2; await new Promise(r => setTimeout(r, 60)); renderer.domElement.click(); let between = 0; for (let i = 0; i < 40; i++) { if (box.position.x > -1.95 && box.position.x < 1.9) between++; await new Promise(r => setTimeout(r, 25)) } return between >= 2 })()` },
      { id: 'smooth-motion-3', label: 'it arrives at x = 2', expr: `targetX === 2 && __until(() => Math.abs(box.position.x - 2) < 0.05)` },
      { id: 'smooth-motion-4', label: 'another click brings it back', expr: `(() => { renderer.domElement.click(); return __until(() => Math.abs(box.position.x + 2) < 0.05) })()` },
    ],
    solution: `${STAGE}
const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshNormalMaterial())
box.position.x = -2
scene.add(box)

let targetX = -2

renderer.domElement.addEventListener('click', () => {
  targetX *= -1
})

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = timer.getDelta()
  box.position.x = THREE.MathUtils.damp(box.position.x, targetX, 5, delta)

  renderer.render(scene, camera)
})`,
  },
}

export const keyboardCharacter = {
  id: 'keyboard-character',
  title: 'Drive a character with the keyboard',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Moving a character is the heart of most 3D games. It needs three things: knowing which keys are held down, moving at a steady speed in every direction, and a camera that follows without making anyone sick.' },
    { t: 'h', text: 'Which keys are down?' },
    { t: 'p', text: 'A held key fires keydown once, waits, and then repeats slowly. That is made for typing, not for walking. So do not move inside the event. Remember the state, and read it in the loop.' },
    { t: 'code', lang: 'js', code: `const keys = new Set()
addEventListener('keydown', (e) => keys.add(e.code))
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => keys.clear())`, explain: [
      'e.code — the place of the key on the keyboard, so WASD works on a French keyboard too',
      'blur — the visitor switched windows; without this the character keeps running forever',
    ]},
    { t: 'h', text: 'The same speed in every direction' },
    { t: 'code', lang: 'js', code: `const direction = new THREE.Vector3()
const speed = 4   // units per second

// in the loop
direction.set(
  keys.has('KeyD') - keys.has('KeyA'),
  0,
  keys.has('KeyS') - keys.has('KeyW')
)
if (direction.lengthSq() > 0) {
  direction.normalize()
  player.position.addScaledVector(direction, speed * delta)
}`, explain: [
      "keys.has('KeyD') - keys.has('KeyA') — true counts as 1 and false as 0, so you get 1, 0 or -1",
      'KeyW gives -1 on z — away from the camera, into the screen',
      'normalize() — makes the arrow exactly 1 long; without it, walking diagonally is 41% faster',
      'addScaledVector(direction, amount) — position plus direction times amount',
    ]},
    { t: 'h', text: 'Face where you walk' },
    { t: 'code', lang: 'js', code: `const angle = Math.atan2(direction.x, direction.z)
const target = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle)
player.quaternion.slerp(target, 1 - Math.exp(-10 * delta))` },
    { t: 'p', text: 'Math.atan2 turns a direction into an angle. Most models face towards positive z, which is what this expects. If yours walks backwards, add Math.PI.' },
    { t: 'h', text: 'A camera that follows' },
    { t: 'code', lang: 'js', code: `const offset = new THREE.Vector3(0, 4, 7)
const wanted = new THREE.Vector3()

wanted.copy(player.position).add(offset)
camera.position.lerp(wanted, 1 - Math.exp(-4 * delta))
camera.lookAt(player.position)` },
    { t: 'p', text: 'The small delay lets the character move inside the picture. A camera that is glued to the character feels stiff.' },
    { t: 'h', text: 'Jumping' },
    { t: 'code', lang: 'js', code: `let speedY = 0

if (keys.has('Space') && player.position.y <= 0.5) speedY = 6
speedY -= 15 * delta                                // gravity pulls all the time
player.position.y = Math.max(0.5, player.position.y + speedY * delta)
if (player.position.y === 0.5) speedY = 0           // landed` },
    { t: 'tip', text: 'Phones have no keyboard. A game that should work on them needs buttons on the screen that add to and remove from the same keys set. Then the rest of your code does not have to know.' },
  ],
  exercise: {
    task: 'Let W, A, S and D move the player at 4 units per second in every direction, diagonals included. Keep the player between -8 and 8 on x and z, and let the camera follow with an offset of (0, 5, 8).',
    hint: 'Build the direction from the keys set, normalize it when it is not zero, and add speed * delta. Then clamp x and z.',
    mode: 'module', html,
    starter: `${STAGE}${LIGHTS}
scene.add(new THREE.GridHelper(17, 17))

const player = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.4, 0.8, 8, 16),
  new THREE.MeshStandardMaterial({ color: '#f97316' })
)
player.position.y = 0.8
scene.add(player)
camera.position.set(0, 5, 8)

const keys = new Set()
addEventListener('keydown', (e) => keys.add(e.code))
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => keys.clear())

const direction = new THREE.Vector3()
const offset = new THREE.Vector3(0, 5, 8)
const speed = 4

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = timer.getDelta()

  // 1. direction from the keys
  // 2. move and stay between -8 and 8
  // 3. the camera follows

  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'keyboard-character-1', label: 'D walks right and W walks away from you', expr: `(async () => { const tap = async (code, ms) => { dispatchEvent(new KeyboardEvent('keydown', { code })); await new Promise(r => setTimeout(r, ms)); dispatchEvent(new KeyboardEvent('keyup', { code })) }; player.position.x = player.position.z = 0; await tap('KeyD', 300); const x = player.position.x; await tap('KeyW', 300); return x > 0.3 && player.position.z < -0.3 && Math.abs(player.position.x - x) < 0.4 })()` },
      { id: 'keyboard-character-2', label: 'diagonal is not faster than 4 units per second', expr: `(async () => { player.position.x = player.position.z = 0; for (const code of ['KeyD', 'KeyS']) dispatchEvent(new KeyboardEvent('keydown', { code })); await new Promise(r => requestAnimationFrame(r)); const a = player.position.clone(), t = performance.now(); await new Promise(r => setTimeout(r, 900)); await new Promise(r => requestAnimationFrame(r)); const v = player.position.distanceTo(a) / ((performance.now() - t) / 1000); for (const code of ['KeyD', 'KeyS']) dispatchEvent(new KeyboardEvent('keyup', { code })); return v > 3 && v < 4.8 })()` },
      { id: 'keyboard-character-3', label: 'the player stops when no key is held', expr: `(async () => { await new Promise(r => setTimeout(r, 60)); const a = player.position.clone(); await new Promise(r => setTimeout(r, 200)); return a.length() > 1 && player.position.distanceTo(a) < 0.01 })()` },
      { id: 'keyboard-character-4', label: 'the edge of the field stops the player', expr: `(async () => { player.position.x = 7.9; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' })); await new Promise(r => setTimeout(r, 500)); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyD' })); return Math.abs(player.position.x - 8) < 0.01 })()` },
      { id: 'keyboard-character-5', label: 'the camera follows', expr: `__until(() => camera.position.x > 5)` },
    ],
    solution: `${STAGE}${LIGHTS}
scene.add(new THREE.GridHelper(17, 17))

const player = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.4, 0.8, 8, 16),
  new THREE.MeshStandardMaterial({ color: '#f97316' })
)
player.position.y = 0.8
scene.add(player)
camera.position.set(0, 5, 8)

const keys = new Set()
addEventListener('keydown', (e) => keys.add(e.code))
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => keys.clear())

const direction = new THREE.Vector3()
const offset = new THREE.Vector3(0, 5, 8)
const wanted = new THREE.Vector3()
const speed = 4

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = timer.getDelta()

  direction.set(
    keys.has('KeyD') - keys.has('KeyA'),
    0,
    keys.has('KeyS') - keys.has('KeyW')
  )
  if (direction.lengthSq() > 0) {
    direction.normalize()
    player.position.addScaledVector(direction, speed * delta)
    player.position.x = THREE.MathUtils.clamp(player.position.x, -8, 8)
    player.position.z = THREE.MathUtils.clamp(player.position.z, -8, 8)
  }

  wanted.copy(player.position).add(offset)
  camera.position.lerp(wanted, 1 - Math.exp(-4 * delta))
  camera.lookAt(player.position)

  renderer.render(scene, camera)
})`,
  },
}

export const scrollCamera = {
  id: 'scroll-camera',
  title: 'Move the camera as the page scrolls',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'You know these pages: a phone floats in the middle, you scroll, and it turns to show its camera while the text changes beside it. The trick is simpler than it looks. The canvas stays still, the text scrolls over it, and the scroll position drives the animation.' },
    { t: 'h', text: 'The page' },
    { t: 'code', lang: 'html', code: `<canvas id="stage"></canvas>
<main>
  <section><h1>Meet the lamp</h1></section>
  <section><h2>It bends</h2></section>
  <section><h2>It glows</h2></section>
</main>` },
    { t: 'code', lang: 'css', code: `#stage { position: fixed; inset: 0; z-index: -1; }
section { min-height: 100vh; }` },
    { t: 'p', text: 'position: fixed pins the canvas to the window, and z-index: -1 puts it behind the text. The text stays real HTML. Search engines and screen readers can read it, and people can select it.' },
    { t: 'h', text: 'Scroll becomes a number from 0 to 1' },
    { t: 'code', lang: 'js', code: `function scrollProgress() {
  const room = document.documentElement.scrollHeight - innerHeight
  return room > 0 ? scrollY / room : 0
}`, explain: [
      'scrollHeight - innerHeight — how far this page can scroll in total',
      'room > 0 ? … : 0 — a page that fits on the screen cannot scroll, and dividing by 0 breaks everything',
    ]},
    { t: 'h', text: 'Stops along the way' },
    { t: 'code', lang: 'js', code: `const stops = [
  { position: new THREE.Vector3(0, 1, 6), target: new THREE.Vector3(0, 0, 0) },
  { position: new THREE.Vector3(4, 2, 3), target: new THREE.Vector3(0, 1, 0) },
  { position: new THREE.Vector3(0, 5, 2), target: new THREE.Vector3(0, 0, 0) },
]
const target = new THREE.Vector3()

function placeCamera(progress) {
  const place = progress * (stops.length - 1)          // 0 … 2
  const i = Math.min(Math.floor(place), stops.length - 2)
  const between = place - i                            // 0 … 1 inside this part

  camera.position.lerpVectors(stops[i].position, stops[i + 1].position, between)
  target.lerpVectors(stops[i].target, stops[i + 1].target, between)
  camera.lookAt(target)
}`, explain: [
      'place — with three stops there are two parts, so 0.75 becomes 1.5: halfway through the second',
      'Math.min(…, stops.length - 2) — at the very end, stay in the last part instead of falling off the list',
      'lerpVectors — mixes the two stops',
    ]},
    { t: 'h', text: 'Smooth it' },
    { t: 'p', text: 'A mouse wheel scrolls in jumps, and the camera jumps with it. Follow the scroll with damp and it glides.' },
    { t: 'code', lang: 'js', code: `let shown = 0
// in the loop
shown = THREE.MathUtils.damp(shown, scrollProgress(), 6, delta)
placeCamera(shown)` },
    { t: 'p', text: 'Never take over the scrolling itself. Pages that fight the wheel feel broken, and people leave. The visitor scrolls, and your scene follows.' },
    { t: 'tip', text: 'Some people get dizzy from moving backgrounds and say so in their system settings. Check matchMedia("(prefers-reduced-motion: reduce)").matches and keep the camera still for them. A later lesson covers this.' },
  ],
  exercise: {
    task: 'Finish scrollProgress() and placeCamera(progress) so the camera passes all three stops while the page scrolls, and glides there with damp. Scroll inside the preview to try it.',
    hint: 'progress * (stops.length - 1) tells you which part you are in and how far along. Keep the index at 1 or less, or the last stop has no "next".',
    mode: 'module',
    html: `<style>
  body { margin: 0; font-family: sans-serif; color: white; background: #0b0d14 }
  canvas { position: fixed; inset: 0; z-index: -1 }
  section { min-height: 100vh; padding: 24px; box-sizing: border-box }
</style>
<section><h1>From the front</h1></section>
<section><h2>From the side</h2></section>
<section><h2>From above</h2></section>`,
    starter: `${STAGE}
const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.8, 0.25, 100, 24), new THREE.MeshNormalMaterial())
scene.add(knot)

const stops = [
  new THREE.Vector3(0, 0, 5),
  new THREE.Vector3(5, 0, 0),
  new THREE.Vector3(0, 6, 1),
]

function scrollProgress() {
  return 0 // 0 at the top of the page, 1 at the bottom
}

function placeCamera(progress) {
  // between the two stops that belong to this progress
  camera.lookAt(0, 0, 0)
}

let shown = 0
const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  // let shown glide towards scrollProgress(), then place the camera

  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'scroll-camera-1', label: 'progress is 0 at the top and 1 at the bottom', expr: `(async () => { scrollTo(0, 0); await new Promise(r => setTimeout(r, 50)); const a = scrollProgress(); scrollTo(0, 1e6); await new Promise(r => setTimeout(r, 50)); const b = scrollProgress(); return Math.abs(a) < 0.01 && Math.abs(b - 1) < 0.02 })()` },
      { id: 'scroll-camera-2', label: 'the camera starts, passes and ends at the stops', expr: `[[0, 0], [0.5, 1], [1, 2]].every(([p, i]) => { placeCamera(p); return camera.position.distanceTo(stops[i]) < 0.05 })` },
      { id: 'scroll-camera-3', label: 'a quarter of the way is halfway to the second stop', expr: `(() => { placeCamera(0.25); return camera.position.distanceTo(new THREE.Vector3(2.5, 0, 2.5)) < 0.05 })()` },
      { id: 'scroll-camera-4', label: 'scrolling back up brings the camera to the front', expr: `(async () => { scrollTo(0, 1e6); const low = await __until(() => camera.position.distanceTo(stops[2]) < 0.3); scrollTo(0, 0); return low && await __until(() => camera.position.distanceTo(stops[0]) < 0.3) })()` },
    ],
    solution: `${STAGE}
const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.8, 0.25, 100, 24), new THREE.MeshNormalMaterial())
scene.add(knot)

const stops = [
  new THREE.Vector3(0, 0, 5),
  new THREE.Vector3(5, 0, 0),
  new THREE.Vector3(0, 6, 1),
]

function scrollProgress() {
  const room = document.documentElement.scrollHeight - innerHeight
  return room > 0 ? scrollY / room : 0
}

function placeCamera(progress) {
  const place = progress * (stops.length - 1)
  const i = Math.min(Math.floor(place), stops.length - 2)
  camera.position.lerpVectors(stops[i], stops[i + 1], place - i)
  camera.lookAt(0, 0, 0)
}

let shown = 0
const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  shown = THREE.MathUtils.damp(shown, scrollProgress(), 6, timer.getDelta())
  placeCamera(shown)

  renderer.render(scene, camera)
})`,
  },
}

const SHOWCASE = `import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0b0d14')
scene.fog = new THREE.Fog('#0b0d14', 6, 20)

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100)
camera.position.set(0, 1, 6)
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
renderer.toneMapping = THREE.ACESFilmicToneMapping
document.body.append(renderer.domElement)

// hero object
const hero = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1, 0.32, 128, 32),
  new THREE.MeshStandardMaterial({ color: '#8b5cf6', roughness: 0.25, metalness: 0.7 })
)
scene.add(hero)

// a room to reflect, and two coloured lights for the mood
const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.5
const key = new THREE.PointLight('#58a6ff', 60)
key.position.set(4, 4, 4)
const rim = new THREE.PointLight('#f472b6', 40)
rim.position.set(-4, -2, 3)
scene.add(key, rim)

// starfield
const places = new Float32Array(3000).map(() => (Math.random() - 0.5) * 40)
const starGeometry = new THREE.BufferGeometry()
starGeometry.setAttribute('position', new THREE.BufferAttribute(places, 3))
const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ size: 0.05, color: '#8b94ad' }))
scene.add(stars)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.enablePan = false
controls.minDistance = 3
controls.maxDistance = 12
controls.autoRotate = true
controls.autoRotateSpeed = 1.2

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  hero.rotation.x += 0.2 * timer.getDelta()
  hero.position.y = Math.sin(timer.getElapsed()) * 0.15
  controls.update()
  renderer.render(scene, camera)
})

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
})`

export const showcaseProject = {
  id: 'showcase-project',
  title: 'Project: spinning product showcase',
  minutes: 35,
  blocks: [
    { t: 'p', text: 'Combine everything so far into the classic portfolio piece: a floating object among the stars, mood lighting, reflections, controls with limits, and a slow turn.' },
    { t: 'p', text: 'Build it in this order and look at the screen after every step. When something breaks, you know which step did it.' },
    { t: 'list', items: [
      'The scene, camera and renderer, with a sharp pixel ratio',
      'The hero object with a plain material, to check that you can see it',
      'The environment and the lights, then the real material',
      'The stars and the fog',
      'The controls with their limits, the loop and the resize handler',
    ]},
    { t: 'code', file: 'main.js', code: SHOWCASE },
    { t: 'h', text: 'Two new things' },
    { t: 'p', text: 'scene.fog fades things that are far away into the fog colour. Give it the same colour as the background and the stars melt into the dark instead of stopping at a hard edge.' },
    { t: 'p', text: 'The stars are one Points object with 1,000 random places in it. A thousand sphere meshes would look the same and run far slower. The particles lesson takes this much further.' },
    { t: 'h', text: 'Publish it' },
    { t: 'code', lang: 'bash', code: `npm run build      # makes the dist folder
npm run preview    # check the built version before you publish` },
    { t: 'p', text: 'Push the project to GitHub and connect the repo to Netlify, Vercel or GitHub Pages. For GitHub Pages also set base to your repo name in vite.config.js, or the page is blank.' },
    { t: 'tip', text: 'Record ten seconds of it as a video for your README. Most people look at the video before they open the link, and some never open the link.' },
  ],
  exercise: {
    task: 'Build your own version here first: a hero object you chose, at least 500 stars in one Points object, fog in the background colour, controls that turn by themselves, and a resize handler. Name them hero, stars and controls. Then publish it from your computer.',
    hint: 'Start from the exercise code and add one thing at a time. The checks look for scene.fog, a Points object and controls.autoRotate.',
    mode: 'module', html,
    starter: `${stageWith(ORBIT)}
// hero object

// lights or an environment

// stars and fog

// controls

renderer.setAnimationLoop(() => {
  renderer.render(scene, camera)
})

// resize handler
`,
    tests: [
      { id: 'showcase-project-1', label: 'the hero is in the scene and moves', expr: `(() => { const s = () => JSON.stringify([hero.position.toArray(), hero.quaternion.toArray(), camera.position.toArray()]); const a = s(); return !!hero.parent && __until(() => s() !== a) })()` },
      { id: 'showcase-project-2', label: 'at least 500 stars in one Points object', expr: `stars.isPoints && !!stars.parent && stars.geometry.attributes.position.count >= 500` },
      { id: 'showcase-project-3', label: 'the fog has the colour of the background', expr: `scene.fog.color.getHex() === scene.background.getHex()` },
      { id: 'showcase-project-4', label: 'the controls turn by themselves and have limits', expr: `controls.autoRotate && controls.minDistance > 0 && controls.maxDistance < Infinity` },
      { id: 'showcase-project-5', label: 'the camera follows a resize', expr: `(() => { camera.aspect = 9; dispatchEvent(new Event('resize')); return Math.abs(camera.aspect - innerWidth / innerHeight) < 0.01 })()` },
    ],
    solution: SHOWCASE,
  },
}
