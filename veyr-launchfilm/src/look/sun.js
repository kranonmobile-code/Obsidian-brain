// The sun: one directional light whose shadow map is fitted to what the camera sees.
import * as THREE from 'three';
import { SUN_DIR } from '../config.js';
import { clamp } from '../util.js';
import { LIGHT } from './palette.js';
import { lk } from './chunks.js';

const S = SUN_DIR.clone().normalize();
const R = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), S).normalize(); // right and up in the light's view
const U = new THREE.Vector3().crossVectors(S, R).normalize();
const SUN_RADIUS = 0.0105; // radians, a little larger than the real sun: softer contact, same character

export function createSun(scene, { size = 2048 } = {}) {
  const light = new THREE.DirectionalLight(0xffffff, LIGHT.sunE);
  light.color.setRGB(LIGHT.sun.x, LIGHT.sun.y, LIGHT.sun.z);
  light.castShadow = true;
  light.shadow.mapSize.set(size, size);
  const cam = light.shadow.camera;
  scene.add(light, light.target);

  const fit = { r: 0, u: 0, s: 0, half: 100, halfU: 100, near: 1, far: 1000 };
  const o = new THREE.Vector3(), d = new THREE.Vector3(), a = new THREE.Vector3();

  // Everything visible lies in a box; every screen ray is clipped to that box and projected on the light's plane.
  function fitTo(camera, room) {
    const k = room, lo = [lerp(-172, -300, k), -3.2, lerp(-78, -175, k)], hi = [lerp(136, 300, k), 176, lerp(58, 250, k)];
    const maxD = lerp(400, 1500, k);
    let r0 = 1e9, r1 = -1e9, u0 = 1e9, u1 = -1e9, any = false;
    camera.updateMatrixWorld(true);
    o.setFromMatrixPosition(camera.matrixWorld);
    const th = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.03, tw = th * camera.aspect;
    const e = camera.matrixWorld.elements;
    for (let j = 0; j <= 10; j++) for (let i = 0; i <= 6; i++) {
      const x = (i / 3 - 1) * tw, y = (j / 5 - 1) * th;
      d.set(e[0] * x + e[4] * y - e[8], e[1] * x + e[5] * y - e[9], e[2] * x + e[6] * y - e[10]);
      let t0 = 0.4, t1 = maxD;
      for (let c = 0; c < 3; c++) {
        const p = o.getComponent(c), q = d.getComponent(c);
        if (Math.abs(q) < 1e-6) { if (p < lo[c] || p > hi[c]) t1 = -1; continue; }
        const A = (lo[c] - p) / q, B = (hi[c] - p) / q;
        t0 = Math.max(t0, Math.min(A, B)); t1 = Math.min(t1, Math.max(A, B));
      }
      if (t1 <= t0) continue;
      any = true;
      for (const t of [t0, t1]) {
        a.copy(o).addScaledVector(d, t);
        const r = a.dot(R), u = a.dot(U);
        r0 = Math.min(r0, r); r1 = Math.max(r1, r); u0 = Math.min(u0, u); u1 = Math.max(u1, u);
      }
    }
    if (!any) { r0 = u0 = -100; r1 = u1 = 100; }
    // the reflection sees the same places from below; the margin also covers the jittered sun
    const m = 5 + 0.03 * Math.max(r1 - r0, u1 - u0);
    fit.r = (r0 + r1) / 2; fit.u = (u0 + u1) / 2;
    fit.half = Math.max(16, (r1 - r0) / 2 + m); fit.halfU = Math.max(16, (u1 - u0) / 2 + m);
    fit.far = lerp(760, 1500, k); fit.near = 1;
    return fit;
  }

  // jx, jy in the unit disc: position on the sun; tx, ty in 0..1: sub-texel shift of the map
  function place(jx, jy, tx, ty) {
    const texR = (2 * fit.half) / size, texU = (2 * fit.halfU) / size;
    const dir = d.copy(S).addScaledVector(R, jx * SUN_RADIUS).addScaledVector(U, jy * SUN_RADIUS).normalize();
    // turn around the point in the middle of the picture
    const c = a.set(0, 0, 0).addScaledVector(R, fit.r + (tx - 0.5) * texR).addScaledVector(U, fit.u + (ty - 0.5) * texU);
    light.target.position.copy(c);
    light.position.copy(c).addScaledVector(dir, fit.far * 0.5);
    light.updateMatrixWorld(true); light.target.updateMatrixWorld(true);
    cam.left = -fit.half; cam.right = fit.half; cam.bottom = -fit.halfU; cam.top = fit.halfU; cam.near = fit.near; cam.far = fit.far;
    cam.updateProjectionMatrix();
    const tex = Math.max(texR, texU);
    light.shadow.normalBias = tex * 1.35; light.shadow.bias = -tex * 0.5 / fit.far;
    lk[1 * 4 + 3] = 7 / fit.far; // rim: ignore blockers within 7 units
    lk.set([fit.r - fit.half + (tx - 0.5) * texR, 2 * fit.half, fit.u - fit.halfU + (ty - 0.5) * texU, 2 * fit.halfU], 13 * 4);
    lk[3 * 4 + 1] = clamp(0.16 / fit.half, 0.6 / size, 6 / size);
  }
  function lerp(x, y, k) { return x + (y - x) * k; }
  return { light, fitTo, place, fit, dir: S };
}
