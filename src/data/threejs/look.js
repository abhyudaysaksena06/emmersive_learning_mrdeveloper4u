// Three.js lessons: cameras, light, materials, textures, reflections and shadows.
import { html, STAGE, stageWith, LIGHTS } from './stage.js'

const ROOM = "import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'"

export const cameras = {
  id: 'cameras-field-of-view',
  title: 'Cameras & framing',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'The camera decides how your scene feels. The same shoe can look like a cheap toy or an expensive product, only because of the lens.' },
    { t: 'h', text: 'Field of view' },
    { t: 'p', text: 'The first number of a PerspectiveCamera is the field of view: how many degrees it sees from top to bottom. A wide view (75 and up) pulls you into the scene and bends things near the edge. A narrow view (20 to 35) looks calm and flat, like a photo taken from far away with a zoom lens.' },
    { t: 'list', items: [
      '25 to 35 for products and portraits, with the camera further back',
      '45 to 60 for most scenes',
      '70 to 90 for games where you look through the eyes of a character',
    ]},
    { t: 'demo', title: 'field of view', text: 'The camera steps back as the view gets narrower, so the front cube stays the same size. Watch what happens to the ones behind it.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0b0d14')
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200)
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

for (let i = 0; i < 6; i++) {
  const cube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshNormalMaterial())
  cube.position.set(i % 2 ? 1.1 : -1.1, 0, -i * 2)
  scene.add(cube)
}
const grid = new THREE.GridHelper(40, 40, '#555', '#2a2a2a')
grid.position.y = -0.5
scene.add(grid)

const settings = { fov: 50 }
function update() {
  camera.fov = settings.fov
  const distance = 2.2 / Math.tan(THREE.MathUtils.degToRad(settings.fov / 2))
  camera.position.set(0, distance * 0.15, distance)
  camera.lookAt(0, 0, 0)
  camera.updateProjectionMatrix()
}
update()
new GUI({ title: 'camera' }).add(settings, 'fov', 10, 110, 1).onChange(update)
renderer.setAnimationLoop(() => renderer.render(scene, camera))` },
    { t: 'h', text: 'Near and far' },
    { t: 'p', text: 'Only things between near and far are drawn. Keep the range as tight as your scene allows. If near is tiny and far is huge, the graphics card runs out of precision and two surfaces close to each other start to flicker. That is called z-fighting. Raising near from 0.001 to 0.1 usually cures it.' },
    { t: 'h', text: 'No perspective: the orthographic camera' },
    { t: 'p', text: 'An OrthographicCamera draws far things as large as near ones. It suits floor plans, charts, 2D games and that neat isometric look of many mobile games.' },
    { t: 'code', lang: 'js', code: `const height = 10                              // how many units fit from top to bottom
const width = height * (innerWidth / innerHeight)

const camera = new THREE.OrthographicCamera(
  -width / 2, width / 2, height / 2, -height / 2, 0.1, 100
)
camera.position.set(10, 10, 10)                // the classic isometric corner
camera.lookAt(0, 0, 0)`, explain: [
      'left, right, top, bottom — the edges of the box that the camera sees',
      'width follows the aspect — or your squares turn into rectangles',
      'position (10, 10, 10) — equal on all three axes gives the isometric angle',
    ]},
    { t: 'h', text: 'Frame an object of any size' },
    { t: 'p', text: 'You often do not know how big a model is. Measure it, then use a little trigonometry to find how far away the camera has to stand.' },
    { t: 'code', lang: 'js', code: `function frame(object, camera, margin = 1.2) {
  const box = new THREE.Box3().setFromObject(object)
  const center = box.getCenter(new THREE.Vector3())
  const radius = box.getSize(new THREE.Vector3()).length() / 2

  const half = THREE.MathUtils.degToRad(camera.fov / 2)
  const distance = (radius * margin) / Math.sin(half)
  camera.position.copy(center).add(new THREE.Vector3(0, 0, distance))
  camera.lookAt(center)
}`, explain: [
      'getSize(…).length() / 2 — the radius of a ball that wraps the whole object',
      'radius / sin(half the view) — the distance at which that ball just fits',
      'margin — a bit of air around it',
    ]},
    { t: 'tip', text: 'On a tall phone the width is the tight side, not the height. Divide the distance by camera.aspect when the aspect is below 1.' },
  ],
  exercise: {
    task: 'Someone gives you a statue of unknown size, far away from the origin. Write frame(object) so the camera looks at its centre from the front, along z, and all of it fits in view.',
    hint: 'Use Box3 to get the centre and the size. The distance is radius / Math.sin(half the field of view), plus some margin.',
    mode: 'module', html,
    starter: `${STAGE}
const statue = new THREE.Group()
for (let i = 0; i < 5; i++) {
  const part = new THREE.Mesh(new THREE.BoxGeometry(8 - i, 6, 8 - i), new THREE.MeshNormalMaterial())
  part.position.y = i * 6
  part.rotation.y = i * 0.4
  statue.add(part)
}
statue.position.set(40, -10, -20)
scene.add(statue)

