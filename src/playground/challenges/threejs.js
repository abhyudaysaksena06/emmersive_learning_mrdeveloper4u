const setup = `import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color("#0b0d14");
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 2, 8);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
`
const base = { mode: 'module' }
const files = (code) => ({ 'index.html': `<style>body { margin: 0; }</style>\n`, 'main.js': `${setup}\n${code}` })
const solved = (code) => ({ 'main.js': `${setup}\n${code}` })
const meshes = `(() => { const m = []; scene.traverse(o => { if (o.isMesh) m.push(o) }); return m })()`

export default [
  {
    ...base, id: 'snowman', level: 1, title: 'Build a snowman', lesson: 'threejs/meshes',
    blurb: 'Three spheres in the right sizes and places.',
    files: files(`// three white balls, each smaller than the one below it\n\nrenderer.render(scene, camera);\n`),
    text: 'Stack three spheres into a snowman. The radius of the bottom one is 1.2, the middle one 0.8 and the head 0.5. They are white, and each one touches the one below it.',
    hint: 'A sphere sits around its centre. Two spheres touch when the distance between their centres is both radiuses added together. A basic material is visible without any light. Add them before the scene is drawn.',
    tests: [
      { id: 'three', label: 'the scene has 3 spheres', expr: `${meshes}.filter(m => m.geometry.type === 'SphereGeometry').length`, equals: 3 },
      { id: 'sizes', label: 'with radius 1.2, 0.8 and 0.5, from bottom to top', expr: `${meshes}.sort((a, b) => a.position.y - b.position.y).map(m => m.geometry.parameters.radius)`, equals: [1.2, 0.8, 0.5] },
      { id: 'touch', label: 'each one touches the one below it', expr: `(() => { const m = ${meshes}.sort((a, b) => a.position.y - b.position.y); return m.length === 3 && [1, 2].every(i => Math.abs(m[i].position.distanceTo(m[i - 1].position) - m[i].geometry.parameters.radius - m[i - 1].geometry.parameters.radius) < 0.15) })()` },
      { id: 'white', label: 'they are white', expr: `(() => { const m = ${meshes}; return m.length > 0 && m.every(x => x.material.color.getHexString() === 'ffffff') })()` },
    ],
    solution: solved(`const snow = new THREE.MeshBasicMaterial({ color: "white" });

function ball(radius, y) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 32), snow);
  mesh.position.y = y;
  scene.add(mesh);
}

ball(1.2, -1.5);
ball(0.8, 0.5);
ball(0.5, 1.8);

renderer.render(scene, camera);
`),
  },
  {
    ...base, id: 'orbit', level: 3, title: 'A planet with a moon', lesson: 'threejs/animation-loop',
    blurb: 'Use a group so the moon goes round while the planet spins.',
    files: files(`const planet = new THREE.Mesh(\n  new THREE.SphereGeometry(1, 32, 32),\n  new THREE.MeshStandardMaterial({ color: "#3b82f6" }),\n);\nscene.add(planet);\n\nconst moon = new THREE.Mesh(\n  new THREE.SphereGeometry(0.3, 16, 16),\n  new THREE.MeshStandardMaterial({ color: "#d1d5db" }),\n);\nscene.add(moon);\n\nrenderer.render(scene, camera);\n`),
    text: 'The screen is black because there is no light. Add a light, then make the moon travel round the planet at a distance of 3, over and over. The planet stays in the middle.',
    hint: 'You could work out the circle yourself, but there is an easier way: put the moon inside an invisible parent in the centre, move it 3 to the side, and turn the parent a little on every frame. Everything inside turns along.',
    tests: [
      { id: 'light', label: 'the scene has a light', expr: `(() => { let n = 0; scene.traverse(o => { if (o.isLight) n++ }); return n > 0 })()` },
      { id: 'distance', label: 'the moon is 3 away from the planet', expr: `(() => { scene.updateMatrixWorld(true); const a = new THREE.Vector3(), b = new THREE.Vector3(); return Math.round(moon.getWorldPosition(a).distanceTo(planet.getWorldPosition(b)) * 10) / 10 })()`, equals: 3 },
      { id: 'moves', label: 'the moon moves', expr: `(() => { const at = () => { scene.updateMatrixWorld(true); return moon.getWorldPosition(new THREE.Vector3()) }; const start = at(); return __until(() => at().distanceTo(start) > 0.05) })()` },
      { id: 'centre', label: 'the planet stays in the middle', expr: `(async () => { await __until(() => false, 300); scene.updateMatrixWorld(true); return planet.getWorldPosition(new THREE.Vector3()).length() < 0.01 && moon.getWorldPosition(new THREE.Vector3()).length() > 2.9 })()` },
    ],
    solution: solved(`const planet = new THREE.Mesh(
  new THREE.SphereGeometry(1, 32, 32),
  new THREE.MeshStandardMaterial({ color: "#3b82f6" }),
);
scene.add(planet);

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(0.3, 16, 16),
  new THREE.MeshStandardMaterial({ color: "#d1d5db" }),
);
moon.position.x = 3;

const orbit = new THREE.Group();
orbit.add(moon);
scene.add(orbit);

const sun = new THREE.DirectionalLight("white", 3);
sun.position.set(4, 3, 5);
scene.add(sun, new THREE.AmbientLight("white", 0.3));

renderer.setAnimationLoop(() => {
  planet.rotation.y += 0.005;
  orbit.rotation.y += 0.02;
  renderer.render(scene, camera);
});
`),
  },
]
