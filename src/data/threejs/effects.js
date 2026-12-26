// Three.js lessons: particles, instancing, shaders, post-processing, physics and a game.
import { html, STAGE, stageWith, LIGHTS } from './stage.js'

export const particles = {
  id: 'particles',
  title: 'Particles: stars, snow & galaxies',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Snow, dust, sparks and stars are thousands of tiny things. A mesh for each would bring any computer to its knees. A Points object draws one small square for each point of a geometry, all in one go. 100,000 of them is no problem.' },
    { t: 'code', lang: 'js', code: `const count = 5000
const positions = new Float32Array(count * 3)
for (let i = 0; i < count; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 20       // x
  positions[i * 3 + 1] = (Math.random() - 0.5) * 20   // y
  positions[i * 3 + 2] = (Math.random() - 0.5) * 20   // z
}

const geometry = new THREE.BufferGeometry()
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

const material = new THREE.PointsMaterial({
  size: 0.05,
  color: 'white',
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
})
scene.add(new THREE.Points(geometry, material))`, explain: [
      'Float32Array(count * 3) — one long list: x, y, z, x, y, z, …',
      'i * 3, i * 3 + 1, i * 3 + 2 — the three numbers that belong to point i',
      'size — in scene units, so near points look bigger; sizeAttenuation: false keeps them all equal',
      'depthWrite: false — see-through squares do not cut holes in each other',
      'AdditiveBlending — where points overlap they get brighter, which looks like light',
    ]},
    { t: 'h', text: 'Round and soft instead of square' },
    { t: 'code', lang: 'js', code: `const canvas = document.createElement('canvas')
canvas.width = canvas.height = 64
const ctx = canvas.getContext('2d')
const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
glow.addColorStop(0, 'white')
glow.addColorStop(1, 'transparent')
ctx.fillStyle = glow
ctx.fillRect(0, 0, 64, 64)

material.map = new THREE.CanvasTexture(canvas)` },
    { t: 'h', text: 'A colour for each point' },
    { t: 'code', lang: 'js', code: `const colors = new Float32Array(count * 3)
const color = new THREE.Color()
for (let i = 0; i < count; i++) {
  color.setHSL(Math.random(), 0.8, 0.7)
  color.toArray(colors, i * 3)
}
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
material.vertexColors = true` },
    { t: 'h', text: 'Let it snow' },
    { t: 'code', lang: 'js', code: `// in the loop
const place = geometry.attributes.position
for (let i = 0; i < count; i++) {
  let y = place.getY(i) - 1.5 * delta
  if (y < -10) y = 10                 // back to the top
  place.setY(i, y)
}
place.needsUpdate = true`, explain: [
      'if (y < -10) y = 10 — reuse the flake; making new ones all the time would fill the memory',
      'needsUpdate = true — sends the moved points to the graphics card',
    ]},
    { t: 'p', text: 'This is fine up to about 50,000 points. Beyond that, sending them every frame becomes the slow part. Let the graphics card move them in a shader instead, which you will learn two lessons from now.' },
    { t: 'demo', title: 'a galaxy', text: '20,000 stars. Each one gets a distance, an arm and some random scatter. Change the numbers and the galaxy is built again.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#05060a')
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100)
camera.position.set(0, 4, 7)
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

const settings = { stars: 20000, arms: 4, twist: 1.1, scatter: 0.35, inside: '#ff8a4c', outside: '#4c6fff' }
let galaxy
function build() {
  galaxy?.geometry.dispose()
  galaxy?.material.dispose()
  galaxy?.removeFromParent()
  const positions = new Float32Array(settings.stars * 3)
  const colors = new Float32Array(settings.stars * 3)
  const inside = new THREE.Color(settings.inside), outside = new THREE.Color(settings.outside), color = new THREE.Color()
  for (let i = 0; i < settings.stars; i++) {
    const radius = Math.random() ** 1.5 * 5
    const angle = (i % settings.arms) / settings.arms * Math.PI * 2 + radius * settings.twist
    const spread = () => (Math.random() - 0.5) * Math.random() * 2 * settings.scatter * (1 + radius * 0.4)
    positions.set([Math.cos(angle) * radius + spread(), spread(), Math.sin(angle) * radius + spread()], i * 3)
    color.lerpColors(inside, outside, radius / 5).toArray(colors, i * 3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const material = new THREE.PointsMaterial({ size: 0.03, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  galaxy = new THREE.Points(geometry, material)
  scene.add(galaxy)
}
build()

const gui = new GUI({ title: 'galaxy' })
gui.add(settings, 'stars', 1000, 80000, 1000).onFinishChange(build)
gui.add(settings, 'arms', 2, 9, 1).onFinishChange(build)
gui.add(settings, 'twist', -3, 3).onFinishChange(build)
gui.add(settings, 'scatter', 0, 1.5).onFinishChange(build)
gui.addColor(settings, 'inside').onFinishChange(build)
gui.addColor(settings, 'outside').onFinishChange(build)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  galaxy.rotation.y += 0.08 * timer.getDelta()
  controls.update()
  renderer.render(scene, camera)
})` },
    { t: 'tip', text: 'Particles look best when you barely notice them. Start with 300 slow ones and stop adding when someone says "nice" without knowing why.' },
    { t: 'tip', text: 'More practice: Mission 17 in the playground fills a snow globe with 600 flakes. Click it and a storm breaks out.' },
  ],
  exercise: {
    task: 'Make it snow. Create a Points object called snow with 2,000 flakes spread between -5 and 5 on every axis. In the loop they all fall, and a flake that drops below -5 starts again at the top.',
    hint: 'Fill a Float32Array of 2000 * 3 numbers with (Math.random() - 0.5) * 10. In the loop use getY and setY, then set needsUpdate.',
    mode: 'module', html,
    starter: `${STAGE}
const count = 2000
const positions = new Float32Array(count * 3)
// a random place for each flake

const geometry = new THREE.BufferGeometry()
// attach the positions

// const snow = …

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = timer.getDelta()
  // every flake falls

  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'particles-1', label: 'snow is a Points object with 2,000 flakes', expr: `snow.isPoints && snow.parent === scene && snow.geometry.attributes.position.count === 2000` },
      { id: 'particles-2', label: 'the flakes are spread between -5 and 5', expr: `(() => { const a = snow.geometry.attributes.position; return ['getX', 'getY', 'getZ'].every(g => { const v = Array.from({ length: a.count }, (_, i) => a[g](i)); return Math.max(...v) <= 5.2 && Math.min(...v) >= -5.2 && Math.max(...v) - Math.min(...v) > 9 }) })()` },
      { id: 'particles-3', label: 'they fall', expr: `(async () => { const a = snow.geometry.attributes.position; const y = Array.from({ length: 50 }, (_, i) => a.getY(i)); const v = a.version; await new Promise(r => setTimeout(r, 400)); return a.version > v && y.filter((old, i) => a.getY(i) < old).length >= 40 })()` },
      { id: 'particles-4', label: 'a flake below -5 goes back to the top', expr: `(() => { const a = snow.geometry.attributes.position; a.setY(0, -5.01); return __until(() => a.getY(0) > 4) })()` },
    ],
    solution: `${STAGE}
const count = 2000
const positions = new Float32Array(count * 3)
for (let i = 0; i < positions.length; i++) {
  positions[i] = (Math.random() - 0.5) * 10
}

const geometry = new THREE.BufferGeometry()
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

const snow = new THREE.Points(geometry, new THREE.PointsMaterial({
  size: 0.05, transparent: true, depthWrite: false,
}))
scene.add(snow)

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = timer.getDelta()

  const place = geometry.attributes.position
  for (let i = 0; i < count; i++) {
    let y = place.getY(i) - 1 * delta
    if (y < -5) y = 5
    place.setY(i, y)
  }
  place.needsUpdate = true

  renderer.render(scene, camera)
})`,
  },
}