function frame(object) {
  // measure the object, then place and aim the camera
}
frame(statue)

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
    tests: [
      { id: 'cameras-field-of-view-1', label: 'the camera looks at the middle of the statue', expr: `(() => { camera.updateMatrixWorld(); const c = new THREE.Box3().setFromObject(statue).getCenter(new THREE.Vector3()).project(camera); return Math.abs(c.x) < 0.05 && Math.abs(c.y) < 0.05 && c.z < 1 })()` },
      { id: 'cameras-field-of-view-2', label: 'the whole statue fits in view', expr: `(() => { camera.updateMatrixWorld(); const b = new THREE.Box3().setFromObject(statue); return [b.min.x, b.max.x].every(x => [b.min.y, b.max.y].every(y => [b.min.z, b.max.z].every(z => { const v = new THREE.Vector3(x, y, z).project(camera); return Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z < 1 && v.z > -1 }))) })()` },
      { id: 'cameras-field-of-view-3', label: 'it is not tiny either', expr: `(() => { const b = new THREE.Box3().setFromObject(statue), c = b.getCenter(new THREE.Vector3()); const top = c.clone().setY(b.max.y).project(camera), low = c.clone().setY(b.min.y).project(camera); return top.y - low.y > 0.8 })()` },
      { id: 'cameras-field-of-view-4', label: 'it also works for a small object', expr: `(() => { const o = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1)); o.position.set(-3, 2, 1); frame(o); const d = camera.position.distanceTo(o.position); frame(statue); return d > 1 && d < 4 })()` },
    ],
    solution: `${STAGE}
const statue = new THREE.Group()
for (let i = 0; i < 5; i++) {
  const part = new THREE.Mesh(new THREE.BoxGeometry(8 - i, 6, 8 - i), new THREE.MeshNormalMaterial())
  part.position.y = i * 6
  part.rotation.y = i * 0.4
  statue.add(part)
}
statue.position.set(40, -10, -20)
scene.add(statue)

function frame(object) {
  const box = new THREE.Box3().setFromObject(object)
  const center = box.getCenter(new THREE.Vector3())
  const radius = box.getSize(new THREE.Vector3()).length() / 2

  const half = THREE.MathUtils.degToRad(camera.fov / 2)
  const distance = (radius * 1.2) / Math.sin(half)
  camera.position.copy(center).add(new THREE.Vector3(0, 0, distance))
  camera.lookAt(center)
}
frame(statue)

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
  },
}

export const lightsMaterials = {
  id: 'lights-materials',
  title: 'Lights & realistic materials',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Light is what makes 3D look 3D. A sphere without shading is a flat circle. Switch to MeshStandardMaterial, add lights, and the same circle becomes a ball.' },
    { t: 'h', text: 'The lights you will use' },
    { t: 'code', lang: 'js', code: `scene.add(new THREE.AmbientLight('white', 0.4))     // soft fill everywhere

const key = new THREE.DirectionalLight('white', 2.5) // like the sun
key.position.set(5, 5, 5)
scene.add(key)

const accent = new THREE.PointLight('#a78bfa', 30)   // a coloured bulb
accent.position.set(-3, 2, 2)
scene.add(accent)`, explain: [
      'AmbientLight(colour, strength) — the same light from every side; on its own it looks flat',
      'DirectionalLight — parallel rays from one direction; only the direction matters, not the distance',
      'PointLight — shines in all directions and fades with distance, so it needs a much bigger number',
    ]},
    { t: 'list', items: [
      'SpotLight is a cone, like a stage lamp. angle sets how wide it is and penumbra softens its edge',
      'HemisphereLight takes a sky colour and a ground colour. It is a better fill light than ambient for outdoor scenes',
      'RectAreaLight is a glowing panel, like a window or a softbox. It cannot cast shadows',
    ]},
    { t: 'h', text: 'Three lights, one good picture' },
    { t: 'p', text: 'Photographers have used the same setup for a hundred years. The key light is the main one, from the side and above. The fill is weaker and comes from the other side, so the shadows are not black. The rim light stands behind the object and draws a bright edge that lifts it off the background.' },
    { t: 'code', lang: 'js', code: `const key = new THREE.DirectionalLight('#fff4e0', 3)
key.position.set(4, 4, 4)

const fill = new THREE.DirectionalLight('#cfe0ff', 0.8)
fill.position.set(-4, 1, 3)

const rim = new THREE.DirectionalLight('white', 3)
rim.position.set(0, 3, -5)

