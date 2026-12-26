import { sceneCameraRenderer, meshes, transforms, animationLoop, resizeSharp, debugScene } from './threejs/basics.js'
import { cameras, lightsMaterials, materialTypes, textures, environmentLighting, shadows } from './threejs/look.js'
import { orbitControls, groupsPivots, clickHover, dragObjects, easing, keyboardCharacter, scrollCamera, showcaseProject } from './threejs/motion.js'
import { loadingModels, loadingScreen, modelAnimation, preparingModels, customGeometry, textLabels } from './threejs/models.js'
import { particles, instancing, firstShader, movingShaders, postProcessing, physics, miniGame } from './threejs/effects.js'
import { performance, cleanUp, fallbacks, organising, reactThreeFiber, r3fModels, webgpu } from './threejs/ship.js'
import { projectPlan, projectModel, projectStage, projectOptions, projectShip } from './threejs/project.js'

export default {
  id: 'threejs',
  name: 'Three.js',
  color: 'threejs',
  emoji: '🧊',
  tagline: 'Bring the third dimension to the browser.',
  level: 'After JavaScript → Portfolio project',
  modules: [
    { title: 'Your first 3D scene', lessons: [sceneCameraRenderer, meshes, transforms, animationLoop, resizeSharp, debugScene] },
    { title: 'Light, surfaces & cameras', lessons: [cameras, lightsMaterials, materialTypes, textures, environmentLighting, shadows] },
    { title: 'Movement & interaction', lessons: [orbitControls, groupsPivots, clickHover, dragObjects, easing, keyboardCharacter, scrollCamera, showcaseProject] },
    { title: 'Models, shapes & text', lessons: [loadingModels, loadingScreen, modelAnimation, preparingModels, customGeometry, textLabels] },
    { title: 'Effects & a game', lessons: [particles, instancing, firstShader, movingShaders, postProcessing, physics, miniGame] },
    { title: 'Ready for real visitors', lessons: [performance, cleanUp, fallbacks, organising, reactThreeFiber, r3fModels, webgpu] },
    { title: 'Final project: product viewer', lessons: [projectPlan, projectModel, projectStage, projectOptions, projectShip] },
  ],
}
