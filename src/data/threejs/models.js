// Three.js lessons: loading, animating and preparing models, own geometry, and text.
import { html, STAGE, stageWith, LIGHTS } from './stage.js'
import { robotHtml } from './robot.js'

const GLTF = "import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'"

export const loadingModels = {
  id: 'loading-models',
  title: 'Load a real 3D model',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Nobody builds a sneaker out of spheres and boxes. Artists make it in a program such as Blender and hand you a file. For the web that file should be glTF: it is small, loads fast, and carries the shapes, materials, textures and animations together.' },
    { t: 'list', items: [
      '.glb is everything in one file. Use this one',
      '.gltf is a text file with its textures and data next to it. Handy when you want to look inside',
      '.obj, .fbx and .blend are for exchanging work between programs. Convert them to .glb first',
    ]},
    { t: 'code', lang: 'js', code: `import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const loader = new GLTFLoader()
const gltf = await loader.loadAsync('/models/robot.glb')
const robot = gltf.scene
scene.add(robot)`, explain: [
      "'/models/robot.glb' — with Vite, put the file in public/models",
      'await … loadAsync — wait for the download; it throws when the file is missing, so use try and catch',
      'gltf.scene — a Group with all the parts; gltf.animations holds its movements',
    ]},
    { t: 'h', text: 'Look inside' },
    { t: 'p', text: 'A model is a tree of objects with names. Print it once and you know what you can work with.' },
    { t: 'code', lang: 'js', code: `robot.traverse((part) => {
  console.log(part.type, part.name)
  if (part.isMesh) {
    part.castShadow = true
    part.receiveShadow = true
  }
})

const head = robot.getObjectByName('Head')
head.rotation.y = 0.5`, explain: [
      'traverse(fn) — runs fn for the object itself and everything inside it',
      'part.isMesh — only meshes have a material and can cast a shadow',
      "getObjectByName('Head') — the names come from the artist, so ask them for good ones",
    ]},
    { t: 'h', text: 'Too big, too small, off centre' },
    { t: 'p', text: 'Models come in every size. Bring each one to a known height and stand it on the floor, and the rest of your scene can rely on it.' },
    { t: 'code', lang: 'js', code: `function standOnFloor(model, height) {
  const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3())
  model.scale.multiplyScalar(height / size.y)

  const box = new THREE.Box3().setFromObject(model)      // measure again after scaling
  const center = box.getCenter(new THREE.Vector3())
  model.position.x -= center.x
  model.position.z -= center.z
  model.position.y -= box.min.y
}` },
    { t: 'h', text: 'Change a colour' },
    { t: 'p', text: 'Materials have names too, and several parts often share one. That is useful: change the paint once and the whole car follows. If only one part should change, clone the material first.' },
    { t: 'code', lang: 'js', code: `robot.traverse((part) => {
  if (part.isMesh && part.material.name === 'Paint') part.material.color.set('royalblue')
})` },
    { t: 'tip', text: 'Free models: Poly Haven, Kenney and Quaternius need no credit. Sketchfab has many more, but read the licence of each one. "CC BY" means you must name the author, and "NC" means you may not use it in anything that earns money.' },
  ],
  exercise: {
    task: 'Load the robot from ROBOT_URL into a variable called robot and add it to the scene. Scale it to a height of exactly 3 units, standing on the floor. Paint the material called Paint royalblue, and turn the Head by 0.5 around y.',
    hint: 'Log part.name inside traverse to see what is in there. Measure with Box3, scale by 3 / height, then measure again before you move it.',
    mode: 'module', html: robotHtml,
    starter: `${stageWith(GLTF)}${LIGHTS}
scene.add(new THREE.GridHelper(10, 10))
camera.position.set(3, 3, 5)
camera.lookAt(0, 1.4, 0)

const loader = new GLTFLoader()
const gltf = await loader.loadAsync(ROBOT_URL)
const robot = gltf.scene
// add it, look inside, then size it, paint it and turn its head

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
    tests: [
      { id: 'loading-models-1', label: 'the robot is in the scene', expr: `__until(() => { try { return robot.parent === scene } catch { return false } })` },
      { id: 'loading-models-2', label: 'it is 3 units tall and stands on the floor', expr: `(() => { const b = new THREE.Box3().setFromObject(robot); return Math.abs(b.max.y - b.min.y - 3) < 0.05 && Math.abs(b.min.y) < 0.02 })()` },
      { id: 'loading-models-3', label: 'the paint is royalblue, and nothing else is', expr: `(() => { const want = new THREE.Color('royalblue').getHex(); let ok = true, seen = 0; robot.traverse(p => { if (!p.isMesh) return; const is = p.material.color.getHex() === want; if (p.material.name === 'Paint') { seen++; ok &&= is } else ok &&= !is }); return ok && seen > 0 })()` },
      { id: 'loading-models-4', label: 'the head is turned', expr: `Math.abs(robot.getObjectByName('Head').rotation.y - 0.5) < 0.01` },
    ],
    solution: `${stageWith(GLTF)}${LIGHTS}
scene.add(new THREE.GridHelper(10, 10))
camera.position.set(3, 3, 5)
camera.lookAt(0, 1.4, 0)

const loader = new GLTFLoader()
const gltf = await loader.loadAsync(ROBOT_URL)
const robot = gltf.scene
scene.add(robot)

robot.traverse((part) => {
  console.log(part.type, part.name)
  if (part.isMesh && part.material.name === 'Paint') part.material.color.set('royalblue')
})

const height = new THREE.Box3().setFromObject(robot).getSize(new THREE.Vector3()).y
robot.scale.multiplyScalar(3 / height)
robot.position.y -= new THREE.Box3().setFromObject(robot).min.y

robot.getObjectByName('Head').rotation.y = 0.5

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
  },
}

