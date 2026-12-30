// The butterfly in three levels of detail. Every vertex is stored in the wing's own flat frame and folded by
// the vertex shader: x = outwards (signed: left/right wing), y = 0 at the root .. 1 at the wing margin, z = forward.
// Half wingspan = 1.
import * as THREE from 'three';
import { HEAD, FLAP, LIGHT, OUT } from './glsl.js';

const EPS = 1e-4;
// [root, outline...] per wing, drawn as a fan around the root
const MID = { fore: [[0, 0.2], [0.93, 0.95], [0.96, 0.36], [0, -0.12]], hind: [[0, 0.06], [0.76, -0.06], [0.64, -0.78], [0.03, -0.56]] };
const RICH = {
  fore: [[0.03, 0.14], [0.27, 0.52], [0.6, 0.88], [0.9, 1.02], [1.0, 0.82], [0.92, 0.42], [0.55, 0.03]],
  hind: [[0.03, 0.03], [0.62, 0.0], [0.83, -0.2], [0.8, -0.54], [0.56, -0.86], [0.27, -0.86], [0.09, -0.48]],
};

// attributes: position (x, k, z) and aPart (0 fore wing, 1 hind wing, 2 body)
function wings(shape) {
  const pos = [], part = [], idx = [];
  for (const side of [1, -1]) for (const [w, name] of [[0, 'fore'], [1, 'hind']]) {
    const o = pos.length / 3, pts = shape[name];
    pts.forEach(([x, z], i) => { pos.push(side * Math.max(x, EPS), i ? 1 : 0, z); part.push(w); });
    for (let i = 1; i < pts.length - 1; i++) side > 0 ? idx.push(o, o + i, o + i + 1) : idx.push(o, o + i + 1, o + i);
  }
  return { pos, part, idx };
}
function geometry({ pos, part, idx }) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  return g;
}
// 4 triangles, 10 vertices: fore and hind wing share the root
export function farGeometry() {
  const pos = [], part = [], idx = [];
  for (const side of [1, -1]) {
    const o = pos.length / 3;
    for (const [x, k, z, p] of [[EPS, 0, 0.1, 0], [1.0, 1, 0.86, 0], [0.66, 1, -0.05, 0], [0.8, 1, -0.17, 1], [0.38, 1, -0.84, 1]]) { pos.push(side * x, k, z); part.push(p); }
    idx.push(o, o + 1, o + 2, o, o + 3, o + 4);
  }
  return geometry({ pos, part, idx });
}
export const midGeometry = () => geometry(wings(MID)); // 8 triangles, 16 vertices
export function richGeometry() { // 24 wing + 16 body + 4 feeler triangles, wings folded along the veins like paper
  const pos = [], part = [], idx = [], lift = [], vein = [];
  for (const side of [1, -1]) for (const [w, name] of [[0, 'fore'], [1, 'hind']]) {
    const o = pos.length / 3, pts = RICH[name];
    pts.forEach(([x, z], i) => { pos.push(side * Math.max(x, EPS), i ? 1 : 0, z); part.push(w); lift.push(i ? (i % 2 ? 0.045 : -0.035) : 0); vein.push(i % 2); });
    for (let i = 1; i < pts.length - 1; i++) side > 0 ? idx.push(o, o + i, o + i + 1) : idx.push(o, o + i + 1, o + i);
  }
  const base = pos.length / 3;
  // body: spindle head-thorax-waist-tail, position = real 3D (part 2)
  pos.push(0, 0.02, 0.46); part.push(2);
  for (const [r, z, y] of [[0.085, 0.3, 0.01], [0.07, -0.08, 0]]) for (let i = 0; i < 4; i++) { const a = (i + 0.5) * Math.PI / 2; pos.push(Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3, z); part.push(2); }
  pos.push(0, -0.03, -0.62); part.push(2);
  for (let i = 0; i < 4; i++) {
    const a = base + 1 + i, b = base + 1 + ((i + 1) % 4), c = a + 4, d = b + 4;
    idx.push(base, a, b, a, c, b, b, c, d, c, base + 9, d);
  }
  for (const s of [1, -1]) { // feelers
    const o = pos.length / 3;
    pos.push(s * 0.02, 0.03, 0.42, s * 0.05, 0.03, 0.4, s * 0.2, 0.2, 0.86, s * 0.27, 0.22, 0.88); part.push(2, 2, 2, 2);
    idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
  }
  while (lift.length < pos.length / 3) { lift.push(0); vein.push(0); }
  const g = geometry({ pos, part, idx });
  g.setAttribute('aLift', new THREE.Float32BufferAttribute(lift, 1)); g.setAttribute('aVein', new THREE.Float32BufferAttribute(vein, 1));
  return g;
}

