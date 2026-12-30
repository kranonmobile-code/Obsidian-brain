// Pose sheet: the acting of the film on a neutral stage, with grey towers and red dots where the soles should land.
// node tools/still.mjs --entry tests/panther-poses.js --t 0.3,0.6,3.0 --w 480 --h 400 --cols 6 --out out/panther/poses
// --eval "film.view='side'|'q'|'back'|'front'|'cam'; film.marks=false; film.dist=1.2; film.cityOn=false"
import * as THREE from 'three';
import { createPanther } from '../src/panther/index.js';
import { poseAt } from '../src/acting.js';
import { applyCamera } from '../src/director.js';
import { KEYS } from '../src/config.js';
import { keyState, shotAt } from '../src/timeline.js';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.4, 4000);
scene.background = new THREE.Color('#cbb9a2');
const key = new THREE.DirectionalLight('#ffe2b8', 4.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.05;
const rim = new THREE.DirectionalLight('#ffc890', 4); scene.add(key, key.target, rim, rim.target, new THREE.HemisphereLight('#fff0dd', '#6b5546', 1.7));
const look = { shared: {}, mat: ({ color = '#888', emissive = '#000', emissiveIntensity = 1, metalness = 0, roughness = 0.85, flat = true, ...r } = {}) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity, metalness, roughness, flatShading: flat, ...r }) };
const env = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.background = new THREE.Color('#8a7460'); es.add(new THREE.Mesh(new THREE.SphereGeometry(8, 16, 8), new THREE.MeshBasicMaterial({ color: '#fff' })).translateX(30).translateY(20));
scene.environment = env.fromScene(es).texture; scene.environmentIntensity = 0.35;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b59f86', roughness: 0.95 })); floor.receiveShadow = true; scene.add(floor);
const city = new THREE.Group(); scene.add(city);
const boxes = KEYS.map((k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(k.wU * 10 - 3.6, 1, k.dU * 10 - 3.6).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: '#9c8a78', roughness: 0.9 })); m.castShadow = m.receiveShadow = true; m.position.set(k.x, 14, k.z); city.add(m); return m; });
const p = createPanther({ THREE, renderer, scene, camera, look }); scene.add(p.group);
const dots = ['FL', 'FR', 'HL', 'HR'].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1.0, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff2020', depthTest: false, transparent: true })); m.renderOrder = 5; scene.add(m); return m; });
const DIR = { side: [0.05, 0.10, 1], q: [0.72, 0.28, 0.72], back: [-0.75, 0.3, 0.7], front: [1, 0.12, 0.1], top: [0.01, 1, 0], left: [0.05, 0.10, -1], ql: [0.72, 0.28, -0.72] };
window.__ready = Promise.resolve(true);
window.__film = {
  THREE, scene, camera, panther: p, poseAt, view: 'q', marks: true, dist: 1, cityOn: true, tweak: null,
  resize: (w, h) => { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
  renderTime(t) {
    let q = poseAt(t); if (this.tweak) q = this.tweak(q, t) || q;
    p.setPose(q, t);
    const S = q.scale || 1, c = new THREE.Vector3(...q.pos), yaw = q.yaw || 0;
    boxes.forEach((m, i) => { const r = keyState(KEYS[i].id, t).roof; m.scale.y = r + 0.01; m.position.y = r; }); city.visible = this.cityOn;
    if (this.view === 'cam') { applyCamera(camera, t); } else {
      const d = new THREE.Vector3(...DIR[this.view]).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      c.y -= 6 * S; camera.fov = 30; camera.near = 0.4; camera.position.copy(c).addScaledVector(d, 128 * S * this.dist); camera.up.set(0, 1, 0); camera.lookAt(c); camera.updateProjectionMatrix();
    }
    // light over the camera's left shoulder, rim from behind
    const v = new THREE.Vector3().subVectors(camera.position, c).setY(0).normalize(), r = new THREE.Vector3(-v.z, 0, v.x);
    key.target.position.copy(c); key.position.copy(c).addScaledVector(v, 70).addScaledVector(r, -60).add(new THREE.Vector3(0, 95, 0));
    rim.target.position.copy(c); rim.position.copy(c).addScaledVector(v, -90).addScaledVector(r, 60).add(new THREE.Vector3(0, 50, 0));
    const R = 70 * S; Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 400 }); key.shadow.camera.updateProjectionMatrix();
    ['FL', 'FR', 'HL', 'HR'].forEach((n, i) => { const tg = q.paws?.[n]; dots[i].visible = this.marks && !!tg; if (tg) dots[i].position.set(...tg); });
    renderer.render(scene, camera);
  },
};
