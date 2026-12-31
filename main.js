import * as THREE from 'three';

const MONTHS = [
  { name: 'January', file: 'january.jpeg', caption: 'A fresh page, and a whole year of possibilities.' },
  { name: 'February', file: 'february.jpeg', caption: 'A small moment that deserves a place in the sunshine.' },
  { name: 'March', file: 'march.jpeg', caption: 'New colours, new beginnings, and little things to celebrate.' },
  { name: 'April', file: 'april.jpeg', caption: 'The world feels brighter when we notice the little things.' },
  { name: 'May', file: 'may.jpeg', caption: 'A pocketful of sunshine for the days worth remembering.' },
  { name: 'June', file: 'june.jpeg', caption: 'Half a year of memories, and so much still to discover.' },
  { name: 'July', file: 'july.jpeg', caption: 'Some days turn into favourite stories without warning.' },
  { name: 'August', file: 'august.jpeg', caption: 'A reminder to pause, look around, and enjoy the view.' },
  { name: 'September', file: 'september.jpeg', caption: 'The best chapters are often made of ordinary moments.' },
  { name: 'October', file: 'october.jpeg', caption: 'A little colour for the pages that made us smile.' },
  { name: 'November', file: 'november.jpeg', caption: 'Grateful for the moments that made this year special.' },
  { name: 'December', file: 'december.jpeg', caption: 'One last page, and a thousand reasons to look forward.' },
];

const $ = (selector) => document.querySelector(selector);
const canvas = $('#gardenCanvas');
const introPanel = $('#introPanel');
const memoryPanel = $('#memoryPanel');
const finalePanel = $('#finalePanel');
const actionPanel = $('#actionPanel');
const mobileActionToggle = $('#mobileActionToggle');
const memoryToggle = $('#memoryToggle');
const monthImage = $('#monthImage');
const monthName = $('#monthName');
const monthCaption = $('#monthCaption');
const photoCount = $('#photoCount');
const monthDots = $('#monthDots');
const hintText = $('#hintText');
const sceneStatusText = $('#sceneStatusText');
const soundToggle = $('#soundToggle');
const noteModal = $('#noteModal');

let currentMonth = 0;
let appState = 'intro';
let memoryVisible = true;
let soundEnabled = false;
let audioContext = null;
let lastTime = 0;
let actionUntil = 0;
let activeAction = '';
let cameraTargetX = 0;
let cameraTargetY = 0;
let pointerX = 0;
let pointerY = 0;
let flashTime = 0;
let lanternBoost = 0;
const effects = [];
const clock = new THREE.Clock();
const textureLoader = new THREE.TextureLoader();
const photoTextures = [];

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a1430);
scene.fog = new THREE.FogExp2(0x101b35, 0.019);

const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 140);
camera.position.set(0, 7.4, 20.5);
camera.lookAt(0, 2.0, -3.1);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;

const hemi = new THREE.HemisphereLight(0xb9c9ff, 0x15251c, 1.55);
scene.add(hemi);
const moonLight = new THREE.DirectionalLight(0xc7d5ff, 2.1);
moonLight.position.set(-8, 16, -4);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(1024, 1024);
moonLight.shadow.camera.left = -24;
moonLight.shadow.camera.right = 24;
moonLight.shadow.camera.top = 22;
moonLight.shadow.camera.bottom = -22;
moonLight.shadow.bias = -0.0003;
scene.add(moonLight);
const warmFill = new THREE.PointLight(0xffa7c9, 36, 30, 2);
warmFill.position.set(0, 4.5, 2);
scene.add(warmFill);