export const instancing = {
  id: 'instancing',
  title: 'A forest: thousands of copies',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'For every mesh the processor tells the graphics card: here is a shape, here is a material, draw it here. That message is called a draw call. The card itself is bored, it could draw millions of triangles. The messages are the slow part, and a few thousand of them per frame make everything stutter.' },
    { t: 'p', text: 'When the shape is the same every time, send it once together with a list of places. That is an InstancedMesh: one draw call for the whole forest.' },
    { t: 'code', lang: 'js', code: `const count = 5000
const trees = new THREE.InstancedMesh(treeGeometry, treeMaterial, count)

const dummy = new THREE.Object3D()
for (let i = 0; i < count; i++) {
  dummy.position.set(Math.random() * 100 - 50, 0, Math.random() * 100 - 50)
  dummy.rotation.y = Math.random() * Math.PI * 2
  dummy.scale.setScalar(0.7 + Math.random() * 0.6)
  dummy.updateMatrix()
  trees.setMatrixAt(i, dummy.matrix)
}
scene.add(trees)`, explain: [
      'InstancedMesh(geometry, material, count) — one object that draws the same shape count times',
      'dummy — an invisible helper; you place it like a normal object and copy its numbers',
      'updateMatrix() — packs position, rotation and scale into one matrix, 16 numbers',
      'setMatrixAt(i, …) — tree number i stands here',
      'random turn and size — five thousand identical trees suddenly look like a forest',
    ]},
    { t: 'h', text: 'Move and colour single ones' },
    { t: 'code', lang: 'js', code: `trees.setColorAt(i, new THREE.Color('tomato'))
trees.instanceColor.needsUpdate = true

trees.setMatrixAt(i, dummy.matrix)
trees.instanceMatrix.needsUpdate = true` },
    { t: 'p', text: 'A raycaster works on instances as well. The hit has an instanceId that tells you which tree was clicked.' },
    { t: 'h', text: 'Which tool when?' },
    { t: 'list', items: [
      'Up to about a hundred different things: normal meshes, no worries',
      'Many copies of one shape: InstancedMesh',
      'Many different shapes with one material: BatchedMesh',
      'Different shapes that never move, such as the walls of a house: join them with mergeGeometries from the addons',
    ]},
    { t: 'h', text: 'A trap: disappearing forests' },
    { t: 'p', text: 'Three.js skips objects outside the view, and it decides that once for the whole InstancedMesh. If you move the instances far away later, the old bounds are used and everything vanishes at certain angles. Call trees.computeBoundingSphere() after large changes.' },
    { t: 'demo', title: 'meshes against instances', text: 'Switch between the two ways to draw the same 4,000 cubes. The picture is identical. Compare the draw calls, and the frames per second if your computer is slow enough to show it.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0b0d14')
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200)
camera.position.z = 34
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

const count = 4000
const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5)
const material = new THREE.MeshNormalMaterial()
const dummy = new THREE.Object3D()
const single = new THREE.Group()
const instanced = new THREE.InstancedMesh(geometry, material, count)
for (let i = 0; i < count; i++) {
  dummy.position.randomDirection().multiplyScalar(4 + Math.random() * 10)
  dummy.rotation.set(Math.random() * 6, Math.random() * 6, 0)
  dummy.updateMatrix()
  instanced.setMatrixAt(i, dummy.matrix)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.copy(dummy.position)
  mesh.rotation.copy(dummy.rotation)
  single.add(mesh)
}
const world = new THREE.Group()
world.add(single, instanced)
scene.add(world)

const info = { method: '4,000 meshes', 'draw calls': 0, 'frames per second': 0 }
const apply = () => {
  single.visible = info.method === '4,000 meshes'
  instanced.visible = !single.visible
}
apply()
const gui = new GUI({ title: 'draw calls' })
gui.add(info, 'method', ['4,000 meshes', '1 InstancedMesh']).onChange(apply)
gui.add(info, 'draw calls').listen().disable()
gui.add(info, 'frames per second').listen().disable()

let frames = 0, since = performance.now()
renderer.setAnimationLoop((ms) => {
  world.rotation.y = ms / 6000
  renderer.render(scene, camera)
  info['draw calls'] = renderer.info.render.calls
  frames++
  if (performance.now() - since > 1000) {
    info['frames per second'] = Math.round(frames * 1000 / (performance.now() - since))
    frames = 0
    since = performance.now()
  }
})` },
    { t: 'tip', text: 'renderer.info.render.calls tells you how many draw calls the last frame took. Look at it before you optimize anything.' },
  ],
  exercise: {
    task: 'Plant 1,000 trees with one InstancedMesh called trees. Spread them over the ground between -20 and 20 on x and z, standing on it, each with its own random size. Everything together must take no more than 3 draw calls.',
    hint: 'A cone of height 2 has its middle at 1. Place the dummy at y = scale when you size it with setScalar(scale), or move the geometry up once with geometry.translate(0, 1, 0).',
    mode: 'module', html,
    starter: `${STAGE}${LIGHTS}
camera.position.set(0, 8, 22)
camera.lookAt(0, 0, 0)

const ground = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), new THREE.MeshStandardMaterial({ color: '#365314' }))
ground.rotation.x = -Math.PI / 2
scene.add(ground)

const count = 1000
const geometry = new THREE.ConeGeometry(0.5, 2, 8)
const material = new THREE.MeshStandardMaterial({ color: '#22c55e', flatShading: true })

// one InstancedMesh, and a dummy to place each tree

renderer.render(scene, camera)`,
    tests: [
      { id: 'instancing-1', label: 'trees is an InstancedMesh with 1,000 trees', expr: `trees.isInstancedMesh && trees.count === 1000 && !!trees.parent` },
      { id: 'instancing-2', label: 'they are spread over the ground', expr: `(() => { const m = new THREE.Matrix4(), p = new THREE.Vector3(), xs = [], zs = []; for (let i = 0; i < 1000; i++) { trees.getMatrixAt(i, m); p.setFromMatrixPosition(m); xs.push(p.x); zs.push(p.z) } return [xs, zs].every(a => Math.min(...a) >= -20.5 && Math.max(...a) <= 20.5 && Math.max(...a) - Math.min(...a) > 30) })()` },
      { id: 'instancing-3', label: 'they stand on the ground and differ in size', expr: `(() => { trees.geometry.computeBoundingBox(); const m = new THREE.Matrix4(), sizes = new Set(); let ok = true; for (let i = 0; i < 1000; i++) { trees.getMatrixAt(i, m); const b = trees.geometry.boundingBox.clone().applyMatrix4(m); ok &&= Math.abs(b.min.y) < 0.02; sizes.add((b.max.y - b.min.y).toFixed(3)) } return ok && sizes.size > 20 })()` },
      { id: 'instancing-4', label: 'no more than 3 draw calls', expr: `(() => { renderer.render(scene, camera); return trees.count === 1000 && renderer.info.render.calls <= 3 })()` },
    ],
    solution: `${STAGE}${LIGHTS}