export const loadingScreen = {
  id: 'loading-screen',
  title: 'Loading screens & failed downloads',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'A 5 MB model takes 8 seconds on slow mobile data. An empty box for 8 seconds looks broken, and people leave. Show that something is happening, and have an answer for when it fails.' },
    { t: 'h', text: 'One manager for everything' },
    { t: 'p', text: 'A scene often loads a model, an HDR file and a few textures. Give all loaders the same LoadingManager and it keeps count for you.' },
    { t: 'code', lang: 'js', code: `const manager = new THREE.LoadingManager()
const bar = document.querySelector('#progress')

manager.onProgress = (url, loaded, total) => {
  bar.value = loaded / total
}
manager.onLoad = () => {
  document.querySelector('#loading').hidden = true
}
manager.onError = (url) => {
  console.error('Could not load', url)
}

const gltfLoader = new GLTFLoader(manager)
const textureLoader = new THREE.TextureLoader(manager)`, explain: [
      'onProgress(url, loaded, total) — runs after each file; it counts files, not bytes',
      'onLoad — runs when the list is empty, even if some of the files failed',
      'onError(url) — runs once for each file that failed',
      'new GLTFLoader(manager) — the loader reports to this manager',
    ]},
    { t: 'h', text: 'Progress of one big file' },
    { t: 'code', lang: 'js', code: `const gltf = await gltfLoader.loadAsync('/models/shoe.glb', (event) => {
  if (event.lengthComputable) bar.value = event.loaded / event.total
})` },
    { t: 'p', text: 'Some servers compress files on the way and cannot say how big they are. lengthComputable is false then. Show a spinner instead of a bar that never moves.' },
    { t: 'h', text: 'When it fails' },
    { t: 'code', lang: 'js', code: `async function showModel() {
  message.textContent = 'Loading the model…'
  retry.hidden = true
  try {
    const gltf = await loader.loadAsync(url)
    scene.add(gltf.scene)
    message.textContent = ''
  } catch (error) {
    console.error(error)
    message.textContent = 'The 3D model could not be loaded.'
    retry.hidden = false
  }
}
retry.addEventListener('click', showModel)` },
    { t: 'p', text: 'Say what happened in plain words and offer a button to try again. Put the technical details in the console, where you can find them.' },
    { t: 'h', text: 'Good manners' },
    { t: 'list', items: [
      'Show a picture of the product while the model loads. The page then looks finished at once, and the 3D version takes over quietly',
      'Give the message role="status", so that screen readers announce it',
      'Keep the space reserved, so the page does not jump when the canvas arrives',
      'Load the model only when it scrolls near the screen, if it is far down the page',
    ]},
    { t: 'tip', text: 'Test it: DevTools, Network tab, and choose "Slow 4G" and "Disable cache". You will see your site the way a stranger on a train sees it.' },
  ],
  exercise: {
    task: 'Write showModel(url). While it loads, the message says "Loading…". When it worked, the model is in the scene and the message is empty. When it failed, the message says "Could not load the model." and the retry button appears. Pressing retry loads the real robot.',
    hint: 'Set the message and hide the button first, then use try and catch around loadAsync.',
    mode: 'module',
    html: robotHtml.replace('</style>', `
  #ui { position: fixed; top: 12px; left: 12px; color: white; font-family: sans-serif }</style>`) + `
<div id="ui"><p id="message" role="status"></p><button id="retry" hidden>Try again</button></div>`,
    starter: `${stageWith(GLTF)}${LIGHTS}
camera.position.set(2, 2.5, 5)
camera.lookAt(0, 1.2, 0)
renderer.setAnimationLoop(() => renderer.render(scene, camera))

const message = document.querySelector('#message')
const retry = document.querySelector('#retry')
const loader = new GLTFLoader()

async function showModel(url) {
  // loading, then success or failure
}

retry.addEventListener('click', () => showModel(ROBOT_URL))

showModel('data:text/plain,this-is-not-a-model')`,
    tests: [
      { id: 'loading-screen-1', label: 'a bad file shows the error and the button', expr: `__until(() => message.textContent.trim() === 'Could not load the model.' && !retry.hidden)` },
      { id: 'loading-screen-2', label: 'while loading, the message says so and the button is gone', expr: `(() => { retry.click(); return /^Loading/.test(message.textContent) && retry.hidden })()` },
      { id: 'loading-screen-3', label: 'after a retry the robot is there and the message is empty', expr: `__until(() => !!scene.getObjectByName('Robot') && message.textContent.trim() === '' && retry.hidden)` },
    ],
    solution: `${stageWith(GLTF)}${LIGHTS}
camera.position.set(2, 2.5, 5)
camera.lookAt(0, 1.2, 0)
renderer.setAnimationLoop(() => renderer.render(scene, camera))

const message = document.querySelector('#message')
const retry = document.querySelector('#retry')
const loader = new GLTFLoader()

async function showModel(url) {
  message.textContent = 'Loading…'
  retry.hidden = true
  try {
    const gltf = await loader.loadAsync(url)
    scene.add(gltf.scene)
    message.textContent = ''
  } catch {
    message.textContent = 'Could not load the model.'
    retry.hidden = false
  }
}

retry.addEventListener('click', () => showModel(ROBOT_URL))

showModel('data:text/plain,this-is-not-a-model')`,
  },
}

