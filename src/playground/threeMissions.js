// Three.js missions that go with the later modules of the Three.js track.
// Snippets are starting points with the thinking left out. Each step also has a hint
// in words and a solution: the full main.js after that step.
// Same shape as missions.js; each step's first test id names it in saved progress.
import { POINT } from '../data/threejs/stage.js'

const page = '<!-- the canvas is added by main.js -->\n<style>body { margin: 0; overflow: hidden; }</style>\n'

const stage = (background, camera) => `import * as THREE from 'three'

const scene = new THREE.Scene()
scene.background = new THREE.Color('${background}')
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100)
${camera}

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
})
`
const loop = (...lines) => `
const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  const delta = timer.getDelta()
${lines.map(l => '  ' + l.replaceAll('\n', '\n  ') + '\n').join('')}  renderer.render(scene, camera)
})
`
const main = (code) => ({ 'main.js': code })
const snippet = (code) => ({ file: 'main.js', code })

// ── 1. solar system ──
const SPACE = stage('#05060a', 'camera.position.set(0, 7, 10)\ncamera.lookAt(0, 0, 0)')
const SUN = `
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(1, 32, 32),
  new THREE.MeshBasicMaterial({ color: 'gold' })
)
scene.add(sun)
`
const EARTH = `
const orbit = new THREE.Group()
scene.add(orbit)

const earth = new THREE.Mesh(
  new THREE.SphereGeometry(0.4, 32, 32),
  new THREE.MeshStandardMaterial({ color: 'royalblue' })
)
earth.position.x = 4
orbit.add(earth)
`
const SUNLIGHT = `
const light = new THREE.PointLight('white', 60)
scene.add(light, new THREE.AmbientLight('white', 0.1))
`
const MOON = `
const moonOrbit = new THREE.Group()
earth.add(moonOrbit)

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(0.12, 16, 16),
  new THREE.MeshStandardMaterial({ color: 'lightgray' })
)
moon.position.x = 0.9
moonOrbit.add(moon)
`
const worldPlace = 'const place = o => o.getWorldPosition(new THREE.Vector3());'

// ── 2. target practice ──
const RANGE = stage('#101426', 'camera.position.z = 10')
const GAME = `
const score = document.querySelector('#score')
let points = 0
`
const SPAWN = `
const targets = []

function spawn() {
  const target = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 24, 24),
    new THREE.MeshNormalMaterial()
  )
  target.position.set(Math.random() * 8 - 4, Math.random() * 5 - 2.5, 0)
  targets.push(target)
  scene.add(target)
}
for (let i = 0; i < 5; i++) spawn()
`
const PICK = `
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()

function pick(event) {
  const rect = renderer.domElement.getBoundingClientRect()
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointer, camera)
  return raycaster.intersectObjects(targets)[0]?.object
}
`
const HIT = `
renderer.domElement.addEventListener('pointerdown', (event) => {
  const target = pick(event)
  if (!target) return
  scene.remove(target)
  targets.splice(targets.indexOf(target), 1)
  points++
  score.textContent = points
  spawn()
})
`
const DRIFT = `for (const target of targets) {
  target.position.x += (1 + points * 0.2) * delta
  if (target.position.x > 6) target.position.x = -6
}`