const mat = (color, roughness = 0.76, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const grassMat = mat(0x173c33);
const grassMat2 = mat(0x1d493d);
const stoneMat = mat(0x9b9b9c, 0.86);
const stoneDark = mat(0x555c66, 0.9);
const darkMetal = mat(0x202b40, 0.44, 0.65);
const goldMetal = mat(0xd3a96f, 0.34, 0.7);
const warmGlass = new THREE.MeshStandardMaterial({ color: 0xffe1a4, emissive: 0xffaf49, emissiveIntensity: 2.25, roughness: 0.23 });
const flowerMats = [0xe85f91, 0xf3a0b8, 0xffd4dd, 0xf2b4d0, 0xb96caa, 0xffc16d, 0xf7e4d1].map(c => mat(c, 0.48));
const leafMat = mat(0x2f7250, 0.85);
const leafMat2 = mat(0x477f54, 0.86);

// Ground and garden floor
const ground = new THREE.Mesh(new THREE.CircleGeometry(42, 80), grassMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.16;
ground.receiveShadow = true;
scene.add(ground);
const meadow = new THREE.Mesh(new THREE.CircleGeometry(22, 72), grassMat2);
meadow.rotation.x = -Math.PI / 2;
meadow.position.y = -0.1;
meadow.receiveShadow = true;
scene.add(meadow);

// A circular stone courtyard made from individual radial paving stones.
const courtyard = new THREE.Mesh(new THREE.CircleGeometry(9.7, 80), stoneDark);
courtyard.rotation.x = -Math.PI / 2;
courtyard.position.y = -0.02;
courtyard.receiveShadow = true;
scene.add(courtyard);
const tileGeo = new THREE.BoxGeometry(1.05, 0.11, 0.76);
for (let ring = 1; ring <= 6; ring++) {
  const radius = ring * 1.43;
  const count = Math.max(12, Math.round(radius * 8));
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (ring % 2) * 0.06;
    const tile = new THREE.Mesh(tileGeo, (i + ring) % 7 === 0 ? stoneDark : stoneMat);
    tile.position.set(Math.sin(angle) * radius, 0.045, Math.cos(angle) * radius);
    tile.rotation.y = angle;
    tile.scale.setScalar(0.88 + Math.random() * 0.12);
    tile.castShadow = true;
    tile.receiveShadow = true;
    scene.add(tile);
  }
}

// Curved stone walkway approaching the flower arch.
for (let i = 0; i < 12; i++) {
  const z = 13 - i * 1.48;
  const width = 2.7 + Math.sin(i * 0.45) * 0.28;
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * width * 0.57;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(width * 0.52, 0.12, 1.05), (i + j) % 5 === 0 ? stoneDark : stoneMat);
    slab.position.set(x + Math.sin(i * 0.28) * 0.25, 0.06, z);
    slab.rotation.y = Math.sin(i * 0.22) * 0.035;
    slab.receiveShadow = true;
    slab.castShadow = true;
    scene.add(slab);
  }
}

// Central raised flower island.
const island = new THREE.Mesh(new THREE.CylinderGeometry(4.7, 5.1, 0.45, 72), mat(0x3c4c42));
island.position.set(0, 0.06, -5.5);
island.castShadow = true;
island.receiveShadow = true;
scene.add(island);
const islandRim = new THREE.Mesh(new THREE.TorusGeometry(4.72, 0.13, 10, 90), goldMetal);
islandRim.rotation.x = Math.PI / 2;
islandRim.position.set(0, 0.3, -5.5);
scene.add(islandRim);

