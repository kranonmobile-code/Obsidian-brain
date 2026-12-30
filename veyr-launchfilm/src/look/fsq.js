// Full-screen pass: one triangle.
import * as THREE from 'three';
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const mesh = new THREE.Mesh(geo); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); cam.matrixAutoUpdate = false;
export function fsq(renderer, material, target, clear = false) {
  const ac = renderer.autoClear, sh = renderer.shadowMap.autoUpdate;
  mesh.material = material;
  renderer.autoClear = clear; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(target);
  renderer.render(mesh, cam);
  renderer.autoClear = ac; renderer.shadowMap.autoUpdate = sh;
}
