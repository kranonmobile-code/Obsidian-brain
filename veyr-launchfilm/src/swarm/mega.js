// S8: 120,000 butterflies. windows of the whole city -> through the streets -> one plaited hoop, a bracelet round the
// city -> official emblem -> red rain -> "jewelry.com".
// All buffers are filled once; every position is a pure function of time in the vertex shader.
import * as THREE from 'three';
import { EV, PRESS, SHOCK_SPEED, keyState } from '../timeline.js';
import { KEYS, KEY, KEY_BY_ID, EMBLEM_AIR, SCREEN, SEARCH, URL_TEXT, cityHeight } from '../config.js';
import { cameraFrame } from '../director.js';
import { poseAt } from '../acting.js';
import * as SCR from '../world/screen.js';
import { rng, clamp, inv, ss, lerp } from '../util.js';
import { farGeometry, midGeometry, wingMaterial } from './butterfly.js';
import { emblemPoints, urlPoints } from './glyphs.js';

export const MEGA = { near: 2600, far: 117400, low: 6 }; // low = every n-th butterfly in the reflection
const TEXT = SCR.TEXT || { size: 176, x: 232, base: 172 };
const T0 = EV.swarmErupt, PATH_N = 49, PATH_T = [T0, 24.2];
const OMEGA = 2.4, TURNS = 5; // the hoop: radians per second, windings of the plait