scene.add(key, fill, rim)` },
    { t: 'h', text: 'Roughness and metalness' },
    { t: 'code', lang: 'js', code: `new THREE.MeshStandardMaterial({
  color: '#56d4dd',
  roughness: 0.2,   // 0 mirror-smooth, 1 chalky
  metalness: 0,     // 0 plastic, wood, skin; 1 metal
  emissive: '#112244', emissiveIntensity: 0.5,  // looks as if it glows
})` },
    { t: 'p', text: 'In the real world a surface is either metal or it is not, so keep metalness at 0 or 1 and use roughness for the character. Polished steel has a metalness of 1 and a roughness of 0.1. Brushed steel has a roughness of 0.5.' },
    { t: 'demo', title: 'roughness and metalness', text: 'Move roughness from 0 to 1 and watch the highlight spread out. Then set metalness to 1: without something around it to reflect, metal looks almost black. A later lesson fixes that.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#141826')
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100)
camera.position.z = 5
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

const material = new THREE.MeshStandardMaterial({ color: '#8b5cf6', roughness: 0.4, metalness: 0 })
const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), material)
scene.add(ball)

const ambient = new THREE.AmbientLight('white', 0.4)
const key = new THREE.DirectionalLight('white', 3)
key.position.set(3, 3, 4)
const rim = new THREE.DirectionalLight('#58a6ff', 3)
rim.position.set(-3, 2, -4)
scene.add(ambient, key, rim)

const gui = new GUI({ title: 'surface and light' })
gui.addColor(material, 'color')
gui.add(material, 'roughness', 0, 1)
gui.add(material, 'metalness', 0, 1)
gui.add(ambient, 'intensity', 0, 3).name('ambient light')
gui.add(key, 'intensity', 0, 6).name('key light')
gui.add(rim, 'intensity', 0, 6).name('rim light')
renderer.setAnimationLoop(() => renderer.render(scene, camera))` },
    { t: 'tip', text: 'Every light makes every pixel more expensive. Three or four is plenty. For anything richer, use an environment map instead of more lights.' },
  ],
  exercise: {
    task: 'Everything is black. Add an ambient light, a DirectionalLight called key in front of the ball and above it, and a DirectionalLight called rim behind it. Then turn the ball into polished metal: metalness 1 and a roughness of 0.3 or less.',
    hint: '"Behind" means a negative z. Do not forget scene.add for each light.',
    mode: 'module', html,
    starter: `${STAGE}
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(1.2, 64, 64),
  new THREE.MeshStandardMaterial({ color: '#cccccc' })
)
scene.add(ball)

// ambient, key and rim lights

// polished metal

renderer.render(scene, camera)`,
    tests: [
      { id: 'lights-materials-1', label: 'the scene has an ambient light', expr: `scene.children.some(c => c.isAmbientLight || c.isHemisphereLight)` },
      { id: 'lights-materials-2', label: 'key shines from the front and above', expr: `key.isDirectionalLight && !!key.parent && key.position.z > 0 && key.position.y > 0` },
      { id: 'lights-materials-3', label: 'rim shines from behind', expr: `rim.isDirectionalLight && !!rim.parent && rim.position.z < 0` },
      { id: 'lights-materials-4', label: 'the ball is polished metal', expr: `ball.material.metalness === 1 && ball.material.roughness <= 0.3` },
    ],
    solution: `${STAGE}
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(1.2, 64, 64),
  new THREE.MeshStandardMaterial({ color: '#cccccc', metalness: 1, roughness: 0.25 })
)
scene.add(ball)

scene.add(new THREE.AmbientLight('white', 0.6))

const key = new THREE.DirectionalLight('#fff4e0', 4)
key.position.set(3, 3, 4)

const rim = new THREE.DirectionalLight('#58a6ff', 4)
rim.position.set(-2, 2, -4)

scene.add(key, rim)

renderer.render(scene, camera)`,
  },
}

