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
