// Neutral studio for the panther. t = view index (VIEWS). Set film.pose / film.neutral through --eval.
// node tools/still.mjs --entry tests/panther.js --t 0,1,2,3,4,5,6,7 --w 640 --h 480 --cols 4 --out out/panther/turn
import * as THREE from 'three';
import { createPanther } from '../src/panther/index.js';
import { PAL } from '../src/config.js';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 2000);
const bg = new THREE.Color('#cbb9a2'); scene.background = bg;
const key = new THREE.DirectionalLight('#ffe2b8', 4.5); key.position.set(60, 110, 80); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 }); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.05;
const rim = new THREE.DirectionalLight('#ffc890', 5); rim.position.set(-120, 40, -60);
scene.add(key, rim, new THREE.HemisphereLight('#fff0dd', '#6b5546', 1.6));
const look = { shared: {}, mat: ({ color = '#888', emissive = '#000', emissiveIntensity = 1, metalness = 0, roughness = 0.85, flat = true, ...r } = {}) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity, metalness, roughness, flatShading: flat, ...r }) };
const env = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.background = new THREE.Color('#8a7460'); es.add(new THREE.Mesh(new THREE.SphereGeometry(8, 16, 8), new THREE.MeshBasicMaterial({ color: '#fff' })).translateX(30).translateY(20));
scene.environment = env.fromScene(es).texture; scene.environmentIntensity = 0.35;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b59f86', roughness: 0.95 })); floor.receiveShadow = true; scene.add(floor);
const t0 = performance.now(), p = createPanther({ THREE, renderer, scene, camera, look }); console.warn('panther start-up', Math.round(performance.now() - t0), 'ms, triangles', p.triangles);
scene.add(p.group);
const sil = new THREE.MeshBasicMaterial({ color: '#000' });
const A = [4, 18, 0], NEUTRAL = { pos: [0, 26, 0], yaw: 0, head: { pitch: -0.12 }, tail: { pitch: 0.1, curl: 1.35, wave: 0.1 } };
const VIEWS = [
  { d: [0, 0.06, 1], at: A, r: 104 }, { d: [0.75, 0.22, 0.75], at: A, r: 104 }, { d: [1, 0.05, 0], at: A, r: 100 }, { d: [-1, 0.14, 0], at: A, r: 100 },
  { d: [0.001, 1, 0], at: [2, 18, 0], r: 118 }, { d: [0, 0, 1], at: A, r: 104, sil: 1 }, { d: [-0.7, 0.25, 0.75], at: A, r: 104 }, { d: [0.55, -0.12, 0.85], at: [6, 16, 0], r: 90, nofloor: 1 },
  ...[[1, 0.02, 0], [1, 0.12, 0.7], [0, 0, 1], [0.6, 0.9, 0.3], [1, -0.45, 0.3], [1, 0.35, 0], [1, 0, 0.35], [-0.7, 0.5, 0.7]].map((d) => ({ d, head: 1, r: 34 })),
  { d: [0.8, 0.45, 0.6], at: [16, 2.5, 6.4], r: 24 }, { d: [0.1, 0.1, 1], at: [15.5, 3, 6.4], r: 24 }, { d: [1, 0.12, 0], at: [15.5, 3, 6.4], r: 24 }, { d: [0.25, -1, 0.2], at: [16, 0, 6.4], r: 24, nofloor: 1 },
];
window.__ready = Promise.resolve(true);
window.__film = {
  THREE, scene, camera, panther: p, VIEWS, NEUTRAL, pose: null, floor, bg,
  resize: (w, h) => { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
  renderTime(t) {
    const v = VIEWS[Math.round(t)]; p.setPose(this.pose || NEUTRAL, 0);
    const at = v.head ? p.anchors.head.clone() : new THREE.Vector3(...v.at); camera.position.copy(at).addScaledVector(new THREE.Vector3(...v.d).normalize(), v.r); camera.lookAt(at);
    floor.visible = !v.sil && !v.nofloor; scene.overrideMaterial = v.sil ? sil : null; scene.background = v.sil ? new THREE.Color('#fff') : bg;
    renderer.render(scene, camera);
  },
};
