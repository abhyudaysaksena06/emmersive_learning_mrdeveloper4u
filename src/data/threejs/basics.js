// Three.js lessons: the scene, meshes, transforms, the loop, sizing and debugging.
import { html, STAGE, SEEN } from './stage.js'

export const sceneCameraRenderer = {
  id: 'scene-camera-renderer',
  title: 'Scene, camera, renderer',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'Every Three.js app is a movie set: a Scene (the world), a Camera (the eye), and a Renderer (paints what the camera sees onto a <canvas>). The landing page of this site is built exactly this way.' },
    { t: 'p', text: 'Your graphics card can only draw triangles, very fast. Talking to it directly takes about a hundred lines of code for one triangle. Three.js does that part for you, so you can think in objects and lights.' },
    { t: 'h', text: 'Start a project on your computer' },
    { t: 'code', lang: 'bash', code: `npm create vite@latest my-3d -- --template vanilla\ncd my-3d\nnpm install three\nnpm run dev` },
    { t: 'p', text: 'You can also do every exercise in this track right here on the page. Nothing to install.' },
    { t: 'h', text: 'The smallest complete scene' },
    { t: 'code', file: 'main.js', code: `import * as THREE from 'three'

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(
  75,                          // field of view (degrees)
  innerWidth / innerHeight,    // aspect ratio
  0.1, 1000                    // near and far limits
)
camera.position.z = 5          // step back so we can see

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

renderer.render(scene, camera) // one painted frame (black, for now)`, explain: [
      "import * as THREE — bring in the whole library under the name THREE",
      'new THREE.Scene() — the empty 3D world that will hold your objects and lights',
      'PerspectiveCamera(75, …) — 75° field of view: how wide the "eye" sees',
      'innerWidth / innerHeight — aspect ratio matched to the window so nothing stretches',
      '0.1, 1000 — anything closer or farther than this is not drawn',
      'camera.position.z = 5 — everything starts at (0,0,0), the camera too, so step back',
      'antialias: true — smooths jagged edges',
      'setPixelRatio(…) — sharp on phones and laptops with dense screens; a later lesson explains the 2',
      'renderer.domElement — the actual <canvas>; you must add it to the page yourself',
      'renderer.render(scene, camera) — paint ONE frame of what the camera sees',
    ]},
    { t: 'h', text: 'Which way is up?' },
    { t: 'p', text: 'x points right, y points up, and z points out of the screen towards you. The point where all three are 0 is called the origin. The camera at z = 5 looks back at it.' },
    { t: 'tip', text: 'A black screen here is a success: it means the renderer painted an empty world. Give the scene a background colour and you can tell "nothing to see" apart from "nothing works".' },
  ],
  exercise: {
    task: "The scene below is never painted. Give it the background colour #0b0d14, move the camera to z = 5, add the canvas to the page, and render one frame.",
    hint: 'scene.background takes a THREE.Color. Set it before you call render, because render paints the world as it is at that moment.',
    mode: 'module', html,
    starter: `import * as THREE from 'three'

const scene = new THREE.Scene()
// 1. a background colour

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100)
// 2. step back

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
// 3. put the canvas on the page

// 4. paint one frame
`,
    tests: [
      { id: 'scene-camera-renderer-1', label: 'the background is #0b0d14', expr: `scene.background?.getHexString() === '0b0d14'` },
      { id: 'scene-camera-renderer-2', label: 'the camera is at z = 5', expr: `camera.position.z === 5` },
      { id: 'scene-camera-renderer-3', label: 'the canvas is on the page', expr: `document.body.contains(renderer.domElement)` },
      { id: 'scene-camera-renderer-4', label: 'a frame was painted', expr: `renderer.info.render.frame > 0` },
    ],
    solution: `import * as THREE from 'three'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0b0d14')

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100)
camera.position.z = 5

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

renderer.render(scene, camera)`,
  },
}