camera.position.set(0, 8, 22)
camera.lookAt(0, 0, 0)

const ground = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), new THREE.MeshStandardMaterial({ color: '#365314' }))
ground.rotation.x = -Math.PI / 2
scene.add(ground)

const count = 1000
const geometry = new THREE.ConeGeometry(0.5, 2, 8)
geometry.translate(0, 1, 0) // the foot of the tree is now at 0
const material = new THREE.MeshStandardMaterial({ color: '#22c55e', flatShading: true })

const trees = new THREE.InstancedMesh(geometry, material, count)
const dummy = new THREE.Object3D()
for (let i = 0; i < count; i++) {
  dummy.position.set((Math.random() - 0.5) * 40, 0, (Math.random() - 0.5) * 40)
  dummy.rotation.y = Math.random() * Math.PI * 2
  dummy.scale.setScalar(0.6 + Math.random() * 0.8)
  dummy.updateMatrix()
  trees.setMatrixAt(i, dummy.matrix)
}
scene.add(trees)

renderer.render(scene, camera)`,
  },
}

export const firstShader = {
  id: 'first-shader',
  title: 'Your first shader',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Every material you have used is a small program that runs on the graphics card. It is called a shader. Write your own and you can make things no material offers: holograms, water, glowing edges, moving patterns.' },
    { t: 'h', text: 'Two programs' },
    { t: 'list', items: [
      'The vertex shader runs once for each point of the shape and answers: where on the screen does it go?',
      'The fragment shader runs once for each pixel and answers: which colour is it?',
    ]},
    { t: 'p', text: 'They are written in GLSL, which looks like C. The big difference to JavaScript: your code runs for all pixels at the same time, and no pixel knows about any other. You do not write "loop over the picture". You write "if I am this pixel, what colour am I?"' },
    { t: 'code', lang: 'js', code: `const material = new THREE.ShaderMaterial({
  vertexShader: /* glsl */ \`
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  \`,
  fragmentShader: /* glsl */ \`
    varying vec2 vUv;

    void main() {
      gl_FragColor = vec4(vUv.x, vUv.y, 0.6, 1.0);
    }
  \`,
})`, explain: [
      '/* glsl */ — only a hint for your editor, so it colours the text inside',
      'varying vec2 vUv — a value handed from the first program to the second, blended between the points',
      'vec2, vec3, vec4 — 2, 3 or 4 numbers in one box: places and colours',
      'position, uv — come from the geometry; Three.js fills them in for you',
      'gl_Position = … — the line that turns a point in the scene into a point on the screen; copy it as it is',
      'gl_FragColor — red, green, blue and opacity, each from 0.0 to 1.0',
    ]},
    { t: 'p', text: 'The uv numbers go from 0 to 1 across the surface. Using them as colours makes red grow to the right and green grow upwards. It is the "hello world" of shaders, and a good way to check that yours runs.' },
    { t: 'h', text: 'Always write the dot' },
    { t: 'p', text: 'GLSL does not mix whole numbers and decimals. 1.0 is right where 1 is an error. If the shape turns black or vanishes, look in the console: the message has the line number and usually this cause.' },
    { t: 'h', text: 'Send in values: uniforms' },
    { t: 'code', lang: 'js', code: `const material = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#8b5cf6') },
  },
  // … in the shader: uniform float uTime; uniform vec3 uColor;
})

// in the loop
material.uniforms.uTime.value = timer.getElapsed()`, explain: [
      'uniform — a value that is the same for all pixels, sent from JavaScript',
      '{ value: … } — the wrapper is needed, so that Three.js notices changes',
      'float, vec3 — a number and a THREE.Color or Vector3',
    ]},
    { t: 'h', text: 'Four functions that do most of the work' },
    { t: 'list', items: [
      'mix(a, b, t) blends from a to b. With t = 0.5 you get the middle',
      'step(edge, x) is 0.0 below the edge and 1.0 above it: a hard cut',
      'smoothstep(a, b, x) does the same with a soft edge',
      'fract(x) keeps only the part after the dot, so fract(uv.x * 10.0) repeats ten times',
    ]},
    { t: 'code', lang: 'glsl', code: `float stripes = step(0.5, fract(vUv.y * 10.0));
vec3 color = mix(vec3(0.05, 0.05, 0.1), uColor, stripes);
gl_FragColor = vec4(color, 1.0);

#include <colorspace_fragment>` },
    { t: 'p', text: 'The last line converts your colour for the screen, as the built-in materials do. Without it, colours from JavaScript come out too dark.' },
    { t: 'demo', title: 'patterns made of maths', text: 'One flat square and one shader. Choose a pattern and read its line in the code below the demo. Each is a single line.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0b0d14')
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100)
camera.position.z = 2.6
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