export const modelAnimation = {
  id: 'model-animation',
  title: 'Play the animations of a model',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'A character model usually brings its movements along: idle, walk, run, wave. Each one is called a clip. You do not animate the legs yourself, you press play.' },
    { t: 'code', lang: 'js', code: `const mixer = new THREE.AnimationMixer(robot)
console.log(gltf.animations.map((clip) => clip.name))   // ['Idle', 'Wave']

const clip = THREE.AnimationClip.findByName(gltf.animations, 'Idle')
const idle = mixer.clipAction(clip)
idle.play()

// in the loop
mixer.update(delta)`, explain: [
      'AnimationMixer(robot) — the player for this one model; every character needs its own',
      'gltf.animations — the clips; they sit next to the scene, not inside it',
      'clipAction(clip) — a play button for that clip on this model',
      'mixer.update(delta) — moves the bones forward in time; forget it and nothing moves',
    ]},
    { t: 'h', text: 'From one movement to the next' },
    { t: 'p', text: 'Stopping one clip and starting another makes the character snap. Fade between them instead. For a fraction of a second both play, and the mixer blends them.' },
    { t: 'code', lang: 'js', code: `let current = idle

function switchTo(next, seconds = 0.3) {
  if (next === current) return
  next.reset().play()
  current.crossFadeTo(next, seconds)
  current = next
}`, explain: [
      'next.reset() — start from the beginning at full strength, even if it was faded out before',
      'crossFadeTo — the old one goes to 0 while the new one goes to 1',
    ]},
    { t: 'h', text: 'Play once' },
    { t: 'code', lang: 'js', code: `wave.setLoop(THREE.LoopOnce)
wave.clampWhenFinished = true     // hold the last pose

mixer.addEventListener('finished', () => switchTo(idle))` },
    { t: 'p', text: 'A wave or a jump should happen once and then return to idle. clampWhenFinished stops the character from jumping back to its first pose for a moment before the fade begins.' },
    { t: 'h', text: 'Speed' },
    { t: 'p', text: 'action.timeScale = 1.5 plays faster, and -1 plays backwards. Match the speed of the walk clip to the speed of the character over the floor. If they differ, the feet slide, and everyone notices.' },
    { t: 'tip', text: 'Two copies of one animated character need SkeletonUtils.clone(robot) from the addons. A plain clone() shares the skeleton, and one of them stays frozen or collapses.' },
  ],
  exercise: {
    task: 'Play the Idle clip in a loop. When the button is pressed, fade to Wave, play it once, and fade back to Idle when it has finished. Keep the action that is active in the variable current.',
    hint: 'Set LoopOnce and clampWhenFinished on wave. Listen for "finished" on the mixer. And do not forget mixer.update in the loop.',
    mode: 'module',
    html: robotHtml + '\n<button id="wave" style="position: fixed; top: 12px; left: 12px">Wave!</button>',
    starter: `${stageWith(GLTF)}${LIGHTS}
camera.position.set(1, 2, 5)
camera.lookAt(0, 1.2, 0)

const gltf = await new GLTFLoader().loadAsync(ROBOT_URL)
const robot = gltf.scene
scene.add(robot)

const mixer = new THREE.AnimationMixer(robot)
const idle = mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, 'Idle'))
const wave = mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, 'Wave'))
let current = idle

function switchTo(next) {
  // fade from current to next
}

document.querySelector('#wave').addEventListener('click', () => switchTo(wave))

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'model-animation-1', label: 'Idle plays at the start', expr: `(async () => { await __until(() => { try { return !!mixer && !!timer } catch { return false } }); const t = mixer.time; return current === idle && idle.isRunning() && await __until(() => mixer.time > t) })()` },
      { id: 'model-animation-2', label: 'the button starts Wave, and the arm goes up', expr: `(async () => { document.querySelector('#wave').click(); const active = current === wave && wave.isRunning(); return active && await __until(() => Math.abs(robot.getObjectByName('ArmRight').rotation.z) > 1.5) })()` },
      { id: 'model-animation-3', label: 'Wave plays only once', expr: `wave.loop === THREE.LoopOnce` },
      { id: 'model-animation-4', label: 'then the robot goes back to Idle', expr: `__until(() => current === idle && idle.isRunning() && Math.abs(robot.getObjectByName('ArmRight').rotation.z) < 0.6, 5000)` },
    ],
    solution: `${stageWith(GLTF)}${LIGHTS}
camera.position.set(1, 2, 5)
camera.lookAt(0, 1.2, 0)

const gltf = await new GLTFLoader().loadAsync(ROBOT_URL)
const robot = gltf.scene
scene.add(robot)

const mixer = new THREE.AnimationMixer(robot)
const idle = mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, 'Idle'))
const wave = mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, 'Wave'))
wave.setLoop(THREE.LoopOnce)
wave.clampWhenFinished = true