// ── 3. snow globe ──
const NIGHT = stage('#0f172a', 'camera.position.set(0, 1, 7)')
const GLOBE = `
scene.add(new THREE.HemisphereLight('white', '#64748b', 3))

const ground = new THREE.Mesh(
  new THREE.CylinderGeometry(1.7, 1.9, 0.5, 48),
  new THREE.MeshStandardMaterial({ color: 'white' })
)
ground.position.y = -1.25
scene.add(ground)

const globe = new THREE.Mesh(
  new THREE.SphereGeometry(2, 48, 48),
  new THREE.MeshStandardMaterial({ color: '#bfdbfe', transparent: true, opacity: 0.2, depthWrite: false })
)
scene.add(globe)
`
const TREE = `
const tree = new THREE.Group()
for (let i = 0; i < 3; i++) {
  const layer = new THREE.Mesh(
    new THREE.ConeGeometry(0.8 - i * 0.2, 0.8, 8),
    new THREE.MeshStandardMaterial({ color: '#15803d', flatShading: true })
  )
  layer.position.y = -0.6 + i * 0.45
  tree.add(layer)
}
scene.add(tree)
`
const SNOW = `
const count = 600
const positions = new Float32Array(count * 3)
const flake = new THREE.Vector3()
for (let i = 0; i < count; i++) {
  flake.randomDirection().multiplyScalar(1.9 * Math.cbrt(Math.random()))
  flake.toArray(positions, i * 3)
}
const snowGeometry = new THREE.BufferGeometry()
snowGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
const snow = new THREE.Points(snowGeometry, new THREE.PointsMaterial({ size: 0.05 }))
scene.add(snow)
`
const SHAKE = `
let speed = 0.4
renderer.domElement.addEventListener('pointerdown', () => { speed = -4 })
`
const FALL = (speed) => `const place = snowGeometry.attributes.position
for (let i = 0; i < count; i++) {
  flake.fromBufferAttribute(place, i)
  flake.y -= ${speed} * delta
  if (flake.y < -1) flake.y = 1
  if (flake.y > 1.6) flake.y = 1.6
  flake.clampLength(0, 1.9)
  place.setXYZ(i, flake.x, flake.y, flake.z)
}
place.needsUpdate = true`

// ── 4. shader painter ──
const EASEL = stage('#0b0d14', 'camera.position.z = 3')
const shader = (color, body, extra = '') => `
const material = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 } },
  vertexShader: \`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  \`,
  fragmentShader: \`
    uniform float uTime;
    varying vec2 vUv;
    void main() {
${extra}      vec3 color = ${color};
${body}      gl_FragColor = vec4(color, 1.0);
    }
  \`,
})
const canvas = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
scene.add(canvas)
`
const SKY = 'mix(vec3(1.0, 0.5, 0.3), vec3(0.1, 0.1, 0.4), vUv.y)'
const SUNSPOT = `      float sun = 1.0 - smoothstep(0.18, 0.2, length(vUv - vec2(0.5, 0.55)));
      color = mix(color, vec3(1.0, 0.9, 0.4), sun);
`
const SEA = (time) => `      if (vUv.y < 0.35) {
        float wave = sin(vUv.y * 120.0${time} + sin(vUv.x * 10.0) * 2.0) * 0.5 + 0.5;
        color = mix(vec3(0.05, 0.1, 0.35), vec3(0.9, 0.5, 0.4), wave * 0.4);
      }
`
// at(x, y, time) reads the colour of the square at a place from 0 to 1
const AT = `const gl = renderer.getContext();
const at = (x, y, time = 0) => {
  material.uniforms.uTime.value = time;
  renderer.render(scene, camera);
  const v = new THREE.Vector3(x * 2 - 1, y * 2 - 1, 0).project(camera), px = new Uint8Array(4);
  gl.readPixels((v.x + 1) / 2 * gl.drawingBufferWidth | 0, (v.y + 1) / 2 * gl.drawingBufferHeight | 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return px;
};
const far = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);`

