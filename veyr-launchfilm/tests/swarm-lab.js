// Swarm lab: plain background, no city, no look. Pick a page with --eval "film.page='wing'"
// node tools/still.mjs --entry tests/swarm-lab.js --t 0,0.1,0.2 --w 720 --h 720 --out out/swarm/lab --eval "film.page='wing'"
import * as THREE from 'three';
import { loadAssets } from '../src/assets.js';
import { SUN_DIR, PAL } from '../src/config.js';
import { rng } from '../src/util.js';
import { createUniforms } from '../src/swarm/glsl.js';
import { createSwarm } from '../src/swarm/index.js';
import { applyCamera } from '../src/director.js';
import { KEYS } from '../src/config.js';
import { keyState } from '../src/timeline.js';
import { farGeometry, midGeometry, richGeometry, wingMaterial } from '../src/swarm/butterfly.js';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.75;
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 5000);

function wingPage(U) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(PAL.skyLow).multiplyScalar(0.8);
  const main = /* glsl */ `
    attribute vec4 iA, iB; // pos+size, yaw, pitch, phase, kind
    void main(){
      vec3 F = vec3(sin(iB.x) * cos(iB.y), cos(iB.x) * cos(iB.y), sin(iB.y)), D = vec3(0., -sin(iB.y + .001), 1.);
      float a = iB.w > .5 ? flapFly(uT, iB.z, 5., 0.) : iB.z;
      float b = iB.w > .5 ? flapFly(uT, iB.z, 5., .5) : iB.z * .9;
      gl_Position = projectionMatrix * viewMatrix * vec4(fold(iA.xyz, F, D, iA.w, a, b, 1.), 1.);
    }`;
  const lods = [farGeometry(), midGeometry(), richGeometry()];
  lods.forEach((g, l) => {
    const A = [], B = [];
    const put = (x, y, s, yaw, pitch, ph, fly) => { A.push(x, y, 0, s); B.push(yaw, pitch, ph, fly); };
    const y0 = 3.4 - l * 3.2;
    [0.05, 0.45, 0.9, 1.3].forEach((a, i) => put(-3.7 + i * 2.0, y0, 0.85, 0, 0, a, 0));
    [0.3, 0.8, 1.2].forEach((p, i) => put(3.2 + i * 0.9, y0 + 0.5, 0.42, 0.6 - i * 0.7, -p, 0.35, 0));
    for (let i = 0; i < 9; i++) put(-4.4 + i * 0.5, y0 - 1.35, 0.2, (i - 4) * 0.25, -0.4, i * 0.123, 1);
    for (let i = 0; i < 12; i++) put(0.6 + i * 0.32, y0 - 1.35, 0.11, (i - 6) * 0.3, -0.3, i * 0.17, 1);
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4));
    g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4));
    g.instanceCount = A.length / 4;
    const m = new THREE.Mesh(g, wingMaterial(U, main, { far: l === 0 })); m.frustumCulled = false; scene.add(m);
  });
  const text = document.createElement('div');
  return { scene, set(t) {
    camera.fov = 30; camera.position.set(0, 0, 19); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
    // sun rotates with t: 0..1 front to back
    const a = t * Math.PI; U.uSunDir.value.set(-Math.sin(a) * 0.9 - 0.3, 0.3, Math.cos(a)).normalize();
    U.uT.value = t; U.uCity.value = 0;
  } };
}
// The real swarm through the real film cameras, only simple boxes for the city, no haze
function skyPage(U, assets) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(PAL.skyLow).multiplyScalar(0.8);
  const swarm = createSwarm({ THREE, renderer, scene, camera, assets, look: { shared: { uSunDir: { value: SUN_DIR.clone() }, uSunColor: { value: new THREE.Color(PAL.sun) } } } });
  scene.add(swarm.group);
  const boxes = KEYS.map((k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#5b3a28' })); m.position.set(k.x, 0, k.z); scene.add(m); return m; });
  window.__film.swarm = swarm;
  const parts = { panther: { anchors: { nose: new THREE.Vector3(-30, 21, -10), head: new THREE.Vector3(-22, 23, -10) } } };
  return { scene, set(t) {
    applyCamera(camera, t);
    KEYS.forEach((k, i) => { const s = keyState(k.id, t); boxes[i].scale.set(k.wU * 10 - 10 + s.base, s.h, k.dU * 10 - 10 + s.base); boxes[i].position.y = s.y; boxes[i].visible = window.__film.city !== false; });
    swarm.update(t, camera, parts);
  } };
}
const PAGES = { wing: wingPage, sky: skyPage };

window.__ready = loadAssets().then((assets) => {
  const U = createUniforms(null); U.uSunDir = { value: SUN_DIR.clone() };
  const cache = {};
  window.__film = {
    page: 'wing', U, renderer, camera, assets, THREE,
    resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    renderTime(t) {
      const p = (cache[this.page] ||= PAGES[this.page](U, assets));
      p.set(t); camera.updateMatrixWorld(true); U.uCam.value.copy(camera.position);
      renderer.render(p.scene, camera);
    },
  };
  return true;
});
