import { threeDocs, threeManual } from './sites.js'

export default {
  cheats: [
    {
      title: 'Every scene',
      rows: [
        ["import * as THREE from 'three'", 'Bring in the library'],
        ['new THREE.Scene()', 'The world that holds everything'],
        ['new THREE.PerspectiveCamera(75, w / h, 0.1, 100)', 'Viewing angle, shape, nearest and farthest distance'],
        ['new THREE.WebGLRenderer({ antialias: true })', 'Draws the scene, with smooth edges'],
        ['renderer.setPixelRatio(Math.min(devicePixelRatio, 2))', 'Sharp on phones without being slow'],
        ['renderer.setAnimationLoop(animate)', 'Runs animate before every frame'],
        ['renderer.render(scene, camera)', 'Draws one frame'],
      ],
    },
    {
      title: 'Objects',
      rows: [
        ['new THREE.Mesh(geometry, material)', 'A visible object: a shape and a surface'],
        ['BoxGeometry(1, 1, 1)', 'A box: width, height, depth'],
        ['SphereGeometry(1, 32, 16)', 'A ball: radius and smoothness'],
        ['PlaneGeometry(10, 10)', 'A flat sheet. Turn it by -Math.PI / 2 on x for a floor.'],
        ['mesh.position.set(0, 1, 0)', 'x is right, y is up, z is towards you'],
        ['mesh.rotation.y = Math.PI / 2', 'A quarter turn. Angles are in radians.'],
        ['group.add(a, b)', 'Moves several objects as one'],
      ],
    },
    {
      title: 'Surfaces',
      rows: [
        ['MeshBasicMaterial', 'Ignores light. Good for testing.'],
        ['MeshStandardMaterial', 'Realistic. Black without a light.'],
        ['roughness: 0.2, metalness: 1', 'Shiny metal. Metal also needs something to reflect.'],
        ['transparent: true, opacity: 0.5', 'See-through. It needs both.'],
        ['side: THREE.DoubleSide', 'Shows the back of a flat shape'],
        ["new THREE.TextureLoader().load('/wood.jpg')", 'A picture to use as the map of a material'],
      ],
    },
    {
      title: 'Light and shadow',
      rows: [
        ['AmbientLight(0xffffff, 0.5)', 'The same soft light everywhere'],
        ['DirectionalLight(0xffffff, 2)', 'Like the sun: all rays point one way'],
        ['PointLight(0xffaa00, 30)', 'Like a bulb: fades with distance'],
        ['renderer.shadowMap.enabled = true', 'Turn shadows on'],
        ['light.castShadow, mesh.castShadow, floor.receiveShadow', 'Set all three to true, or no shadow shows'],
      ],
    },
    {
      title: 'Movement and control',
      rows: [
        ['mesh.rotation.y = seconds', 'Use time, so the speed is the same on every screen'],
        ['new OrbitControls(camera, renderer.domElement)', 'Drag to look around. Call update() every frame if damping is on.'],
        ['new GLTFLoader().loadAsync(url)', 'Loads a 3D model. Add gltf.scene to your scene.'],
        ['raycaster.setFromCamera(pointer, camera)', 'Then intersectObjects tells you what the pointer is over'],
        ['camera.aspect = w / h; camera.updateProjectionMatrix()', 'After the window changes size, along with renderer.setSize(w, h)'],
      ],
    },
  ],
  fixes: [
    {
      see: 'The screen is black, with no error.',
      why: 'The camera is inside the object, or a material needs light and there is none.',
      fix: 'Set `camera.position.z = 5`. Then try `MeshBasicMaterial`. If the object appears, you need a light.',
      url: threeManual('fundamentals'),
    },
    {
      see: 'Nothing moves.',
      why: 'The change happens once, or the scene is not drawn again afterwards.',
      fix: 'Change the object and call `renderer.render(scene, camera)` inside the animation loop.',
      url: threeManual('fundamentals'),
    },
    {
      see: 'Objects look stretched after I resize the window.',
      why: 'The camera still has the old shape.',
      fix: 'On resize, set `camera.aspect`, call `camera.updateProjectionMatrix()`, then `renderer.setSize()`.',
      url: threeManual('responsive'),
    },
    {
      see: 'The picture is blurry on my phone or laptop.',
      why: 'Sharp screens have two or three real pixels for each CSS pixel.',
      fix: 'Add `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`.',
      url: threeManual('responsive'),
    },
    {
      see: 'Failed to resolve module specifier "three".',
      why: 'You opened the HTML file directly, so nothing tells the browser where three is.',
      fix: 'Run it through Vite with `npm run dev`, or add an import map.',
      url: threeManual('installation'),
    },
    {
      see: 'My model does not appear.',
      why: 'The path is wrong, or the model is tiny, huge or far away.',
      fix: 'Look for a 404 in the Network tab. In Vite, put models in `public/` and load `/model.glb`. Then drop the file into the glTF viewer to check it.',
      url: threeManual('load-gltf'),
    },
    {
      see: 'There are no shadows.',
      why: 'One of the four switches is off.',
      fix: 'Set `renderer.shadowMap.enabled`, `light.castShadow`, `mesh.castShadow` and `floor.receiveShadow`. An ambient light never makes shadows.',
      url: threeManual('shadows'),
    },
    {
      see: 'Two surfaces flicker where they meet.',
      why: 'They are in the same place, so the graphics card cannot choose which is in front.',
      fix: 'Move one by a small amount, such as 0.01, or raise the camera’s near value.',
      url: threeManual('cameras'),
    },
    {
      see: 'It is slow, and gets slower over time.',
      why: 'You make new objects every frame, or never free the ones you remove.',
      fix: 'Create geometry and materials once, outside the loop. Call `dispose()` on what you remove.',
      url: threeManual('cleanup'),
    },
  ],
  links: [
    { kind: 'Look it up', title: 'Three.js docs', url: 'https://threejs.org/docs/', note: 'Every class. Use the search box at the top.' },
    { kind: 'Look it up', title: 'Three.js manual', url: threeManual('fundamentals'), note: 'The official guide, with an example you can edit on each page.' },
    { kind: 'Practise', title: 'Three.js examples', url: 'https://threejs.org/examples/', note: 'Hundreds of working scenes with their code. Take one and change it.' },
    { kind: 'Tools', title: 'glTF viewer', url: 'https://gltf-viewer.donmccurdy.com/', note: 'Drop a model in to check that the file is good before you blame your code.' },
    { kind: 'Tools', title: 'Poly Haven', url: 'https://polyhaven.com/', note: 'Free models, textures and skies. You can use them for anything, with no credit needed.' },
    { kind: 'Go further', title: 'Loading glTF models', url: threeManual('load-gltf'), note: 'The next step after building shapes from code.' },
    { kind: 'Go further', title: 'React Three Fiber', url: 'https://r3f.docs.pmnd.rs/getting-started/introduction', note: 'Three.js scenes written as React components.' },
    { kind: 'Go further', title: 'Three.js Journey', url: 'https://threejs-journey.com/', note: 'A long and well-known video course. Paid, $120 in December 2026.' },
  ],
  projects: [
    {
      title: 'A tiny solar system', level: 'Starter',
      brief: 'A sun, three planets and a moon, each moving at its own speed.',
      must: ['Orbits made with groups, not sums for each planet', 'The sun is the main light', 'Speed based on time, not on frames', 'Drag to look around, and correct after a resize'],
      stretch: 'Add textures and a slider for the speed of time.',
    },
    {
      title: 'A room you can explore', level: 'Next step',
      brief: 'A small room with furniture, light and shadow, where clicking on things does something.',
      must: ['At least one loaded model, with credit to its maker', 'Shadows that look right', 'Three objects that react to a click', 'A message while things load, and one if loading fails', 'Smooth on a phone'],
      stretch: 'Change from day to night with a button.',
    },
    {
      title: 'A product viewer', level: 'Portfolio',
      brief: 'Show one real product from every side, as an online shop would.',
      must: ['A choice of at least three colours or materials', 'Named camera views, such as front and detail', 'Every control is a real button that works with the keyboard', 'A picture for devices that cannot show 3D', 'Under 5 MB in total, published online'],
      stretch: 'Move the camera as the visitor scrolls through the product’s story.',
    },
  ],
  lessons: {
    'scene-camera-renderer': [['Three.js manual: fundamentals', threeManual('fundamentals')], ['Three.js docs: PerspectiveCamera', threeDocs('PerspectiveCamera')]],
    meshes: [['Three.js manual: shapes you can make', threeManual('primitives')], ['Three.js manual: materials', threeManual('materials')]],
    'animation-loop': [['Three.js manual: responsive design', threeManual('responsive')], ['Three.js docs: Timer', threeDocs('Timer')]],
    'lights-materials': [['Three.js manual: lights', threeManual('lights')], ['Three.js manual: shadows', threeManual('shadows')]],
    'orbit-controls': [['Three.js docs: OrbitControls', threeDocs('OrbitControls')], ['Three.js manual: groups and the scene graph', threeManual('scenegraph')]],
    'showcase-project': [['Three.js manual: loading glTF models', threeManual('load-gltf')], ['Free models: Poly Haven', 'https://polyhaven.com/']],
  },
}
