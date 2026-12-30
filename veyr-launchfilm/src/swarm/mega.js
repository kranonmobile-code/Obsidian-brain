// S8: 120,000 butterflies. windows of the whole city -> vortex -> official emblem -> red river -> "jewelry.com".
// All buffers are filled once; every position is a pure function of time in the vertex shader.
import * as THREE from 'three';
import { EV, PRESS, SHOCK_SPEED, keyState } from '../timeline.js';
import { KEYS, KEY, KEY_BY_ID, EMBLEM_AIR, SCREEN, SEARCH, URL_TEXT, cityHeight } from '../config.js';
import { cameraFrame } from '../director.js';
import * as SCR from '../world/screen.js';
import { rng, clamp, inv, ss, lerp } from '../util.js';
import { farGeometry, midGeometry, wingMaterial } from './butterfly.js';
import { emblemPoints, urlPoints } from './glyphs.js';

export const MEGA = { near: 6000, far: 114000, low: 6 }; // low = every n-th butterfly in the reflection
const TEXT = SCR.TEXT || { size: 176, x: 232, base: 172 };
const RIVER = { suck: 0.17, run: [0.34, 0.5] }; // seconds: stroke -> heart, heart -> left end of the search field (first and last butterfly)
const T0 = EV.swarmErupt, PATH_N = 49, PATH_T = [T0, 24.2];

