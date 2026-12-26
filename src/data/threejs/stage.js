// Shared parts for the Three.js exercises: the code every scene starts with, and
// expressions the checks reuse. Checks run inside the learner's own module (see
// sandbox.js), so they use the learner's scene, camera and renderer by name.

export const html = '<style>body { margin: 0; overflow: hidden }</style>'

export const STAGE = `import * as THREE from 'three'

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0b0d14')

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100)
camera.position.z = 5

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)
`

// The same start with more import lines at the top.
export const stageWith = (...imports) => STAGE.replace('\n', '\n' + imports.join('\n') + '\n')

export const LIGHTS = `
scene.add(new THREE.AmbientLight('white', 0.5))
const sun = new THREE.DirectionalLight('white', 2.5)
sun.position.set(3, 5, 4)
scene.add(sun)
`

// Draws a frame and says whether anything stands out from the corner pixel.
export const SEEN = `(() => {
  renderer.render(scene, camera)
  const gl = renderer.getContext()
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight
  const px = new Uint8Array(w * h * 4)
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px)
  for (let i = 4; i < px.length; i += 4) {
    if (Math.abs(px[i] - px[0]) + Math.abs(px[i + 1] - px[1]) + Math.abs(px[i + 2] - px[2]) > 12) return true
  }
  return false
})()`

// point(object, ...events) sends mouse events to the spot where the object is drawn.
export const POINT = `const point = (target, ...types) => {
  scene.updateMatrixWorld()
  camera.updateMatrixWorld()
  const v = (target.isVector3 ? target.clone() : target.getWorldPosition(new THREE.Vector3())).project(camera)
  const r = renderer.domElement.getBoundingClientRect()
  const at = { clientX: r.left + (v.x + 1) / 2 * r.width, clientY: r.top + (1 - v.y) / 2 * r.height, bubbles: true, pointerId: 1, isPrimary: true }
  for (const type of types) renderer.domElement.dispatchEvent(new PointerEvent(type, at))
};
const wait = (ms) => new Promise(r => setTimeout(r, ms));`

export const pointTest = (body) => `(async () => { ${POINT} ${body} })()`