// Flower clusters use instanced meshes to keep the scene smooth.
const petalGeo = new THREE.SphereGeometry(0.16, 8, 7);
petalGeo.scale(1.0, 0.34, 0.7);
const centerGeo = new THREE.SphereGeometry(0.075, 8, 7);
const petalInstances = [];
const centerInstances = [];
const maxFlowers = 1550;
for (let i = 0; i < flowerMats.length; i++) {
  petalInstances.push(new THREE.InstancedMesh(petalGeo, flowerMats[i], maxFlowers * 5));
  petalInstances[i].castShadow = true;
  scene.add(petalInstances[i]);
}
const centerInstance = new THREE.InstancedMesh(centerGeo, mat(0xffe3a1, 0.6), maxFlowers);
centerInstance.castShadow = true;
scene.add(centerInstance);
const dummy = new THREE.Object3D();
const petalCounts = new Array(flowerMats.length).fill(0);
let centerCount = 0;
function addFlower(x, y, z, scale = 1, colorIndex = null) {
  const colour = colorIndex === null ? Math.floor(Math.random() * flowerMats.length) : colorIndex;
  const base = petalCounts[colour];
  if (base + 5 >= maxFlowers * 5) return;
  for (let p = 0; p < 5; p++) {
    const angle = p / 5 * Math.PI * 2;
    dummy.position.set(x + Math.cos(angle) * 0.16 * scale, y + 0.1 * scale, z + Math.sin(angle) * 0.16 * scale);
    dummy.rotation.set(-0.12, -angle, Math.sin(angle) * 0.15);
    dummy.scale.set(1.0 * scale, 1.0 * scale, 1.0 * scale);
    dummy.updateMatrix();
    petalInstances[colour].setMatrixAt(base + p, dummy.matrix);
  }
  petalCounts[colour] += 5;
  if (centerCount < maxFlowers) {
    dummy.position.set(x, y + 0.145 * scale, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    centerInstance.setMatrixAt(centerCount++, dummy.matrix);
  }
}
function flushFlowers() {
  for (let i = 0; i < petalInstances.length; i++) {
    petalInstances[i].count = petalCounts[i];
    petalInstances[i].instanceMatrix.needsUpdate = true;
  }
  centerInstance.count = centerCount;
  centerInstance.instanceMatrix.needsUpdate = true;
}
// Flowers around the circular beds.
for (let i = 0; i < 520; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 5.0 + Math.random() * 3.7;
  const x = Math.sin(angle) * radius;
  const z = -5.4 + Math.cos(angle) * radius;
  addFlower(x, 0.22 + Math.random() * 0.08, z, 0.65 + Math.random() * 0.82);
}
// Foreground border flower beds.
for (let i = 0; i < 430; i++) {
  const side = Math.random() < 0.5 ? -1 : 1;
  const x = side * (6.2 + Math.random() * 7.6);
  const z = 11 - Math.random() * 24;
  addFlower(x, 0.16 + Math.random() * 0.05, z, 0.55 + Math.random() * 0.85);
}

// Low shrubs under the flower clusters.
const shrubGeo = new THREE.IcosahedronGeometry(0.4, 1);
for (let i = 0; i < 100; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 5.0 + Math.random() * 5.2;
  const shrub = new THREE.Mesh(shrubGeo, Math.random() > .5 ? leafMat : leafMat2);
  shrub.position.set(Math.sin(angle) * radius, 0.36, -5.5 + Math.cos(angle) * radius);
  shrub.scale.set(1.3 + Math.random(), .75 + Math.random() * .4, 1.2 + Math.random());
  shrub.castShadow = true;
  scene.add(shrub);
}

// Flower-covered arch along a curve.
const archPoints = [
  new THREE.Vector3(-3.6, 0.2, -10.6), new THREE.Vector3(-3.7, 2.6, -10.6),
  new THREE.Vector3(-3.0, 4.8, -10.6), new THREE.Vector3(-1.55, 5.55, -10.6),
  new THREE.Vector3(0, 5.72, -10.6), new THREE.Vector3(1.55, 5.55, -10.6),
  new THREE.Vector3(3.0, 4.8, -10.6), new THREE.Vector3(3.7, 2.6, -10.6), new THREE.Vector3(3.6, 0.2, -10.6),
];
const archCurve = new THREE.CatmullRomCurve3(archPoints);
const arch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 80, 0.17, 10, false), goldMetal);
arch.castShadow = true;
scene.add(arch);
for (let i = 0; i < 2; i++) {
  const x = i === 0 ? -3.6 : 3.6;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 3.6, 12), goldMetal);
  post.position.set(x, 1.8, -10.6);
  post.castShadow = true;
  scene.add(post);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 0.3, 16), stoneDark);
  base.position.set(x, 0.15, -10.6);
  scene.add(base);
}
for (let i = 0; i < 145; i++) {
  const t = 0.02 + Math.random() * 0.96;
  const p = archCurve.getPoint(t);
  const tangent = archCurve.getTangent(t);
  const side = (Math.random() - .5) * .5;
  addFlower(p.x + side + tangent.z * .16, p.y + (Math.random() - .5) * .34, p.z + (Math.random() - .5) * .45, 0.56 + Math.random() * .56);
}
flushFlowers();

// A large floral year sign behind the arch.
function makeTextSprite(text, color, stroke, font = 'bold 150px Georgia') {
  const c = document.createElement('canvas');
  c.width = 1000; c.height = 310;
  const ctx = c.getContext('2d');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = font;
  ctx.shadowColor = color; ctx.shadowBlur = 24;
  ctx.lineWidth = 9; ctx.strokeStyle = stroke;
  ctx.strokeText(text, 500, 157);
  const grad = ctx.createLinearGradient(0, 30, 0, 270);
  grad.addColorStop(0, '#fff2d9'); grad.addColorStop(.48, color); grad.addColorStop(1, '#b44f8d');
  ctx.fillStyle = grad; ctx.fillText(text, 500, 157);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(10.8, 3.35, 1);
  return sprite;
}
const yearSprite = makeTextSprite('2027', '#f1b6d1', 'rgba(255,240,215,.5)', 'bold 165px Georgia');
yearSprite.position.set(0, 7.2, -12.0);
scene.add(yearSprite);