const material = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uPattern: { value: 1 },
    uColor: { value: new THREE.Color('#8b5cf6') },
  },
  vertexShader: \`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  \`,
  fragmentShader: \`
    uniform float uTime;
    uniform int uPattern;
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      vec2 middle = vUv - 0.5;
      float v = vUv.x;                                                                    // 0 gradient
      if (uPattern == 1) v = step(0.5, fract(vUv.y * 10.0 + uTime * 0.5));                // stripes
      if (uPattern == 2) v = mod(floor(vUv.x * 8.0) + floor(vUv.y * 8.0), 2.0);           // checkers
      if (uPattern == 3) v = 1.0 - smoothstep(0.28, 0.3, length(middle));                 // circle
      if (uPattern == 4) v = sin(length(middle) * 60.0 - uTime * 4.0) * 0.5 + 0.5;        // ripples
      if (uPattern == 5) v = step(0.0, sin(atan(middle.y, middle.x) * 12.0 + uTime));     // rays
      gl_FragColor = vec4(mix(vec3(0.03, 0.03, 0.08), uColor, v), 1.0);
      #include <colorspace_fragment>
    }
  \`,
})
scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material))

const gui = new GUI({ title: 'shader' })
gui.add(material.uniforms.uPattern, 'value', { gradient: 0, stripes: 1, checkers: 2, circle: 3, ripples: 4, rays: 5 }).name('pattern')
gui.addColor(material.uniforms.uColor, 'value').name('colour')
renderer.setAnimationLoop((ms) => {
  material.uniforms.uTime.value = ms / 1000
  renderer.render(scene, camera)
})` },
    { t: 'tip', text: 'You cannot console.log in a shader. Show the value as a colour instead: gl_FragColor = vec4(vec3(value), 1.0). Black is 0 and white is 1.' },
    { t: 'tip', text: 'More practice: Mission 18 in the playground paints a sunset, with a sun and moving water, in one shader.' },
  ],
  exercise: {
    task: 'Paint a sphere with horizontal stripes: 8 of them, switching between dark and uColor. Then make the stripes travel by feeding uTime from the loop.',
    hint: 'float stripes = step(0.5, fract(vUv.y * 8.0 + uTime)); then mix two colours with it. Numbers need a dot: 8.0, not 8.',
    mode: 'module', html,
    starter: `${STAGE}
const material = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#f97316') },
  },
  vertexShader: \`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  \`,
  fragmentShader: \`
    uniform float uTime;
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      vec3 dark = vec3(0.05, 0.05, 0.12);
      // stripes from vUv.y
      gl_FragColor = vec4(dark, 1.0);
      #include <colorspace_fragment>
    }
  \`,
})
const ball = new THREE.Mesh(new THREE.SphereGeometry(1.6, 48, 48), material)
scene.add(ball)

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  // send the time to the shader

  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'first-shader-1', label: 'the shader compiles', expr: `(() => { renderer.render(scene, camera); const gl = renderer.getContext(); return renderer.info.programs.length > 0 && renderer.info.programs.every(p => gl.getProgramParameter(p.program, gl.LINK_STATUS)) && !window.__logs.some(l => /shader error/i.test(l)) })()` },
      { id: 'first-shader-2', label: 'going up the ball you cross at least 4 stripes', expr: `(() => { renderer.render(scene, camera); const gl = renderer.getContext(), h = gl.drawingBufferHeight, px = new Uint8Array(4 * h); gl.readPixels(gl.drawingBufferWidth / 2 | 0, 0, 1, h, gl.RGBA, gl.UNSIGNED_BYTE, px); let n = 0, on = false; for (let y = 0; y < h; y++) { const now = px[y * 4] > 150; if (now && !on) n++; on = now } return n >= 4 && n <= 10 })()` },
      { id: 'first-shader-3', label: 'the time reaches the shader', expr: `(() => { const t = material.uniforms.uTime.value; return __until(() => material.uniforms.uTime.value > t) })()` },
      { id: 'first-shader-4', label: 'the stripes travel', expr: `(() => { const gl = renderer.getContext(); const line = (t) => { material.uniforms.uTime.value = t; renderer.render(scene, camera); const h = gl.drawingBufferHeight, px = new Uint8Array(4 * h); gl.readPixels(gl.drawingBufferWidth / 2 | 0, 0, 1, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px.join() }; return line(0) !== line(0.4) })()` },
    ],
    solution: `${STAGE}
const material = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#f97316') },
  },
  vertexShader: \`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  \`,
  fragmentShader: \`
    uniform float uTime;
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      vec3 dark = vec3(0.05, 0.05, 0.12);
      float stripes = step(0.5, fract(vUv.y * 8.0 + uTime));
      gl_FragColor = vec4(mix(dark, uColor, stripes), 1.0);
      #include <colorspace_fragment>
    }
  \`,
})
const ball = new THREE.Mesh(new THREE.SphereGeometry(1.6, 48, 48), material)
scene.add(ball)

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  material.uniforms.uTime.value = timer.getElapsed()

  renderer.render(scene, camera)
})`,
  },
}

export const movingShaders = {
  id: 'waves-glow-shaders',
  title: 'Waves, noise & glowing edges',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Now you know where shaders live, here are three recipes that appear in nearly every award-winning site: moving the points, natural randomness, and an edge that glows.' },
    { t: 'h', text: '1. A flag in the wind' },
    { t: 'p', text: 'The vertex shader may move each point before it places it. The graphics card does this for 100,000 points without any effort, which JavaScript could never do.' },
    { t: 'code', lang: 'glsl', code: `uniform float uTime;
varying float vHeight;

void main() {
  vec3 p = position;
  p.z += sin(p.x * 3.0 + uTime * 2.0) * 0.2;
  vHeight = p.z;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`, explain: [
      'vec3 p = position — a copy, because position itself cannot be changed',
      'p.x * 3.0 — how close the waves are to each other',
      'uTime * 2.0 — how fast they travel',
      '* 0.2 — how high they are',
      'vHeight — handed on, so the colour can depend on the height',
    ]},
    { t: 'p', text: 'The plane needs enough segments to bend, about 64 or more. A plane with one segment stays flat, whatever your shader says.' },
    { t: 'h', text: '2. Noise: random, but smooth' },
    { t: 'p', text: 'Math.random gives TV static. Clouds, fire, marble and mountains are random as well, but neighbours look alike. That is called noise. GLSL has none built in, so everybody copies a small function like this one.' },
    { t: 'code', lang: 'glsl', code: `float random(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = smoothstep(0.0, 1.0, fract(p));
  return mix(
    mix(random(cell), random(cell + vec2(1.0, 0.0)), f.x),
    mix(random(cell + vec2(0.0, 1.0)), random(cell + vec2(1.0, 1.0)), f.x),
    f.y
  );
}`, explain: [
      'random(p) — always the same "random" number for the same place',
      'floor(p) and fract(p) — which square of the grid you are in, and where inside it',
      'mix(mix(…), mix(…)) — blend the random numbers of the four corners',
    ]},
    { t: 'p', text: 'Add several layers, each finer and weaker than the last, and it turns from fog into real clouds: noise(p) * 0.5 + noise(p * 2.0) * 0.25 + noise(p * 4.0) * 0.125.' },
    { t: 'h', text: '3. The glowing edge' },
    { t: 'p', text: 'Surfaces that face you show their colour, and surfaces that turn away light up. This is called the Fresnel effect. It makes force fields, holograms and the thin blue line around the earth.' },
    { t: 'code', lang: 'glsl', code: `// vertex shader
vNormal = normalize(normalMatrix * normal);
vec4 seen = modelViewMatrix * vec4(position, 1.0);
vView = normalize(-seen.xyz);

// fragment shader
float edge = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 3.0);
gl_FragColor = vec4(uColor, edge);`, explain: [
      'vNormal — which way the surface faces, as seen from the camera',
      'vView — the direction from the surface to the camera',
      'dot(a, b) — 1 when they point the same way, 0 at a right angle',
      'pow(…, 3.0) — a higher number makes the edge thinner',
    ]},
    { t: 'h', text: 'Keep the light of a normal material' },
    { t: 'p', text: 'A ShaderMaterial starts from nothing: no lights, no shadows, no reflections. If you only want waves on a standard material, change its shader with onBeforeCompile and replace one line. All the rest keeps working.' },
    { t: 'code', lang: 'js', code: `material.onBeforeCompile = (shader) => {
  shader.uniforms.uTime = time     // const time = { value: 0 }
  shader.vertexShader = 'uniform float uTime;\\n' + shader.vertexShader.replace(
    '#include <begin_vertex>',
    '#include <begin_vertex>\\n transformed.z += sin(position.x * 3.0 + uTime) * 0.2;'
  )
}` },
    { t: 'demo', title: 'a planet with noise and an atmosphere', text: 'The ground is layered noise: low is sea, high is land and the highest is snow. The blue shell around it is the glowing edge.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#05060a')
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100)
camera.position.z = 4.2
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

