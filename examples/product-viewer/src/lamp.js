import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { FINISHES, SHADES } from './options.js'

const BRIGHTNESS = 6

// Loads the model and returns the lamp with the things it can do.
export async function loadLamp(url, onProgress) {
  const { scene: object } = await new GLTFLoader().loadAsync(url, (event) => {
    if (event.lengthComputable) onProgress(event.loaded / event.total)
  })

  const materials = {}
  object.traverse((part) => {
    if (!part.isMesh) return
    part.castShadow = true
    part.receiveShadow = true
    materials[part.material.name] = part.material
  })
  const { Shade: shade, Metal: metal, Bulb: bulb } = materials

  // The light hangs in the head of the lamp, so it shines wherever the head points.
  const light = new THREE.SpotLight('#ffcf8a', 0, 2, 1, 0.6)
  light.position.y = -0.05
  light.target.position.y = -1
  object.getObjectByName('Head').add(light, light.target)

  let glow = 0
  let target = 0

  return {
    object,

    show(choice) {
      shade.color.set(SHADES[choice.shade].color)
      metal.color.set(FINISHES[choice.finish].color)
      metal.roughness = FINISHES[choice.finish].roughness
      target = choice.on ? 1 : 0
    },

    // Returns true while the lamp is still changing and needs another frame.
    update(delta) {
      glow = THREE.MathUtils.damp(glow, target, 8, delta)
      if (Math.abs(glow - target) < 0.001) glow = target
      light.intensity = glow * BRIGHTNESS
      bulb.emissiveIntensity = glow * 5
      return glow !== target
    },
  }
}