// Twelve little photo stands around the garden.
const displayGroup = new THREE.Group();
scene.add(displayGroup);
const frameMat = mat(0xd5a87b, 0.36, 0.58);
const photoFrameGeo = new THREE.BoxGeometry(1.55, 1.16, 0.12);
for (let i = 0; i < MONTHS.length; i++) {
  const angle = (i / MONTHS.length) * Math.PI * 2;
  const x = Math.sin(angle) * 15.6;
  const z = -4.2 + Math.cos(angle) * 15.6;
  const frame = new THREE.Group();
  frame.position.set(x, 2.05, z);
  frame.rotation.y = Math.atan2(-x, -z + 4.2);
  const backing = new THREE.Mesh(photoFrameGeo, frameMat);
  backing.castShadow = true;
  frame.add(backing);
  const borderTop = new THREE.Mesh(new THREE.BoxGeometry(1.72, .09, .16), goldMetal);
  borderTop.position.y = .63; frame.add(borderTop);
  const borderBottom = borderTop.clone(); borderBottom.position.y = -.63; frame.add(borderBottom);
  const borderLeft = new THREE.Mesh(new THREE.BoxGeometry(.09, 1.25, .16), goldMetal);
  borderLeft.position.x = -.82; frame.add(borderLeft);
  const borderRight = borderLeft.clone(); borderRight.position.x = .82; frame.add(borderRight);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(.7, .2, .1), darkMetal);
  plaque.position.set(0, -.82, 0); frame.add(plaque);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(.045, .06, 1.25, 8), darkMetal);
  leg.position.set(0, -1.25, -.02); frame.add(leg);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(.28, .34, .09, 10), goldMetal);
  foot.position.set(0, -1.88, -.02); frame.add(foot);
  const imageMaterial = new THREE.MeshBasicMaterial({ color: 0x553d5a, side: THREE.DoubleSide });
  const image = new THREE.Mesh(new THREE.PlaneGeometry(1.43, 1.04), imageMaterial);
  image.position.z = .073;
  frame.add(image);
  frame.userData.monthIndex = i;
  frame.userData.imageMesh = image;
  displayGroup.add(frame);
  textureLoader.load(`./${MONTHS[i].file}`, (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    image.material.map = texture;
    image.material.color.set(0xffffff);
    image.material.needsUpdate = true;
    photoTextures[i] = texture;
  }, undefined, () => {
    // The local placeholder images are included with the project; this fallback keeps the display visible if one is removed.
    image.material.color.set(0x89627a);
  });
}

// Distant fence, hedges and garden trees.
const fenceMat = mat(0x263349, .52, .2);
for (let side = -1; side <= 1; side += 2) {
  for (let i = 0; i < 15; i++) {
    const z = -18 + i * 2.4;
    const x = side * 18.5;
    const hedge = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + Math.random() * .5, 1), leafMat);
    hedge.position.set(x, 1.0, z);
    hedge.scale.set(1.2, 1.1, 1.6);
    hedge.castShadow = true; scene.add(hedge);
    const post = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.45, .12), fenceMat);
    post.position.set(x - side * 1.25, .72, z);
    scene.add(post);
  }
}

// Lantern posts with warm emissive glass.
const lanternLights = [];
function addLantern(x, z, height = 3.2, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.075 * scale, .11 * scale, height, 10), darkMetal);
  pole.position.y = height / 2; pole.castShadow = true; group.add(pole);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.28 * scale, .38 * scale, .18 * scale, 12), goldMetal);
  base.position.y = .1; group.add(base);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(.6 * scale, .74 * scale, .6 * scale), darkMetal);
  housing.position.y = height + .25 * scale; group.add(housing);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(.43 * scale, .53 * scale, .43 * scale), warmGlass);
  glass.position.y = height + .25 * scale; group.add(glass);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(.48 * scale, .3 * scale, 4), goldMetal);
  roof.position.y = height + .78 * scale; roof.rotation.y = Math.PI / 4; group.add(roof);
  const light = new THREE.PointLight(0xffc078, 24 * scale, 9 * scale, 2);
  light.position.y = height + .28 * scale; group.add(light); lanternLights.push(light);
  scene.add(group);
}
[[-8, 7], [8, 7], [-8, -3], [8, -3], [-12, -12], [12, -12], [-4.8, -13], [4.8, -13]].forEach(([x, z], i) => addLantern(x, z, i < 4 ? 3.1 : 2.7, i < 4 ? 1 : .85));