export const meshes = {
  id: 'meshes',
  title: 'Meshes: geometry + material',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Visible objects are Meshes: a Geometry (the shape) wrapped in a Material (the surface). Think of a geometry as a wire frame and the material as the paint on it. You make both, join them in a Mesh, and add the mesh to the scene.' },
    { t: 'code', lang: 'js', code: `const geometry = new THREE.BoxGeometry(1, 1, 1)
const material = new THREE.MeshBasicMaterial({ color: '#a78bfa' })
const cube = new THREE.Mesh(geometry, material)
scene.add(cube)

cube.position.set(-2, 0, 0)
cube.rotation.y = Math.PI / 4   // radians!`, explain: [
      'BoxGeometry(1, 1, 1) — the SHAPE: width, height and depth in scene units',
      "MeshBasicMaterial({ color }) — the SURFACE; any CSS colour works, and so do numbers such as 0xa78bfa",
      'new THREE.Mesh(geometry, material) — shape + surface = a visible object',
      "scene.add(cube) — nothing is drawn until it is part of the world",
      'position.set(x, y, z) — x right, y up, z towards you',
      'Math.PI / 4 — rotations are in radians, not degrees: π/4 is 45°',
    ]},
    { t: 'h', text: 'Shapes that come in the box' },
    { t: 'code', lang: 'js', code: `new THREE.SphereGeometry(0.7, 32, 32)       // radius, segments across, segments down
new THREE.CylinderGeometry(0.5, 0.5, 2, 32) // top radius, bottom radius, height, segments
new THREE.ConeGeometry(0.7, 1.5, 32)
new THREE.TorusGeometry(1, 0.3, 16, 60)     // a donut
new THREE.CapsuleGeometry(0.4, 1, 8, 16)    // a pill
new THREE.PlaneGeometry(10, 10)             // a flat sheet
new THREE.IcosahedronGeometry(1, 0)         // a 20-sided die` },
    { t: 'p', text: 'Segments decide how many triangles a curve is made of. A sphere with 8 segments looks like a cut gem. With 32 it looks round. With 500 it still looks round, but the graphics card draws hundreds of times more triangles for nothing.' },
    { t: 'h', text: 'Which material?' },
    { t: 'list', items: [
      'MeshBasicMaterial ignores light. It always shows, which makes it perfect while you are setting things up',
      'MeshStandardMaterial reacts to light like a real surface. With no lights in the scene it is black',
      'MeshNormalMaterial colours each side by its direction. It needs no light and shows the shape clearly',
    ]},
    { t: 'h', text: 'Reuse what you can' },
    { t: 'p', text: 'Ten identical cubes need ten meshes but only one geometry and one material. Pass the same two to every mesh. It uses less memory and loads faster.' },
    { t: 'code', lang: 'js', code: `const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5)
const material = new THREE.MeshNormalMaterial()

for (let i = 0; i < 10; i++) {
  const box = new THREE.Mesh(geometry, material)
  box.position.x = i - 4.5
  scene.add(box)
}` },
    { t: 'tip', text: 'Sharing has one catch: if you change the colour of a shared material, every object that uses it changes. Use material.clone() for the one that should differ.' },
  ],
  exercise: {
    task: 'Add three shapes in a row and keep them in the array shapes: a box at x = -2.5, a sphere at x = 0 and a torus at x = 2.5. Give each its own colour with MeshBasicMaterial.',
    hint: 'Loop with forEach((shape, i) => …). (i - 1) * 2.5 gives -2.5, 0 and 2.5.',
    mode: 'module', html,
    starter: `${STAGE}
const shapes = [
  // three meshes
]
// place them in a row and add them to the scene

renderer.render(scene, camera)`,
    tests: [
      { id: 'meshes-1', label: 'there is a box, a sphere and a torus, in that order', expr: `shapes.map(s => s.geometry.type).join() === 'BoxGeometry,SphereGeometry,TorusGeometry'` },
      { id: 'meshes-2', label: 'they sit at x = -2.5, 0 and 2.5', expr: `shapes.map(s => s.position.x).join() === '-2.5,0,2.5'` },
      { id: 'meshes-3', label: 'the three colours are different', expr: `new Set(shapes.map(s => s.material.color.getHex())).size === 3` },
      { id: 'meshes-4', label: 'you can see them', expr: `shapes.length === 3 && shapes.every(s => s.parent) && ${SEEN}` },
    ],
    solution: `${STAGE}
const shapes = [
  new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ff6b5e' })),
  new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), new THREE.MeshBasicMaterial({ color: '#58a6ff' })),
  new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.25, 16, 60), new THREE.MeshBasicMaterial({ color: '#f2cc60' })),
]

shapes.forEach((shape, i) => {
  shape.position.x = (i - 1) * 2.5
  scene.add(shape)
})

renderer.render(scene, camera)`,
  },
}

