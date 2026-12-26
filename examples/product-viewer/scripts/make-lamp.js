// Builds public/models/lamp.glb. You would normally export this file from Blender;
// here it is made in code, so that the example owns its model and needs no licence.
import { mkdirSync, writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'

// The exporter was written for browsers and reads its result through a FileReader.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result
      this.onloadend()
    })
  }
}

const material = (name, options) => Object.assign(new THREE.MeshStandardMaterial(options), { name })
const metal = material('Metal', { color: '#23252b', metalness: 1, roughness: 0.35 })
const paint = material('Shade', { color: '#e4572e', metalness: 0, roughness: 0.45, side: THREE.DoubleSide })
const glass = material('Bulb', { color: '#fff4e0', roughness: 0.3, emissive: '#ffcf8a', emissiveIntensity: 0 })

const part = (name, geometry, mat, parent, position = [0, 0, 0]) => {
  const mesh = new THREE.Mesh(geometry, mat)
  mesh.name = name
  mesh.position.set(...position)
  parent.add(mesh)
  return mesh
}
const joint = (name, parent, position, angle) => {
  const group = new THREE.Group()
  group.name = name
  group.position.set(...position)
  group.rotation.z = angle
  parent.add(group)
  return group
}
const profile = (points) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 64)
const rod = (length) => new THREE.CylinderGeometry(0.012, 0.012, length, 24).translate(0, length / 2, 0)
const knuckle = () => new THREE.CylinderGeometry(0.026, 0.026, 0.05, 32).rotateX(Math.PI / 2)

// sizes are in metres: the lamp is about half a metre tall
const lamp = new THREE.Group()
lamp.name = 'Lamp'
part('Base', profile([[0, 0], [0.105, 0], [0.11, 0.005], [0.11, 0.016], [0.104, 0.022], [0.02, 0.026], [0.016, 0.05], [0, 0.05]]), metal, lamp)

const lower = joint('LowerArm', lamp, [0, 0.05, 0], 0.4)
part('LowerRod', rod(0.26), metal, lower)
part('LowerKnuckle', knuckle(), metal, lower, [0, 0.26, 0])

const upper = joint('UpperArm', lower, [0, 0.26, 0], -1.25)
part('UpperRod', rod(0.24), metal, upper)
part('UpperKnuckle', knuckle(), metal, upper, [0, 0.24, 0])

const head = joint('Head', upper, [0, 0.24, 0], 0.55)
part('Shade', profile([[0.02, 0.03], [0.034, 0.028], [0.04, 0.01], [0.05, -0.015], [0.095, -0.1], [0.097, -0.104], [0.092, -0.102], [0.047, -0.016], [0.034, 0.008]]), paint, head)
part('Bulb', new THREE.SphereGeometry(0.028, 32, 24), glass, head, [0, -0.05, 0])

const glb = await new GLTFExporter().parseAsync(lamp, { binary: true })
mkdirSync('public/models', { recursive: true })
writeFileSync('public/models/lamp.glb', Buffer.from(glb))
console.log(`public/models/lamp.glb, ${Math.round(glb.byteLength / 1024)} KB`)