const MAIN = /* glsl */ `
attribute vec4 aA; // window xyz, birth time
attribute vec4 aB; // emblem seat x, y (units), tone, arrival time
attribute vec4 aC; // seat on the monitor u, v, landing time, hot mark
attribute vec4 aD; // random
attribute vec2 aE; // place in the hoop: angle, strand 0..2, -1 = loose
uniform vec3 uEmO, uEmR, uEmU, uEmN, uPanel;
uniform vec4 uEv;     // erupt, emblem form start, form end, pour
uniform vec4 uHole;   // eye of the storm on screen: centre and half axes (tangent units)
uniform float uHoleK, uGrow;
uniform vec3 uPath[${PATH_N}];
uniform vec3 uHpC, uHpA, uHpB, uHpN; // hoop: centre, half axes, normal
uniform float uHpR;   // thickness of its strands
float gLit;           // light on this butterfly while it flies in the plait

vec3 camPath(float s){
  float x = clamp((s - ${PATH_T[0].toFixed(3)}) / ${(PATH_T[1] - PATH_T[0]).toFixed(3)}, 0., .9999) * ${(PATH_N - 1).toFixed(1)}; int i = int(x);
  return mix(uPath[i], uPath[i + 1], fract(x));
}
vec3 seatE(float t){
  vec3 w = wob(t * 2.3 + aD.x * 20., aD.yzw);
  return uEmO + uEmR * (aB.x + w.x * .12) + uEmU * (aB.y + w.y * .12) + uEmN * ((aD.z - .5) * 1.6 + w.z * .5);
}
// three strands plaited into one hoop that hangs round the board. Everybody travels at the same speed, so the plait
// stays even; its crossings travel along, a little slower
vec3 hoop(float t){
  float ph = aE.x - ${OMEGA.toFixed(2)} * (t - uEv.x), a = aD.y * TAU, loose = aE.y < 0. ? 1. : 0.;
  vec3 ar = uHpA * cos(ph) + uHpB * sin(ph), o = normalize(ar);
  float ps = aE.y * TAU / 3. + ${TURNS.toFixed(1)} * ph + ${(OMEGA * TURNS * 0.7).toFixed(2)} * (t - uEv.x);
  vec3 d = o * cos(ps) + uHpN * sin(ps), e = o * cos(a) + uHpN * sin(a);
  float r = uHpR * mix(sqrt(aD.x), 1.8 + 4.5 * aD.x * aD.x, loose);
  // round strands: light from the window side, dark grooves where they lie against each other
  vec3 L = normalize(uSunDir + uCamU * .9 - uCamF * .7);
  gLit = mix((.26 + 1.05 * ss(-.55, .85, dot(e, L))) * (.38 + .62 * ss(-.9, .45, dot(e, d))), .8, loose);
  return uHpC + ar + d * 1.42 * uHpR * (1. - loose) + e * r;
}
#ifdef NEAR
// companions: swept along with the lens on both sides while it is blown back, some faster, some slower
vec3 escort(float t){
  float v = aD.x < .45 ? 1.5 + .9 * aD.y : .25 + .5 * aD.y, meet = mix(20.75, 21.7, aD.z);
  float s = meet + (t - meet) * v;
  float side = aD.w < .5 ? -1. : 1., f = fract(aD.y * 13.7), r = 8. + 52. * f * sqrt(f), a = (fract(aD.z * 31.) - .5) * 2.6 + (t - meet) * .7 * side;
  vec3 P = camPath(s) + uCamR * side * cos(a) * r + uCamU * sin(a) * r * 1.5 + wob(t * 4., aD.xyz) * 1.5;
  return mix(P, hoop(t), ss(.05, .8, t - meet));
}
#endif
vec3 path(float t, out float k, out float q){
  float age = t - aA.w; k = 0.; q = 0.;
  // out of the window, down into the street and out of the city between the towers: the roofs stay clear, the streets
  // light up red. A few burst upwards
  vec2 o = fract(aD.zy * vec2(19.3, 27.1)) - .5; float up = step(.94, fract(aD.w * 7.7));
  vec3 P = aA.xyz + vec3(o.x, 0., o.y) * mix(3.2, 15., up) * (1. - exp(-7. * age));
  P.y = mix(mix(P.y, 1.2 + 4.5 * aD.x, ss(0., .34, age)), P.y + (26. + 34. * aD.x) * age + 40. * age * age, up);
#ifdef NEAR
  vec3 V = escort(t); float w = ss(.0, .55, age);
#else
  vec3 V = hoop(t); float w = ss(mix(.12, .35, up), mix(.92, 1.35, up), age);
#endif
  P = mix(P, V, w);
  // spiral into the emblem
  float ta = aB.w;
  k = ss5(ta - .62, ta, t);
  vec3 E = seatE(t);
  if (k > 0.) { float a = k * 1.9; vec3 d = P - E; P = E + rot(d, uEmN, a) * (1. - k); }
  // eye of the storm: whatever crosses the middle of the frame is pushed to the rim
  float hk = uHoleK * (1. - ss(.25, .85, k));
  if (hk > 0.) {
    vec3 d = P - uCam; float z = dot(d, uCamF);
    if (z > 1.) {
      vec2 e = (vec2(dot(d, uCamR), dot(d, uCamU)) / z - uHole.xy) / uHole.zw + (aD.xy - .5) * .06;
      float r = length(e), an = atan(e.y, e.x);
      // soft, three-armed rim: everybody keeps his own distance from the eye
      float h = hk * (.86 + 1.15 * aD.w * aD.w + .26 * sin(3. * an + 1.7 * r + (t - uEv.x) * 6.));
      float r2 = sqrt(r * r + h * h);
      vec2 m = (e * (r2 / max(r, 1e-4)) - e) * uHole.zw * z;
      P += uCamR * m.x + uCamU * m.y;
    }
  }
  // rain: the emblem crumbles from left to right, every slice drops into the letter below it
  float T = .38 + .2 * aD.x; vec3 L = uPanel + vec3(aC.x, aC.y, .8 + aD.x * .6);
  q = (t - aC.z) / T + 1.;
  if (q >= 1.) return L;
  if (q > 0.) {
    float fall = q * q * (.55 + .45 * q), away = sin(q * 3.1416);
    P = vec3(mix(E.x, L.x, q * q * (3. - 2. * q)), mix(E.y, L.y, fall), mix(E.z, L.z, q));
    P += vec3(sin(q * 7. + aD.y * TAU) * 5. * (aD.z - .2), 4. * (1. - q), 6. + 16. * aD.w) * away;
  }
  return P;
}
vec3 dodge(vec3 P, float r){
  vec3 d = P - uCam; float z = dot(d, uCamF);
  vec3 l = d - uCamF * z; float n = length(l), need = r * (1. - ss(r * 1.5, r * 5., abs(z)));
  return P + l / max(n, 1e-3) * (sqrt(n * n + need * need) - n);
}
void main(){
  float gone = uT - aC.z;
  if (uT < aA.w || gone > .14) { gl_Position = vec4(0., 0., -9., 1.); vDif = vThru = vec3(0.); vUV = vec4(0.); return; }
  float k, q, k1, q1; const float e = .010; gLit = 1.;
  vec3 A = path(uT - e, k1, q1), P = path(uT, k, q), vel = (P - A) / e;
  float sit = ss(.9, 1., k) * (1. - ss(0., .12, q));
  vec3 toCam = normalize(uCam - P), tilt = wob(uT * 2.4 + aD.x * 30., aD.yxw);
  float yaw = (aD.y - .5) * 2.4;
  vec3 Ds = uEmN + uEmR * (aD.z - .5) * .9 + uEmU * (aD.w - .5) * .7, Fs = uEmU * cos(yaw) + uEmR * sin(yaw);
  vec3 Df = safeN(toCam * .9 + vec3(0., .45, 0.) + tilt * .7, uCamU), Ff = safeN(orth(vel, Df) + uCamU * 4., uCamU);
  float sp = 4.6 + 3.4 * aD.w, fly = flapFly(uT, aD.x, sp, 0.), rest = .16 + .2 * sin(uT * 7. + aD.x * 40.);
  float a0 = mix(fly, rest, sit);
  // size: window -> storm (grows while the lens flies away) -> fine line -> rain -> letter
  float grain = .72 + .6 * aD.z * aD.z;
  float S = mix(.5, uGrow * grain, ss(0., .8, uT - aA.w)) * ss(0., .08, uT - aA.w);
  S = mix(S, .56 * (.85 + .3 * aD.w), ss(.45, 1., k));
  S = mix(S, aD.w < .6 ? .95 * grain : .3, ss(0., .3, q)); S = mix(S, .42, ss(.7, 1., q));
  S *= 1. - ss(.03, .13, gone);
  P = dodge(P, 6.5);
  // a glint runs over the finished emblem once, like light over metal
  float g = (aB.x * .8 + aB.y) / ${EMBLEM_AIR.w.toFixed(1)} + .75 - (uT - uEv.z + .06) * 3.2, glint = exp(-g * g * 90.) * sit;
  // in the hoop every strand is a round, lit thing
  float storm = (1. - ss(.35, .95, k)) * ss(.3, 1., uT - aA.w), vol = gLit;
  float tone = (.8 + .35 * aD.x) * mix(1., vol, storm) * mix(1., .62 + .5 * aB.z, sit) * (1. + 1.5 * glint + 1.1 * aC.w * sit) * (1. + (aD.z * .9 - .35) * ss(0., .3, q));
  gl_Position = projectionMatrix * viewMatrix * vec4(fold(P, mix(Ff, Fs, sit), mix(Df, Ds, sit), S, a0, a0 * .92, tone), 1.);
}
`;