export const materialTypes = {
  id: 'glass-toon-transparent',
  title: 'Glass, cartoons & see-through',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'MeshStandardMaterial covers most real surfaces. This lesson is about the rest: car paint, glass, comic books, and anything you can see through.' },
    { t: 'h', text: 'MeshPhysicalMaterial: standard, plus extras' },
    { t: 'code', lang: 'js', code: `const carPaint = new THREE.MeshPhysicalMaterial({
  color: '#b91c1c', metalness: 0.6, roughness: 0.4,
  clearcoat: 1, clearcoatRoughness: 0.05,   // a layer of varnish on top
})

const glass = new THREE.MeshPhysicalMaterial({
  transmission: 1,   // light passes through
  roughness: 0,      // raise it for frosted glass
  thickness: 0.5,    // how much it bends what is behind it
  ior: 1.5,          // 1.5 glass, 1.33 water, 2.4 diamond
})

const velvet = new THREE.MeshPhysicalMaterial({ color: '#4c1d95', roughness: 1, sheen: 1, sheenColor: '#c4b5fd' })` },
    { t: 'p', text: 'Transmission is expensive, because the scene behind the glass has to be painted first and then used as a picture. One vase is fine. A city of glass towers is not.' },
    { t: 'h', text: 'Cartoon shading' },
    { t: 'code', lang: 'js', code: `const steps = new Uint8Array([80, 160, 255])
const gradientMap = new THREE.DataTexture(steps, 3, 1, THREE.RedFormat)
gradientMap.needsUpdate = true

const toon = new THREE.MeshToonMaterial({ color: '#f59e0b', gradientMap })`, explain: [
      '[80, 160, 255] — three brightness levels: shade, middle and light',
      'DataTexture(…, 3, 1, …) — a picture of 3 × 1 pixels, made from those numbers',
      'needsUpdate = true — send it to the graphics card',
      'MeshToonMaterial — picks one of the three levels instead of blending smoothly',
    ]},
    { t: 'h', text: 'Transparency' },
    { t: 'code', lang: 'js', code: `material.transparent = true
material.opacity = 0.4` },
    { t: 'p', text: 'You need both lines: opacity does nothing until transparent is true. See-through objects are drawn last, from back to front, and sorted by their centres. When two of them overlap in a complicated way the order can be wrong, and one disappears inside the other. Setting depthWrite to false on the see-through material often fixes it.' },
    { t: 'p', text: 'For leaves and fences use alphaTest: 0.5 with a texture instead. Each pixel is then either fully there or not at all, so there is nothing to sort.' },
    { t: 'h', text: 'Small switches worth knowing' },
    { t: 'list', items: [
      'side: THREE.DoubleSide draws the back of a surface too. Use it for paper, flags and cloth',
      'flatShading: true shows every triangle as a flat face, for the low-poly look',
      'wireframe: true draws only the edges of the triangles',
      'MeshMatcapMaterial takes its light from a picture of a ball. It looks great, needs no lights and is very cheap',
    ]},
    { t: 'demo', title: 'five materials side by side', text: 'From left to right: car paint, glass, velvet, cartoon and low-poly. The striped wall is there so that you can see the glass bend it.', code: `import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#1b2030')
const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100)
camera.position.set(0, 0.8, 11)
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
const sun = new THREE.DirectionalLight('white', 2)
sun.position.set(3, 5, 4)
scene.add(sun)

for (let i = 0; i < 24; i++) {
  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 5),
    new THREE.MeshBasicMaterial({ color: i % 2 ? '#334' : '#99a' })
  )
  stripe.position.set((i - 11.5) * 0.45, 0, -2)
  scene.add(stripe)
}

const gradientMap = new THREE.DataTexture(new Uint8Array([80, 160, 255]), 3, 1, THREE.RedFormat)
gradientMap.needsUpdate = true

const materials = [
  new THREE.MeshPhysicalMaterial({ color: '#b91c1c', metalness: 0.6, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05 }),
  new THREE.MeshPhysicalMaterial({ transmission: 1, roughness: 0, thickness: 0.8, ior: 1.5 }),
  new THREE.MeshPhysicalMaterial({ color: '#4c1d95', roughness: 1, sheen: 1, sheenColor: '#c4b5fd' }),
  new THREE.MeshToonMaterial({ color: '#f59e0b', gradientMap }),
  new THREE.MeshStandardMaterial({ color: '#10b981', flatShading: true, roughness: 0.8 }),
]
materials.forEach((material, i) => {
  const detail = material.flatShading ? 1 : 24
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, detail), material)
  ball.position.x = (i - 2) * 2
  scene.add(ball)
})

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
renderer.setAnimationLoop(() => {
  controls.update()
  renderer.render(scene, camera)
})` },
  ],
  exercise: {
    task: 'Dress the three balls. Make ghost see-through at 35% opacity, turn glass into clear window glass with transmission, and give gem flat faces.',
    hint: 'ghost needs both transparent and opacity. glass needs MeshPhysicalMaterial. gem needs flatShading: true, and looks best with few segments.',
    mode: 'module', html,
    starter: `${STAGE}${LIGHTS}
const ghost = new THREE.Mesh(
  new THREE.SphereGeometry(0.9, 32, 32),
  new THREE.MeshStandardMaterial({ color: '#93c5fd' })
)
const glass = new THREE.Mesh(
  new THREE.SphereGeometry(0.9, 32, 32),
  new THREE.MeshStandardMaterial({ color: 'white' })
)
const gem = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.9, 1),
  new THREE.MeshStandardMaterial({ color: '#10b981' })
)
ghost.position.x = -2.2
gem.position.x = 2.2
scene.add(ghost, glass, gem)

// something to see through the balls
const bar = new THREE.Mesh(new THREE.BoxGeometry(8, 0.3, 0.3), new THREE.MeshStandardMaterial({ color: 'tomato' }))
bar.position.z = -2
scene.add(bar)

renderer.render(scene, camera)`,
    tests: [
      { id: 'glass-toon-transparent-1', label: 'ghost is really see-through at 35%', expr: `ghost.material.transparent === true && Math.abs(ghost.material.opacity - 0.35) < 0.001` },
      { id: 'glass-toon-transparent-2', label: 'glass lets light pass through', expr: `glass.material.isMeshPhysicalMaterial && glass.material.transmission > 0.8 && glass.material.roughness < 0.3` },
      { id: 'glass-toon-transparent-3', label: 'gem has flat faces', expr: `gem.material.flatShading === true` },
    ],
    solution: `${STAGE}${LIGHTS}
const ghost = new THREE.Mesh(
  new THREE.SphereGeometry(0.9, 32, 32),
  new THREE.MeshStandardMaterial({ color: '#93c5fd', transparent: true, opacity: 0.35 })
)
const glass = new THREE.Mesh(
  new THREE.SphereGeometry(0.9, 32, 32),
  new THREE.MeshPhysicalMaterial({ transmission: 1, roughness: 0, thickness: 0.8, ior: 1.5 })
)
const gem = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.9, 1),
  new THREE.MeshStandardMaterial({ color: '#10b981', flatShading: true })
)
ghost.position.x = -2.2
gem.position.x = 2.2
scene.add(ghost, glass, gem)

// something to see through the balls
const bar = new THREE.Mesh(new THREE.BoxGeometry(8, 0.3, 0.3), new THREE.MeshStandardMaterial({ color: 'tomato' }))
bar.position.z = -2
scene.add(bar)

renderer.render(scene, camera)`,
  },
}