let current = idle
idle.play()

function switchTo(next) {
  if (next === current) return
  next.reset().play()
  current.crossFadeTo(next, 0.3)
  current = next
}

document.querySelector('#wave').addEventListener('click', () => switchTo(wave))
mixer.addEventListener('finished', () => switchTo(idle))

const timer = new THREE.Timer()
timer.connect(document)
renderer.setAnimationLoop((ms) => {
  timer.update(ms)
  mixer.update(timer.getDelta())
  renderer.render(scene, camera)
})`,
  },
}

export const preparingModels = {
  id: 'preparing-models',
  title: 'Make a model ready for the web',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'A model straight from an artist or a download site is often 50 MB. The same model can usually be 2 MB with no difference anyone can see. This is one of the most useful skills in web 3D, and few people have it.' },
    { t: 'h', text: 'What makes a model heavy?' },
    { t: 'list', items: [
      'Textures, nearly always. Eight pictures of 4096 pixels are the usual culprit',
      'Too many triangles. A product on a page looks fine with 50,000 to 100,000',
      'Too many separate parts. Each part with its own material is one more job for the graphics card',
      'Things nobody sees: screws inside a closed box, hidden layers, unused animations',
    ]},
    { t: 'h', text: 'Look before you fix' },
    { t: 'code', lang: 'bash', code: `npx @gltf-transform/cli inspect chair.glb` },
    { t: 'p', text: 'It prints a table with every mesh, its triangles, and every texture with its size. Start with the largest number.' },
    { t: 'h', text: 'One command does most of it' },
    { t: 'code', lang: 'bash', code: `npx @gltf-transform/cli optimize chair.glb chair-small.glb \\
  --texture-size 1024 \\
  --texture-compress webp \\
  --compress meshopt`, explain: [
      '--texture-size 1024 — makes larger pictures smaller; try 2048 if you can zoom in close',
      '--texture-compress webp — a smaller picture format that every modern browser reads',
      '--compress meshopt — packs the triangles; the loader needs a small decoder for it',
    ]},
    { t: 'code', lang: 'js', code: `import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const loader = new GLTFLoader()