export const threeMissions = [
  {
    id: 'three-solar',
    track: 'threejs',
    title: '15 · 3D orbit',
    type: 'code',
    mode: 'module',
    heading: 'Mission 15 · Put a planet in orbit',
    blurb: 'Build a sun, an earth and a moon that circle each other, without a single sine or cosine.',
    files: { 'index.html': page, 'main.js': SPACE + '\n// your planets go here\n' + loop('// your motion goes here') },
    steps: [
      {
        title: 'Light a sun',
        text: 'Add a sphere called sun with radius 1 in the middle of the scene. Use MeshBasicMaterial, because the sun is not lit by anything else.',
        hint: 'A mesh needs a geometry and a material, and it stays invisible until you call scene.add(sun).',
        snippet: snippet(`const sun = new THREE.Mesh(\n  // geometry, material\n)\n`),
        solution: main(SPACE + SUN + loop()),
        tests: [
          { id: 'three-solar-sun', label: 'sun is a sphere of radius 1 in the scene', expr: `sun.geometry.type === 'SphereGeometry' && sun.geometry.parameters.radius === 1 && !!sun.parent` },
          { id: 'three-solar-basic', label: 'it does not need light', expr: `sun.material.type === 'MeshBasicMaterial'` },
        ],
      },
      {
        title: 'Send the earth around it',
        text: 'Make a group called orbit in the middle, and a sphere called earth, 4 units away inside it. Turn the group in the loop. The earth flies in a circle.',
        hint: 'Add the earth to the group instead of the scene, and move it away from the middle of that group. In the loop, turn only the group: whatever is inside comes along.',
        snippet: snippet(`const orbit = new THREE.Group()\nscene.add(orbit)\n\n// earth, inside the orbit, 4 units from the middle\n`),
        solution: main(SPACE + SUN + EARTH + loop('orbit.rotation.y += 0.5 * delta')),
        tests: [
          { id: 'three-solar-earth', label: 'earth is in orbit, 4 units from the sun', expr: `(() => { ${worldPlace} return earth.parent === orbit && Math.abs(place(earth).distanceTo(place(sun)) - 4) < 0.05 })()` },
          { id: 'three-solar-moves', label: 'the earth moves', expr: `(() => { ${worldPlace} const a = place(earth); return __until(() => place(earth).distanceTo(a) > 0.05) })()` },
        ],
      },
      {
        title: 'Let the sun shine',
        text: 'Give the earth a MeshStandardMaterial and place a PointLight in the middle of the sun. Now one half of the earth has day and the other has night.',
        hint: 'A light at (0, 0, 0) is inside the sun. That is fine, because meshes only block light when shadows are on. If it is too dark, try a strength of 60.',
        snippet: snippet(`const light = new THREE.PointLight('white', 1) // how strong?\n`),
        solution: main(SPACE + SUN + EARTH + SUNLIGHT + loop('orbit.rotation.y += 0.5 * delta')),
        tests: [
          { id: 'three-solar-light', label: 'a point light shines from the sun', expr: `(() => { ${worldPlace} let ok = false; scene.traverse(o => { if (o.isPointLight && o.intensity > 5 && place(o).distanceTo(place(sun)) < 1) ok = true }); return ok })()` },
          { id: 'three-solar-standard', label: 'the earth reacts to light', expr: `earth.material.type === 'MeshStandardMaterial'` },
        ],
      },
      {
        title: 'Boss check: a moon',
        text: 'Give the earth its own moon, called moon, less than 1.5 units away. It circles the earth faster than the earth circles the sun.',
        hint: 'Do the same trick once more: a new group inside the earth, the moon inside that group, and a second rotation in the loop.',
        snippet: snippet(`const moonOrbit = new THREE.Group()\n// where does it belong?\n`),
        solution: main(SPACE + SUN + EARTH + SUNLIGHT + MOON + loop('orbit.rotation.y += 0.5 * delta', 'moonOrbit.rotation.y += 2 * delta')),
        tests: [
          { id: 'three-solar-moon', label: 'the moon stays close to the earth', expr: `(async () => { ${worldPlace} for (let i = 0; i < 5; i++) { const d = place(moon).distanceTo(place(earth)); if (d > 1.5 || d < 0.4) return false; await new Promise(r => setTimeout(r, 80)) } return true })()` },
          { id: 'three-solar-moon-orbit', label: 'it circles the earth', expr: `(() => { ${worldPlace} const from = () => earth.worldToLocal(place(moon)); const a = from(); return __until(() => from().distanceTo(a) > 0.1) })()` },
        ],
      },
    ],
  },
  {
    id: 'three-targets',
    track: 'threejs',
    title: '16 · 3D game',
    type: 'code',
    mode: 'module',
    heading: 'Mission 16 · Click the moving targets',
    blurb: 'A small shooting game: targets fly past, you click them, and they get faster with every hit.',
    files: {
      'index.html': page + '<h1 style="position: fixed; top: 0; left: 16px; color: white; font-family: sans-serif; pointer-events: none">Hits: <span id="score">0</span></h1>\n',
      'main.js': RANGE + GAME + '\n// your game goes here\n' + loop('// your motion goes here'),
    },
    steps: [
      {
        title: 'Set up the targets',
        text: 'Write spawn(). It makes a sphere of radius 0.6 at a random place where the camera can see it, adds it to the scene and to the array targets. Call it five times.',
        hint: 'Math.random() * 8 - 4 gives a number between -4 and 4. Keep y between -2.5 and 2.5.',
        snippet: snippet(`const targets = []\n\nfunction spawn() {\n  // make one, place it, remember it, show it\n}\nfor (let i = 0; i < 5; i++) spawn()\n`),
        solution: main(RANGE + GAME + SPAWN + loop()),
        tests: [
          { id: 'three-targets-five', label: 'there are five targets in the scene', expr: `targets.length === 5 && targets.every(t => t.parent === scene)` },
          { id: 'three-targets-places', label: 'they are in different places', expr: `new Set(targets.map(t => t.position.x.toFixed(3) + ',' + t.position.y.toFixed(3))).size === 5` },
        ],
      },
      {
        title: 'What did I click?',
        text: 'Write pick(event). It returns the target under the mouse, or undefined when there is none. Use a Raycaster.',
        hint: 'Turn the mouse position into numbers from -1 to 1, call raycaster.setFromCamera, then intersectObjects(targets)[0]?.object. Remember that y is flipped.',
        snippet: snippet(`const raycaster = new THREE.Raycaster()\nconst pointer = new THREE.Vector2()\n\nfunction pick(event) {\n  const rect = renderer.domElement.getBoundingClientRect()\n  // pointer.x and pointer.y from -1 to 1, then ask the raycaster\n}\n`),
        solution: main(RANGE + GAME + SPAWN + PICK + loop()),
        tests: [
          { id: 'three-targets-pick', label: 'pick finds the target under the mouse', expr: `(() => { scene.updateMatrixWorld(); const t = targets[0]; t.position.z = 1; t.updateMatrixWorld(); const v = t.position.clone().project(camera), r = renderer.domElement.getBoundingClientRect(); const found = pick({ clientX: r.left + (v.x + 1) / 2 * r.width, clientY: r.top + (1 - v.y) / 2 * r.height }); t.position.z = 0; return found === t })()` },
          { id: 'three-targets-pick-none', label: 'and nothing in the corner', expr: `(() => { const r = renderer.domElement.getBoundingClientRect(); return pick({ clientX: r.left + 1, clientY: r.top + 1 }) === undefined })()` },
        ],
      },
      {
        title: 'Hit!',
        text: 'On pointerdown, remove the target that was hit from the scene and from the array, add a point, show it in #score, and spawn a new one. A miss changes nothing.',
        hint: 'Return early when pick gives you undefined. targets.splice(targets.indexOf(target), 1) removes one item.',
        snippet: snippet(`renderer.domElement.addEventListener('pointerdown', (event) => {\n  const target = pick(event)\n  // a miss? then stop here\n})\n`),
        solution: main(RANGE + GAME + SPAWN + PICK + HIT + loop()),
        tests: [
          { id: 'three-targets-hit', label: 'a hit removes the target and gives a point', expr: `(async () => { ${POINT} const t = targets[0]; t.position.set(0, 0, 2); targets.slice(1).forEach(o => { o.position.x = 4 }); point(t, 'pointerdown', 'pointerup', 'click'); await wait(30); return !t.parent && !targets.includes(t) && document.querySelector('#score').textContent.trim() === '1' })()` },
          { id: 'three-targets-new', label: 'a new one takes its place', expr: `targets.length === 5 && targets.every(t => t.parent === scene)` },
          { id: 'three-targets-miss', label: 'a miss changes nothing', expr: `(async () => { ${POINT} const before = document.querySelector('#score').textContent; targets.forEach(t => t.position.set(3, 0, 0)); point(new THREE.Vector3(-4, 3, 0), 'pointerdown', 'pointerup', 'click'); await wait(30); return document.querySelector('#score').textContent === before && targets.length === 5 })()` },
        ],
      },
      {
        title: 'Boss check: make it hard',
        text: 'Let the targets fly to the right, and start again on the left when they leave the screen. They get faster with every point.',
        hint: 'In the loop, add a speed times delta to position.x of each target. The speed can be 1 + points * 0.2. When x is above 6, set it to -6.',
        snippet: snippet(`// inside the loop:\nfor (const target of targets) {\n  // fly, and start again on the left\n}\n`),
        solution: main(RANGE + GAME + SPAWN + PICK + HIT + loop(DRIFT)),
        tests: [
          { id: 'three-targets-fly', label: 'the targets fly to the right', expr: `(async () => { targets.forEach(t => { t.position.x = -2 }); return __until(() => targets.every(t => t.position.x > -1.9)) })()` },
          { id: 'three-targets-return', label: 'they come back on the left', expr: `(async () => { targets[0].position.x = 7.5; return __until(() => targets[0].position.x < -4) })()` },
          { id: 'three-targets-faster', label: 'they get faster with every point', expr: `(async () => { ${POINT} const speed = async () => { targets[1].position.x = -3; await new Promise(r => requestAnimationFrame(r)); const x = targets[1].position.x, t = performance.now(); await wait(400); await new Promise(r => requestAnimationFrame(r)); return (targets[1].position.x - x) / (performance.now() - t) }; const slow = await speed(); for (let i = 0; i < 8; i++) { const t = targets[0]; targets.forEach(o => o.position.set(-5, -2, 0)); t.position.set(0, 0, 2); point(t, 'pointerdown'); await wait(10) } return await speed() > slow * 1.2 })()` },
        ],
      },
    ],
  },
  {
    id: 'three-snowglobe',
    track: 'threejs',
    title: '17 · 3D snow',
    type: 'code',
    mode: 'module',
    heading: 'Mission 17 · Shake a snow globe',
    blurb: 'Glass, a tree and 600 snowflakes. Click it and a storm breaks out.',
    files: { 'index.html': page, 'main.js': NIGHT + '\n// your globe goes here\n' + loop('// your motion goes here') },
    steps: [
      {
        title: 'Glass and ground',
        text: 'Add some light, a ground, and a sphere called globe with radius 2 that you can look through. Its opacity should be 0.4 or less.',
        hint: 'opacity does nothing without transparent: true. Add depthWrite: false, so that the snow inside stays visible later.',
        snippet: snippet(`const globe = new THREE.Mesh(\n  new THREE.SphereGeometry(2, 48, 48),\n  new THREE.MeshStandardMaterial({ color: '#bfdbfe' }) // see-through?\n)\nscene.add(globe)\n`),
        solution: main(NIGHT + GLOBE + loop()),
        tests: [
          { id: 'three-globe-glass', label: 'globe is a see-through sphere of radius 2', expr: `globe.geometry.parameters.radius === 2 && globe.material.transparent && globe.material.opacity <= 0.4 && !!globe.parent` },
          { id: 'three-globe-light', label: 'there is light and a ground', expr: `scene.children.some(c => c.isLight) && scene.children.filter(c => c.isMesh).length >= 2` },
        ],
      },
      {
        title: 'Plant a tree',
        text: 'Build a group called tree out of at least 3 cones, one above the other. The whole tree must fit inside the globe.',
        hint: 'Loop three times. Each cone is a little smaller and a little higher than the one before.',
        snippet: snippet(`const tree = new THREE.Group()\nfor (let i = 0; i < 3; i++) {\n  // a cone that depends on i\n}\nscene.add(tree)\n`),
        solution: main(NIGHT + GLOBE + TREE + loop()),
        tests: [
          { id: 'three-globe-tree', label: 'tree is a group with 3 or more cones', expr: `tree.isGroup && !!tree.parent && tree.children.filter(c => c.geometry?.type === 'ConeGeometry').length >= 3` },
          { id: 'three-globe-tree-fits', label: 'it fits in the globe, with cones at different heights', expr: `(() => { const b = new THREE.Box3().setFromObject(tree); return b.getSize(new THREE.Vector3()).y > 0.8 && b.min.y > -2 && b.max.y < 2 && new Set(tree.children.map(c => c.position.y)).size >= 3 })()` },
        ],
      },
      {
        title: 'Let it snow',
        text: 'Fill the globe with 600 flakes in one Points object called snow. They fall slowly and start again at the top. None may leave the globe.',
        hint: 'flake.randomDirection() gives an arrow of length 1 in any direction. Multiply it by a random length below 2. In the loop, clampLength(0, 1.9) keeps a flake inside.',
        snippet: snippet(`const count = 600\nconst positions = new Float32Array(count * 3)\nconst flake = new THREE.Vector3()\nfor (let i = 0; i < count; i++) {\n  // a random place inside the globe\n  flake.toArray(positions, i * 3)\n}\n// geometry, attribute, Points\n`),
        solution: main(NIGHT + GLOBE + TREE + SNOW + loop(FALL('0.4'))),
        tests: [
          { id: 'three-globe-snow', label: 'snow has 600 flakes, all inside the globe', expr: `(() => { const a = snow.geometry.attributes.position, v = new THREE.Vector3(); if (!snow.isPoints || a.count !== 600) return false; for (let i = 0; i < 600; i++) if (v.fromBufferAttribute(a, i).length() > 2.01) return false; return new Set(Array.from({ length: 600 }, (_, i) => a.getX(i).toFixed(3))).size > 100 })()` },
          { id: 'three-globe-falls', label: 'the flakes fall', expr: `(async () => { const a = snow.geometry.attributes.position; const y = Array.from({ length: 600 }, (_, i) => a.getY(i)); await new Promise(r => setTimeout(r, 300)); return y.filter((old, i) => a.getY(i) < old).length > 300 })()` },
        ],
      },
      {
        title: 'Boss check: shake it',
        text: 'Pressing the globe starts a storm: the snow flies up. Within a few seconds it calms down and falls gently again.',
        hint: 'Keep the speed in a variable that the loop uses for falling. A press makes it negative, so the snow goes up. In the loop, `THREE.MathUtils.damp()` can bring it back to the calm speed a little on every frame.',
        snippet: snippet(`let speed = 0.4\nrenderer.domElement.addEventListener('pointerdown', () => {\n  // storm!\n})\n`),
        solution: main(NIGHT + GLOBE + TREE + SNOW + SHAKE + loop('speed = THREE.MathUtils.damp(speed, 0.4, 1.5, delta)', FALL('speed'))),
        tests: [
          { id: 'three-globe-shake', label: 'a press makes the snow rise', expr: `(async () => { ${POINT} const a = snow.geometry.attributes.position; const sum = () => { let s = 0; for (let i = 0; i < a.count; i++) s += a.getY(i); return s / a.count }; const before = sum(); point(globe, 'pointerdown', 'pointerup', 'click'); return __until(() => sum() > before + 0.15) })()` },
          { id: 'three-globe-calm', label: 'then it falls again', expr: `(async () => { const a = snow.geometry.attributes.position; const falling = async () => { const y = Array.from({ length: a.count }, (_, i) => a.getY(i)); await new Promise(r => setTimeout(r, 150)); return y.filter((old, i) => a.getY(i) < old).length > a.count / 2 }; return __until(falling, 6000) })()` },
        ],
      },
    ],
  },
  {
    id: 'three-shader',
    track: 'threejs',
    title: '18 · 3D shader',
    type: 'code',
    mode: 'module',
    heading: 'Mission 18 · Paint a sunset with maths',
    blurb: 'No pictures and no models. One square, one shader, and you decide the colour of every pixel.',
    files: { 'index.html': page, 'main.js': EASEL + shader('vec3(0.5)', '      // your painting goes here\n') + loop('// send the time to the shader') },
    steps: [
      {
        title: 'The evening sky',
        text: 'Blend from warm orange at the bottom to dark blue at the top. vUv.y is 0 at the bottom of the square and 1 at the top.',
        hint: 'mix(a, b, t) gives a when t is 0 and b when t is 1. Every number needs a dot: 1.0, not 1.',
        snippet: snippet(`// in the fragment shader:\n// vec3 color = mix(orange, blue, where?);\n`),
        solution: main(EASEL + shader(SKY, '') + loop()),
        tests: [
          { id: 'three-shader-sky', label: 'orange at the bottom, blue at the top', expr: `(() => { ${AT} const low = at(0.05, 0.38), high = at(0.05, 0.97); return low[0] > low[2] && high[2] > high[0] })()` },
          { id: 'three-shader-blend', label: 'with a smooth blend between them', expr: `(() => { ${AT} const s = [0.45, 0.6, 0.75, 0.9].map(y => at(0.05, y)); return s.every((c, i) => i === 0 || (far(c, s[i - 1]) > 10 && c[0] < s[i - 1][0])) })()` },
        ],
      },
      {
        title: 'The sun',
        text: 'Draw a yellow circle with a radius of about 0.2, with its middle at (0.5, 0.55).',
        hint: 'length(vUv - vec2(0.5, 0.55)) is the distance to the middle. smoothstep turns that into 0 inside and 1 outside, with a clean edge.',
        snippet: snippet(`// in the fragment shader:\n// float distance = length(vUv - vec2(0.5, 0.55));\n// inside the circle: yellow\n`),
        solution: main(EASEL + shader(SKY, SUNSPOT) + loop()),
        tests: [
          { id: 'three-shader-sun', label: 'the middle is bright yellow', expr: `(() => { ${AT} const c = at(0.5, 0.6); return c[0] > 180 && c[1] > 140 && c[2] < c[1] - 40 })()` },
          { id: 'three-shader-round', label: 'the sun is round and ends at about 0.2', expr: `(() => { ${AT} const mid = at(0.5, 0.55); return [0.4, 1.2, 2, 2.8].every(a => { const p = r => at(0.5 + Math.cos(a) * r, 0.55 + Math.sin(a) * r); return far(p(0.12), mid) < 60 && far(p(0.27), mid) > 60 }) })()` },
        ],
      },
      {
        title: 'The sea',
        text: 'Everything below 0.35 becomes water: horizontal bands that switch between dark blue and the colour of the evening.',
        hint: 'Inside if (vUv.y < 0.35), use sin(vUv.y * 120.0) * 0.5 + 0.5. That gives you bands between 0 and 1 to mix with.',
        snippet: snippet(`// in the fragment shader:\n// if (vUv.y < 0.35) {\n//   bands from sin(...)\n// }\n`),
        solution: main(EASEL + shader(SKY, SUNSPOT + SEA('')) + loop()),
        tests: [
          { id: 'three-shader-sea', label: 'the water has bands', expr: `(() => { ${AT} let turns = 0, last = 0, before = at(0.5, 0.02); for (let y = 0.03; y < 0.34; y += 0.008) { const c = at(0.5, y), d = Math.sign(c[0] - before[0]); if (d && d !== last) { turns++; last = d } before = c } return turns >= 4 })()` },
          { id: 'three-shader-sky-stays', label: 'the sky stays as it was', expr: `(() => { ${AT} return at(0.05, 0.97)[2] > at(0.05, 0.97)[0] && at(0.5, 0.6)[0] > 180 })()` },
        ],
      },
      {
        title: 'Boss check: waves',
        text: 'Bring the water to life. Set uTime from the loop and use it in the sine. The sky and the sun must stand still.',
        hint: 'The loop has to hand the time to the shader: the uniform has a `value`, and the timer knows how long it has been running. Then let the time shift what goes into the sine. Which part of the picture may move?',
        snippet: snippet(`// inside the loop:\n// material.uniforms.uTime.value = ?\n`),
        solution: main(EASEL + shader(SKY, SUNSPOT + SEA(' + uTime * 2.0')) + loop('material.uniforms.uTime.value = timer.getElapsed()')),
        tests: [
          { id: 'three-shader-time', label: 'the time reaches the shader', expr: `(() => { const t = material.uniforms.uTime.value; return __until(() => material.uniforms.uTime.value !== t) })()` },
          { id: 'three-shader-waves', label: 'the water moves', expr: `(() => { ${AT} let moved = 0; for (let y = 0.04; y < 0.32; y += 0.02) if (far(at(0.5, y, 0), at(0.5, y, 0.7)) > 12) moved++; return moved >= 4 })()` },
          { id: 'three-shader-still', label: 'the sky and the sun stand still', expr: `(() => { ${AT} return [[0.05, 0.9], [0.5, 0.6], [0.9, 0.5]].every(([x, y]) => far(at(x, y, 0), at(x, y, 0.7)) < 4) })()` },
        ],
      },
    ],
  },
]