export const textures = {
  id: 'textures',
  title: 'Textures: pictures on surfaces',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'A plain colour only gets you so far. A texture wraps a picture around the shape: wood on a table, continents on a globe, a logo on a box.' },
    { t: 'code', lang: 'js', code: `const loader = new THREE.TextureLoader()

const wood = loader.load('/textures/wood-color.jpg')
wood.colorSpace = THREE.SRGBColorSpace

const table = new THREE.Mesh(
  new THREE.BoxGeometry(4, 0.2, 2),
  new THREE.MeshStandardMaterial({ map: wood })
)`, explain: [
      "loader.load(…) — starts the download and returns straight away; the picture appears when it arrives",
      "'/textures/…' — with Vite, files in the public folder are served from /",
      'SRGBColorSpace — tells Three.js this picture holds colours, not data; without it colours look washed out',
      'map — the colour picture of a material',
    ]},
    { t: 'h', text: 'A material is a stack of pictures' },
    { t: 'list', items: [
      'map is the colour. This one needs SRGBColorSpace, and so does emissiveMap',
      'normalMap fakes small bumps by changing how light bounces. It is the biggest win for realism',
      'roughnessMap makes some parts shiny and others dull, such as a wet patch or a fingerprint',
      'metalnessMap marks which parts are metal, such as a rusty pipe',
      'aoMap darkens the corners where light has trouble getting in',
    ]},
    { t: 'p', text: 'Everything except the colour pictures is data, not something you look at. Leave the colorSpace of those alone. Sites such as Poly Haven and ambientCG offer free sets with all these pictures for one material.' },
    { t: 'h', text: 'Tiles' },
    { t: 'code', lang: 'js', code: `wood.wrapS = THREE.RepeatWrapping      // sideways
wood.wrapT = THREE.RepeatWrapping      // up and down
wood.repeat.set(4, 2)
wood.anisotropy = 8                    // stays sharp at a low angle` },
    { t: 'p', text: 'How does Three.js know which part of the picture goes where? Each corner of a geometry stores two numbers from 0 to 1, called UVs. (0, 0) is the bottom left of the picture and (1, 1) the top right. Built-in shapes come with sensible UVs, and models bring their own.' },
    { t: 'h', text: 'Paint your own with a canvas' },
    { t: 'p', text: 'You do not always need a file. Anything you can draw on a 2D canvas can be a texture: a label, a scoreboard, a chart.' },
    { t: 'code', lang: 'js', code: `const canvas = document.createElement('canvas')
canvas.width = canvas.height = 256
const ctx = canvas.getContext('2d')
ctx.fillStyle = '#f59e0b'
ctx.fillRect(0, 0, 256, 256)
ctx.fillStyle = 'black'
ctx.font = 'bold 80px sans-serif'
ctx.textAlign = 'center'
ctx.fillText('SALE', 128, 155)

const label = new THREE.CanvasTexture(canvas)
label.colorSpace = THREE.SRGBColorSpace
// draw again later? then: label.needsUpdate = true` },
    { t: 'tip', text: 'Textures cost far more memory than their file size. A 4096 × 4096 picture takes about 90 MB on the graphics card, even as a 1 MB JPEG. Use 1024 or 2048 unless you can see the difference.' },
  ],
  exercise: {
    task: 'Paint a chessboard. Draw two dark squares on the 2 × 2 canvas, turn it into a texture with the right colour space, repeat it 4 times in both directions to get 8 × 8 squares, and put it on the board.',
    hint: 'With magFilter = THREE.NearestFilter the tiny canvas stays crisp. repeat only works once wrapS and wrapT are RepeatWrapping.',
    mode: 'module', html,
    starter: `${STAGE}${LIGHTS}
const canvas = document.createElement('canvas')
canvas.width = canvas.height = 2
const ctx = canvas.getContext('2d')
ctx.fillStyle = '#f5e6c8'
ctx.fillRect(0, 0, 2, 2)
// two dark squares of 1 × 1

// the texture

const board = new THREE.Mesh(
  new THREE.BoxGeometry(4, 0.2, 4),
  new THREE.MeshStandardMaterial({ color: 'white' })
)
scene.add(board)

camera.position.set(0, 4, 4)
camera.lookAt(0, 0, 0)
renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
    tests: [
      { id: 'textures-1', label: 'the canvas has two dark and two light squares, side by side', expr: `(() => { const d = [[0,0],[1,0],[0,1],[1,1]].map(([x, y]) => { const p = ctx.getImageData(x, y, 1, 1).data; return p[0] + p[1] + p[2] < 380 }); return d[0] !== d[1] && d[0] === d[3] && d[1] === d[2] })()` },
      { id: 'textures-2', label: 'the board uses it as its colour picture', expr: `board.material.map?.image === canvas` },
      { id: 'textures-3', label: 'it repeats 4 times both ways', expr: `(() => { const m = board.material.map; return m.wrapS === THREE.RepeatWrapping && m.wrapT === THREE.RepeatWrapping && m.repeat.x === 4 && m.repeat.y === 4 })()` },
      { id: 'textures-4', label: 'the colour space is set', expr: `board.material.map.colorSpace === THREE.SRGBColorSpace` },
    ],
    solution: `${STAGE}${LIGHTS}
const canvas = document.createElement('canvas')
canvas.width = canvas.height = 2
const ctx = canvas.getContext('2d')
ctx.fillStyle = '#f5e6c8'
ctx.fillRect(0, 0, 2, 2)
ctx.fillStyle = '#5b3a29'
ctx.fillRect(0, 0, 1, 1)
ctx.fillRect(1, 1, 1, 1)

const squares = new THREE.CanvasTexture(canvas)
squares.colorSpace = THREE.SRGBColorSpace
squares.magFilter = THREE.NearestFilter
squares.wrapS = THREE.RepeatWrapping
squares.wrapT = THREE.RepeatWrapping
squares.repeat.set(4, 4)

const board = new THREE.Mesh(
  new THREE.BoxGeometry(4, 0.2, 4),
  new THREE.MeshStandardMaterial({ map: squares })
)
scene.add(board)

camera.position.set(0, 4, 4)
camera.lookAt(0, 0, 0)
renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
  },
}