// Body of every butterfly vertex shader. The caller computes where the butterfly is and how it sits:
//   P world position, F forward (unit), D dorsal side (unit, any angle to F), S half wingspan,
//   a0/a1 wing angle fore/hind, tone brightness
export const FOLD = /* glsl */ `
varying vec3 vDif, vThru; varying vec4 vUV; // x: distance from the body, y: 0 root..1 margin, z: part, w: tone
#ifdef HERO
attribute float aLift, aVein; varying vec3 vW; varying float vVein;
#endif
vec3 fold(vec3 P, vec3 F, vec3 D, float S, float a0, float a1, float tone){
  D = safeN(orth(D, F), safeN(orth(vec3(.13, 1., .17), F), vec3(1., 0., 0.)));
  vec3 R = cross(D, F);
  float sd = sign(position.x), ax = abs(position.x), hind = step(.5, aPart);
  vec3 q, n;
  if (aPart > 1.5) { q = R * position.x + D * position.y + F * position.z; n = safeN(R * position.x + D * (position.y + .02), D); }
  else {
    float a = mix(a0, a1, hind) + .22 * ax * ax * sin(a0 * 1.7 - .6); // tips trail a little
    float c = cos(a), s = sin(a);
    q = R * (sd * ax * c) + D * (ax * s - .015 * hind) + F * position.z;
    n = R * (-sd * s) + D * c;
#ifdef HERO
    q += n * aLift;
#endif
  }
  vec3 W = P + q * S * (1. + .5 * uLow); // fewer but larger in the reflection
  wingLight(n, normalize(uCam - W), W, vDif, vThru);
  vUV = vec4(ax, position.y, aPart, tone);
#ifdef HERO
  vW = W; vVein = aVein;
#endif
  return W;
}
`;
export const WING_FRAG = /* glsl */ `
varying vec3 vDif, vThru; varying vec4 vUV;
uniform vec3 uWing, uRim, uBody; uniform float uGain;
void main(){
  vec3 c;
  if (vUV.z > 1.5) c = uBody * vDif;
  else {
    float w = fwidth(vUV.y) + 1e-4, edge = smoothstep(.80 - w, .80 + w, vUV.y), core = 1. - smoothstep(.045, .075 + fwidth(vUV.x), vUV.x);
    float k = max(edge * .88, core);
    c = mix(uWing, uRim, k) * vDif + vThru * (1. - .84 * k);
    c *= mix(1.12, .86, vUV.y) * (vUV.z > .5 ? .84 : 1.);
  }
  gl_FragColor = vec4(c * vUV.w * uGain, 1.);
  ${OUT}
}
`;
// Close-up: every facet has its own light, dark veins, dark margin
export const HERO_FRAG = HEAD + LIGHT + /* glsl */ `
varying vec3 vDif, vThru, vW; varying vec4 vUV; varying float vVein;
void main(){
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), v = normalize(uCam - vW), dif, thru, c; if (dot(n, v) < 0.) n = -n;
  wingLight(n, v, vW, dif, thru);
  if (vUV.z > 1.5) c = uBody * dif * 2.2 + pow(sat(1. - dot(n, v)), 3.) * uSunColor * .10;
  else {
    float k = vUV.y, q = sat(vVein / max(k, .02)), d = min(q, 1. - q) * k, w = fwidth(d) + 1e-4;
    float line = 1. - smoothstep(.022 - w * .5, .022 + w, d), margin = smoothstep(.79 - fwidth(k), .79 + fwidth(k), k + .035 * (1. - abs(q * 2. - 1.)));
    float core = 1. - smoothstep(.05, .09, vUV.x), dark = max(max(line * .8, margin * .92), core);
    c = mix(uWing * mix(1.25, .85, k), uRim * .8, dark) * dif + thru * (1. - .9 * dark);
    c *= vUV.z > .5 ? .86 : 1.;
  }
  gl_FragColor = vec4(c * vUV.w * uGain, 1.);
  ${OUT}
}
`;
// Tiny butterflies: everything per vertex
export const FAR_FRAG = /* glsl */ `
varying vec3 vDif, vThru; varying vec4 vUV;
uniform vec3 uWing, uRim; uniform float uGain;
void main(){
  float k = vUV.y * .42;
  vec3 c = (mix(uWing, uRim, k) * vDif + vThru * (1. - .8 * k)) * (1. - .16 * vUV.z);
  gl_FragColor = vec4(c * vUV.w * uGain, 1.);
  ${OUT}
}
`;
export const VERT_HEAD = HEAD + '\nattribute float aPart;\n' + FLAP + LIGHT + FOLD;

export function wingMaterial(uniforms, vertexMain, { far = false, hero = false, defines = {}, extra = {} } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...uniforms, ...extra }, defines: hero ? { ...defines, HERO: 1 } : defines, side: THREE.DoubleSide,
    vertexShader: VERT_HEAD + vertexMain, fragmentShader: hero ? HERO_FRAG : far ? FAR_FRAG : WING_FRAG,
  });
}