export function createMega(U, ctx) {
  const group = new THREE.Group(); group.name = 'megaswarm'; group.visible = false;
  const N = MEGA.near + MEGA.far, r = rng(2026);
  const A = new Float32Array(N * 4), B = new Float32Array(N * 4), Cc = new Float32Array(N * 4), D = new Float32Array(N * 4);

  // ---- windows: every tower gives its share, the ring from ENTER opens them
  const enter = KEY_BY_ID.ENTER, area = KEYS.map((k) => k.wU * k.dU ** 0.5), sumA = area.reduce((a, b) => a + b, 0);
  const birth = [];
  for (let i = 0; i < N; i++) {
    let x = r() * sumA, j = 0; while (j < KEYS.length - 1 && x > area[j]) x -= area[j++];
    const k = KEYS[j], hw = (k.wU * 10 - 10 + KEY.city.base) / 2, hd = (k.dU * 10 - 10 + KEY.city.base) / 2, h = k.id === 'ENTER' ? 8 : cityHeight(k.id);
    const along = r() * (hw + hd), sx = r() < 0.5 ? -1 : 1, sz = r() < 0.5 ? -1 : 1;
    const px = along < hw ? (along / hw) * sx * hw : sx * hw, pz = along < hw ? sz * hd : ((along - hw) / hd) * sz * hd;
    const d = Math.hypot(k.x - enter.x, k.z - enter.z);
    birth.push([k.x + px, 0.8 + Math.floor(r() * (h - 1)) + 0.3, k.z + pz, Math.max(T0, PRESS.ENTER.down + 0.08 + d / SHOCK_SPEED) + 0.42 * (1 - (0.3 * d) / 142) * r() ** 1.2]);
  }
  birth.sort((a, b) => a[3] - b[3]); // so only the born prefix has to be drawn
  // the near mesh wants early births
  const order = []; { const step = Math.floor((N * 0.55) / MEGA.near), taken = new Uint8Array(N); for (let i = 0; i < MEGA.near; i++) { order.push(i * step); taken[i * step] = 1; } for (let i = 0; i < N; i++) if (!taken[i]) order.push(i); }
  for (let i = 0; i < N; i++) { A.set(birth[order[i]], i * 4); for (let c = 0; c < 4; c++) D[i * 4 + c] = r(); }

  // ---- places in the hoop: everybody joins it close to his own window; ranked, so that it is equally full all round
  const TAU = Math.PI * 2, E = new Float32Array(N * 2), turn = (a) => a - TAU * Math.floor(a / TAU);
  const join = [...Array(N).keys()].map((i) => turn(Math.atan2(A[i * 4 + 2] / 29, A[i * 4] / 79) + (r() - 0.5) * 0.5 + OMEGA * (A[i * 4 + 3] + 0.7 - T0)));
  [...Array(N).keys()].sort((a, b) => join[a] - join[b]).forEach((i, j) => { E[i * 2] = (j / N) * TAU; E[i * 2 + 1] = r() < 0.09 ? -1 : Math.floor(r() * 3); });

  // ---- emblem seats, matched by angle so the hoop closes inwards instead of crossing itself
  const em = emblemPoints(ctx.assets.emblem, N), seats = [...Array(N).keys()], W = EMBLEM_AIR.w;
  const sa = seats.map((i) => Math.atan2(em.points[i * 4 + 1], em.points[i * 4]));
  seats.sort((a, b) => sa[a] - sa[b]);
  const TF = EV.emblemForm[0], ang = new Float32Array(N);
  for (let i = 0; i < N; i++) { // where on the hoop he is, seen from the lens, when it closes
    const a = -(E[i * 2] - OMEGA * (TF - T0)) + 0.8 + (r() - 0.5) * 0.7;
    ang[i] = Math.atan2(Math.sin(a), Math.cos(a));
  }
  const who = [...Array(N).keys()].sort((a, b) => ang[a] - ang[b]);
  const [f0, f1] = EV.emblemForm, key = new Float32Array(N);
  for (let j = 0; j < N; j++) {
    const i = who[j], s = seats[j] * 4, x = em.points[s] * W, y = em.points[s + 1] * W, rad = Math.hypot(x, y) / (W * 0.62);
    // the crossing in the middle closes first, the tips last
    B.set([x, y, em.points[s + 2], f0 + 0.24 + (f1 - f0 - 0.26) * clamp(rad) ** 0.8 + r() * r() * 0.12], i * 4);
    Cc[i * 4 + 3] = em.points[s + 3]; key[i] = x + (r() - 0.5) * 7;
  }

  // ---- text on the monitor: font, size and place come from world/screen.js
  const skip = 4, PX = 10, letters = urlPoints({ font: `600 ${TEXT.size}px "Archivo"`, text: URL_TEXT, skip, px: PX }, 4096);
  const ox = SEARCH.cx - SEARCH.w / 2 + TEXT.x / PX, oy = SEARCH.cy + SEARCH.h / 2 - TEXT.base / PX, L = letters.length, [u0, u1] = EV.urlFill;
  const drain = [...Array(N).keys()].sort((a, b) => key[a] - key[b]);
  drain.forEach((i, j) => {
    const f = (j / N) * L, l = Math.min(L - 1, Math.floor(f)), g = letters[l], m = Math.floor(r() * 4096) * 2;
    Cc[i * 4] = ox + g.pts[m]; Cc[i * 4 + 1] = oy + g.pts[m + 1];
    Cc[i * 4 + 2] = lerp(u0, u1, (l + 0.04 + 0.92 * (f - l)) / L) + r() * 0.012;
  });

  // ---- emblem plane faces the wide camera squarely, so the mark is undistorted
  const eye = cameraFrame((EV.emblemForm[1] + EV.emblemHold) / 2), O = new THREE.Vector3(EMBLEM_AIR.x, EMBLEM_AIR.y, EMBLEM_AIR.z);
  const n = eye.p.clone().sub(O).normalize(), right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), n).normalize(), up = new THREE.Vector3().crossVectors(n, right);
  const path = [...Array(PATH_N)].map((_, i) => cameraFrame(lerp(PATH_T[0], PATH_T[1], i / (PATH_N - 1))).p);
  const extra = {
    uEmO: { value: O }, uEmR: { value: right }, uEmU: { value: up }, uEmN: { value: n },
    uPanel: { value: new THREE.Vector3(SCREEN.x, SCREEN.y0 + SCREEN.h / 2, SCREEN.z) },
    uEv: { value: new THREE.Vector4(T0, f0, f1, EV.emblemHold) }, uHole: { value: new THREE.Vector4(0, 0, 0.2, 0.2) },
    uHoleK: { value: 0 }, uGrow: { value: 0.6 }, uPath: { value: path },
    uHpC: { value: new THREE.Vector3() }, uHpA: { value: new THREE.Vector3() }, uHpB: { value: new THREE.Vector3() }, uHpN: { value: new THREE.Vector3() }, uHpR: { value: 5 },
  };
  const mesh = (geo, from, count, stride, near) => {
    const c = Math.floor(count / stride), pick = (src, w = 4) => { const o = new Float32Array(c * w); for (let i = 0; i < c; i++) o.set(src.subarray((from + i * stride) * w, (from + i * stride) * w + w), i * w); return new THREE.InstancedBufferAttribute(o, w); };
    geo.setAttribute('aA', pick(A)); geo.setAttribute('aB', pick(B)); geo.setAttribute('aC', pick(Cc)); geo.setAttribute('aD', pick(D)); geo.setAttribute('aE', pick(E, 2)); geo.instanceCount = c;
    const m = new THREE.Mesh(geo, wingMaterial(U, MAIN, { far: !near, extra, defines: near ? { NEAR: 1 } : {} }));
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData = { n: c, births: geo.attributes.aA.array }; group.add(m); return m;
  };
  const near = mesh(midGeometry(), 0, MEGA.near, 1, true), far = mesh(farGeometry(), MEGA.near, MEGA.far, 1, false);
  const nearLow = mesh(midGeometry(), 0, MEGA.near, MEGA.low, true), farLow = mesh(farGeometry(), MEGA.near, MEGA.far, MEGA.low, false);
  nearLow.visible = farLow.visible = false;
  const born = (m, t) => { const a = m.userData.births; let lo = 0, hi = m.userData.n; while (lo < hi) { const c = (lo + hi) >> 1; a[c * 4 + 3] <= t ? (lo = c + 1) : (hi = c); } return lo; };
  const H = new THREE.Vector3();

  return {
    group, uniforms: extra,
    update(t) {
      group.visible = t >= T0 && t < EV.urlFill[1] + 0.2;
      if (!group.visible) return;
      for (const m of [near, far, nearLow, farLow]) m.geometry.instanceCount = Math.max(1, born(m, t));
      // eye of the storm: follows the panther first, then frames the keyboard
      const m = ss(21.6, 22.3, t), cam = U.uCam.value, cat = poseAt(t).pos;
      H.set(lerp(cat[0], 0, m), lerp(cat[1], 10, m), lerp(cat[2], 2, m)).sub(cam);
      const z = Math.max(1, H.dot(U.uCamF.value)), d = H.length();
      extra.uHole.value.set(H.dot(U.uCamR.value) / z, H.dot(U.uCamU.value) / z, lerp(20 / d, clamp(88 / d, 0.1, 0.24), m), lerp(17 / d, clamp(62 / d, 0.1, 0.24), m));
      extra.uHoleK.value = ss(20.7, 21.1, t) * (1 - ss(EV.emblemForm[1] - 0.1, EV.emblemForm[1] + 0.1, t));
      extra.uGrow.value = lerp(0.6, 1.3, ss(21.3, 22.4, t));
      // the hoop lies on the desk round the city, then lifts and tilts up in front of the monitor
      const k = ss(21.5, 22.45, t);
      extra.uHpC.value.set(0, lerp(7, 68, k), lerp(4, 14, k)); extra.uHpA.value.set(lerp(97, 84, k), 0, 0); extra.uHpB.value.set(0, -lerp(1, 56, k), lerp(50, 62, k)); extra.uHpR.value = lerp(4.4, 7.6, k);
      extra.uHpN.value.crossVectors(extra.uHpB.value, extra.uHpA.value).normalize();
    },
    lowDetail(on) { near.visible = far.visible = !on; nearLow.visible = farLow.visible = on; },
    count: () => (group.visible ? near.geometry.instanceCount + far.geometry.instanceCount : 0),
  };
}