const vertexShader = \`
  varying vec3 vPlace;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vPlace = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 seen = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-seen.xyz);
    gl_Position = projectionMatrix * seen;
  }
\`
const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 96), new THREE.ShaderMaterial({
  uniforms: { uSea: { value: 0.5 }, uDetail: { value: 2.5 } },
  vertexShader,
  fragmentShader: \`
    uniform float uSea;
    uniform float uDetail;
    varying vec3 vPlace;
    varying vec3 vNormal;
    float random(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
    float noise(vec3 p) {
      vec3 c = floor(p), f = smoothstep(0.0, 1.0, fract(p));
      vec2 o = vec2(0.0, 1.0);
      float low = mix(mix(random(c), random(c + o.yxx), f.x), mix(random(c + o.xyx), random(c + o.yyx), f.x), f.y);
      float high = mix(mix(random(c + o.xxy), random(c + o.yxy), f.x), mix(random(c + o.xyy), random(c + o.yyy), f.x), f.y);
      return mix(low, high, f.z);
    }
    void main() {
      vec3 p = vPlace * uDetail + 7.0;
      float h = noise(p) * 0.55 + noise(p * 2.0) * 0.25 + noise(p * 4.0) * 0.13 + noise(p * 8.0) * 0.07;
      vec3 land = mix(vec3(0.1, 0.35, 0.08), vec3(0.4, 0.3, 0.15), smoothstep(uSea, uSea + 0.15, h));
      land = mix(land, vec3(0.95), smoothstep(uSea + 0.17, uSea + 0.2, h));
      vec3 color = mix(vec3(0.01, 0.08, 0.3), land, step(uSea, h));
      float light = max(dot(normalize(vNormal), normalize(vec3(0.6, 0.5, 0.8))), 0.0);
      gl_FragColor = vec4(color * (light * 1.4 + 0.04), 1.0);
      #include <colorspace_fragment>
    }
  \`,
}))
const air = new THREE.Mesh(new THREE.SphereGeometry(1.03, 64, 64), new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color('#4da3ff') } },
  vertexShader,
  fragmentShader: \`
    uniform vec3 uColor;
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      float edge = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 3.0);
      gl_FragColor = vec4(uColor, edge);
      #include <colorspace_fragment>
    }
  \`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
}))
scene.add(planet, air)

const gui = new GUI({ title: 'planet' })
gui.add(planet.material.uniforms.uSea, 'value', 0.2, 0.8).name('sea level')
gui.add(planet.material.uniforms.uDetail, 'value', 1, 6).name('detail')
gui.addColor(air.material.uniforms.uColor, 'value').name('atmosphere')
renderer.setAnimationLoop((ms) => {
  planet.rotation.y = ms / 8000
  renderer.render(scene, camera)
})` },
    { t: 'tip', text: 'Learn by changing one number at a time in a shader that already works. The Book of Shaders is a free online book, and Shadertoy has thousands of examples to take apart.' },
  ],
  exercise: {
    task: 'Make a flag wave. In the vertex shader, move z with a sine of x and uTime, at least 0.1 high. Keep the left edge (uv.x = 0) still, because it is tied to the pole. Hand the height on and use it to shade the colour.',
    hint: 'Multiply the wave by uv.x: it is 0 at the pole and 1 at the free end. For the shade, something like uColor * (0.8 + vHeight) works.',
    mode: 'module', html,
    starter: `${STAGE}
const material = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#ef4444') },
  },
  vertexShader: \`
    uniform float uTime;
    varying float vHeight;
    void main() {
      vec3 p = position;
      // the wave
      vHeight = p.z;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  \`,
  fragmentShader: \`
    uniform vec3 uColor;
    varying float vHeight;
    void main() {
      gl_FragColor = vec4(uColor, 1.0);
      #include <colorspace_fragment>
    }
  \`,
})
const flag = new THREE.Mesh(new THREE.PlaneGeometry(3, 2, 64, 32), material)
flag.rotation.y = -0.4
scene.add(flag)

renderer.setAnimationLoop((ms) => {
  material.uniforms.uTime.value = ms / 1000
  renderer.render(scene, camera)
})`,
    // The third check looks at the flag from halfway above, where the wave moves its top edge up and down.
    tests: [
      { id: 'waves-glow-shaders-1', label: 'the shader compiles', expr: `(() => { renderer.render(scene, camera); const gl = renderer.getContext(); return renderer.info.programs.length > 0 && renderer.info.programs.every(p => gl.getProgramParameter(p.program, gl.LINK_STATUS)) && !window.__logs.some(l => /shader error/i.test(l)) && /sin|cos|noise/.test(material.vertexShader) })()` },
      { id: 'waves-glow-shaders-2', label: 'the flag moves', expr: `(() => { const gl = renderer.getContext(); const shot = (t) => { material.uniforms.uTime.value = t; renderer.render(scene, camera); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px }; const a = shot(1), b = shot(1.6); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 8) n++; return n > 100 })()` },
      { id: 'waves-glow-shaders-3', label: 'the edge at the pole stays still, the free end moves', expr: `(() => { const gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight; const cam = new THREE.OrthographicCamera(-3.2, 3.2, 3.2 * h / w, -3.2 * h / w, 0.1, 20); cam.position.set(0, 4.33, 2.5); cam.lookAt(0, 0, 0); const turn = flag.rotation.y; flag.rotation.y = 0; const top = (x) => { const px = new Uint8Array(4 * h), at = Math.round((x + 3.2) / 6.4 * w); gl.readPixels(at, 0, 1, h, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let y = h - 1; y >= 0; y--) if (px[y * 4] > 60) return y; return null }; const pole = [], free = []; for (let t = 0; t < 7; t += 0.35) { material.uniforms.uTime.value = t; renderer.render(scene, cam); pole.push(top(-1.47)); free.push(top(1.4)) } flag.rotation.y = turn; const span = (a) => { const v = a.filter(n => n !== null); return v.length < 8 ? null : (Math.max(...v) - Math.min(...v)) * 6.4 / w }; return span(pole) !== null && span(pole) < 0.06 && span(free) > 0.12 })()` },
      { id: 'waves-glow-shaders-4', label: 'the colour changes with the height', expr: `(() => { material.uniforms.uTime.value = 1; renderer.render(scene, camera); const gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * 4), reds = new Set(); gl.readPixels(0, h >> 1, w, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let i = 0; i < px.length; i += 4) if (px[i] > 60) reds.add(px[i] >> 2); return reds.size > 4 })()` },
    ],
    solution: `${STAGE}
const material = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#ef4444') },
  },
  vertexShader: \`
    uniform float uTime;
    varying float vHeight;
    void main() {
      vec3 p = position;
      p.z += sin(p.x * 3.0 - uTime * 4.0) * 0.25 * uv.x;
      vHeight = p.z;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  \`,
  fragmentShader: \`
    uniform vec3 uColor;
    varying float vHeight;
    void main() {
      gl_FragColor = vec4(uColor * (0.8 + vHeight), 1.0);
      #include <colorspace_fragment>
    }
  \`,
})
const flag = new THREE.Mesh(new THREE.PlaneGeometry(3, 2, 64, 32), material)
flag.rotation.y = -0.4
scene.add(flag)

renderer.setAnimationLoop((ms) => {
  material.uniforms.uTime.value = ms / 1000
  renderer.render(scene, camera)
})`,
  },
}

const COMPOSER = [
  "import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'",
  "import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'",
  "import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'",
  "import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'",
]