export const transforms = {
  id: 'position-rotation-scale',
  title: 'Move, turn & size things',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Every object has three settings that decide where and how it appears: position, rotation and scale. Together they are called its transform. Almost everything you see move in 3D is one of these three numbers changing.' },
    { t: 'code', lang: 'js', code: `cube.position.set(2, 0.5, -3)
cube.position.y += 1

cube.rotation.y = THREE.MathUtils.degToRad(45)

cube.scale.set(2, 1, 1)     // twice as wide
cube.scale.setScalar(1.5)   // bigger in every direction`, explain: [
      'position — where the centre of the object is, in scene units',
      'degToRad(45) — lets you think in degrees; rotation itself always wants radians',
      'scale — 1 is the original size, 2 is double; use setScalar to keep the proportions',
    ]},
    { t: 'h', text: 'What is one unit?' },
    { t: 'p', text: 'Whatever you decide. Most people treat one unit as one metre, because models, lights and physics libraries expect it. A chair is then about 1 high and a person about 1.8.' },
    { t: 'h', text: 'Objects sit on their centre' },
    { t: 'p', text: 'A box of height 2 at y = 0 is half under the floor, because position means the middle of the box. To stand it on a floor at y = 0, raise it by half its height.' },
    { t: 'code', lang: 'js', code: `const height = 2
const tower = new THREE.Mesh(new THREE.BoxGeometry(1, height, 1), material)
tower.position.y = height / 2   // now it stands on the floor` },
    { t: 'h', text: 'Point at something' },
    { t: 'code', lang: 'js', code: `camera.position.set(4, 3, 6)
camera.lookAt(0, 1, 0)      // turn the camera to face this point` },
    { t: 'p', text: 'Call lookAt after you set the position. It works out the rotation from where the object is right now, so moving afterwards leaves it facing the wrong way.' },
    { t: 'h', text: 'Lay a floor' },
    { t: 'p', text: 'A plane is made standing up, like a wall facing you. Turn it by minus 90° around x and it becomes a floor.' },
    { t: 'code', lang: 'js', code: `const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10),
  new THREE.MeshBasicMaterial({ color: '#2a2f45' })
)
floor.rotation.x = -Math.PI / 2
scene.add(floor)` },
    { t: 'tip', text: 'Turned the wrong way, a plane disappears: by default only its front side is drawn. If your floor is invisible, check the minus sign.' },
    { t: 'demo', title: 'position, rotation and scale', text: 'Drag the sliders and watch the three arrows: red is x, green is y and blue is z. Try rotating around y first and then around x.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0b0d14')
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100)
camera.position.set(4, 3, 6)
camera.lookAt(0, 0.5, 0)
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshNormalMaterial())
box.add(new THREE.AxesHelper(1.5))
scene.add(box, new THREE.GridHelper(10, 10, '#666', '#333'))

const gui = new GUI({ title: 'transform' })
for (const axis of ['x', 'y', 'z']) gui.add(box.position, axis, -3, 3).name('position ' + axis)
for (const axis of ['x', 'y', 'z']) gui.add(box.rotation, axis, -Math.PI, Math.PI).name('rotation ' + axis)
for (const axis of ['x', 'y', 'z']) gui.add(box.scale, axis, 0.2, 3).name('scale ' + axis)

renderer.setAnimationLoop(() => renderer.render(scene, camera))` },
  ],
  exercise: {
    task: 'Build a street. Lay the floor flat, then make 5 towers with heights 1 to 5, standing on the floor and side by side. Place the camera at (6, 6, 12) and aim it at (0, 2, 0).',
    hint: 'A tower of height h stands on the floor when its y position is h / 2. Set the camera position first and call lookAt afterwards.',
    mode: 'module', html,
    starter: `${STAGE}
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshBasicMaterial({ color: '#2a2f45' })
)
// lay the floor flat
scene.add(floor)