// Glowing string lights overhead.
const wireMat = new THREE.MeshStandardMaterial({ color: 0x37445a, roughness: .7, metalness: .4 });
const stringPoints = [new THREE.Vector3(-13, 7, -5), new THREE.Vector3(-8, 6.0, -7), new THREE.Vector3(-2, 6.7, -8), new THREE.Vector3(4, 6.2, -7), new THREE.Vector3(12, 7.1, -4)];
const stringCurve = new THREE.CatmullRomCurve3(stringPoints);
scene.add(new THREE.Mesh(new THREE.TubeGeometry(stringCurve, 60, .025, 5, false), wireMat));
const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff1c5, emissive: 0xffd078, emissiveIntensity: 2.5 });
for (let i = 0; i < 29; i++) {
  const p = stringCurve.getPoint(i / 28);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 8), bulbMat);
  bulb.position.copy(p); scene.add(bulb);
  if (i % 7 === 0) {
    const light = new THREE.PointLight(0xffd38d, 5, 4, 2); light.position.copy(p); scene.add(light);
  }
}

// Moon and stars.
const moon = new THREE.Mesh(new THREE.SphereGeometry(1.35, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffe9c8 }));
moon.position.set(-14, 13, -23); scene.add(moon);
const moonGlow = new THREE.Mesh(new THREE.SphereGeometry(1.8, 24, 24), new THREE.MeshBasicMaterial({ color: 0xffdcae, transparent: true, opacity: .09 }));
moonGlow.position.copy(moon.position); scene.add(moonGlow);
const starsGeo = new THREE.BufferGeometry();
const starPositions = [];
for (let i = 0; i < 520; i++) {
  starPositions.push((Math.random() - .5) * 70, 7 + Math.random() * 25, -30 + (Math.random() - .5) * 45);
}
starsGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0xe8eaff, size: .095, transparent: true, opacity: .85 }));
scene.add(stars);

// Simple friendly storybook companions.
function makeAvatar(primary, hairColor, skinColor, x, z, height = 1) {
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  root.scale.setScalar(height);
  const body = new THREE.Group(); root.add(body);
  const skin = mat(skinColor, .82);
  const clothes = mat(primary, .72);
  const hair = mat(hairColor, .92);
  const shoes = mat(0x25273b, .8);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.31, .58, 5, 10), clothes);
  torso.position.y = 1.12; torso.castShadow = true; body.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.36, 18, 14), skin);
  head.position.y = 1.93; head.scale.set(1, 1.03, .92); head.castShadow = true; body.add(head);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(.37, 16, 12, 0, Math.PI * 2, 0, Math.PI * .57), hair);
  hairCap.position.set(0, 2.02, -.015); hairCap.scale.set(1.06, 1.12, 1.02); body.add(hairCap);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x231a24 });
  for (const ex of [-.13, .13]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 8), eyeMat);
    eye.position.set(ex, 1.94, .322); body.add(eye);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(.055, .012, 5, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0x9c4d57 }));
  smile.position.set(0, 1.83, .33); smile.rotation.z = Math.PI; body.add(smile);
  const arms = [];
  for (const side of [-1, 1]) {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * .34, 1.42, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .45, 4, 8), clothes);
    arm.position.set(0, -.26, 0); arm.rotation.z = side * -.15; arm.castShadow = true; armPivot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.105, 8, 8), skin);
    hand.position.set(0, -.53, .015); armPivot.add(hand);
    body.add(armPivot); arms.push(armPivot);
  }
  const legs = [];
  for (const side of [-1, 1]) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * .14, .62, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.105, .36, 4, 8), mat(0x293c60, .8));
    leg.position.y = -.23; leg.castShadow = true; legPivot.add(leg);
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 8), shoes);
    shoe.scale.set(1.25, .65, 1.5); shoe.position.set(0, -.48, .06); legPivot.add(shoe);
    body.add(legPivot); legs.push(legPivot);
  }
  root.userData = { body, arms, legs, baseX: x, baseZ: z, primary };
  scene.add(root);
  return root;
}
const avatarA = makeAvatar(0xb64870, 0x37223b, 0xe5b18d, -0.72, 7.2, 1.03);
const avatarB = makeAvatar(0x397ab7, 0x2d2634, 0xdba17b, 0.78, 7.35, 1.06);