const MAIN = /* glsl */ `
attribute vec4 aA; // window xyz, birth time
attribute vec4 aB; // emblem seat x, y (units), tone, arrival time
attribute vec4 aC; // seat on the monitor u, v, landing time, hot mark
attribute vec4 aD; // random
uniform vec3 uEmO, uEmR, uEmU, uEmN, uPanel;
uniform vec4 uEv;     // erupt, emblem form start, form end, pour
uniform vec4 uHole;   // eye of the storm on screen: centre and half axes (tangent units)
uniform float uHoleK, uGrow;
uniform vec3 uPath[${PATH_N}];
float bank;           // side of the river a butterfly is on: shades it like a body

vec3 camPath(float s){
  float x = clamp((s - ${PATH_T[0].toFixed(3)}) / ${(PATH_T[1] - PATH_T[0]).toFixed(3)}, 0., .9999) * ${(PATH_N - 1).toFixed(1)}; int i = int(x);
  return mix(uPath[i], uPath[i + 1], fract(x));
}
vec3 seatE(float t){
  vec3 w = wob(t * 2.3 + aD.x * 20., aD.yzw);
  return uEmO + uEmR * (aB.x + w.x * .12) + uEmU * (aB.y + w.y * .12) + uEmN * ((aD.z - .5) * 1.6 + w.z * .5);
}
// roaring column round the city: seven arms, wide and slow outside, fast inside
vec3 vortex(float t, float age){
  float R = 50. + 150. * pow(aD.x, .7), g = fract(aD.y * 5.) - .5, arm = (floor(aD.y * 5.) + .5 + g * abs(g) * (1.1 + .9 * aD.w)) / 5. * TAU;
  float rise = ss(0., 1.7, age);
  float th = arm - R * .016 - (t - uEv.x) * (3.0 - 1.1 * aD.x) - aD.z * 1.5;
  float y = 8. + 235. * aD.z * rise + 10. * sin(th * 2. + R * .03);
  return vec3(cos(th) * R * 1.12, y, 14. + sin(th) * R);
}
#ifdef NEAR
// companions: swept along with the lens on both sides while it is blown back, some faster, some slower
vec3 escort(float t){
  float v = aD.x < .45 ? 1.5 + .9 * aD.y : .25 + .5 * aD.y, meet = mix(20.75, 22.75, aD.z);
  float s = meet + (t - meet) * v;
  float side = aD.w < .5 ? -1. : 1., f = fract(aD.y * 13.7), r = 8. + 52. * f * sqrt(f), a = (fract(aD.z * 31.) - .5) * 2.6 + (t - meet) * .7 * side;
  return camPath(s) + uCamR * side * cos(a) * r + uCamU * sin(a) * r * 1.5 + wob(t * 4., aD.xyz) * 1.5;
}
#endif
vec3 path(float t, out float k, out float q){
  float age = t - aA.w; k = 0.; q = 0.;
  // out of the window, then up
  vec2 o = fract(aD.zy * vec2(19.3, 27.1)) - .5;
  vec3 P = aA.xyz + vec3(o.x, 0., o.y) * 15. * (1. - exp(-6. * age)) + vec3(0., (30. + 34. * aD.x) * age + 70. * age * age, 0.);
#ifdef NEAR
  vec3 V = escort(t); float w = ss(.0, .55, age);
#else
  vec3 V = vortex(t, age); float w = ss(.22, 1.3, age);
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
  // pour: the strokes run dry from the tips inwards; everything leaves through the heart of the emblem as one
  // braided red river that swings round the left side of the monitor and runs along the search field
  float land = aC.z, early = 1. - ss(${EV.urlFill[0].toFixed(2)}, ${(EV.urlFill[0]+0).toFixed(2)} + .55, land), run = mix(${RIVER.run[1].toFixed(3)}, ${RIVER.run[0].toFixed(3)}, early);
  vec3 L = uPanel + vec3(aC.x, aC.y, .8 + aD.x * .6), F0 = vec3(uPanel.x - 82., uPanel.y + ${(SEARCH.cy - 1).toFixed(1)}, uPanel.z + 7.);
  float T3 = (L.x - F0.x) / 620., T = ${RIVER.suck.toFixed(3)} + run + T3, tl = t - land + T;
  q = tl / T; bank = 0.;
  if (q > 0.) {
    if (q >= 1.) return L;
    float s1 = clamp(tl / ${RIVER.suck.toFixed(3)}, 0., 1.), s2 = clamp((tl - ${RIVER.suck.toFixed(3)}) / run, 0., 1.), s3 = clamp((tl - ${RIVER.suck.toFixed(3)} - run) / T3, 0., 1.);
    // place inside the stream: a few strands twisted round each other, some strays
    float an = floor(aD.y * 4.) * 1.5708 + (aD.x - .5) * 1.1 + s2 * 7. - t * 5., ra = .45 + .55 * sqrt(fract(aD.z * 9.1)) + (aD.w > .47 && aD.w < .5 ? 1.6 : 0.);
    vec2 j = vec2(cos(an), sin(an)) * ra; bank = j.x * .55 + j.y * .6;
    vec3 H = uEmO + vec3(0., -4., 0.);
    if (s1 < 1.) P = mix(E, H + (uEmR * j.x + uEmU * j.y) * 5.5, s1 * s1 * (1.6 - .6 * s1)) + uEmN * 9. * sin(s1 * 3.1416);
    else {
      vec3 C, V;
      if (s2 < 1.) {
        vec3 a = H + vec3(34., 104., 34.), b = vec3(-158., 250., 0.), c = F0 + vec3(-74., -12., 8.);
        float s = mix(s2 * s2, s2, .7);
        // quartic: heart, up, over, down the side, in
        vec3 p0 = mix(H, a, s), p1 = mix(a, b, s), p2 = mix(b, c, s), p3 = mix(c, F0, s);
        p0 = mix(p0, p1, s); p1 = mix(p1, p2, s); p2 = mix(p2, p3, s);
        p0 = mix(p0, p1, s); p1 = mix(p1, p2, s);
        C = mix(p0, p1, s); V = p1 - p0;
      } else { C = vec3(mix(F0.x, L.x, s3 * (.85 + .15 * s3)), F0.y + sin(s3 * 8. - t * 13.) * 1.5 * (1. - s3), mix(F0.z, L.z, s3)); V = vec3(1., 0., 0.); }
      vec3 n1 = safeN(cross(V, uEmN), uEmU); float w = mix(5.5, 4.2, s2) + 1.8 * sin(s2 * 3.1416);
      P = C + (n1 * j.x + uEmN * j.y) * w;
      if (s2 >= 1.) P = mix(P, L, ss(.5, 1., s3));
    }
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
  float k, q, k1, q1; const float e = .010;
  vec3 A = path(uT - e, k1, q1), P = path(uT, k, q), vel = (P - A) / e;
  float sit = ss(.9, 1., k) * (1. - ss(0., .12, q));
  vec3 toCam = normalize(uCam - P), tilt = wob(uT * 2.4 + aD.x * 30., aD.yxw);
  float yaw = (aD.y - .5) * 2.4;
  vec3 Ds = uEmN + uEmR * (aD.z - .5) * .9 + uEmU * (aD.w - .5) * .7, Fs = uEmU * cos(yaw) + uEmR * sin(yaw);
  vec3 Df = safeN(toCam * .9 + vec3(0., .45, 0.) + tilt * .7, uCamU), Ff = safeN(orth(vel, Df) + uCamU * 4., uCamU);
  float sp = 4.6 + 3.4 * aD.w, fly = flapFly(uT, aD.x, sp, 0.), rest = .16 + .2 * sin(uT * 7. + aD.x * 40.);
  float a0 = mix(fly, rest, sit);
  // size: window -> storm (grows while the lens flies away) -> fine line -> river -> letter
  float grain = .72 + .6 * aD.z * aD.z;
  float S = mix(.5, uGrow * grain, ss(0., .8, uT - aA.w)) * ss(0., .08, uT - aA.w);
  S = mix(S, .56 * (.85 + .3 * aD.w), ss(.45, 1., k));
  S = mix(S, aD.w < .5 ? 1.12 * grain : 0., ss(0., .34, q)); S = mix(S, .42, ss(.82, 1., q));
  S *= 1. - ss(.03, .13, gone);
  P = dodge(P, 6.5);
  // a glint runs over the finished emblem once, like light over metal
  float g = (aB.x * .8 + aB.y) / 176. + .75 - (uT - uEv.z + .06) * 3.2, glint = exp(-g * g * 90.) * sit;
  // the storm shades itself: bright on the sun side, deep red in its own shadow and in the heart of every arm
  float storm = (1. - ss(.35, .95, k)) * ss(.15, .9, uT - aA.w), side = dot(normalize((P - vec3(0., 105., 14.)) * vec3(1., .45, 1.)), uSunDir), g5 = abs(fract(aD.y * 5.) - .5) * 2.;
  float vol = (.30 + .95 * ss(-.75, .85, side)) * (.55 + .6 * ss(.0, .75, g5));
  float tone = (.8 + .35 * aD.x) * mix(1., vol, storm) * mix(1., .62 + .5 * aB.z, sit) * (1. + 1.5 * glint + 1.1 * aC.w * sit) * max(.3, 1. + .7 * bank * ss(.1, .3, q) * (1. - ss(.85, 1., q)));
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
    birth.push([k.x + px, 0.8 + Math.floor(r() * (h - 1)) + 0.3, k.z + pz, Math.max(T0, PRESS.ENTER.down + 0.08 + d / SHOCK_SPEED) + 0.95 * (1 - (0.55 * d) / 142) * r() ** 1.35]);
  }
  birth.sort((a, b) => a[3] - b[3]); // so only the born prefix has to be drawn
  // the near mesh wants early births
  const order = []; { const step = Math.floor((N * 0.55) / MEGA.near), taken = new Uint8Array(N); for (let i = 0; i < MEGA.near; i++) { order.push(i * step); taken[i * step] = 1; } for (let i = 0; i < N; i++) if (!taken[i]) order.push(i); }
  for (let i = 0; i < N; i++) { A.set(birth[order[i]], i * 4); for (let c = 0; c < 4; c++) D[i * 4 + c] = r(); }

  // ---- emblem seats, matched by angle so the storm folds inwards instead of crossing itself
  const em = emblemPoints(ctx.assets.emblem, N), seats = [...Array(N).keys()], W = EMBLEM_AIR.w;
  const sa = seats.map((i) => Math.atan2(em.points[i * 4 + 1], em.points[i * 4]));
  seats.sort((a, b) => sa[a] - sa[b]);
  const TF = EV.emblemForm[0], ang = new Float32Array(N);
  for (let i = 0; i < N; i++) { // JS twin of vortex() at the moment it folds
    const [x, y, z, w] = D.subarray(i * 4, i * 4 + 4), R = 50 + 150 * x ** 0.7, g = ((y * 5) % 1) - 0.5, arm = ((Math.floor(y * 5) + 0.5 + g * Math.abs(g) * (1.1 + 0.9 * w)) / 5) * Math.PI * 2;
    const th = arm - R * 0.016 - (TF - T0) * (3.0 - 1.1 * x) - z * 1.5;
    ang[i] = Math.atan2(8 + 235 * z - EMBLEM_AIR.y, Math.cos(th) * R * 1.12) + (r() - 0.5) * 0.9;
    if (i < MEGA.near) ang[i] = (r() - 0.5) * 2 * Math.PI;
    ang[i] = Math.atan2(Math.sin(ang[i]), Math.cos(ang[i]));
  }
  const who = [...Array(N).keys()].sort((a, b) => ang[a] - ang[b]);
  const [f0, f1] = EV.emblemForm, key = new Float32Array(N);
  for (let j = 0; j < N; j++) {
    const i = who[j], s = seats[j] * 4, x = em.points[s] * W, y = em.points[s + 1] * W, rad = Math.hypot(x, y) / (W * 0.62);
    // the crossing in the middle closes first, the tips last
    B.set([x, y, em.points[s + 2], f0 + 0.24 + (f1 - f0 - 0.26) * clamp(rad) ** 0.8 + r() * r() * 0.12], i * 4);
    Cc[i * 4 + 3] = em.points[s + 3]; key[i] = -Math.hypot(x, y + 6) + (r() - 0.5) * 5;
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
  };
  const mesh = (geo, from, count, stride, near) => {
    const c = Math.floor(count / stride), pick = (src) => { const o = new Float32Array(c * 4); for (let i = 0; i < c; i++) o.set(src.subarray((from + i * stride) * 4, (from + i * stride) * 4 + 4), i * 4); return new THREE.InstancedBufferAttribute(o, 4); };
    geo.setAttribute('aA', pick(A)); geo.setAttribute('aB', pick(B)); geo.setAttribute('aC', pick(Cc)); geo.setAttribute('aD', pick(D)); geo.instanceCount = c;
    const m = new THREE.Mesh(geo, wingMaterial(U, MAIN, { far: !near, extra, defines: near ? { NEAR: 1 } : {} }));
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData = { n: c, births: geo.attributes.aA.array }; group.add(m); return m;
  };
  // 120,000 butterflies between the sun and the monitor: the wall behind the emblem falls into shade,
  // so the thin strokes stand free. Switch off with swarm.mega.shade.material.uniforms.uK2.value = 0
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h).translate(SCREEN.x, SCREEN.y0 + SCREEN.h / 2, SCREEN.z + 1.3), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uK: { value: 0 }, uK2: { value: 0.74 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = uv * 2. - 1.; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vP; uniform float uK, uK2; void main(){ float d = length(vP * vec2(.86, .8)); gl_FragColor = vec4(.006, .003, .004, uK * uK2 * (1. - .55 * smoothstep(.55, 1.25, d))); }`,
  }));
  shade.matrixAutoUpdate = false; shade.renderOrder = 2; group.add(shade);
  const near = mesh(midGeometry(), 0, MEGA.near, 1, true), far = mesh(farGeometry(), MEGA.near, MEGA.far, 1, false);
  const nearLow = mesh(midGeometry(), 0, MEGA.near, MEGA.low, true), farLow = mesh(farGeometry(), MEGA.near, MEGA.far, MEGA.low, false);
  nearLow.visible = farLow.visible = false;
  const born = (m, t) => { const a = m.userData.births; let lo = 0, hi = m.userData.n; while (lo < hi) { const c = (lo + hi) >> 1; a[c * 4 + 3] <= t ? (lo = c + 1) : (hi = c); } return lo; };
  const H = new THREE.Vector3();

  return {
    group, shade, uniforms: extra,
    update(t) {
      group.visible = t >= T0 && t < EV.urlFill[1] + 0.2;
      if (!group.visible) return;
      for (const m of [near, far, nearLow, farLow]) m.geometry.instanceCount = Math.max(1, born(m, t));
      // eye of the storm: follows the panther first, then frames the keyboard
      const m = ss(21.2, 22.3, t), cam = U.uCam.value;
      H.set(lerp(52, 0, m), lerp(16, 10, m), lerp(-6, 2, m)).sub(cam);
      const z = Math.max(1, H.dot(U.uCamF.value)), d = H.length();
      extra.uHole.value.set(H.dot(U.uCamR.value) / z, H.dot(U.uCamU.value) / z, lerp(0.13, clamp(88 / d, 0.1, 0.24), m), lerp(0.16, clamp(62 / d, 0.1, 0.24), m));
      extra.uHoleK.value = ss(20.6, 21.0, t) * (1 - ss(EV.emblemForm[1] - 0.1, EV.emblemForm[1] + 0.1, t));
      shade.material.uniforms.uK.value = ss(22.7, EV.emblemForm[1], t) * (1 - ss(EV.emblemHold + 0.1, EV.urlFill[0] + 0.12, t)); shade.visible = shade.material.uniforms.uK.value > 0.004;
      extra.uGrow.value = lerp(0.62, 1.15, ss(21.2, 22.6, t));
    },
    lowDetail(on) { near.visible = far.visible = !on; nearLow.visible = farLow.visible = on; },
    count: () => (group.visible ? near.geometry.instanceCount + far.geometry.instanceCount : 0),
  };
}