const towers = []
for (let height = 1; height <= 5; height++) {
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(1, height, 1),
    new THREE.MeshNormalMaterial()
  )
  // stand it on the floor, next to the others
  towers.push(tower)
  scene.add(tower)
}

// place and aim the camera

renderer.render(scene, camera)`,
    tests: [
      { id: 'position-rotation-scale-1', label: 'the floor lies flat, facing up', expr: `Math.abs(floor.rotation.x + Math.PI / 2) < 0.001` },
      { id: 'position-rotation-scale-2', label: 'every tower stands on the floor', expr: `towers.length === 5 && towers.every(t => Math.abs(new THREE.Box3().setFromObject(t).min.y) < 0.001)` },
      { id: 'position-rotation-scale-3', label: 'no two towers overlap', expr: `towers.every((a, i) => towers.every((b, j) => i === j || Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z) >= 1))` },
      { id: 'position-rotation-scale-4', label: 'the camera looks at (0, 2, 0) from (6, 6, 12)', expr: `camera.position.distanceTo(new THREE.Vector3(6, 6, 12)) < 0.01 && camera.getWorldDirection(new THREE.Vector3()).angleTo(new THREE.Vector3(-6, -4, -12)) < 0.02` },
    ],
    solution: `${STAGE}
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshBasicMaterial({ color: '#2a2f45' })
)
floor.rotation.x = -Math.PI / 2
scene.add(floor)

const towers = []
for (let height = 1; height <= 5; height++) {
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(1, height, 1),
    new THREE.MeshNormalMaterial()
  )
  tower.position.set((height - 3) * 1.5, height / 2, 0)
  towers.push(tower)
  scene.add(tower)
}

camera.position.set(6, 6, 12)
camera.lookAt(0, 2, 0)

renderer.render(scene, camera)`,
  },
}

export const animationLoop = {
  id: 'animation-loop',
  title: 'The animation loop',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'One rendered frame is a photo. An animation loop is a film: change a position or a rotation a tiny bit, paint the frame, and do it again about 60 times a second.' },
    { t: 'code', lang: 'js', code: `const timer = new THREE.Timer()
timer.connect(document)

function animate(ms) {
  timer.update(ms)
  const delta = timer.getDelta()      // seconds since the last frame
  const time = timer.getElapsed()     // seconds since the start

  cube.rotation.y += 1.5 * delta             // 1.5 radians per second
  cube.position.y = Math.sin(time * 2) * 0.5 // bobbing

  renderer.render(scene, camera)
}
renderer.setAnimationLoop(animate)`, explain: [
      'new THREE.Timer() — a stopwatch for your animation',
      'timer.connect(document) — pauses it in a hidden tab, so nothing jumps when the visitor returns',
      'timer.update(ms) — call once per frame, first; the browser passes in the time',
      'getDelta() — how long the last frame took, usually about 0.016 seconds',
      '1.5 * delta — "1.5 per second", at any frame rate',
      'Math.sin(time * 2) * 0.5 — swings smoothly between -0.5 and 0.5, forever',
      'renderer.render(…) — paint the frame; without it nothing you changed shows',
      'setAnimationLoop(animate) — runs animate before every screen refresh',
    ]},
    { t: 'h', text: 'Why multiply by delta?' },
    { t: 'p', text: 'Many tutorials write cube.rotation.y += 0.01. On a 60 Hz screen that runs 60 times a second. On a 144 Hz gaming monitor it runs 144 times, so the cube spins more than twice as fast. Multiply by delta and you describe speed per second, which is the same everywhere.' },
    { t: 'h', text: 'Two ways to move' },
    { t: 'list', items: [
      'Add to a value with delta when it should keep going: spinning, walking, falling',
      'Set a value from the elapsed time when it repeats: bobbing, pulsing, circling',
    ]},
    { t: 'code', lang: 'js', code: `// walk in a circle of radius 3
moon.position.x = Math.cos(time) * 3
moon.position.z = Math.sin(time) * 3

