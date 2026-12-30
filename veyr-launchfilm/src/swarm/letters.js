// The typed text of S1-S7: every letter is a flock. One mesh per letter, one shared vertex program:
// window -> whirl around the leg -> seat in the letter. Position is a pure function of time.
import * as THREE from 'three';
import { TYPED, EXTRA_Y, EV, PRESS, SHOTS, shotAt, cursorOn } from '../timeline.js';
import { KEY_BY_ID, KEY } from '../config.js';
import { boardOf } from '../boards.js';
import { cameraFrame } from '../director.js';
import { rng, hash1, ss, inv, lerp, clamp, smooth } from '../util.js';
import { midGeometry, wingMaterial } from './butterfly.js';
import { glyphPoints } from './glyphs.js';

// Letter shape inside one board cell (cell = advance wide, h high)
const CAP = 0.745; // cap height as a fraction of h
const SQUEEZE = 0.92; // Archivo Black Y is wider than the cell; 8 percent narrower keeps a gap between letters
const KERN = { V: 0.012, E: -0.03, Y: -0.012, R: -0.02 }; // optical spacing, fraction of h

const MAIN = /* glsl */ `
attribute vec4 aSlot; // x, y (glyph units, cap height 1), size, pen order
attribute vec4 aRnd;
uniform vec4 uTow;    // tower x, z, half width, window height
uniform vec4 uWhirl;  // column axis x, z, radius, rise
uniform vec3 uO, uR, uU, uN; // letter frame: origin, right and up scaled to glyph units, normal
uniform vec4 uTime;   // t0 strike, duration, size factor, start size (world units)
uniform vec4 uSeed;   // letter random numbers
uniform vec2 uHook;   // shot 1. x: they burst out together instead of in pen order, y: pace of the whirl
uniform vec4 uAir;    // x: loosening, y: shake, z: blow time (<0 = calm), w: release time (<0 = calm)
uniform vec3 uPull, uTarget, uAxis;

vec3 seat(float t, float loose){
  vec3 w = wob(t * (1.4 + aRnd.x), aRnd.yzw);
  float s = aSlot.z;
  return uO + uR * (aSlot.x + w.x * s * (.075 + loose)) + uU * (aSlot.y + w.y * s * (.085 + loose))
    + uN * length(uU) * s * ((aRnd.w - .5) * .9 + w.z * (.1 + loose * 1.5));
}
vec3 window(){
  float f = aRnd.w < .5 ? (aRnd.z < .8 ? 0. : 1.) : (aRnd.z < .8 ? 2. : 3.), a = f * TAU * .25, c = cos(a), s = sin(a);
  float col = (floor(fract(aRnd.x * 17.3) * 4.) - 1.5) * .42;
  return vec3(uTow.x + (c - s * col) * uTow.z, 1. + floor(fract(aRnd.y * 11.7) * 6.) * uTow.w, uTow.y + (s + c * col) * uTow.z);
}
// u = 0 at the window, 1 in the seat
vec3 flight(float t, out float u){
  float late = ss(.84, 1., aRnd.x), arr = uTime.x + uTime.y * (.56 + .36 * aSlot.w + .08 * aRnd.x + .22 * late), T = uTime.y * (.5 + .14 * aRnd.y);
  float tau = t - mix(arr - T, uTime.x + .02 + .6 * aSlot.w * aSlot.w + .12 * aRnd.x, uHook.x), tw = tau * uHook.y; u = clamp(tau / T, 0., 1.);
  vec3 E = seat(t, 0.);
  if (u >= 1.) return E;
  vec3 S = window();
  if (u <= 0.) return S;
  vec2 d = S.xz - uWhirl.xy;
  float strand = aRnd.w < .5 ? 0. : 1.;
  float a = atan(d.y, d.x) + tw * (9.5 + aRnd.y) - tw * tw * 1.5;
  float lift = 1. - exp(-tw * 4.2);
  float rad = mix(length(d), uWhirl.z * (.82 + .3 * aRnd.x * aRnd.x), ss(.03, .22, tw));
  vec3 W = vec3(uWhirl.x + cos(a) * rad, S.y + uWhirl.w * lift * (.88 + .24 * aRnd.z), uWhirl.y + sin(a) * rad);
  float k = ss5(.2, 1., u);
  vec3 L = E - W, side = safeN(cross(L, vec3(0., 1., 0.)), vec3(1., 0., 0.));
  float arc = sin(k * 3.14159) * length(L) * .11;
  vec3 P = mix(W, E, k) + (side * (strand - .5) * 1.7 + vec3(0., .55, 0.)) * arc;
  return P + wob(t * 9., aRnd.zxy) * (1. - k) * k * 5.;
}
// keep the lens free: slide sideways around the camera
vec3 dodge(vec3 P, float r){
  vec3 d = P - uCam; float z = dot(d, uCamF);
  vec3 l = d - uCamF * z; float n = length(l), need = r * (1. - ss(r * 1.5, r * 5., abs(z)));
  return P + l / max(n, 1e-3) * (sqrt(n * n + need * need) - n);
}
// the sneeze: the whole letter is thrown at the lens like a sign in a storm and falls apart on the way
vec3 blown(vec3 E, float tb){
  vec3 C = uO + uR * .5 + uU * .5, rel = E - C;
  float lag = 1. + .42 * aRnd.x * aRnd.x * aRnd.x, g = tb / (uSeed.x * lag);
  vec3 dir = normalize(vec3(aRnd.y - .5, aRnd.z - .4, aRnd.w - .5));
  rel = rot(rel, uAxis, tb * uSeed.y) * (1. + tb * 1.1);
  return mix(C, uTarget, pow(g, 1.35)) + rel + dir * (tb * tb * 70. * aRnd.x + tb * 5.);
}
vec3 where(float t, out float u){
  vec3 P = flight(t, u);
  float tb = t - uAir.z - uSeed.z;
  if (uAir.z > 0. && tb > 0.) return blown(seat(uAir.z, 0.), tb);
  P += uPull * u * (.75 + .5 * aRnd.x);
  if (uAir.y > 0.) P += (wob(t * 13., aRnd.xzy) * .5 + uN * (.35 + .9 * aRnd.w)) * uAir.y;
  float tr = t - uAir.w - .22 * aSlot.w - .1 * aRnd.x;
  if (uAir.w > 0. && tr > 0.) { float k = tr * tr * 2.2; P = mix(P, uTarget + (aRnd.xyz - .5) * 150., sat(k)) + vec3(0., 1., 0.) * tr * 40.; }
  return P;
}
void main(){
  float u, u1, u2; const float e = .012;
  vec3 P = where(uT, u), A = where(uT - e, u1), B = where(uT + e, u2);
  vec3 vel = (B - A) / (2. * e), acc = (A + B - 2. * P) / (e * e);
  float sit = ss(.82, 1., u), tb = uAir.z > 0. ? uT - uAir.z - uSeed.z : -1.;
  float tr = uAir.w > 0. ? uT - uAir.w - .22 * aSlot.w - .1 * aRnd.x : -1.;
  if (tb > 0. || tr > 0.) sit = 0.;
  vec3 toCam = normalize(uCam - P), nU = normalize(uU), nR = normalize(uR);
  // seated: dorsal side to the viewer, head up, everybody a little different
  float yaw = (aRnd.y - .5) * 1.5 + (aRnd.x > .86 ? 2.2 : 0.), t9 = uT + aRnd.x * 9.;
  vec3 Fs = nU * cos(yaw) + nR * sin(yaw), Ds = normalize(uN + nR * (aRnd.z - .5) * .75 + nU * (aRnd.w - .5) * .6);
  // flying: banked into the turn, steep like a real butterfly so the wings never go edge-on for long,
  // nose along the path as the lens sees it
  vec3 tilt = wob(t9 * 2.2, aRnd.yxw);
  vec3 Df = safeN(toCam + vec3(0., .42, 0.) + clamp(acc * .0011, -.6, .6) + tilt * .55, nU), Ff = safeN(orth(vel, Df) + uCamU * 6., nU);
  if (tb > 0.) { Ff = rot(Ff, normalize(aRnd.xyz - .5), tb * 14.); Df = rot(Df, uAxis, tb * 11.); }
  vec3 F = safeN(mix(Ff, Fs, sit), nU), D = mix(Df, Ds, sit);
  float sp = 5.2 + 3. * aRnd.w;
  float a0 = mix(flapFly(uT, aRnd.x, sp, 0.), flapSit(uT, aRnd.x, 0.), sit), a1 = mix(flapFly(uT, aRnd.x, sp, .55), flapSit(uT, aRnd.x, .5) * .9, sit);
  P += D * (-cos(beatPhase(uT, aRnd.x, sp)) * .16 * (1. - sit)) * uTime.w;
  float full = aSlot.z * length(uU) * uTime.z * .5;
  float S = mix(min(uTime.w * .5, full), full, ss(.2, .9, u)) * ss(0., .06, u);
  if (tb > 0.) S *= 1. + .35 * aRnd.w;
  if (tr > 0.) S *= 1. - ss(.35, .62, tr);
  P = dodge(P, 5.);
  float tone = .84 + .32 * aRnd.z;
  gl_Position = S <= 0. ? vec4(0., 0., -9., 1.) : projectionMatrix * viewMatrix * vec4(fold(P, F, D, S, a0, a1, tone), 1.);
}
`;

