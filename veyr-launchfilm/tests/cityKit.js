// Gallery of the hard-surface kit under neutral light.
// node tools/still.mjs --entry tests/cityKit.js --t 0,1,2,3 --w 900 --h 600 --out out/city/kit
import * as THREE from 'three';
import { loadAssets } from '../src/assets.js';
import { Hard, quadPatch, rectProfile } from '../src/world/hard.js';

const canvas = document.querySelector('canvas');
window.__ready = (async () => {
  await loadAssets();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1.5, 0.1, 500);
  scene.background = new THREE.Color('#7d7a76');
  const sun = new THREE.DirectionalLight('#fff', 3.2); sun.position.set(-20, 26, 14); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 }); sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun, new THREE.HemisphereLight('#dfe8ff', '#6b5a4c', 1.5));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6a6560' })); floor.receiveShadow = true; scene.add(floor);

  const g = new Hard({ color: '#8d857d' });
  g.at([-12, 0, 6], () => g.hvac([3, 1.6, 1.8]));
  g.at([-7, 0, 6], () => g.tank(1.2, 1.9));
  g.at([-3, 0, 6], () => g.mast(8, { w: 1 }));
  g.at([0, 0, 6], () => g.antenna(7));
  g.at([3, 0, 6], () => g.dish(1.4));
  g.at([7, 0, 6], () => g.rail([[-1.5, 0, 1.5], [1.5, 0, 1.5], [1.5, 0, -1.5], [-1.5, 0, -1.5], [-1.5, 0, 1.5]], 0.7));
  g.at([12, 0, 6], () => g.pipe([[0, 0, 0], [0, 2, 0], [2, 2, 0], [2, 2, 2], [2, 0.6, 2]], 0.3, { sides: 6 }));
  g.at([-12, 0, 0], () => { g.box([4, 5, 4], { chamfer: 0.6, bevel: 0.4, taper: 0.4 }); });
  g.at([-6, 0, 0], () => { const w = quadPatch([-2, 0, 1.2], [2, 0, 1.2], [1.6, 6, 0.9], [-1.6, 6, 0.9]); g.box([4, 6, 2.4], { taper: 0.3 }); g.ribs(w, { n: 5, w: 0.3, d1: 0.35, y0: 0.4, y1: 5.6 }); g.bands(w, { n: 9, h: 0.25, d1: 0.15, y0: 0.4, y1: 5.6 }); });
  g.at([0, 0, 0], () => { const w = quadPatch([-2.5, 0, 0], [2.5, 0, 0], [2.5, 5, 0], [-2.5, 5, 0]); g.plate(w, 0.3, 2.2, 0.3, 4.7, 0, -0.5, { bevel: 0.15 }); g.plate(w, 2.6, 4.7, 2.6, 4.7, 0, 0.4, { bevel: 0.2 }); g.vent(w, 2.6, 4.7, 0.4, 2.2, { n: 6 }); });
  g.at([7, 0, 0], () => { const w = quadPatch([-2.5, 0, 0], [2.5, 0, 0], [2.5, 5, 0], [-2.5, 5, 0]); g.panels(w, { cols: 4, rows: 5 }); g.strut(w, 0.2, 0.2, 4.8, 4.8, 0.4, 0.1, 0.4, 0.1); });
  g.at([12, 0, 0], () => g.truss([-2, 0.5, 0], [3, 3, 0], 0.8, { bays: 6 }));
  [...'VEYRBNGQ'].forEach((c, i) => g.set({ color: '#d8cfc0' }, () => g.letter(c, 3, 0.35, { x: -14 + i * 4, z: 13 })));
  [...'&5;0@S,/'].forEach((c, i) => g.set({ color: '#d8cfc0' }, () => g.letter(c, 3, 0.35, { x: -14 + i * 4, z: 18 })));
  g.at([-12, 0, -6], () => g.fanUnit(1.5)); g.at([-7, 0, -6], () => g.cyl(1.5, 1.2, 3, { bevel: 0.3 }));
  g.at([-2, 0, -6], () => g.tower(rectProfile(4, 4, 0.7), [[0, 0], [4, 0.4], [4, -0.2], [5, -0.1], [5.3, 0.3], [5.3, 0.7], [4.9, 0.8]]));
  const geo = g.geometry();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.75 }));
  m.castShadow = m.receiveShadow = true; scene.add(m);
  console.warn('triangles', g.triangles, Object.keys(geo.attributes).join());
  const views = [[[0, 26, 42], [0, 1, 4]], [[-30, 14, 26], [-4, 2, 2]], [[8, 34, 20], [0, 0, 13]], [[26, 10, 22], [6, 2, 3]]];
  window.__film = {
    scene, camera, renderer, g,
    resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    renderTime(t) { const [p, l] = views[Math.round(t) % views.length]; camera.position.set(...p); camera.lookAt(...l); renderer.render(scene, camera); },
  };
  return true;
})();