// pulse between 0.9 and 1.1
heart.scale.setScalar(1 + Math.sin(time * 5) * 0.1)` },
    { t: 'h', text: 'What you will see in older code' },
    { t: 'p', text: 'requestAnimationFrame(animate) as the first line of animate does the same job as setAnimationLoop. Older code also uses THREE.Clock, which has been deprecated in favour of Timer. Both still work, so do not panic when you meet them.' },
    { t: 'tip', text: 'To stop the loop, call renderer.setAnimationLoop(null).' },
  ],
  exercise: {
    task: 'Bring the three shapes to life. The cube turns around y at 1 radian per second, the sphere bobs up and down by 0.6, and the torus turns around z. Use a Timer, so the speed is the same on every screen.',
    hint: 'Inside the loop: timer.update(ms) first, then getDelta() for the cube and getElapsed() for the sphere.',
    mode: 'module', html,
    starter: `${STAGE}
const cube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshNormalMaterial())
const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), new THREE.MeshNormalMaterial())
const torus = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.25, 16, 60), new THREE.MeshNormalMaterial())
cube.position.x = -2.5
torus.position.x = 2.5
scene.add(cube, sphere, torus)

const timer = new THREE.Timer()
timer.connect(document)

function animate(ms) {
  // update the timer, move the shapes

  renderer.render(scene, camera)
}
renderer.setAnimationLoop(animate)`,
    tests: [
      { id: 'animation-loop-1', label: 'the cube turns at about 1 radian per second', expr: `(async () => { const a = cube.rotation.y, t = performance.now(); await new Promise(r => setTimeout(r, 1200)); const speed = (cube.rotation.y - a) / ((performance.now() - t) / 1000); return speed > 0.6 && speed < 1.4 })()` },
      { id: 'animation-loop-2', label: 'the sphere moves up and down', expr: `(async () => { const ys = []; for (let i = 0; i < 12; i++) { ys.push(sphere.position.y); await new Promise(r => setTimeout(r, 120)) } return Math.max(...ys) - Math.min(...ys) > 0.1 && ys.every(y => Math.abs(y) <= 0.61) })()` },
      { id: 'animation-loop-3', label: 'the torus turns around z', expr: `(() => { const z = torus.rotation.z; return __until(() => torus.rotation.z !== z) })()` },
    ],
    solution: `${STAGE}
const cube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshNormalMaterial())
const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), new THREE.MeshNormalMaterial())
const torus = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.25, 16, 60), new THREE.MeshNormalMaterial())
cube.position.x = -2.5
torus.position.x = 2.5
scene.add(cube, sphere, torus)

const timer = new THREE.Timer()
timer.connect(document)

function animate(ms) {
  timer.update(ms)
  const delta = timer.getDelta()
  const time = timer.getElapsed()

  cube.rotation.y += 1 * delta
  sphere.position.y = Math.sin(time * 2) * 0.6
  torus.rotation.z += 0.8 * delta

  renderer.render(scene, camera)
}
renderer.setAnimationLoop(animate)`,
  },
}

export const resizeSharp = {
  id: 'resize-pixel-ratio',
  title: 'Fit the page, stay sharp',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'So far the canvas takes its size from the window once, at the start. Turn a phone sideways and the picture is stretched or cut off. Two settings fix this for good: the size and the pixel ratio.' },
    { t: 'h', text: 'When the window changes' },
    { t: 'code', lang: 'js', code: `addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
})`, explain: [
      'camera.aspect — the new width divided by the new height, so circles stay round',
      'updateProjectionMatrix() — the camera caches its maths; this tells it to work it out again',
      'renderer.setSize(…) — resizes the canvas and the picture inside it',
    ]},
    { t: 'p', text: 'Forgetting updateProjectionMatrix is a classic bug. The aspect changes, but nothing on the screen does.' },
    { t: 'h', text: 'Pixel ratio' },
    { t: 'p', text: 'Modern screens pack two or three real pixels into each CSS pixel. The number is in devicePixelRatio. If you ignore it, the browser stretches a small picture over a dense screen and it looks blurry.' },
    { t: 'code', lang: 'js', code: `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))` },
    { t: 'p', text: 'Why stop at 2? A ratio of 3 means 9 times as many pixels to paint as a ratio of 1. A phone gets hot and slow, and nobody can see the difference.' },
    { t: 'h', text: 'A canvas inside a page' },
    { t: 'p', text: 'Real sites rarely fill the whole window with 3D. The canvas usually sits in a card or a hero section. Let CSS decide the size, and let the code follow with a ResizeObserver.' },
    { t: 'code', lang: 'html', code: `<div id="viewer" style="width: 100%; height: 400px"></div>` },
    { t: 'code', lang: 'js', code: `const box = document.querySelector('#viewer')