// the text cursor: butterflies stacked into a bar, they open and close their wings in one wave
const CURSOR = /* glsl */ `
attribute vec4 aSlot, aRnd;
uniform vec3 uO, uR, uU, uN; uniform float uOpen, uH;
void main(){
  float k = ss(0., 1., uOpen * 1.6 - .6 * aSlot.y);
  float a = mix(1.52, .10 + .07 * sin(uT * 3. + aSlot.y * 9.), k);
  vec3 P = uO + uR * aSlot.x * k + uU * aSlot.y + uN * (aRnd.x - .5) * uH * .02;
  vec3 F = normalize(uU + uR * (aRnd.y - .5) * .5);
  gl_Position = projectionMatrix * viewMatrix * vec4(fold(P, F, uN, uH * aSlot.z * .5 * (.55 + .45 * k), a, a, 1.12), 1.);
}
`;

const rndCache = {};
function randoms(n, seed) {
  const key = n + '|' + seed; if (rndCache[key]) return rndCache[key];
  const r = rng(seed), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r();
  return (rndCache[key] = new THREE.InstancedBufferAttribute(a, 4));
}
const slotCache = {};
function slots(ch, n) {
  const key = ch + n; if (slotCache[key]) return slotCache[key];
  const g = glyphPoints(ch, n);
  return (slotCache[key] = { attr: new THREE.InstancedBufferAttribute(g.points, 4), width: g.width });
}