loader.setMeshoptDecoder(MeshoptDecoder)` },
    { t: 'p', text: 'The command also joins materials that look alike. If your code looks for a material by name, to change its colour for example, add --palette false and check that the names are still there.' },
    { t: 'p', text: 'You will also meet Draco, an older way to pack triangles. It makes slightly smaller files but takes longer to unpack, and needs its decoder files copied to your public folder. Choose one, not both.' },
    { t: 'h', text: 'Small file, large memory' },
    { t: 'p', text: 'A WebP picture is small on the way, but the graphics card needs it unpacked. A phone with ten 4K textures runs out of memory and closes the tab. KTX2 textures stay packed even on the graphics card. Use them when a scene has many large pictures.' },
    { t: 'h', text: 'Exporting from Blender' },
    { t: 'list', items: [
      'Apply all transforms (Ctrl+A) first, or the size and rotation arrive wrong',
      'Give objects and materials clear names: "Shade", not "Cube.017". Your code will look for them',
      'Use the Principled BSDF material with plain pictures. Procedural Blender textures do not travel, so bake them into pictures',
      'File, Export, glTF 2.0, format glTF Binary (.glb), and tick "Selected Objects" to leave out cameras and lamps',
    ]},
    { t: 'h', text: 'A budget to aim for' },
    { t: 'list', items: [
      'One product on a page: under 3 MB, under 100,000 triangles, 1K or 2K textures',
      'A whole scene that should run on phones: under 10 MB and under 300,000 triangles',
      'Fewer than about 100 draw calls. The performance lesson shows how to count them',
    ]},
    { t: 'tip', text: 'Drag any .glb onto gltf-viewer.donmccurdy.com to check it. If it looks wrong there as well, the problem is the file and not your code.' },
  ],
  exercise: {
    task: 'On your computer: download a free .glb model of at least 5 MB. Inspect it, write down its size, its triangles and its largest texture, then optimize it. Load both versions in your project and compare them side by side. Can you see a difference?',
    hint: 'If the result looks worse, optimize again with --texture-size 2048 and compare once more.',
    solution: `# before
npx @gltf-transform/cli inspect model.glb

# after
npx @gltf-transform/cli optimize model.glb model-small.glb --texture-size 1024 --texture-compress webp --compress meshopt
npx @gltf-transform/cli inspect model-small.glb

# a good note for your README:
# | version   | file    | triangles | largest texture |
# | original  | 38 MB   | 412,000   | 4096 x 4096     |
# | optimized | 1.9 MB  | 96,000    | 1024 x 1024     |`,
  },
}