export const environmentLighting = {
  id: 'environment-lighting',
  title: 'Reflections & environment light',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Look at a real spoon. What you see is not the spoon, it is the room around it. That is why your metal ball looked nearly black: there was no room. An environment map gives your scene one, and it is the single biggest step from "student project" to "product page".' },
    { t: 'h', text: 'A studio without any download' },
    { t: 'code', lang: 'js', code: `import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture`, explain: [
      'RoomEnvironment — a small room with bright panels, built in code',
      'PMREMGenerator — prepares blurred versions of it, so rough surfaces get soft reflections',
      'scene.environment — lights and reflects on every standard and physical material at once',
      '0.04 — a touch of blur, so the panels do not look too sharp',
    ]},
    { t: 'p', text: 'You can now remove most of your lights. The room lights the scene from all sides, the way a photo studio does. Keep one directional light if you want a clear shadow.' },
    { t: 'h', text: 'A real place' },
    { t: 'p', text: 'An HDR file is a photo of a whole place in every direction, with the true brightness of the sun and the lamps. Poly Haven has hundreds for free. The 1K size is enough for reflections.' },
    { t: 'code', lang: 'js', code: `import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'

const sunset = await new HDRLoader().loadAsync('/hdr/sunset_1k.hdr')
sunset.mapping = THREE.EquirectangularReflectionMapping

scene.environment = sunset       // light and reflections
scene.background = sunset        // and show it, if you like
scene.backgroundBlurriness = 0.4 // out of focus, so it does not distract
scene.environmentIntensity = 0.8`, explain: [
      'HDRLoader — reads .hdr files; older tutorials call it RGBELoader',
      'EquirectangularReflectionMapping — says the picture is an unrolled globe, like a world map',
      'backgroundBlurriness — 0 is sharp and 1 is fully blurred',
    ]},
    { t: 'h', text: 'Tone mapping' },
    { t: 'p', text: 'Real light has no maximum, but a screen does. Tone mapping squeezes bright values into what a screen can show, instead of cutting them off at flat white.' },
    { t: 'code', lang: 'js', code: `renderer.toneMapping = THREE.ACESFilmicToneMapping // strong contrast, like a film
// THREE.AgXToneMapping      softer, gentle with bright colours
// THREE.NeutralToneMapping  keeps product colours true to the brand
renderer.toneMappingExposure = 1.1                 // brighter or darker overall` },
    { t: 'demo', title: 'the same objects with and without a room', text: 'Switch the environment off and see the metal die. Then try the tone mappings with a high exposure.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#1b2030')
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100)
camera.position.set(0, 1, 8)
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)

const pmrem = new THREE.PMREMGenerator(renderer)
const room = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
const sun = new THREE.DirectionalLight('white', 1)
sun.position.set(3, 4, 5)
scene.add(sun)

const chrome = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.05 })
const gold = new THREE.MeshStandardMaterial({ color: '#ffb84d', metalness: 1, roughness: 0.3 })
const plastic = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.35 })
const shapes = [
  new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), chrome),
  new THREE.Mesh(new THREE.TorusKnotGeometry(0.7, 0.25, 128, 32), gold),
  new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), plastic),
]
shapes.forEach((shape, i) => { shape.position.x = (i - 1) * 2.6; scene.add(shape) })