box.append(renderer.domElement)

new ResizeObserver(() => {
  const { clientWidth: width, clientHeight: height } = box
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}).observe(box)`, explain: [
      'ResizeObserver — calls you whenever this element changes size, for any reason',
      'clientWidth, clientHeight — the inside size of the box in CSS pixels',
      '.observe(box) — also fires once at the start, so you do not need separate setup code',
    ]},
    { t: 'tip', text: 'Give the box a height in CSS. An empty div has a height of 0, and a canvas of height 0 is the most confusing blank page there is.' },
  ],
  exercise: {
    task: 'The viewer box can change size, but the picture does not follow. Write fit() so that it sets the camera aspect and the renderer size from the box, and call it whenever the box changes. Use a pixel ratio of at most 2.',
    hint: 'Use box.clientWidth and box.clientHeight. new ResizeObserver(fit).observe(box) runs fit at the start as well.',
    mode: 'module',
    html: `<style>
  body { margin: 0; background: #1b2030 }
  #viewer { width: 100%; height: 300px }
</style>
<div id="viewer"></div>`,
    starter: `import * as THREE from 'three'

const box = document.querySelector('#viewer')
const scene = new THREE.Scene()
scene.background = new THREE.Color('#0b0d14')
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100)
camera.position.z = 4
const renderer = new THREE.WebGLRenderer({ antialias: true })
box.append(renderer.domElement)

const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), new THREE.MeshNormalMaterial())
scene.add(ball)

function fit() {
  // follow the size of the box
}

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
    tests: [
      { id: 'resize-pixel-ratio-1', label: 'the canvas fills the box', expr: `__until(() => renderer.domElement.clientWidth === box.clientWidth && renderer.domElement.clientHeight === box.clientHeight, 1500)` },
      { id: 'resize-pixel-ratio-2', label: 'it follows when the box changes', expr: `(async () => { box.style.width = '200px'; box.style.height = '100px'; const ok = await __until(() => renderer.domElement.clientWidth === 200 && renderer.domElement.clientHeight === 100, 1500); return ok })()` },
      { id: 'resize-pixel-ratio-3', label: 'the ball stays round', expr: `(() => { const s = box.clientWidth / box.clientHeight; const p = camera.projectionMatrix.elements; const ok = Math.abs(p[5] / p[0] - s) < 0.05; box.style.width = ''; box.style.height = ''; return ok })()` },
      { id: 'resize-pixel-ratio-4', label: 'the pixel ratio fits the screen, up to 2', expr: `renderer.getPixelRatio() === Math.min(devicePixelRatio, 2)` },
    ],
    solution: `import * as THREE from 'three'

const box = document.querySelector('#viewer')
const scene = new THREE.Scene()
scene.background = new THREE.Color('#0b0d14')
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100)
camera.position.z = 4
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
box.append(renderer.domElement)

const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), new THREE.MeshNormalMaterial())
scene.add(ball)

function fit() {
  camera.aspect = box.clientWidth / box.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(box.clientWidth, box.clientHeight)
}
new ResizeObserver(fit).observe(box)

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
  },
}

export const debugScene = {
  id: 'debug-black-screen',
  title: 'Debug a black screen',
  minutes: 16,
  blocks: [
    { t: 'p', text: '3D has a bug that normal web pages do not: everything runs, the console is clean, and the screen is black. The object is there, but the camera cannot see it. Work through the same short list every time and you will find it in a minute.' },
    { t: 'h', text: 'The checklist' },
    { t: 'list', items: [
      'Is there an error in the console? Read that first',
      'Is the canvas on the page, and is its height more than 0? Inspect it in DevTools',
      'Did you call render after adding the object, or is the loop running?',
      'Did you add the object to the scene?',
      'Is the camera inside the object, or facing the other way?',
      'Is the object bigger than far, or closer than near?',
      'Does the material need light? Swap in MeshNormalMaterial to find out',
    ]},
    { t: 'h', text: 'Make the invisible visible' },
    { t: 'code', lang: 'js', code: `scene.add(new THREE.AxesHelper(2))              // red x, green y, blue z