export const postProcessing = {
  id: 'post-processing',
  title: 'Glow & film effects',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'A photographer takes the picture and then edits it. Post-processing is that second step, sixty times a second: the finished frame goes through a chain of filters before it reaches the screen.' },
    { t: 'code', lang: 'js', code: `${COMPOSER.join('\n')}

renderer.toneMapping = THREE.ACESFilmicToneMapping

const composer = new EffectComposer(renderer)
composer.addPass(new RenderPass(scene, camera))

const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.8, 0.4, 1)
composer.addPass(bloom)
composer.addPass(new OutputPass())

// in the loop: this replaces renderer.render(scene, camera)
composer.render()`, explain: [
      'EffectComposer — keeps the chain and hands the picture from one step to the next',
      'RenderPass — step one: paint the scene as usual, but into memory',
      'UnrealBloomPass(size, strength, radius, threshold) — bright spots spill light around them',
      'OutputPass — always last: does the tone mapping and the colours for the screen',
      'composer.render() — runs the whole chain; leave the old render call in and you pay twice',
    ]},
    { t: 'h', text: 'Only the lamp should glow' },
    { t: 'p', text: 'The threshold decides how bright a pixel must be to glow. Colours can be brighter than white inside the chain. So set the threshold to 1 and make only the glowing things brighter than 1. The white wall stays calm.' },
    { t: 'code', lang: 'js', code: `const neon = new THREE.MeshBasicMaterial({ color: '#ff2d95' })
neon.color.multiplyScalar(4)     // four times brighter than the screen can show

const lamp = new THREE.MeshStandardMaterial({ emissive: '#ffd9a0', emissiveIntensity: 5 })` },
    { t: 'h', text: 'Other effects in the box' },
    { t: 'list', items: [
      'GTAOPass darkens corners and creases, which gives models weight',
      'BokehPass blurs what is not in focus, like a real lens',
      'OutlinePass draws a line around the selected object. Made for shops and editors',
      'SMAAPass smooths jagged edges. The antialias option of the renderer has no effect on the pictures inside the composer',
      'FilmPass adds grain, and GlitchPass breaks the picture on purpose',
    ]},
    { t: 'h', text: 'What it costs' },
    { t: 'p', text: 'Each pass touches every pixel again, often several times. On a phone with a dense screen that is a lot of pixels. One or two effects are fine. With five, you are heating a pocket. Call composer.setSize and composer.setPixelRatio on a resize, just as you do for the renderer.' },
    { t: 'demo', title: 'neon', text: 'Lower the threshold and the white floor starts to glow too. That is the most common bloom mistake.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
${COMPOSER.join('\n')}

const scene = new THREE.Scene()
scene.background = new THREE.Color('#07080d')
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100)
camera.position.set(0, 2, 8)
const renderer = new THREE.WebGLRenderer()
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
renderer.toneMapping = THREE.ACESFilmicToneMapping
document.body.append(renderer.domElement)

const floor = new THREE.Mesh(new THREE.CircleGeometry(4, 64), new THREE.MeshStandardMaterial({ color: 'white', roughness: 0.6 }))
floor.rotation.x = -Math.PI / 2
floor.position.y = -1.2
const sun = new THREE.DirectionalLight('white', 1.5)
sun.position.set(2, 4, 3)
scene.add(floor, sun, new THREE.AmbientLight('white', 0.3))

const rings = ['#ff2d95', '#2dd4ff', '#ffe14d'].map((color, i) => {
  const material = new THREE.MeshBasicMaterial({ color })
  material.color.multiplyScalar(3)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7 + i * 0.35, 0.04, 16, 100), material)
  ring.position.y = 0.5
  scene.add(ring)
  return ring
})

const composer = new EffectComposer(renderer)
composer.addPass(new RenderPass(scene, camera))
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.8, 0.4, 1)
composer.addPass(bloom)
composer.addPass(new OutputPass())

const gui = new GUI({ title: 'bloom' })
gui.add(bloom, 'enabled')
gui.add(bloom, 'strength', 0, 3)
gui.add(bloom, 'radius', 0, 1)
gui.add(bloom, 'threshold', 0, 1.5)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
renderer.setAnimationLoop((ms) => {
  rings.forEach((ring, i) => { ring.rotation.set(ms / 1500 + i, ms / 2100 * (i + 1), 0) })
  controls.update()
  composer.render()
})` },
    { t: 'tip', text: 'Effects are spice. Get the light and the materials right without them first. A weak scene with bloom is still a weak scene, only brighter.' },
  ],
  exercise: {
    task: 'Give the neon ring a glow. Build the chain RenderPass, UnrealBloomPass, OutputPass with a threshold of 1. Make the ring brighter than the screen can show, and draw every frame with the composer called composer.',
    hint: 'ring.material.color.multiplyScalar(4) lifts it above the threshold. In the loop, composer.render() replaces renderer.render(…).',
    mode: 'module', html,
    starter: `${stageWith(...COMPOSER)}
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(1.2, 0.08, 16, 100),
  new THREE.MeshBasicMaterial({ color: '#ff2d95' })
)
scene.add(ring)

// brighter than bright

// the chain

renderer.setAnimationLoop((ms) => {
  ring.rotation.y = ms / 1000
  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'post-processing-1', label: 'the chain has the three passes in the right order', expr: `composer.passes.map(p => p.constructor).every((c, i) => c === [RenderPass, UnrealBloomPass, OutputPass][i]) && composer.passes.length === 3` },
      { id: 'post-processing-2', label: 'only things brighter than 1 glow, and the ring is one', expr: `composer.passes[1].threshold === 1 && Math.max(ring.material.color.r, ring.material.color.g, ring.material.color.b) > 1.5` },
      { id: 'post-processing-3', label: 'the loop draws with the composer', expr: `(async () => { const render = composer.render; let n = 0; composer.render = (...a) => { n++; return render.apply(composer, a) }; const ok = await __until(() => n > 0); composer.render = render; return ok })()` },
    ],
    solution: `${stageWith(...COMPOSER)}
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(1.2, 0.08, 16, 100),
  new THREE.MeshBasicMaterial({ color: '#ff2d95' })
)
ring.material.color.multiplyScalar(4)
scene.add(ring)

renderer.toneMapping = THREE.ACESFilmicToneMapping

const composer = new EffectComposer(renderer)
composer.addPass(new RenderPass(scene, camera))
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.8, 0.4, 1))
composer.addPass(new OutputPass())

renderer.setAnimationLoop((ms) => {
  ring.rotation.y = ms / 1000
  composer.render()
})`,
  },
}