// Ground-level petals and small firefly particles.
const fireflies = [];
for (let i = 0; i < 52; i++) {
  const fly = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffe6a7 }));
  fly.position.set((Math.random() - .5) * 28, .65 + Math.random() * 3.8, (Math.random() - .5) * 28 - 2);
  fly.userData = { baseY: fly.position.y, phase: Math.random() * Math.PI * 2, speed: .6 + Math.random() * 1.5 };
  scene.add(fly); fireflies.push(fly);
}

// Helpers for scene particles.
const particleGeometry = new THREE.SphereGeometry(.075, 6, 6);
function burst(type = 'confetti') {
  const count = type === 'fireworks' ? 105 : 75;
  const group = new THREE.Group();
  const materials = [0xffd68d, 0xf49ac2, 0xc6b3f4, 0xeef2ff, 0xff829f].map(c => new THREE.MeshBasicMaterial({ color: c }));
  for (let i = 0; i < count; i++) {
    const shape = type === 'confetti' ? new THREE.BoxGeometry(.09, .16, .025) : particleGeometry;
    const m = new THREE.Mesh(shape, materials[i % materials.length]);
    m.position.set((Math.random() - .5) * .8, 0, (Math.random() - .5) * .8);
    m.userData.velocity = new THREE.Vector3((Math.random() - .5) * (type === 'fireworks' ? 8 : 3.8), Math.random() * (type === 'fireworks' ? 7 : 5) + 2.2, (Math.random() - .5) * (type === 'fireworks' ? 8 : 3.8));
    m.userData.spin = (Math.random() - .5) * 7;
    group.add(m);
  }
  group.position.set((Math.random() - .5) * 5, type === 'fireworks' ? 5.3 : 3.8, -3 + (Math.random() - .5) * 3);
  scene.add(group);
  effects.push({ group, type, age: 0, duration: type === 'fireworks' ? 2.8 : 4.2 });
}

function playChime(frequency = 660) {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine'; osc.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.045, audioContext.currentTime + .035);
    gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + .42);
    osc.connect(gain); gain.connect(audioContext.destination);
    osc.start(); osc.stop(audioContext.currentTime + .45);
  } catch (error) { console.debug('Audio is unavailable in this browser.', error); }
}

function setMemoryVisible(visible) {
  memoryVisible = Boolean(visible);
  memoryPanel.hidden = !memoryVisible;
  memoryToggle.hidden = appState !== 'gallery';
  memoryToggle.innerHTML = memoryVisible
    ? 'Hide memories <span aria-hidden="true">⌃</span>'
    : 'Show memories <span aria-hidden="true">✿</span>';
  memoryToggle.setAttribute('aria-expanded', String(memoryVisible));
}

function setState(state) {
  appState = state;
  introPanel.hidden = state !== 'intro';
  finalePanel.hidden = state !== 'finale';
  actionPanel.hidden = state !== 'gallery';
  mobileActionToggle.hidden = state !== 'gallery';
  if (state === 'gallery') setMemoryVisible(true);
  else {
    memoryPanel.hidden = true;
    memoryToggle.hidden = true;
  }
  if (state !== 'gallery') actionPanel.classList.remove('mobile-open');
  const hints = {
    intro: ['The garden is ready when you are.', 'WAITING TO BEGIN'],
    gallery: ['Take your time. Every month has a little story.', 'EXPLORING MEMORIES'],
    finale: ['A bright new chapter begins.', 'HAPPY NEW YEAR 2027'],
  };
  hintText.textContent = hints[state][0];
  sceneStatusText.textContent = hints[state][1];
  if (state === 'finale') {
    cameraTargetX = 0; cameraTargetY = -0.5;
    burst('confetti'); burst('fireworks');
    yearSprite.material.opacity = 1;
  }
}

function buildMonthDots() {
  monthDots.innerHTML = '';
  MONTHS.forEach((month, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `month-dot${index === currentMonth ? ' active' : ''}`;
    dot.setAttribute('aria-label', `Show ${month.name}`);
    dot.title = month.name;
    dot.addEventListener('click', () => showMonth(index));
    monthDots.append(dot);
  });
}

