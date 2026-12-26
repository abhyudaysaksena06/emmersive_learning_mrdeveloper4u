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

const light = `const sun = new THREE.DirectionalLight("white", 3);
sun.position.set(3, 6, 4);
scene.add(sun, new THREE.AmbientLight("white", 0.6));
`
const draw = `
renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
});
`
// a click, or a move, in the middle of what the learner sees of an object
const pointAt = (type, object) => `(() => { scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); const p = ${object}.getWorldPosition(new THREE.Vector3()).project(camera), box = renderer.domElement.getBoundingClientRect(); const at = { bubbles: true, clientX: box.left + (p.x + 1) / 2 * box.width, clientY: box.top + (1 - p.y) / 2 * box.height }; ${type}.forEach(t => renderer.domElement.dispatchEvent(new PointerEvent(t, at))) })()`
const CLICK = `['pointermove', 'pointerdown', 'pointerup', 'click']`

const TABLE = `const wood = new THREE.MeshStandardMaterial({ color: "#b07a4a" });

const tableTop = new THREE.Mesh(new THREE.BoxGeometry(4, 0.2, 2), wood);
scene.add(tableTop);
`
const RESIZE = `const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.4, 0.4, 120, 16),
  new THREE.MeshNormalMaterial(),
);
scene.add(knot);
${draw}`
const SHADOW = `const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 12),
  new THREE.MeshStandardMaterial({ color: "#c9b99a" }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1;
scene.add(floor);

const ball = new THREE.Mesh(
  new THREE.SphereGeometry(1, 32, 32),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
ball.position.y = 1;
scene.add(ball);

${light}`
const CUBES = `${light}
const cubes = [-3, 0, 3].map((x) => {
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.5, 1.5),
    new THREE.MeshStandardMaterial({ color: "gray" }),
  );
  cube.position.x = x;
  scene.add(cube);
  return cube;
});
${draw}`
const DOOR = `${light}
const wall = new THREE.Mesh(
  new THREE.BoxGeometry(0.3, 4, 0.3),
  new THREE.MeshStandardMaterial({ color: "#8a8f9c" }),
);
wall.position.x = -1.15;
scene.add(wall);

const door = new THREE.Mesh(
  new THREE.BoxGeometry(2, 4, 0.1),
  new THREE.MeshStandardMaterial({ color: "#b07a4a" }),
);
`
const CAR = `${light}
const car = new THREE.Mesh(
  new THREE.BoxGeometry(1, 0.6, 1.6),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
scene.add(car);
`