export const customGeometry = {
  id: 'custom-geometry',
  title: 'Build your own shapes',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Every shape is a list of points and the triangles between them. Once you can write that list yourself, you can draw terrain, charts, ribbons and anything else that does not come in the box.' },
    { t: 'h', text: 'One square, by hand' },
    { t: 'code', lang: 'js', code: `const geometry = new THREE.BufferGeometry()

geometry.setAttribute('position', new THREE.Float32BufferAttribute([
  -1, -1, 0,    // point 0, bottom left
   1, -1, 0,    // point 1, bottom right
   1,  1, 0,    // point 2, top right
  -1,  1, 0,    // point 3, top left
], 3))

geometry.setIndex([0, 1, 2,   0, 2, 3])
geometry.computeVertexNormals()`, explain: [
      "'position' — the attribute that every geometry must have",
      '…, 3 — three numbers belong together: x, y and z',
      'setIndex — two triangles, each made from three point numbers; points 0 and 2 are used twice',
      '0, 1, 2 — counterclockwise as seen from the front; the other way round, you look at the back and see nothing',
      'computeVertexNormals() — works out which way each point faces, so that light can work',
    ]},
    { t: 'h', text: 'Bend a shape that exists' },
    { t: 'p', text: 'Often it is easier to start with a finished shape and move its points. A plane with many segments becomes a landscape.' },
    { t: 'code', lang: 'js', code: `const land = new THREE.PlaneGeometry(20, 20, 100, 100)
land.rotateX(-Math.PI / 2)

const points = land.attributes.position
for (let i = 0; i < points.count; i++) {
  const x = points.getX(i)
  const z = points.getZ(i)
  points.setY(i, Math.sin(x * 0.6) * Math.cos(z * 0.5) * 1.2)
}
points.needsUpdate = true
land.computeVertexNormals()`, explain: [
      '100, 100 — segments; a plane with only one has just four points to move',
      'land.rotateX(…) — turns the points themselves, not the mesh, so y is up from here on',
      'needsUpdate = true — sends the new numbers to the graphics card; needed after the first render',
      'computeVertexNormals() again — the slopes changed, so the light has to change',
    ]},
    { t: 'h', text: 'From a flat drawing' },
    { t: 'code', lang: 'js', code: `const heart = new THREE.Shape()
heart.moveTo(0, -1)
heart.bezierCurveTo(-1.6, 0, -1, 1.2, 0, 0.5)
heart.bezierCurveTo(1, 1.2, 1.6, 0, 0, -1)

const solid = new THREE.ExtrudeGeometry(heart, { depth: 0.3, bevelSize: 0.05, bevelThickness: 0.05 })

// spin a profile around the y axis: vases, glasses, chess pieces
const profile = [[0, 0], [0.6, 0], [0.8, 0.6], [0.3, 1.4], [0.5, 1.8]]
const vase = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 48)

// follow a curve: cables, roads, roller coasters
const path = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-3, 0, 0), new THREE.Vector3(-1, 2, 1), new THREE.Vector3(1, -1, 0), new THREE.Vector3(3, 1, 0),
])
const cable = new THREE.TubeGeometry(path, 100, 0.08, 12)` },
    { t: 'p', text: 'SVGLoader reads an .svg file and gives you shapes to extrude. A company logo becomes a 3D logo in ten lines.' },
    { t: 'tip', text: 'A dark patch on your own geometry means a triangle is listed clockwise or the normals are missing. MeshNormalMaterial shows it at once.' },
  ],
  exercise: {
    task: 'Turn this flat sheet into hills. Move every point up or down with a wave that uses both x and z, so the heights differ by at least 1 unit, and compute the normals again.',
    hint: 'Loop over points.count and use points.setY(i, …). The sheet is already turned, so y is up.',
    mode: 'module', html,
    starter: `${STAGE}${LIGHTS}
camera.position.set(0, 5, 9)
camera.lookAt(0, 0, 0)

const land = new THREE.PlaneGeometry(12, 12, 60, 60)
land.rotateX(-Math.PI / 2)

const points = land.attributes.position
// move every point

const hills = new THREE.Mesh(land, new THREE.MeshStandardMaterial({ color: '#4ade80', flatShading: false }))
scene.add(hills)

renderer.render(scene, camera)`,
    tests: [
      { id: 'custom-geometry-1', label: 'the heights differ by at least 1 unit', expr: `(() => { const ys = Array.from({ length: points.count }, (_, i) => points.getY(i)); return Math.max(...ys) - Math.min(...ys) >= 1 })()` },
      { id: 'custom-geometry-2', label: 'the height changes along x and along z', expr: `(() => { const at = i => points.getY(i); const row = Array.from({ length: 61 }, (_, i) => at(30 * 61 + i)), col = Array.from({ length: 61 }, (_, i) => at(i * 61 + 25)); const span = a => Math.max(...a) - Math.min(...a); return span(row) > 0.2 && span(col) > 0.2 })()` },
      { id: 'custom-geometry-3', label: 'the light follows the slopes', expr: `(() => { const n = land.attributes.normal; let tilted = 0; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0.98) tilted++; return tilted > n.count * 0.1 })()` },
    ],
    solution: `${STAGE}${LIGHTS}
camera.position.set(0, 5, 9)
camera.lookAt(0, 0, 0)

const land = new THREE.PlaneGeometry(12, 12, 60, 60)
land.rotateX(-Math.PI / 2)

const points = land.attributes.position
for (let i = 0; i < points.count; i++) {
  const x = points.getX(i)
  const z = points.getZ(i)
  points.setY(i, Math.sin(x * 0.9) * Math.cos(z * 0.7))
}
points.needsUpdate = true
land.computeVertexNormals()

const hills = new THREE.Mesh(land, new THREE.MeshStandardMaterial({ color: '#4ade80', flatShading: false }))
scene.add(hills)

renderer.render(scene, camera)`,
  },
}

