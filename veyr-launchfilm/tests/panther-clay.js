// Neutral clay view of the bind-pose sculpt (geometry only). t = view index, see VIEWS.
// node tools/still.mjs --entry tests/panther-clay.js --t 0,1,2,3,4,5,6,7 --w 640 --h 480 --cols 4 --out out/panther/clay
import * as THREE from 'three';
import { buildBody } from '../src/panther/body.js';
import { mirrored } from '../src/panther/mesher.js';
import { HEAD, JAW, EAR, buildHalf, orient } from '../src/panther/head.js';
import { J } from '../src/panther/skeleton.js';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 2000);
scene.background = new THREE.Color('#cfc8be');
const key = new THREE.DirectionalLight('#fff1dc', 3.2); key.position.set(0.5, 1, 0.7);
const rim = new THREE.DirectionalLight('#9fc0ff', 1.2); rim.position.set(-1, 0.4, -0.6);
scene.add(key, rim, new THREE.HemisphereLight('#ffffff', '#6a5a50', 0.9));
const std = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true });
const mat = std('#4a4a50'), mats = { skin: mat, nose: std('#1c1a1c'), mouth: std('#6a141a'), back: mat, socket: std('#f1ede4'), inner: std('#2c2a2e') };
const sil = new THREE.MeshBasicMaterial({ color: '#000' });
const group = new THREE.Group(); scene.add(group);
const mesh = (P, T, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(P), 3)); g.setIndex([...T]); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.userData.m = m; return o; };
const add = ({ P, T }) => group.add(mesh(P, T, mat));
const t0 = performance.now(), b = buildBody(); console.warn('build ms', Math.round(performance.now() - t0));
add(b.trunk); add(b.foreleg); add(mirrored(b.foreleg)); add(b.hindleg); add(mirrored(b.hindleg));
const head = new THREE.Group(); head.position.set(...J.head); group.add(head);
for (const d of [HEAD, JAW, EAR]) {
  const h = orient(buildHalf(d)), by = {};
  for (const [i, j, k, m] of h.faces) (by[m] ||= []).push(i, j, k);
  for (const m in by) { const P = h.P.flat(); head.add(mesh(P, by[m], mats[m])); const Q = mirrored({ P, T: by[m] }); head.add(mesh(Q.P, Q.T, mats[m])); }
}
const HV = (d, r = 34, at = [28.5, 7, 0]) => ({ d, at, r });
const VIEWS = [
  { d: [0, 0.06, 1], at: [4, -10, 0], r: 92 }, { d: [0.75, 0.25, 0.75], at: [4, -10, 0], r: 92 }, { d: [1, 0.05, 0], at: [4, -10, 0], r: 80 }, { d: [-1, 0.12, 0], at: [-4, -10, 0], r: 80 },
  { d: [0.001, 1, 0], at: [4, 0, 0], r: 92 }, { d: [0, 0.0, 1], at: [4, -10, 0], r: 92, sil: 1 }, { d: [0.6, 0.35, 0.7], at: [15, -21, 6], r: 32 }, { d: [-0.7, 0.2, 0.8], at: [-14, -14, 5], r: 50 },
  HV([1, 0.02, 0]), HV([1, 0.15, 0.75]), HV([0, 0, 1]), HV([0.6, 0.9, 0.3]), HV([1, -0.45, 0.3]), HV([1, 0.35, 0]), HV([1, 0, 0.35]), HV([-0.7, 0.5, 0.7]),
];
window.__ready = Promise.resolve(true);
window.__film = {
  THREE, scene, camera, group, head, mat, VIEWS,
  resize: (w, h) => { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
  renderTime: (t) => {
    const v = VIEWS[Math.round(t)], d = new THREE.Vector3(...v.d).normalize(), at = new THREE.Vector3(...v.at);
    camera.position.copy(at).addScaledVector(d, v.r); camera.lookAt(at);
    group.traverse((o) => { if (o.isMesh) o.material = v.sil ? sil : o.userData.m; });
    renderer.render(scene, camera);
  },
};