scene.add(new THREE.GridHelper(10, 10))         // a floor to judge distances
scene.add(new THREE.BoxHelper(mesh, 'yellow'))  // a box around one object
scene.add(new THREE.DirectionalLightHelper(sun))
scene.add(new THREE.CameraHelper(otherCamera))  // what another camera sees` },
    { t: 'p', text: 'If you see the axes but not your object, the camera is fine and the object is the problem. If you see neither, look at the camera and the renderer.' },
    { t: 'h', text: 'Ask the object where it is' },
    { t: 'code', lang: 'js', code: `const bounds = new THREE.Box3().setFromObject(mesh)
console.log(bounds.getSize(new THREE.Vector3()))   // how big is it really?
console.log(bounds.getCenter(new THREE.Vector3())) // where is its middle?` },
    { t: 'p', text: 'This settles the most common case with downloaded models: they are 100 units tall because someone worked in centimetres, so the camera is standing inside a leg.' },
    { t: 'h', text: 'Sliders instead of guessing' },
    { t: 'p', text: 'Changing a number, saving and looking takes ten seconds. A slider takes none. lil-gui is a small panel that comes with Three.js, and professionals use it all day.' },
    { t: 'code', lang: 'js', code: `import GUI from 'three/addons/libs/lil-gui.module.min.js'

const gui = new GUI()
gui.add(mesh.position, 'x', -5, 5)
gui.add(material, 'roughness', 0, 1)
gui.addColor(material, 'color')`, explain: [
      "gui.add(object, 'property', min, max) — a slider that changes the real value directly",
      'gui.addColor(…) — a colour picker',
    ]},
    { t: 'tip', text: 'When the slider finds a value you like, write it into the code and remove the panel before you publish.' },
  ],
  exercise: {
    task: 'This scene should show a green box standing on a grid. It has five bugs, and the screen is black. Find and fix them all.',
    hint: 'Read it from the top: how far can the camera see, where does it stand, what lights the box, how big is it, and is it in the scene?',
    mode: 'module', html,
    starter: `import * as THREE from 'three'

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 2)
camera.position.set(0, 2, -6)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

scene.add(new THREE.GridHelper(10, 10))

const box = new THREE.Mesh(
  new THREE.BoxGeometry(100, 100, 100),
  new THREE.MeshStandardMaterial({ color: 'limegreen' })
)
box.position.y = 0.5

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
    tests: [
      { id: 'debug-black-screen-1', label: 'the camera can see far enough', expr: `camera.far > camera.position.length() + 1` },
      { id: 'debug-black-screen-2', label: 'the camera faces the box', expr: `(() => { camera.updateMatrixWorld(); const v = box.position.clone().project(camera); return Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.9 && camera.getWorldDirection(new THREE.Vector3()).dot(box.position.clone().sub(camera.position)) > 0 })()` },
      { id: 'debug-black-screen-3', label: 'the box is in the scene, about 1 unit big, standing on the grid', expr: `(() => { const b = new THREE.Box3().setFromObject(box); const h = b.max.y - b.min.y; return !!box.parent && h > 0.3 && h < 3 && Math.abs(b.min.y) < 0.01 })()` },
      { id: 'debug-black-screen-4', label: 'the box is lit, so you can see green', expr: `(() => { renderer.render(scene, camera); const gl = renderer.getContext(); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i + 1] > 60 && px[i + 1] > px[i] * 1.5 && px[i + 1] > px[i + 2] * 1.5) n++; return n > 200 })()` },
    ],
    solution: `import * as THREE from 'three'

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100) // 1. far was 2
camera.position.set(0, 2, 6) // 2. it stood behind the box, looking away from it
camera.lookAt(0, 0.5, 0)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

scene.add(new THREE.GridHelper(10, 10))

// 3. a standard material needs light
scene.add(new THREE.AmbientLight('white', 1))
const sun = new THREE.DirectionalLight('white', 2)
sun.position.set(2, 4, 3)
scene.add(sun)

const box = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1), // 4. it was 100 units big, with the camera inside
  new THREE.MeshStandardMaterial({ color: 'limegreen' })
)
box.position.y = 0.5
scene.add(box) // 5. it was never added

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
  },
}
