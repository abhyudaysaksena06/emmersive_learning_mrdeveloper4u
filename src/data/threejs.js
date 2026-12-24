export default {
  id: 'threejs',
  name: 'Three.js',
  color: 'threejs',
  emoji: '🧊',
  tagline: 'Bring the third dimension to the browser.',
  level: 'Intermediate (after JS)',
  modules: [
    {
      title: 'Your first 3D scene',
      lessons: [
        {
          id: 'scene-camera-renderer',
          title: 'Scene, camera, renderer',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Every Three.js app is a movie set: a Scene (the world), a Camera (the eye), and a Renderer (paints what the camera sees onto a <canvas>). The landing page of this site is built exactly this way.' },
            { t: 'code', lang: 'bash', code: `npm create vite@latest my-3d -- --template vanilla\ncd my-3d && npm install three && npm run dev` },
            { t: 'code', file: 'main.js', code: `import * as THREE from 'three'\n\nconst scene = new THREE.Scene()\n\nconst camera = new THREE.PerspectiveCamera(\n  75,                                   // field of view (degrees)\n  innerWidth / innerHeight,             // aspect ratio\n  0.1, 1000                             // near / far clipping\n)\ncamera.position.z = 5                   // step back so we can see\n\nconst renderer = new THREE.WebGLRenderer({ antialias: true })\nrenderer.setSize(innerWidth, innerHeight)\ndocument.body.appendChild(renderer.domElement)\n\nrenderer.render(scene, camera)          // one painted frame (black, for now)`, explain: [
              "import * as THREE — bring in the whole library under the name THREE",
              'new THREE.Scene() — the empty 3D world that will hold your objects and lights',
              'PerspectiveCamera(75, …) — 75° field of view: how wide the "eye" sees',
              'innerWidth / innerHeight — aspect ratio matched to the window so nothing stretches',
              '0.1, 1000 — near/far limits: anything closer or farther is invisible (saves work)',
              'camera.position.z = 5 — cameras spawn at (0,0,0); step back to see the origin',
              'WebGLRenderer({ antialias: true }) — the painter; antialias smooths jagged edges',
              'renderer.domElement — the actual <canvas> tag — you must add it to the page',
              'renderer.render(scene, camera) — paint ONE frame of what the camera sees',
            ]},
            { t: 'tip', text: 'Coordinates: x right, y up, z toward you. The camera at z=5 looks back at the origin.' },
          ],
          exercise: {
            task: 'Set up the scene and give it a non-black background with scene.background = new THREE.Color("#0b0d14").',
            hint: 'Set it before calling render.',
            solution: `scene.background = new THREE.Color('#0b0d14')\nrenderer.render(scene, camera)  // deep space blue instead of black`,
          },
        },
        {
          id: 'meshes',
          title: 'Meshes: geometry + material',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Visible objects are Meshes: a Geometry (the shape) wrapped in a Material (the surface). Add them to the scene, position them, done.' },
            { t: 'code', lang: 'js', code: `const geometry = new THREE.BoxGeometry(1, 1, 1)\nconst material = new THREE.MeshStandardMaterial({ color: 0xa78bfa })\nconst cube = new THREE.Mesh(geometry, material)\nscene.add(cube)\n\n// more shapes to play with\nnew THREE.SphereGeometry(0.7, 32, 32)\nnew THREE.TorusGeometry(1, 0.3, 16, 60)      // donut\nnew THREE.IcosahedronGeometry(1, 0)          // d20 die\n\ncube.position.set(-2, 0, 0)\ncube.rotation.y = Math.PI / 4   // radians!`, explain: [
              'BoxGeometry(1, 1, 1) — the SHAPE: width, height, depth in scene units',
              'MeshStandardMaterial({ color }) — the SURFACE: reacts to light; 0xa78bfa is hex color as a number',
              'new THREE.Mesh(geometry, material) — shape + surface = a visible object',
              'scene.add(cube) — nothing renders until it\'s added to the world',
              'SphereGeometry(0.7, 32, 32) — radius, then how many segments (more = smoother, heavier)',
              'position.set(x, y, z) — place it: x right, y up, z toward the camera',
              'Math.PI / 4 — rotations are radians, not degrees: π/4 = 45°',
            ]},
            { t: 'p', text: 'MeshStandardMaterial reacts to light — with no lights it renders black. MeshBasicMaterial ignores light (good for debugging).' },
          ],
          exercise: {
            task: 'Add three shapes in a row: a cube, a sphere, and a torus, each a different color, using MeshBasicMaterial for now.',
            hint: 'position.x = -2.5, 0, 2.5.',
            solution: `const shapes = [\n  new THREE.Mesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshBasicMaterial({ color: 0xff6b5e })),\n  new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), new THREE.MeshBasicMaterial({ color: 0x58a6ff })),\n  new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.25, 16, 60), new THREE.MeshBasicMaterial({ color: 0xf2cc60 })),\n]\nshapes.forEach((s, i) => { s.position.x = (i - 1) * 2.5; scene.add(s) })\nrenderer.render(scene, camera)`,
          },
        },
        {
          id: 'animation-loop',
          title: 'The animation loop',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'One rendered frame is a photo; an animation loop is a film. requestAnimationFrame calls your function ~60 times per second — mutate positions/rotations a tiny bit each frame.' },
            { t: 'code', lang: 'js', code: `function animate(ms = 0) {        // the browser passes the time in milliseconds\n  requestAnimationFrame(animate)\n  const t = ms / 1000              // seconds since the page loaded\n\n  cube.rotation.x += 0.01\n  cube.rotation.y += 0.01\n  cube.position.y = Math.sin(t * 2) * 0.5   // bobbing\n\n  renderer.render(scene, camera)\n}\nanimate()\n\n// keep it crisp on window resize\naddEventListener('resize', () => {\n  camera.aspect = innerWidth / innerHeight\n  camera.updateProjectionMatrix()\n  renderer.setSize(innerWidth, innerHeight)\n})`, explain: [
              'animate(ms = 0) — requestAnimationFrame hands your function a timestamp in milliseconds; = 0 covers the first call, which you make yourself',
              'requestAnimationFrame(animate) — "browser, call me again next frame" — ~60×/second, and it pauses in background tabs',
              'ms / 1000 — milliseconds turned into seconds; drive motion with TIME so speed matches every screen',
              'rotation.x += 0.01 — a small nudge per frame = smooth continuous spin (radians)',
              'Math.sin(t * 2) * 0.5 — sine waves smoothly between -1 and 1 → perfect bobbing; ×0.5 shrinks the bob',
              'renderer.render(…) — repaint the frame; without this line, nothing you changed shows',
              "the resize listener — updates camera math + canvas size so the scene never stretches",
            ]},
            { t: 'tip', text: 'Drive animation with time (not frame counts) so speed is identical on 60Hz and 144Hz screens. Older tutorials use THREE.Clock for this; recent Three.js versions have deprecated it.' },
          ],
          exercise: {
            task: 'Animate your three shapes: cube spins, sphere bobs with sin, torus rotates on z. Add the resize handler.',
            hint: 'Different frequencies (t*1.5, t*2) make motion feel organic.',
            solution: `function animate(ms = 0) {\n  requestAnimationFrame(animate)\n  const t = ms / 1000\n  shapes[0].rotation.y += 0.01\n  shapes[1].position.y = Math.sin(t * 2) * 0.6\n  shapes[2].rotation.z = t\n  renderer.render(scene, camera)\n}\nanimate()\n\naddEventListener('resize', () => {\n  camera.aspect = innerWidth / innerHeight\n  camera.updateProjectionMatrix()\n  renderer.setSize(innerWidth, innerHeight)\n})`,
          },
        },
      ],
    },
    {
      title: 'Light, texture & interaction',
      lessons: [
        {
          id: 'lights-materials',
          title: 'Lights & realistic materials',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Switch to MeshStandardMaterial and sculpt the mood with lights. A classic setup: soft ambient fill + one directional or point "key" light.' },
            { t: 'code', lang: 'js', code: `scene.add(new THREE.AmbientLight(0xffffff, 0.4))    // soft fill everywhere\n\nconst key = new THREE.DirectionalLight(0xffffff, 1.2) // like the sun\nkey.position.set(5, 5, 5)\nscene.add(key)\n\nconst accent = new THREE.PointLight(0xa78bfa, 30)     // colored bulb\naccent.position.set(-3, 2, 2)\nscene.add(accent)\n\n// material knobs\nnew THREE.MeshStandardMaterial({\n  color: 0x56d4dd,\n  roughness: 0.2,   // 0 mirror-smooth → 1 chalky\n  metalness: 0.8,   // 0 plastic → 1 metal\n  emissive: 0x112244, emissiveIntensity: 0.5,  // self-glow\n})` },
          ],
          exercise: {
            task: 'Relight your scene: ambient + a colored point light, and make the sphere look like polished metal (low roughness, high metalness).',
            hint: 'Swap Basic → Standard materials first, or everything goes black… which teaches you why.',
            solution: `scene.add(new THREE.AmbientLight(0xffffff, 0.4))\nconst p = new THREE.PointLight(0xff6b5e, 40)\np.position.set(3, 3, 3)\nscene.add(p)\nsphere.material = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.15, metalness: 0.9 })`,
          },
        },
        {
          id: 'orbit-controls',
          title: 'OrbitControls & groups',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'OrbitControls gives you drag-to-rotate, scroll-to-zoom camera control for free — instantly makes any scene explorable.' },
            { t: 'code', lang: 'js', code: `import { OrbitControls } from 'three/addons/controls/OrbitControls.js'\n\nconst controls = new OrbitControls(camera, renderer.domElement)\ncontrols.enableDamping = true    // buttery inertia\n\nfunction animate() {\n  requestAnimationFrame(animate)\n  controls.update()              // required with damping\n  renderer.render(scene, camera)\n}` },
            { t: 'h', text: 'Groups' },
            { t: 'code', lang: 'js', code: `const solarSystem = new THREE.Group()\nsolarSystem.add(sun, planet)\nscene.add(solarSystem)\nsolarSystem.rotation.y = t * 0.3   // rotate the whole system at once` },
          ],
          exercise: {
            task: 'Add OrbitControls to your scene, then put all three shapes in a Group that slowly rotates while you orbit around it.',
            hint: 'Group rotation + camera orbit are independent — try both at once.',
            solution: `const group = new THREE.Group()\nshapes.forEach(s => group.add(s))\nscene.add(group)\n// in animate(): group.rotation.y += 0.002; controls.update()`,
          },
        },
        {
          id: 'showcase-project',
          title: 'Project: spinning product showcase',
          minutes: 30,
          blocks: [
            { t: 'p', text: 'Combine everything into the classic portfolio piece: a floating object on a starfield, mood lighting, orbit controls, and a slow auto-rotate.' },
            { t: 'code', file: 'main.js', code: `import * as THREE from 'three'\nimport { OrbitControls } from 'three/addons/controls/OrbitControls.js'\n\nconst scene = new THREE.Scene()\nscene.background = new THREE.Color('#0b0d14')\nscene.fog = new THREE.Fog('#0b0d14', 6, 20)\n\nconst camera = new THREE.PerspectiveCamera(60, innerWidth/innerHeight, 0.1, 100)\ncamera.position.set(0, 1, 6)\nconst renderer = new THREE.WebGLRenderer({ antialias: true })\nrenderer.setSize(innerWidth, innerHeight)\ndocument.body.appendChild(renderer.domElement)\n\n// hero object\nconst hero = new THREE.Mesh(\n  new THREE.TorusKnotGeometry(1, 0.32, 128, 32),\n  new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.25, metalness: 0.7 })\n)\nscene.add(hero)\n\n// lights\nscene.add(new THREE.AmbientLight(0xffffff, 0.35))\nconst key = new THREE.PointLight(0x58a6ff, 60); key.position.set(4, 4, 4); scene.add(key)\nconst rim = new THREE.PointLight(0xf472b6, 40); rim.position.set(-4, -2, 3); scene.add(rim)\n\n// starfield\nconst starGeo = new THREE.BufferGeometry()\nconst pos = new Float32Array(3000).map(() => (Math.random() - 0.5) * 40)\nstarGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))\nscene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.05, color: 0x8b94ad })))\n\nconst controls = new OrbitControls(camera, renderer.domElement)\ncontrols.enableDamping = true\ncontrols.autoRotate = true\ncontrols.autoRotateSpeed = 1.2\n\nfunction animate(ms = 0) {\n  requestAnimationFrame(animate)\n  const t = ms / 1000\n  hero.rotation.x = t * 0.2\n  hero.position.y = Math.sin(t) * 0.15\n  controls.update()\n  renderer.render(scene, camera)\n}\nanimate()\n\n// keep the scene in shape when the window changes size\naddEventListener('resize', () => {\n  camera.aspect = innerWidth / innerHeight\n  camera.updateProjectionMatrix()\n  renderer.setSize(innerWidth, innerHeight)\n})` },
            { t: 'tip', text: 'Ideas to extend: swap the torus knot for a loaded GLTF model, add bloom post-processing, or sync rotation to scroll position.' },
          ],
          exercise: {
            task: 'Build the showcase, then customize it: your own colors, a different hero geometry, and fog tuned to taste. Deploy it (npm run build → any static host) and share the link.',
            hint: 'TorusKnotGeometry parameters (radius, tube, segments) massively change the shape.',
            solution: `Checklist:\n- Scene renders with starfield + fog\n- Auto-rotates and responds to drag/zoom\n- Hero object bobs and spins over time\n- Resize handler keeps aspect correct\n- Built with npm run build, deployed to Netlify/Vercel/GitHub Pages`,
          },
        },
      ],
    },
  ],
}
