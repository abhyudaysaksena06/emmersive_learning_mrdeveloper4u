// A small robot in glTF format, built from cubes and packed into one address.
// Exercises run in a frame that cannot download files, so the model travels along.
// Parts: Body, Head, Eyes, ArmLeft, ArmRight, LegLeft, LegRight. Clips: Idle, Wave.

const FACES = [
  [[1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]],
  [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, 1]],
  [[0, 0, 1], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]],
]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

function cube() {
  const position = [], normal = [], index = []
  for (const [n, up] of FACES) {
    const right = cross(up, n)
    const first = position.length / 3
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      position.push(...n.map((_, i) => (n[i] + right[i] * u + up[i] * v) / 2))
      normal.push(...n)
    }
    index.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
  return { position, normal, index }
}

const aroundZ = (angle) => [0, 0, Math.sin(angle / 2), Math.cos(angle / 2)]
const aroundX = (angle) => [Math.sin(angle / 2), 0, 0, Math.cos(angle / 2)]

function buildRobot() {
  const { position, normal, index } = cube()
  const chunks = [], bufferViews = [], accessors = []
  let byteOffset = 0
  const add = (array, type, extra) => {
    const bytes = new Uint8Array(array.buffer)
    const size = { SCALAR: 1, VEC3: 3, VEC4: 4 }[type]
    bufferViews.push({ buffer: 0, byteOffset, byteLength: bytes.length })
    accessors.push({ bufferView: bufferViews.length - 1, componentType: array instanceof Uint16Array ? 5123 : 5126, count: array.length / size, type, ...extra })
    chunks.push(bytes)
    byteOffset += bytes.length
    return accessors.length - 1
  }
  const POSITION = add(new Float32Array(position), 'VEC3', { min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5] })
  const NORMAL = add(new Float32Array(normal), 'VEC3')
  const indices = add(new Uint16Array(index), 'SCALAR')
  const times = add(new Float32Array([0, 0.5, 1]), 'SCALAR', { min: [0], max: [1] })
  const wave = add(new Float32Array([...aroundZ(2.2), ...aroundZ(2.9), ...aroundZ(2.2)]), 'VEC4')
  const nod = add(new Float32Array([...aroundX(0), ...aroundX(0.25), ...aroundX(0)]), 'VEC4')
  const hang = add(new Float32Array([...aroundZ(0.1), ...aroundZ(0.2), ...aroundZ(0.1)]), 'VEC4')

  const material = (name, color, more) => ({ name, pbrMetallicRoughness: { baseColorFactor: [...color, 1], metallicFactor: 0, roughnessFactor: 0.5 }, ...more })
  const materials = [
    material('Paint', [0.9, 0.35, 0.08]),
    material('Metal', [0.55, 0.6, 0.68]),
    material('Glow', [0.1, 0.8, 0.9], { emissiveFactor: [0.1, 0.8, 0.9] }),
  ]
  const meshes = materials.map((m, i) => ({ name: m.name, primitives: [{ attributes: { POSITION, NORMAL }, indices, material: i }] }))

  // limbs are an empty joint at the shoulder or hip, with the visible part hanging below it
  const nodes = [
    { name: 'Robot', children: [1, 2, 4, 6, 8, 10] },
    { name: 'Body', mesh: 0, translation: [0, 1.1, 0], scale: [0.8, 0.9, 0.5] },
    { name: 'Head', translation: [0, 1.6, 0], children: [3, 12] },
    { name: 'Skull', mesh: 1, translation: [0, 0.3, 0], scale: [0.6, 0.5, 0.5] },
  ]
  for (const [name, x, y, length, mesh] of [['ArmLeft', -0.5, 1.45, 0.8, 1], ['ArmRight', 0.5, 1.45, 0.8, 1], ['LegLeft', -0.22, 0.65, 0.65, 1], ['LegRight', 0.22, 0.65, 0.65, 1]]) {
    nodes.push(
      { name, translation: [x, y, 0], children: [nodes.length + 1] },
      { name: name + 'Part', mesh, translation: [0, -length / 2, 0], scale: [0.2, length, 0.25] },
    )
  }
  nodes.push({ name: 'Eyes', mesh: 2, translation: [0, 0.35, 0.26], scale: [0.4, 0.1, 0.05] })

  const clip = (name, tracks) => ({
    name,
    samplers: tracks.map(([, output]) => ({ input: times, output, interpolation: 'LINEAR' })),
    channels: tracks.map(([node], sampler) => ({ sampler, target: { node, path: 'rotation' } })),
  })
  const bytes = new Uint8Array(byteOffset)
  let at = 0
  for (const chunk of chunks) { bytes.set(chunk, at); at += chunk.length }

  return {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes, meshes, materials, accessors, bufferViews,
    animations: [clip('Idle', [[2, nod], [6, hang]]), clip('Wave', [[2, nod], [6, wave]])],
    buffers: [{ byteLength: bytes.length, uri: 'data:application/octet-stream;base64,' + btoa(String.fromCharCode(...bytes)) }],
  }
}

export const ROBOT_URL = 'data:model/gltf+json;base64,' + btoa(JSON.stringify(buildRobot()))

export const robotHtml = `<style>body { margin: 0; overflow: hidden }</style>
<script>
  // A real glTF model packed into an address. On your own site this is a file: '/models/robot.glb'
  window.ROBOT_URL = '${ROBOT_URL}'
</script>`