export const COUNT = { dense: 1000, mid: 430, extra: 205 };
const X = new THREE.Vector3(), C = new THREE.Vector3();

export function createLetters(U) {
  const group = new THREE.Group(); group.name = 'letters';
  const make = (ch, n, seed) => {
    const g = midGeometry(), s = slots(ch, n);
    g.setAttribute('aSlot', s.attr); g.setAttribute('aRnd', randoms(n, 11 + seed));
    g.instanceCount = n;
    const extra = {
      uTow: { value: new THREE.Vector4() }, uWhirl: { value: new THREE.Vector4() }, uTime: { value: new THREE.Vector4() },
      uSeed: { value: new THREE.Vector4() }, uHook: { value: new THREE.Vector2(0, 1) }, uAir: { value: new THREE.Vector4() },
      uO: { value: new THREE.Vector3() }, uR: { value: new THREE.Vector3() }, uU: { value: new THREE.Vector3() }, uN: { value: new THREE.Vector3() },
      uPull: { value: new THREE.Vector3() }, uTarget: { value: new THREE.Vector3() }, uAxis: { value: new THREE.Vector3(0, 1, 0) },
    };
    const m = new THREE.Mesh(g, wingMaterial(U, MAIN, { extra }));
    m.frustumCulled = false; m.visible = false; m.matrixAutoUpdate = false;
    m.userData = { u: extra, n, ch, width: s.width };
    group.add(m); return m;
  };
  const main = {}; // 'V' in dense and mid density
  for (const { ch } of TYPED) main[ch] = { dense: make(ch, COUNT.dense, ch.charCodeAt(0)), mid: make(ch, COUNT.mid, ch.charCodeAt(0)) };
  const extras = EXTRA_Y.map((_, i) => make('Y', COUNT.extra, 100 + (i % 7)));

  // cursor
  const cg = midGeometry(), cn = 58, cs = new Float32Array(cn * 4), cr = rng(77);
  for (let i = 0; i < cn; i++) cs.set([(i % 2 ? 0.5 : -0.5) * 0.035, (i + 0.5) / cn, 0.075 + 0.012 * cr(), 0], i * 4);
  cg.setAttribute('aSlot', new THREE.InstancedBufferAttribute(cs, 4)); cg.setAttribute('aRnd', randoms(cn, 5)); cg.instanceCount = cn;
  const cu = { uO: { value: new THREE.Vector3() }, uR: { value: new THREE.Vector3() }, uU: { value: new THREE.Vector3() }, uN: { value: new THREE.Vector3() }, uOpen: { value: 1 }, uH: { value: 1 } };
  const cursor = new THREE.Mesh(cg, wingMaterial(U, CURSOR, { extra: cu })); cursor.frustumCulled = false; cursor.matrixAutoUpdate = false; group.add(cursor);

  // ---- boards. S5 runs into S6 without a cut, so the text only moves over to the S6 board when the sneeze shakes it.
  const frame = { origin: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(), normal: new THREE.Vector3(), h: 1, advance: 1, lineStep: 1, cols: 1 };
  function boardAt(shot, t) {
    if (shot === 'S8') return boardOf('S7');
    if (shot !== 'S6') return boardOf(shot);
    const a = boardOf('S5'), b = boardOf('S6'), k = ss(EV.sneeze + 0.02, EV.sneeze + 0.5, t);
    for (const v of ['origin', 'right', 'up', 'normal']) frame[v].lerpVectors(a[v], b[v], k);
    for (const v of ['h', 'advance', 'lineStep']) frame[v] = lerp(a[v], b[v], k);
    frame.cols = a.cols; return frame;
  }
  const cellPos = (b, i, out) => out.copy(b.origin).addScaledVector(b.right, b.advance * (i % b.cols)).addScaledVector(b.up, -b.lineStep * Math.floor(i / b.cols));

  const lens = cameraFrame(EV.sneeze + 0.22); // where the camera is when the text flies past
  const nose = new THREE.Vector3(-26, 21, -10);

  function place(m, b, i, { t0, dur, key, whirl, hook = false }) {
    const u = m.userData.u, cap = b.h * CAP, w = m.userData.width * SQUEEZE * CAP; // ink width / h
    cellPos(b, i, u.uO.value).addScaledVector(b.right, (b.advance / b.h - w) * 0.5 * b.h + KERN[m.userData.ch] * b.h);
    u.uR.value.copy(b.right).multiplyScalar(cap * SQUEEZE); u.uU.value.copy(b.up).multiplyScalar(cap); u.uN.value.copy(b.normal).normalize();
    const k = KEY_BY_ID[key];
    u.uTow.value.set(k.x, k.z, (KEY.city.base * 0.47), 1.05);
    u.uWhirl.value.set(...whirl);
    u.uTime.value.set(t0, dur, 1, hook ? 1.2 : 0.95); u.uHook.value.set(hook ? 1 : 0, hook ? 0.62 : 1);
    u.uSeed.value.set(1, 1, 0, 0); u.uAir.value.set(0, 0, -1, -1); u.uPull.value.set(0, 0, 0);
    m.visible = true;
  }

  return {
    group, main, extras, cursor, boardOf,
    update(t, parts) {
      for (const m of group.children) m.visible = false;
      const s = shotAt(t).id, b = boardAt(s, t);
      if (!b || (s === 'S8' && t > EV.swarmErupt + 0.95)) return;
      const crowded = s === 'S5' || s === 'S6', dens = crowded ? 'mid' : 'dense';
      const headAt = parts?.panther?.anchors?.head;
      // ah... ah...: the whole wall leans in towards his nose
      const ah = s === 'S6' && t < EV.sneeze + 0.05 ? Math.max(0.45 * ss(EV.ah1, EV.ah1 + 0.22, t) * (1 - 0.6 * ss(EV.ah1 + 0.25, EV.ah2, t)), ss(EV.ah2, EV.ah2 + 0.34, t)) : 0;
      const tb = t - EV.sneeze;
      let typed = 0;
      TYPED.forEach(({ ch, t0, key }, i) => {
        if (t < t0) return;
        typed = i + 1;
        const m = main[ch][dens], start = SHOTS.find((q) => q.id === s).start, old = t0 < start - 0.8;
        const hook = s === 'S1', whirl = { V: [KEY_BY_ID.V.x, KEY_BY_ID.V.z, 8.5, 26], E: [KEY_BY_ID.E.x + 1, KEY_BY_ID.E.z - 1, 7.5, 30], Y: [-14, -10, 14, 30], R: [-24, -10, 11, 22] }[ch];
        place(m, b, i, { t0: old ? -100 : t0, dur: { V: 1.7, E: 1.08, Y: 1.08, R: 0.46 }[ch], key, whirl, hook });
        const u = m.userData.u;
        if (ah > 0) pull(u, ah, i, headAt);
        if (s === 'S6' && tb > 0 && i < 3) u.uAir.value.y = b.h * 0.9 * Math.exp(-tb * 5.5) * Math.min(1, tb / 0.05);
        if (s === 'S8' || (s === 'S7' && t > EV.swarmErupt)) { u.uAir.value.w = EV.swarmErupt + 0.05 + i * 0.05; u.uTarget.value.set(-20, 120, 0); }
      });
      if (crowded && t > EXTRA_Y[0]) {
        const gone = tb > 0.85;
        EXTRA_Y.forEach((t0, j) => {
          if (t < t0 || gone) return;
          const m = extras[j], i = 3 + j, bb = s === 'S6' ? boardOf('S5') : b;
          place(m, bb, i, { t0, dur: 0.74, key: 'Y', whirl: [-15, -10, 15.5, 30] });
          const u = m.userData.u;
          if (ah > 0 && tb <= 0) pull(u, ah, i, headAt);
          if (tb > 0) {
            // passing point next to the lens, on the side where the letter already is
            C.copy(u.uO.value).addScaledVector(u.uR.value, 0.5).addScaledVector(u.uU.value, 0.5).sub(lens.p);
            const z = C.dot(lens.f), qx = C.dot(lens.right) / z / lens.tanH, qy = C.dot(lens.up) / z / lens.tanV;
            const r1 = hash1(j * 3.7 + 1), r2 = hash1(j * 9.1 + 4), r3 = hash1(j * 5.3 + 7), al = Math.atan2(qy * 1.2 + (r1 - 0.5) * 0.7, qx + (r2 - 0.5) * 0.8);
            const d = 15 + 34 * r3;
            u.uTarget.value.copy(lens.p).addScaledVector(lens.right, Math.cos(al) * d).addScaledVector(lens.up, Math.sin(al) * d * 1.15).addScaledVector(lens.f, -6);
            u.uAxis.value.set(r1 - 0.5, r2 - 0.5, r3 - 0.5).normalize();
            u.uAir.value.z = EV.sneeze;
            u.uSeed.value.set(0.27 + 0.2 * r2, (r1 < 0.5 ? -1 : 1) * (4 + 7 * r3), 0.02 + 0.09 * Math.hypot(qx, qy) * (0.6 + 0.8 * r1), 0);
          }
        });
      }
      // cursor: right after the last character; it steps on as soon as the key goes down
      const STEP = 0.36, STEP_Y = 0.3; // seconds after the strike
      typed = TYPED.filter(({ t0 }) => t >= t0 + STEP).length;
      const extraN = crowded && tb < 0 ? EXTRA_Y.filter((x) => x <= t - STEP_Y).length : 0;
      const n = typed + extraN;
      if (t < EV.swarmErupt + 0.1) {
        const u = cu, prev = Math.max(0, n - 1), tLast = extraN ? EXTRA_Y[extraN - 1] + STEP_Y : typed ? TYPED[typed - 1].t0 + STEP : -1;
        const hop = smooth(inv(tLast, tLast + 0.07, t)), sameLine = Math.floor(prev / b.cols) === Math.floor(n / b.cols);
        cellPos(b, n, u.uO.value);
        if (sameLine && n) { cellPos(b, prev, X); u.uO.value.lerpVectors(X, u.uO.value, hop); }
        u.uO.value.addScaledVector(b.right, b.h * 0.07).addScaledVector(b.up, -b.h * 0.07);
        u.uR.value.copy(b.right).multiplyScalar(b.h); u.uU.value.copy(b.up).multiplyScalar(b.h * 0.9); u.uN.value.copy(b.normal).normalize(); u.uH.value = b.h;
        const on = cursorOn(t) ? 1 : 0, before = cursorOn(t - 0.09) ? 1 : 0;
        // wings need 0.09 s to open or fold
        let tog = 0; if (on !== before) for (let q = 0; q <= 6; q++) if ((cursorOn(t - 0.015 * q) ? 1 : 0) === on) tog = q / 6; else break;
        u.uOpen.value = on === before ? on : on ? tog : 1 - tog;
        cursor.visible = u.uOpen.value > 0.001;
      }
      function pull(u, k, i, head) {
        X.copy(head && head.lengthSq() > 1 ? head : nose).sub(u.uO.value);
        u.uPull.value.copy(X).multiplyScalar(k * (0.05 + 0.055 * hash1(i * 2.3)));
      }
    },
    lowDetail(on) { for (const m of group.children) if (m !== cursor) m.geometry.instanceCount = on ? Math.ceil(m.userData.n * 0.4) : m.userData.n; U.uLow.value = on ? 1 : 0; },
    count() { let n = 0; for (const m of group.children) if (m.visible) n += m.geometry.instanceCount; return n; },
  };
}