const settings = { environment: true, toneMapping: 'ACESFilmic', exposure: 1 }
const apply = () => {
  scene.environment = settings.environment ? room : null
  renderer.toneMapping = THREE[settings.toneMapping + 'ToneMapping']
  renderer.toneMappingExposure = settings.exposure
}
apply()
const gui = new GUI({ title: 'environment' })
gui.add(settings, 'environment').onChange(apply)
gui.add(settings, 'toneMapping', ['No', 'ACESFilmic', 'AgX', 'Neutral']).onChange(apply)
gui.add(settings, 'exposure', 0.2, 4).onChange(apply)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
renderer.setAnimationLoop(() => {
  controls.update()
  shapes[1].rotation.y += 0.005
  renderer.render(scene, camera)
})` },
    { t: 'tip', text: 'Selling something? Use NeutralToneMapping. It was designed so that a brand colour on the screen is still that colour.' },
  ],
  exercise: {
    task: 'This chrome knot looks dead, because it has nothing to reflect. Build an environment from RoomEnvironment and give it to the scene. Then turn on ACESFilmicToneMapping. No extra lights allowed.',
    hint: 'Two lines: a PMREMGenerator made from the renderer, then scene.environment = pmrem.fromScene(…).texture. The .texture at the end is easy to forget.',
    mode: 'module', html,
    starter: `${stageWith(ROOM)}
const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1, 0.35, 128, 32),
  new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.1 })
)
scene.add(knot)

// give it a room to reflect

// tone mapping

renderer.setAnimationLoop(() => {
  knot.rotation.y += 0.01
  renderer.render(scene, camera)
})`,
    tests: [
      { id: 'environment-lighting-1', label: 'the scene has an environment texture', expr: `scene.environment?.isTexture === true` },
      { id: 'environment-lighting-2', label: 'the renderer uses ACES tone mapping', expr: `renderer.toneMapping === THREE.ACESFilmicToneMapping` },
      { id: 'environment-lighting-3', label: 'no lights were added', expr: `scene.children.every(c => !c.isLight)` },
      { id: 'environment-lighting-4', label: 'the knot is bright now', expr: `(() => { renderer.render(scene, camera); const gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 240) n++; return n > w * h * 0.03 })()` },
    ],
    solution: `${stageWith(ROOM)}
const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1, 0.35, 128, 32),
  new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.1 })
)
scene.add(knot)

const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

renderer.toneMapping = THREE.ACESFilmicToneMapping

renderer.setAnimationLoop(() => {
  knot.rotation.y += 0.01
  renderer.render(scene, camera)
})`,
  },
}

export const shadows = {
  id: 'shadows',
  title: 'Shadows',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'Without a shadow your eye cannot tell whether a ball lies on the floor or floats above it. Shadows are off by default because they cost time, and you have to turn them on in four places. Miss one and nothing happens.' },
    { t: 'code', lang: 'js', code: `renderer.shadowMap.enabled = true   // 1. the renderer