export const physics = {
  id: 'physics-collisions',
  title: 'Gravity & collisions',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Three.js draws, and that is all. It does not know that a ball should fall or that a wall is solid. For simple cases you write that yourself in a few lines. For stacks of boxes and cars you take a physics library.' },
    { t: 'h', text: 'Fall and bounce' },
    { t: 'code', lang: 'js', code: `const velocity = new THREE.Vector3(2, 0, 0)
const gravity = -9.81
const radius = 0.5

// in the loop
velocity.y += gravity * delta
ball.position.addScaledVector(velocity, delta)

if (ball.position.y < radius) {
  ball.position.y = radius
  velocity.y *= -0.8
}`, explain: [
      'velocity — how many units per second it moves in each direction',
      'velocity.y += gravity * delta — gravity does not move things, it changes their speed',
      'addScaledVector(velocity, delta) — the speed then changes the place',
      'position.y = radius — pull it out of the floor first, or it gets stuck and trembles',
      '*= -0.8 — turn around and lose 20% of the speed with every bounce',
    ]},
    { t: 'h', text: 'Did they touch?' },
    { t: 'code', lang: 'js', code: `// two balls: closer than their radii together
const touching = a.position.distanceTo(b.position) < a.radius + b.radius

// two boxes that are not rotated
const boxA = new THREE.Box3().setFromObject(player)
const boxB = new THREE.Box3().setFromObject(wall)
if (boxA.intersectsBox(boxB)) hit()` },
    { t: 'p', text: 'Use balls and boxes even when your models are complicated. Games have always done this. A character is a capsule, a coin is a ball, and nobody ever notices.' },
    { t: 'h', text: 'Steps of the same size' },
    { t: 'p', text: 'If the browser hangs for half a second, delta is suddenly 0.5 and a fast ball jumps straight through a wall. So move time forward in small equal steps, as many as you need.' },
    { t: 'code', lang: 'js', code: `const STEP = 1 / 60
let owed = 0

// in the loop
owed += Math.min(delta, 0.1)     // never more than a tenth of a second
while (owed >= STEP) {
  moveEverything(STEP)
  owed -= STEP
}` },
    { t: 'h', text: 'A real physics library' },
    { t: 'p', text: 'As soon as things have to stack, roll, tip over or hang on hinges, stop writing it yourself. Rapier is fast and free, and runs in every modern browser.' },
    { t: 'code', lang: 'js', code: `import RAPIER from '@dimforge/rapier3d-compat'

await RAPIER.init()
const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })

// the floor: solid, never moves
world.createCollider(RAPIER.ColliderDesc.cuboid(10, 0.1, 10))

// a crate
const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 5, 0))
world.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 0.5, 0.5), body)

// in the loop
world.step()
crate.position.copy(body.translation())
crate.quaternion.copy(body.rotation())`, explain: [
      'world — a second, invisible world that only knows shapes and forces',
      'cuboid(0.5, 0.5, 0.5) — half the size on each side, so this fits a box of 1 × 1 × 1',
      'dynamic() — falls and gets pushed; a collider without a body stays where it is',
      'world.step() — calculates 1/60 of a second',
      'copy(body.translation()) — your mesh goes where the invisible crate went',
    ]},
    { t: 'tip', text: 'Physics is a source of truth. Never move the mesh of a physics object yourself. Push the body, and let the mesh follow.' },
  ],
  exercise: {
    task: 'Drop the ball. Gravity of -9.81 changes its velocity, the velocity changes its position, and it bounces off the floor (y = 0, radius 0.5) with 80% of its speed. It must never sink into the floor.',
    hint: 'Do the three steps in order: speed, position, floor. When it is below the radius, put it back on the radius and multiply velocity.y by -0.8.',
    mode: 'module', html,
    starter: `${STAGE}${LIGHTS}
camera.position.set(0, 3, 9)
camera.lookAt(0, 2, 0)
scene.add(new THREE.GridHelper(10, 10))

const radius = 0.5
const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 32), new THREE.MeshStandardMaterial({ color: '#f97316' }))
ball.position.y = 4
scene.add(ball)

const velocity = new THREE.Vector3(0, 0, 0)
const gravity = -9.81

function move(delta) {
  // speed, position, floor
}

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  move(Math.min(timer.getDelta(), 0.05))
  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'physics-collisions-1', label: 'after half a second it falls at about 4.9 units per second', expr: `(() => { ball.position.set(0, 50, 0); velocity.set(0, 0, 0); for (let i = 0; i < 50; i++) move(0.01); return Math.abs(velocity.y + 4.905) < 0.05 && Math.abs(ball.position.y - 48.77) < 0.1 })()` },
      { id: 'physics-collisions-2', label: 'it never sinks into the floor', expr: `(() => { ball.position.set(0, 4, 0); velocity.set(0, 0, 0); let low = 9, fell = false; for (let i = 0; i < 600; i++) { move(0.016); low = Math.min(low, ball.position.y); fell ||= velocity.y < -1 } return fell && low >= radius - 0.001 })()` },
      { id: 'physics-collisions-3', label: 'the bounce keeps 80% of the speed', expr: `(() => { ball.position.set(0, 4, 0); velocity.set(0, 0, 0); let before = 0; for (let i = 0; i < 1000; i++) { before = velocity.y; move(0.001); if (velocity.y > 0) return Math.abs(velocity.y / before + 0.8) < 0.02 } return false })()` },
      { id: 'physics-collisions-4', label: 'it also moves sideways when the velocity says so', expr: `(() => { ball.position.set(0, 4, 0); velocity.set(2, 0, 0); for (let i = 0; i < 50; i++) move(0.01); const x = ball.position.x; ball.position.set(0, 4, 0); velocity.set(0, 0, 0); return Math.abs(x - 1) < 0.02 })()` },
    ],
    solution: `${STAGE}${LIGHTS}
camera.position.set(0, 3, 9)
camera.lookAt(0, 2, 0)
scene.add(new THREE.GridHelper(10, 10))

const radius = 0.5
const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 32), new THREE.MeshStandardMaterial({ color: '#f97316' }))
ball.position.y = 4
scene.add(ball)

const velocity = new THREE.Vector3(0, 0, 0)
const gravity = -9.81

function move(delta) {
  velocity.y += gravity * delta
  ball.position.addScaledVector(velocity, delta)
  if (ball.position.y < radius) {
    ball.position.y = radius
    velocity.y *= -0.8
  }
}

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  move(Math.min(timer.getDelta(), 0.05))
  renderer.render(scene, camera)
})`,
  },
}

const gameHtml = `<style>
  body { margin: 0; overflow: hidden; font-family: sans-serif; color: white }
  #hud { position: fixed; top: 12px; left: 16px; font-size: 20px }
  #over { position: fixed; inset: 0; display: grid; place-content: center; text-align: center; background: #000a }
  #over[hidden] { display: none }
</style>
<div id="hud">Coins: <span id="score">0</span></div>
<div id="over" hidden><h1>Game over</h1><button id="again">Play again</button></div>`

const GAME_SETUP = `${STAGE}${LIGHTS}
camera.position.set(0, 9, 9)
camera.lookAt(0, 0, 0)
scene.add(new THREE.GridHelper(12, 12))

const make = (geometry, color) => {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color }))
  mesh.position.y = 0.5
  scene.add(mesh)
  return mesh
}
const player = make(new THREE.BoxGeometry(0.8, 0.8, 0.8), '#3b82f6')
const coin = make(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 24), '#fbbf24')
const enemy = make(new THREE.IcosahedronGeometry(0.5, 0), '#ef4444')
coin.rotation.x = Math.PI / 2

const keys = new Set()
addEventListener('keydown', (e) => keys.add(e.code))
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => keys.clear())

const scoreText = document.querySelector('#score')
const over = document.querySelector('#over')
const direction = new THREE.Vector3()
const randomSpot = () => Math.random() * 10 - 5