const LABELS = "import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'"

export const textLabels = {
  id: 'text-labels',
  title: 'Text & labels in 3D',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'Sooner or later you want a name above a planet or a price next to a button on your product. There are three ways to do it, and the easiest one is usually right.' },
    { t: 'h', text: '1. Real HTML that follows an object' },
    { t: 'code', lang: 'js', code: `import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'

const labels = new CSS2DRenderer()
labels.setSize(innerWidth, innerHeight)
Object.assign(labels.domElement.style, { position: 'absolute', top: 0, pointerEvents: 'none' })
document.body.append(labels.domElement)

const text = document.createElement('div')
text.className = 'label'
text.textContent = 'Earth'

const label = new CSS2DObject(text)
label.position.set(0, 1.2, 0)    // above its parent
earth.add(label)

// in the loop, after renderer.render
labels.render(scene, camera)`, explain: [
      'CSS2DRenderer — a second renderer that places HTML elements instead of painting pixels',
      'pointerEvents: none — lets drags and clicks pass through to the canvas below',
      'new CSS2DObject(text) — wraps an HTML element so it can sit in the scene like a mesh',
      'earth.add(label) — moves along with the earth, for free',
      'labels.render — has to run every frame too, and needs setSize on a resize',
    ]},
    { t: 'p', text: 'The text is always sharp, always faces the visitor, can be styled with CSS, and screen readers can read it. It has one weakness: it is painted on top of everything, so a label does not hide behind a wall. Use this for names, prices and hotspots.' },
    { t: 'h', text: '2. A picture of text' },
    { t: 'code', lang: 'js', code: `const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTexture }))
sprite.scale.set(2, 1, 1)` },
    { t: 'p', text: 'Paint the words on a canvas as in the textures lesson. A Sprite is a flat picture that always turns to the camera. It hides behind other objects like it should, but it gets blurry close up. Use it for damage numbers in games, or for hundreds of labels.' },
    { t: 'h', text: '3. Solid letters' },
    { t: 'code', lang: 'js', code: `import { TTFLoader } from 'three/addons/loaders/TTFLoader.js'
import { Font } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'

const font = new Font(await new TTFLoader().loadAsync('/fonts/Outfit-Bold.ttf'))
const letters = new TextGeometry('HELLO', { font, size: 1, depth: 0.2, curveSegments: 6 })
letters.center()` },
    { t: 'p', text: 'These are real shapes that catch light and throw shadows. Every letter costs hundreds of triangles, so use it for a title and never for a paragraph.' },
    { t: 'h', text: 'Hotspots on a product' },
    { t: 'p', text: 'Put a real button in a CSS2DObject and you have a clickable spot that works with the keyboard as well. Give that one element pointer-events: auto. It is less work than raycasting, and more people can use it.' },
    { t: 'code', lang: 'js', code: `const button = document.createElement('button')
button.textContent = '+'
button.ariaLabel = 'About the lens'
button.style.pointerEvents = 'auto'
button.addEventListener('click', () => showDetails('lens'))

const spot = new CSS2DObject(button)
spot.position.set(0.4, 0.2, 0.5)
model.add(spot)` },
    { t: 'tip', text: 'Never put important information only inside the canvas. If it matters, it belongs in the HTML of the page too.' },
  ],
  exercise: {
    task: 'Give each planet a label with its name that follows it, 1 unit above its middle. Use the CSS2DRenderer, draw the labels every frame, and let clicks pass through them.',
    hint: 'Make a div with the name for each planet, wrap it in a CSS2DObject, set its y to 1 and add it to the planet. Then call labels.render(scene, camera) in the loop.',
    mode: 'module',
    html: `<style>
  body { margin: 0; overflow: hidden }
  .label { color: white; font: 600 14px sans-serif }
</style>`,
    starter: `${stageWith(LABELS)}
camera.position.z = 8

const planets = [['Mars', '#ef4444', -3], ['Earth', '#3b82f6', 0], ['Venus', '#fbbf24', 3]].map(([name, color, x]) => {
  const planet = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 32), new THREE.MeshBasicMaterial({ color }))
  planet.name = name
  planet.position.x = x
  scene.add(planet)
  return planet
})

const labels = new CSS2DRenderer()
// size it, place it over the canvas and add it to the page

// one label per planet

renderer.setAnimationLoop((ms) => {
  planets.forEach((planet, i) => { planet.position.y = Math.sin(ms / 1000 + i) })
  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'text-labels-1', label: 'the three names are on the page', expr: `__until(() => ['Mars', 'Earth', 'Venus'].every(n => labels.domElement.isConnected && labels.domElement.textContent.includes(n)))` },
      { id: 'text-labels-2', label: 'each label belongs to its planet, 1 above it', expr: `planets.every(p => p.children.some(c => c.isCSS2DObject && c.element.textContent.trim() === p.name && Math.abs(c.position.y - 1) < 0.001))` },
      { id: 'text-labels-3', label: 'the labels follow the planets', expr: `(async () => { const y = () => planets[1].children[0].element.getBoundingClientRect().top; const a = y(); return __until(() => Math.abs(y() - a) > 1) })()` },
      { id: 'text-labels-4', label: 'clicks reach the canvas below', expr: `getComputedStyle(labels.domElement).pointerEvents === 'none' && document.elementFromPoint(innerWidth / 2, innerHeight / 2) === renderer.domElement` },
    ],
    solution: `${stageWith(LABELS)}
camera.position.z = 8

const planets = [['Mars', '#ef4444', -3], ['Earth', '#3b82f6', 0], ['Venus', '#fbbf24', 3]].map(([name, color, x]) => {
  const planet = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 32), new THREE.MeshBasicMaterial({ color }))
  planet.name = name
  planet.position.x = x
  scene.add(planet)
  return planet
})

const labels = new CSS2DRenderer()
labels.setSize(innerWidth, innerHeight)
Object.assign(labels.domElement.style, { position: 'absolute', top: 0, pointerEvents: 'none' })
document.body.append(labels.domElement)

for (const planet of planets) {
  const text = document.createElement('div')
  text.className = 'label'
  text.textContent = planet.name
  const label = new CSS2DObject(text)
  label.position.y = 1
  planet.add(label)
}

renderer.setAnimationLoop((ms) => {
  planets.forEach((planet, i) => { planet.position.y = Math.sin(ms / 1000 + i) })
  renderer.render(scene, camera)
  labels.render(scene, camera)
})`,
  },
}