sun.castShadow = true               // 2. the light
ball.castShadow = true              // 3. the object that blocks light
floor.receiveShadow = true          // 4. the surface it falls on` },
    { t: 'h', text: 'How it works' },
    { t: 'p', text: 'Before each frame, Three.js looks at the scene from the light and saves how far the light reaches in every direction. That picture is the shadow map. When it paints a pixel, it asks: did the light get this far? If not, the pixel is in shadow.' },
    { t: 'p', text: 'This explains every shadow problem you will meet. Blocky edges mean the picture has too few pixels. A shadow that is cut off means the object is outside the picture.' },
    { t: 'h', text: 'Aim the shadow camera' },
    { t: 'code', lang: 'js', code: `sun.shadow.mapSize.set(2048, 2048)   // default is 512

const area = sun.shadow.camera       // the box that the light can see
area.left = -5
area.right = 5
area.top = 5
area.bottom = -5
area.near = 1
area.far = 20

scene.add(new THREE.CameraHelper(area))  // draw the box while you tune it`, explain: [
      'mapSize — more pixels give sharper edges; go up in powers of two and stop when it looks good',
      'left, right, top, bottom — keep the box as tight as you can: the same pixels then cover less floor',
      'CameraHelper — the fastest way to see why a shadow is cut off',
    ]},
    { t: 'h', text: 'Stripes and gaps' },
    { t: 'p', text: 'Thin stripes on a lit surface are called shadow acne: the surface throws a shadow on itself because of rounding. Push it away with a small bias. Too much bias and the shadow comes loose from the feet of the object.' },
    { t: 'code', lang: 'js', code: `sun.shadow.bias = -0.0005
sun.shadow.normalBias = 0.02
sun.shadow.radius = 4        // softer edges` },
    { t: 'h', text: 'Cheaper than real' },
    { t: 'list', items: [
      'If nothing moves, set renderer.shadowMap.autoUpdate = false and draw the shadow once with needsUpdate = true',
      'A dark, blurry circle on a see-through plane under a character costs almost nothing. Many mobile games do exactly that',
      'A PointLight needs six shadow pictures instead of one, so let the sun do it',
    ]},
    { t: 'demo', title: 'inside the shadow camera', text: 'The yellow box is what the light sees. Make the area too small and the shadow is cut off. Make it too big and the edges turn blocky.', code: `import * as THREE from 'three'
import GUI from 'three/addons/libs/lil-gui.module.min.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#1b2030')
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100)
camera.position.set(7, 6, 10)
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
renderer.shadowMap.enabled = true
document.body.append(renderer.domElement)

const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ color: '#94a3b8' }))
floor.rotation.x = -Math.PI / 2
floor.receiveShadow = true
const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.9, 0.3, 100, 24), new THREE.MeshStandardMaterial({ color: '#f97316' }))
knot.position.y = 2
knot.castShadow = true
knot.receiveShadow = true
scene.add(floor, knot, new THREE.AmbientLight('white', 0.6))

const sun = new THREE.DirectionalLight('white', 3)
sun.position.set(3, 7, 3)
sun.castShadow = true
sun.shadow.bias = -0.0005
sun.shadow.camera.near = 1
sun.shadow.camera.far = 14
scene.add(sun)
const helper = new THREE.CameraHelper(sun.shadow.camera)
scene.add(helper)

const settings = { area: 3, mapSize: 512 }
const apply = () => {
  const c = sun.shadow.camera
  c.left = c.bottom = -settings.area
  c.right = c.top = settings.area
  c.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(settings.mapSize)
  sun.shadow.map?.dispose()
  sun.shadow.map = null
  helper.update()
}
apply()
const gui = new GUI({ title: 'shadow' })
gui.add(settings, 'area', 1, 20).onChange(apply)
gui.add(settings, 'mapSize', [128, 256, 512, 1024, 2048]).onChange(apply)
gui.add(sun.shadow, 'radius', 0, 10)
gui.add(helper, 'visible').name('show the box')

const controls = new OrbitControls(camera, renderer.domElement)
renderer.setAnimationLoop(() => {
  knot.rotation.y += 0.01
  controls.update()
  renderer.render(scene, camera)
})` },
  ],
  exercise: {
    task: 'Turn on shadows in all four places, use a 1024 × 1024 shadow map, and make the area of the sun big enough for the ball at x = 7, whose shadow is missing at first.',
    hint: 'The default area only reaches 5 units to each side. After you change left, right, top or bottom of sun.shadow.camera nothing else is needed, as long as you do it before the first frame.',
    mode: 'module', html,
    starter: `${STAGE}
camera.position.set(3, 5, 12)
camera.lookAt(3, 0, 0)

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({ color: '#94a3b8' })
)
floor.rotation.x = -Math.PI / 2
scene.add(floor)

const balls = [0, 7].map((x) => {
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), new THREE.MeshStandardMaterial({ color: 'tomato' }))
  ball.position.set(x, 1, 0)
  scene.add(ball)
  return ball
})

scene.add(new THREE.AmbientLight('white', 0.5))
const sun = new THREE.DirectionalLight('white', 3)
sun.position.set(0, 10, 4)
scene.add(sun)

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
    tests: [
      { id: 'shadows-1', label: 'the renderer and the light do shadows', expr: `renderer.shadowMap.enabled && sun.castShadow` },
      { id: 'shadows-2', label: 'both balls cast, and the floor receives', expr: `balls.every(b => b.castShadow) && floor.receiveShadow` },
      { id: 'shadows-3', label: 'the shadow map is 1024 × 1024', expr: `sun.shadow.mapSize.x === 1024 && sun.shadow.mapSize.y === 1024` },
      { id: 'shadows-4', label: 'the ball at x = 7 is inside the area', expr: `(() => { const c = sun.shadow.camera; return Math.max(Math.abs(c.left), Math.abs(c.right)) >= 8 && c.right > 0 && c.left < 0 && c.top > c.bottom })()` },
    ],
    solution: `${STAGE}
renderer.shadowMap.enabled = true
camera.position.set(3, 5, 12)
camera.lookAt(3, 0, 0)

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({ color: '#94a3b8' })
)
floor.rotation.x = -Math.PI / 2
floor.receiveShadow = true
scene.add(floor)

const balls = [0, 7].map((x) => {
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), new THREE.MeshStandardMaterial({ color: 'tomato' }))
  ball.position.set(x, 1, 0)
  ball.castShadow = true
  scene.add(ball)
  return ball
})

scene.add(new THREE.AmbientLight('white', 0.5))
const sun = new THREE.DirectionalLight('white', 3)
sun.position.set(0, 10, 4)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
sun.shadow.camera.left = -9
sun.shadow.camera.right = 9
sun.shadow.camera.top = 6
sun.shadow.camera.bottom = -6
scene.add(sun)

renderer.setAnimationLoop(() => renderer.render(scene, camera))`,
  },
}