let state = 'playing' // or 'over'
let score = 0
`

export const miniGame = {
  id: 'mini-game',
  title: 'Project: a coin-collecting game',
  minutes: 40,
  blocks: [
    { t: 'p', text: 'You have all the parts of a game now: a loop, a keyboard, distances and HTML on top. Put them together. You steer a blue cube, collect coins, and run away from a red monster that gets faster with every coin.' },
    { t: 'h', text: 'A game is a state and four small functions' },
    { t: 'list', items: [
      'state says what is going on: playing or over. Every rule asks it first',
      'movePlayer(delta) reads the keys',
      'moveEnemy(delta) chases the player',
      'checkHits() looks at distances: coin or monster?',
      'restart() puts everything back to the start',
    ]},
    { t: 'p', text: 'Small functions with clear names are the difference between a game you can extend and a file you are afraid to open.' },
    { t: 'h', text: 'The monster' },
    { t: 'code', lang: 'js', code: `function moveEnemy(delta) {
  direction.subVectors(player.position, enemy.position)
  direction.y = 0
  const speed = 1.5 + score * 0.25
  enemy.position.addScaledVector(direction.normalize(), speed * delta)
}`, explain: [
      'subVectors(a, b) — a minus b: the arrow from b to a',
      'direction.y = 0 — it runs along the ground and does not fly',
      '1.5 + score * 0.25 — slow at first, faster with every coin; this one line makes it exciting',
    ]},
    { t: 'h', text: 'Coin or monster?' },
    { t: 'code', lang: 'js', code: `function checkHits() {
  if (player.position.distanceTo(coin.position) < 0.8) {
    score++
    scoreText.textContent = score
    coin.position.set(randomSpot(), 0.5, randomSpot())
  }
  if (player.position.distanceTo(enemy.position) < 0.9) {
    state = 'over'
    over.hidden = false
  }
}` },
    { t: 'h', text: 'The loop' },
    { t: 'code', lang: 'js', code: `renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = Math.min(timer.getDelta(), 0.05)
  if (state === 'playing') {
    movePlayer(delta)
    moveEnemy(delta)
    checkHits()
  }
  renderer.render(scene, camera)
})` },
    { t: 'p', text: 'The picture is drawn in every state, but the rules only run while someone is playing. That is all a pause button would need, too.' },
    { t: 'h', text: 'Make it feel good' },
    { t: 'p', text: 'Now it works, but it is dry. Game makers call the next step juice: small reactions to everything the player does.' },
    { t: 'list', items: [
      'The coin turns, and pops up with a short scale when it appears',
      'The camera shakes for 0.2 seconds when you lose',
      'A sound for each coin, a little higher each time. THREE.Audio or a plain new Audio() both do',
      'The best score is kept in localStorage',
      'A new coin never appears right next to the player',
      'Buttons on the screen, so that it works on phones',
    ]},
    { t: 'tip', text: 'Give it to someone and say nothing. Watch where they look and when they smile. Five quiet minutes teach you more than a week of coding alone.' },
  ],
  exercise: {
    task: 'Write the four functions of the game. The player moves at 5 units per second with WASD, a coin is worth 1 point and jumps somewhere else, the monster chases you, and touching it ends the game. "Play again" starts from zero. Then add two ideas from the list on your own.',
    hint: 'Write and try them one at a time: first movePlayer, then the coin, then the monster. restart sets the score, the texts, the state and the three positions.',
    mode: 'module', html: gameHtml,
    starter: `${GAME_SETUP}
function movePlayer(delta) {

}

function moveEnemy(delta) {

}

function checkHits() {

}

function restart() {

}
document.querySelector('#again').addEventListener('click', restart)
restart()

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = Math.min(timer.getDelta(), 0.05)
  if (state === 'playing') {
    movePlayer(delta)
    moveEnemy(delta)
    checkHits()
  }
  coin.rotation.z += 2 * delta
  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'mini-game-1', label: 'the player moves 5 units per second', expr: `(() => { restart(); player.position.set(0, 0.5, 0); keys.add('KeyD'); for (let i = 0; i < 20; i++) movePlayer(0.02); keys.clear(); return Math.abs(player.position.x - 2) < 0.05 && Math.abs(player.position.z) < 0.01 })()` },
      { id: 'mini-game-2', label: 'the monster comes closer', expr: `(() => { restart(); player.position.set(4, 0.5, 4); enemy.position.set(-4, 0.5, -4); const d = player.position.distanceTo(enemy.position); for (let i = 0; i < 20; i++) moveEnemy(0.02); const now = player.position.distanceTo(enemy.position); return now < d - 0.1 && Math.abs(enemy.position.y - 0.5) < 0.01 })()` },
      { id: 'mini-game-3', label: 'a coin gives a point and moves away', expr: `(() => { restart(); enemy.position.set(-5, 0.5, -5); player.position.set(4, 0.5, 4); coin.position.copy(player.position); const spot = coin.position.clone(); checkHits(); return score === 1 && scoreText.textContent.trim() === '1' && coin.position.distanceTo(spot) > 0 && state === 'playing' })()` },
      { id: 'mini-game-4', label: 'touching the monster ends the game', expr: `(() => { restart(); enemy.position.copy(player.position); checkHits(); return state === 'over' && !over.hidden })()` },
      { id: 'mini-game-5', label: 'Play again starts from zero', expr: `(() => { score = 7; document.querySelector('#again').click(); return state === 'playing' && score === 0 && over.hidden && scoreText.textContent.trim() === '0' && player.position.distanceTo(enemy.position) > 2 })()` },
    ],
    solution: `${GAME_SETUP}
function movePlayer(delta) {
  direction.set(keys.has('KeyD') - keys.has('KeyA'), 0, keys.has('KeyS') - keys.has('KeyW'))
  player.position.addScaledVector(direction.normalize(), 5 * delta)
  player.position.x = THREE.MathUtils.clamp(player.position.x, -6, 6)
  player.position.z = THREE.MathUtils.clamp(player.position.z, -6, 6)
}

function moveEnemy(delta) {
  direction.subVectors(player.position, enemy.position)
  direction.y = 0
  const speed = 1.5 + score * 0.25
  enemy.position.addScaledVector(direction.normalize(), speed * delta)
}

function checkHits() {
  if (player.position.distanceTo(coin.position) < 0.8) {
    score++
    scoreText.textContent = score
    coin.position.set(randomSpot(), 0.5, randomSpot())
  }
  if (player.position.distanceTo(enemy.position) < 0.9) {
    state = 'over'
    over.hidden = false
  }
}

function restart() {
  state = 'playing'
  score = 0
  scoreText.textContent = score
  over.hidden = true
  player.position.set(0, 0.5, 0)
  enemy.position.set(-5, 0.5, -5)
  coin.position.set(randomSpot(), 0.5, randomSpot())
}
document.querySelector('#again').addEventListener('click', restart)
restart()

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = Math.min(timer.getDelta(), 0.05)
  if (state === 'playing') {
    movePlayer(delta)
    moveEnemy(delta)
    checkHits()
  }
  coin.rotation.z += 2 * delta
  renderer.render(scene, camera)
})`,
  },
}