function showMonth(index) {
  if (appState === 'gallery') setMemoryVisible(true);
  currentMonth = (index + MONTHS.length) % MONTHS.length;
  const month = MONTHS[currentMonth];
  monthImage.classList.add('changing');
  window.setTimeout(() => {
    monthImage.src = `./${month.file}`;
    monthImage.alt = `${month.name} memory for Anu`;
    monthImage.onload = () => monthImage.classList.remove('changing');
    monthImage.onerror = () => monthImage.classList.remove('changing');
  }, 120);
  monthName.textContent = month.name;
  monthCaption.textContent = month.caption;
  photoCount.textContent = `${String(currentMonth + 1).padStart(2, '0')} / 12`;
  buildMonthDots();
  playChime(520 + currentMonth * 22);
}

function beginJourney() {
  setState('gallery');
  currentMonth = 0;
  showMonth(0);
  camera.position.set(0, 6.6, 18.5);
  cameraTargetX = 0;
  cameraTargetY = 0;
  avatarA.userData.baseZ = 6.4;
  avatarB.userData.baseZ = 6.4;
  playChime(740);
}

function nextMonth() {
  if (currentMonth === 11) {
    setState('finale');
    playChime(880);
  } else {
    showMonth(currentMonth + 1);
  }
}
function previousMonth() { showMonth(currentMonth - 1); }

function performAction(action) {
  if (appState !== 'gallery') return;
  setMemoryVisible(false);
  activeAction = action;
  actionUntil = clock.elapsedTime + (action === 'fireworks' || action === 'confetti' ? 2.6 : 2.2);
  document.querySelectorAll('.action-button').forEach(btn => btn.classList.toggle('active', btn.dataset.action === action));
  playChime(480 + ['wave','dance','spin','highfive','fireworks','confetti','lanterns','walk'].indexOf(action) * 45);
  if (action === 'fireworks') { burst('fireworks'); burst('fireworks'); flashTime = clock.elapsedTime + .35; }
  if (action === 'confetti') { burst('confetti'); burst('confetti'); }
  if (action === 'lanterns') lanternBoost = clock.elapsedTime + 4;
  if (action === 'walk') {
    avatarA.userData.baseZ = 5.4;
    avatarB.userData.baseZ = 5.4;
  }
}

$('#beginButton').addEventListener('click', beginJourney);
$('#prevMonth').addEventListener('click', previousMonth);
$('#nextMonth').addEventListener('click', nextMonth);
$('#replayButton').addEventListener('click', () => { setState('gallery'); showMonth(0); });
$('#readNoteButton').addEventListener('click', () => { noteModal.hidden = false; });
$('#closeNoteButton').addEventListener('click', () => { noteModal.hidden = true; });
noteModal.addEventListener('click', (event) => { if (event.target === noteModal) noteModal.hidden = true; });
$('#mobileActionToggle').addEventListener('click', () => actionPanel.classList.toggle('mobile-open'));
memoryToggle.addEventListener('click', () => setMemoryVisible(!memoryVisible));
document.querySelectorAll('.action-button').forEach(btn => btn.addEventListener('click', () => performAction(btn.dataset.action)));
soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundToggle.classList.toggle('is-off', !soundEnabled);
  soundToggle.setAttribute('aria-label', soundEnabled ? 'Disable sound effects' : 'Enable sound effects');
  if (soundEnabled) playChime(720);
});
$('#fullscreenToggle').addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement) await $('#app').requestFullscreen();
    else await document.exitFullscreen();
  } catch (error) { console.debug('Fullscreen is unavailable.', error); }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { noteModal.hidden = true; actionPanel.classList.remove('mobile-open'); return; }
  if (noteModal.hidden === false) return;
  if (appState === 'intro' && event.key === 'Enter') { beginJourney(); return; }
  if (appState === 'gallery') {
    if (event.key.toLowerCase() === 'm') { setMemoryVisible(!memoryVisible); return; }
    if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'e') { nextMonth(); return; }
    if (event.key === 'ArrowLeft') { previousMonth(); return; }
    if (/^[1-8]$/.test(event.key)) {
      const names = ['wave','dance','spin','highfive','fireworks','confetti','lanterns','walk'];
      performAction(names[Number(event.key) - 1]);
    }
  } else if (appState === 'finale' && event.key.toLowerCase() === 'r') {
    setState('gallery'); showMonth(0);
  }
});

canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  pointerX = ((event.clientX - rect.left) / rect.width - .5) * 2;
  pointerY = ((event.clientY - rect.top) / rect.height - .5) * 2;
});
canvas.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });

function resize() {
  const width = canvas.clientWidth || 1;
  const height = canvas.clientHeight || 1;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.fov = width < 620 ? 49 : width < 900 ? 46 : 44;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

function updateAvatar(avatar, time, offset = 0) {
  const data = avatar.userData;
  const body = data.body;
  const elapsed = time + offset;
  body.position.y = Math.sin(elapsed * 2.2) * .035;
  body.rotation.z = Math.sin(elapsed * 1.35) * .025;
  data.legs[0].rotation.x = Math.sin(elapsed * 2.1) * .035;
  data.legs[1].rotation.x = -Math.sin(elapsed * 2.1) * .035;
  data.arms[0].rotation.z = Math.sin(elapsed * 1.4) * .045 - .08;
  data.arms[1].rotation.z = -Math.sin(elapsed * 1.4) * .045 + .08;
  if (activeAction && time < actionUntil) {
    const phase = (time * 5.5) % (Math.PI * 2);
    if (activeAction === 'wave') data.arms[1].rotation.z = -1.75 + Math.sin(phase) * .52;
    if (activeAction === 'dance') { body.rotation.z = Math.sin(phase) * .27; body.position.y = .13 + Math.abs(Math.sin(phase)) * .13; }
    if (activeAction === 'spin') avatar.rotation.y += .035;
    if (activeAction === 'highfive') { data.arms[avatar === avatarA ? 1 : 0].rotation.z = avatar === avatarA ? -1.85 : 1.85; }
    if (activeAction === 'walk') {
      data.legs[0].rotation.x = Math.sin(phase) * .55;
      data.legs[1].rotation.x = -Math.sin(phase) * .55;
      avatar.position.z = THREE.MathUtils.lerp(avatar.position.z, data.baseZ - .65, .03);
    }
  } else {
    if (activeAction) {
      activeAction = '';
      document.querySelectorAll('.action-button').forEach(btn => btn.classList.remove('active'));
    }
    avatar.position.z = THREE.MathUtils.lerp(avatar.position.z, data.baseZ, .02);
    avatar.rotation.y = THREE.MathUtils.lerp(avatar.rotation.y, 0, .025);
  }
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), .04);
  const time = clock.elapsedTime;
  lastTime = time;
  stars.rotation.y += delta * .003;
  yearSprite.material.rotation = Math.sin(time * .4) * .008;
  yearSprite.position.y = 7.2 + Math.sin(time * .8) * .08;
  fireflies.forEach((fly) => {
    fly.position.y = fly.userData.baseY + Math.sin(time * fly.userData.speed + fly.userData.phase) * .28;
    fly.position.x += Math.sin(time * .3 + fly.userData.phase) * .0008;
  });
  const boost = time < lanternBoost ? 1.9 : 1;
  lanternLights.forEach((light, i) => { light.intensity = (20 + Math.sin(time * 2.2 + i) * 1.8) * boost; });
  updateAvatar(avatarA, time, 0);
  updateAvatar(avatarB, time, 1.2);

  effects.forEach((effect, index) => {
    effect.age += delta;
    effect.group.children.forEach((particle) => {
      particle.position.addScaledVector(particle.userData.velocity, delta);
      particle.userData.velocity.y -= 5.2 * delta;
      particle.rotation.x += particle.userData.spin * delta;
      particle.rotation.z += particle.userData.spin * .6 * delta;
      particle.material.transparent = true;
      particle.material.opacity = Math.max(0, 1 - effect.age / effect.duration);
    });
    if (effect.age > effect.duration) {
      scene.remove(effect.group);
      effect.group.children.forEach(p => { p.geometry.dispose(); p.material.dispose(); });
      effects.splice(index, 1);
    }
  });
  if (flashTime && time < flashTime) {
    scene.background.setRGB(0.65, 0.58, 0.75);
  } else if (flashTime) {
    flashTime = 0;
    scene.background.set(0x0a1430);
  }

  const desiredX = pointerX * .62 + cameraTargetX;
  const desiredY = 7.25 + (pointerY * -.24) + cameraTargetY;
  camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredX, .018);
  camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY, .025);
  camera.position.z = THREE.MathUtils.lerp(camera.position.z, appState === 'gallery' ? 18.1 : 20.5, .018);
  const lookTarget = new THREE.Vector3(pointerX * .65, 2.0 + pointerY * -.18, -3.2);
  camera.lookAt(lookTarget);
  renderer.render(scene, camera);
}

setState('intro');
animate();