export default [
  {
    ...base, id: 'table', level: 1, title: 'Give the table legs', lesson: 'threejs/position-rotation-scale',
    blurb: 'Four legs, one in each corner, placed with x, y and z.',
    files: files(`${light}\n${TABLE}\n// four legs\n${draw}`),
    text: 'The table top is 4 wide, 0.2 thick and 2 deep, and it floats at 0, 0, 0. Give it four legs: boxes that are 0.2 wide, 2 tall and 0.2 deep. Put one under each corner. The top of each leg touches the underside of the table, and no leg sticks out.',
    hint: 'A box sits around its centre, so its position is where its middle goes. How far below 0 is the underside of the table, and how far below that is the middle of a leg? For the corners, use plus and minus on x and on z. A loop saves you from writing it four times.',
    tests: [
      { id: 'four', label: 'the scene has 4 legs, 2 tall', expr: `${meshes}.filter(m => m.geometry.parameters.height === 2).length`, equals: 4 },
      { id: 'under', label: 'they touch the underside of the table', expr: `(() => { const b = new THREE.Box3(), legs = ${meshes}.filter(m => m.geometry.parameters.height === 2); return legs.length === 4 && legs.every(m => Math.abs(b.setFromObject(m).max.y + 0.1) < 0.02) })()` },
      { id: 'corners', label: 'one is in each corner, and none sticks out', expr: `(() => { const b = new THREE.Box3(), legs = ${meshes}.filter(m => m.geometry.parameters.height === 2).map(m => b.setFromObject(m).clone()); const at = new Set(legs.map(l => [Math.sign(l.min.x + l.max.x), Math.sign(l.min.z + l.max.z)].join())); return legs.length === 4 && ['1,1', '1,-1', '-1,1', '-1,-1'].every(c => at.has(c)) && legs.every(l => { const x = Math.max(-l.min.x, l.max.x), z = Math.max(-l.min.z, l.max.z); return x > 1.6 && x < 2.01 && z > 0.6 && z < 1.01 }) })()` },
    ],
    solution: solved(`${light}
${TABLE}
for (const x of [-1.9, 1.9]) {
  for (const z of [-0.9, 0.9]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2, 0.2), wood);
    leg.position.set(x, -1.1, z);
    scene.add(leg);
  }
}
${draw}`),
  },
  {
    ...base, id: 'resize', level: 1, title: 'Fit every window', lesson: 'threejs/resize-pixel-ratio',
    blurb: 'Keep the scene sharp and unstretched when the window changes.',
    files: files(RESIZE),
    text: 'Make the preview narrower and the scene is cut off. When the window changes size, the canvas should fill it again, and the shape must not look stretched.',
    hint: 'The window has an event for this. Three things depend on its size: the size of the renderer, the aspect of the camera, and the numbers the camera works out from it, which it only updates when you ask.',
    tests: [
      { id: 'canvas', label: 'the canvas is as wide as a phone screen of 390', expr: `atWidth(390).then(() => Math.round(renderer.domElement.getBoundingClientRect().width))`, equals: 390 },
      { id: 'aspect', label: 'the camera has the new aspect', expr: `atWidth(700).then(() => Math.abs(camera.aspect - innerWidth / innerHeight) < 0.01 && innerWidth === 700)` },
      { id: 'matrix', label: 'and uses it, so nothing is stretched', expr: `atWidth(500).then(() => { const e = camera.projectionMatrix.elements; return Math.abs(e[5] / e[0] - innerWidth / innerHeight) < 0.01 && innerWidth === 500 })` },
    ],
    solution: solved(`${RESIZE}
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
`),
  },
  {
    ...base, id: 'shadow', level: 2, title: 'Put the ball on the ground', lesson: 'threejs/shadows',
    blurb: 'Without a shadow, nobody can tell that the ball is in the air.',
    files: files(`${SHADOW}${draw}`),
    text: 'Is the ball lying on the floor or flying? Only a shadow can tell. Make the ball throw a shadow on the floor.',
    hint: 'Shadows are off everywhere because they cost time. Four things have to agree: the renderer draws them, the light makes them, one object throws them and another one catches them.',
    tests: [
      { id: 'renderer', label: 'the renderer draws shadows', expr: `renderer.shadowMap.enabled` },
      { id: 'light', label: 'the sun makes shadows', expr: `sun.castShadow` },
      { id: 'ball', label: 'the ball throws one', expr: `ball.castShadow` },
      { id: 'floor', label: 'the floor catches it', expr: `floor.receiveShadow` },
    ],
    solution: solved(`renderer.shadowMap.enabled = true;

${SHADOW}
sun.castShadow = true;
ball.castShadow = true;
floor.receiveShadow = true;
${draw}`),
  },
  {
    ...base, id: 'click', level: 2, title: 'Click a cube', lesson: 'threejs/click-hover',
    blurb: 'Find out which cube is under the mouse, and change only that one.',
    files: files(CUBES),
    text: 'When someone clicks a cube, it turns gold (use the color name "gold"). The other cubes stay as they are, and a click next to the cubes does nothing.',
    hint: 'A canvas does not know what is drawn on it, so you shoot a ray from the camera through the mouse and ask what it hits. The ray wants the mouse position as numbers from -1 to 1, with up as plus. The list of hits is empty when someone clicks the background.',
    tests: [
      { id: 'middle', label: 'clicking the cube in the middle turns it gold', expr: `(${pointAt(CLICK, 'cubes[1]')}, __until(() => cubes[1].material.color.getHexString() === 'ffd700', 600))` },
      { id: 'others', label: 'the other two stay gray', expr: `cubes[1].material.color.getHexString() === 'ffd700' && [0, 2].every(i => cubes[i].material.color.getHexString() === '808080')` },
      { id: 'left', label: 'the cube on the left can be clicked too', expr: `(${pointAt(CLICK, 'cubes[0]')}, __until(() => cubes[0].material.color.getHexString() === 'ffd700' && cubes[2].material.color.getHexString() === '808080', 600))` },
    ],
    solution: solved(`${CUBES}
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener("click", (event) => {
  const box = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - box.left) / box.width) * 2 - 1;
  mouse.y = 1 - ((event.clientY - box.top) / box.height) * 2;

  raycaster.setFromCamera(mouse, camera);
  const [hit] = raycaster.intersectObjects(cubes);
  if (hit) hit.object.material.color.set("gold");
});
`),
  },
  {
    ...base, id: 'door', level: 2, title: 'Open the door', lesson: 'threejs/groups-pivots',
    blurb: 'A door turns around its hinge, not around its middle.',
    files: files(`${DOOR}scene.add(door);\n${draw}`),
    text: 'The door is 2 wide, and its left edge touches the post at x = -1. Open it by a quarter turn (Math.PI / 2, in either direction). The hinge edge must stay at the post. If you only turn the door itself, it spins around its middle.',
    hint: 'Everything turns around its own zero point. Put an invisible parent where the hinge is, hang the door in it so that its edge is at the zero point of the parent, and turn the parent.',
    tests: [
      { id: 'turned', label: 'the door is turned by a quarter', expr: `(() => { scene.updateMatrixWorld(true); const side = new THREE.Vector3(1, 0, 0).transformDirection(door.matrixWorld); return Math.abs(side.x) < 0.02 && Math.abs(side.z) > 0.98 })()` },
      { id: 'hinge', label: 'one edge is still at the post', expr: `(() => { scene.updateMatrixWorld(true); const side = new THREE.Vector3(1, 0, 0).transformDirection(door.matrixWorld); return Math.abs(side.z) > 0.98 && [-1, 1].some(x => door.localToWorld(new THREE.Vector3(x, 0, 0)).distanceTo(new THREE.Vector3(-1, 0, 0)) < 0.1) })()` },
      { id: 'size', label: 'the door is still 2 wide and 4 tall', expr: `(() => { scene.updateMatrixWorld(true); let root = door; while (root.parent) root = root.parent; const b = new THREE.Box3().setFromObject(door).getSize(new THREE.Vector3()); return root === scene && Math.abs(Math.max(b.x, b.z) - 2) < 0.1 && Math.abs(b.y - 4) < 0.05 })()` },
    ],
    solution: solved(`${DOOR}
const hinge = new THREE.Group();
hinge.position.x = -1;
door.position.x = 1;
hinge.add(door);
scene.add(hinge);

hinge.rotation.y = -Math.PI / 2;
${draw}`),
  },
  {
    ...base, id: 'stars', level: 2, title: 'A sky full of stars', lesson: 'threejs/particles',
    blurb: 'A thousand points from one list of numbers.',
    files: files(`// 1000 stars\n${draw}`),
    text: 'Fill the space around the camera with exactly 1000 stars. Each star gets a random place between -20 and 20 on x, y and z. Draw them all as a single object, not as 1000 meshes.',
    hint: 'Points are drawn from a geometry that only has positions: one long list with three numbers for each star, x, y and z. Math.random() gives 0 to 1, so think about how to stretch and move that range. The special material for points has a size.',
    tests: [
      { id: 'points', label: 'the scene has one Points object', expr: `(() => { let n = 0; scene.traverse(o => { if (o.isPoints) n++ }); return n })()`, equals: 1 },
      { id: 'count', label: 'it has 1000 stars', expr: `(() => { let n = 0; scene.traverse(o => { if (o.isPoints) n = o.geometry.attributes.position?.count ?? 0 }); return n })()`, equals: 1000 },
      { id: 'spread', label: 'they fill the space from -20 to 20 in every direction', expr: `(() => { let p; scene.traverse(o => { if (o.isPoints) p = o }); if (!p?.geometry.attributes.position) return false; const a = p.geometry.attributes.position; return [0, 1, 2].every(i => { const v = Array.from({ length: a.count }, (_, n) => a.getComponent(n, i)); const low = Math.min(...v), high = Math.max(...v); return low >= -20 && low < -15 && high <= 20 && high > 15 }) })()` },
    ],
    solution: solved(`const count = 1000;
const positions = new Float32Array(count * 3);
for (let i = 0; i < positions.length; i++) {
  positions[i] = (Math.random() - 0.5) * 40;
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const stars = new THREE.Points(
  geometry,
  new THREE.PointsMaterial({ color: "white", size: 0.12 }),
);
scene.add(stars);
${draw}`),
  },
  {
    ...base, id: 'drive', level: 3, title: 'Drive with the arrow keys', lesson: 'threejs/keyboard-character',
    blurb: 'Smooth movement while a key is held, and none when it is not.',
    files: files(`${CAR}${draw}`),
    text: 'Click the preview, then drive the car: the right arrow moves it to the right and the left arrow to the left. It keeps moving for as long as the key is held, and it stops when the key is let go.',
    hint: 'Do not move the car in the key event, because a held key starts slowly and stutters. Only remember there which keys are down, and forget them when they come up. Then let every frame look at that memory and move the car a little.',
    tests: [
      { id: 'right', label: 'holding the right arrow keeps moving it right', expr: `(async () => { const start = car.position.x; dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight', bubbles: true })); const began = await __until(() => car.position.x > start + 0.001, 1500), then = car.position.x; const more = await __until(() => car.position.x > then + 0.01, 1500); dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight', code: 'ArrowRight', bubbles: true })); return began && more })()` },
      { id: 'stop', label: 'it stops when the key is let go', expr: `(async () => { await __until(() => false, 700); const at = car.position.x; await __until(() => false, 300); return at > 0 && Math.abs(car.position.x - at) < 0.01 })()` },
      { id: 'left', label: 'the left arrow moves it left', expr: `(async () => { const start = car.position.x; dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', code: 'ArrowLeft', bubbles: true })); const moved = await __until(() => car.position.x < start - 0.01, 1500); dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowLeft', code: 'ArrowLeft', bubbles: true })); return moved })()` },
    ],
    solution: solved(`${CAR}
const held = new Set();
addEventListener("keydown", (event) => held.add(event.key));
addEventListener("keyup", (event) => held.delete(event.key));

const timer = new THREE.Timer();
const speed = 4; // units per second

renderer.setAnimationLoop((time) => {
  timer.update(time);
  const step = speed * timer.getDelta();
  if (held.has("ArrowRight")) car.position.x += step;
  if (held.has("ArrowLeft")) car.position.x -= step;
  renderer.render(scene, camera);
});
`),
  },
  {
    ...base, id: 'crowd', level: 3, title: '400 boxes in one go', lesson: 'threejs/instancing',
    blurb: 'Draw a whole city block with a single draw call.',
    files: files(`camera.position.set(0, 14, 22);\ncamera.lookAt(0, 0, 0);\n\n${light}\n// 20 rows with 20 boxes each\n${draw}`),
    text: 'Draw a square of 20 by 20 boxes that lie next to each other on the ground, one unit apart from middle to middle. 400 separate meshes would slow a phone down, so use a single InstancedMesh.',
    hint: 'An instanced mesh takes a geometry, a material and how many copies you want. All copies start in the same spot. Give each number its own place with a matrix: an empty helper object can work the matrix out for you when you set its position. Two loops give you the rows and columns.',
    tests: [
      { id: 'one', label: 'the scene has one InstancedMesh with 400 copies', expr: `${meshes}.map(m => m.isInstancedMesh ? m.count : 'a normal mesh')`, equals: [400] },
      { id: 'places', label: 'every copy has its own place', expr: `(() => { const m = ${meshes}.find(m => m.isInstancedMesh); if (!m) return 0; const x = new THREE.Matrix4(), p = new THREE.Vector3(), seen = new Set(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, x); p.setFromMatrixPosition(x); seen.add(Math.round(p.x * 10) + '/' + Math.round(p.z * 10)) } return seen.size })()`, equals: 400 },
      { id: 'square', label: 'together they form a square of 20 by 20', expr: `(() => { const m = ${meshes}.find(m => m.isInstancedMesh); if (!m) return []; const x = new THREE.Matrix4(), b = new THREE.Box3(), p = new THREE.Vector3(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, x); b.expandByPoint(p.setFromMatrixPosition(x)) } b.getSize(p); return [Math.round(p.x * 10) / 10 + 1, Math.round(p.z * 10) / 10 + 1] })()`, equals: [20, 20] },
    ],
    solution: solved(`camera.position.set(0, 14, 22);
camera.lookAt(0, 0, 0);

${light}
const boxes = new THREE.InstancedMesh(
  new THREE.BoxGeometry(0.7, 0.7, 0.7),
  new THREE.MeshStandardMaterial({ color: "#d97d5a" }),
  400,
);

const helper = new THREE.Object3D();
let i = 0;
for (let x = 0; x < 20; x++) {
  for (let z = 0; z < 20; z++) {
    helper.position.set(x - 9.5, 0, z - 9.5);
    helper.updateMatrix();
    boxes.setMatrixAt(i, helper.matrix);
    i++;
  }
}
scene.add(boxes);
${draw}`),
  },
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
