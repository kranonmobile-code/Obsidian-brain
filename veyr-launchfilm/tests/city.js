// The city under neutral light, without fog, panther or desk. Every whole number is a view, the film time is part of it.
// node tools/still.mjs --entry tests/city.js --t 0,1,2,3 --w 900 --h 600 --out out/city/lab
import * as THREE from 'three';
import { loadAssets } from '../src/assets.js';
import { createCity } from '../src/world/city.js';
import { KEY_BY_ID } from '../src/config.js';

const key = (id, dx, dy, dz, ly = 8, fov = 40, t = 1.5) => { const k = KEY_BY_ID[id]; return { t, p: [k.x + dx, dy, k.z + dz], l: [k.x, ly, k.z], fov }; };
export const VIEWS = [
  { t: 26, p: [0, 260, 0.1], l: [0, 0, 0], fov: 36, name: 'board from above' }, // 0
  { t: 26, p: [0, 150, 440], l: [0, 0, 0], fov: 22, name: 'board, camera of S9' }, // 1
  { t: 26, p: [-60, 60, 90], l: [-30, 0, 5], fov: 32, name: 'board, close' }, // 2
  { t: 4, p: [120, 90, 130], l: [0, 0, 0], fov: 36, name: 'city, overview' }, // 3
  { t: 4, p: [-110, 40, 60], l: [0, 0, -5], fov: 40, name: 'city from the west' }, // 4
  { t: 4, p: [0, 260, 0.1], l: [0, 0, 0], fov: 36, name: 'city from above' }, // 5
  key('V', 26, 18, 14), key('E', 14, 20, 26), key('Y', 14, 22, 24), key('ENTER', 38, 34, 16, 10, 40, 17), // 6..9
  key('W', 6, 16, 30), key('D', 12, 14, -28), key('tick', 26, 24, 26, 14), key('lalt', 24, 28, 30, 14), // 10..13
  key('space', 10, 22, 34, 4, 46), key('F', 3, 5, -9, 6, 60), key('H', 14, 24, 16, 12), key('8', 18, 24, 24, 10), // 14..17
  { t: 22.2, p: [90, 80, 120], l: [10, 0, 0], fov: 40, name: 'halfway' }, { t: 22.5, p: [90, 80, 120], l: [10, 0, 0], fov: 40 }, // 18, 19
  key('lt', 24, 18, 26, 12), key('hash', 22, 24, 20, 10), key('back', 20, 24, 20, 10), key('rshift', 20, 24, 20, 8), // 20..23
  { t: 26, p: [30, 26, 44], l: [18, 2, 8], fov: 40, name: 'board, very close' }, { t: 26, p: [90, 40, 40], l: [66, 3, -2], fov: 36, name: 'ENTER as a key' }, // 24, 25
];

const canvas = document.querySelector('canvas');
window.__ready = (async () => {
  const assets = await loadAssets();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1.5, 0.5, 2000);
  scene.background = new THREE.Color('#8f8b86');
  const sun = new THREE.DirectionalLight('#fff4e6', 5); sun.position.set(-160, 190, 130); sun.castShadow = true; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -100, right: 100, top: 100, bottom: -100, far: 700 }); sun.shadow.mapSize.set(4096, 4096);
  scene.add(sun, new THREE.HemisphereLight('#dfe8ff', '#6b5a4c', 2.4));
  const table = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6a6560' })); table.position.y = -3; table.receiveShadow = true;
  const street = new THREE.Mesh(new THREE.PlaneGeometry(152, 52).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1d1a19', roughness: 0.4 })); street.receiveShadow = true;
  scene.add(table, street);
  const look = { mat: ({ color = '#888', flat = true, roughness = 0.85, ...rest } = {}) => new THREE.MeshStandardMaterial({ color, roughness, flatShading: flat, ...rest }) };
  const city = createCity({ THREE, renderer, scene, camera, look, assets });
  scene.add(city.group);
  console.warn(JSON.stringify(city.group.userData));
  window.__film = {
    scene, camera, renderer, city, VIEWS,
    resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    renderTime(i) {
      const v = VIEWS[Math.floor(i) % VIEWS.length], t = window.__t ?? v.t; street.visible = t < 22.6;
      camera.position.set(...v.p); camera.up.set(0, 1, 0); camera.lookAt(...v.l); camera.fov = v.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      city.update(t, camera); renderer.render(scene, camera);
      window.__info = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
    },
  };
  return true;
})();
