// Shared GLSL of the look. Everything is linear HDR; sun direction and colours arrive as uniforms.
import * as THREE from 'three';
import { SUN_DIR } from '../config.js';
import { SHOCKS } from '../timeline.js';

export const NOISE = /* glsl */ `
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
// interleaved gradient noise (Jimenez): cheap dither that a 4x4 box removes completely
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
// piecewise linear noise: gives cut, faceted outlines instead of soft ones
float pl1(float x, float s){ float i = floor(x), f = x - i; return mix(h11(i + s), h11(i + 1. + s), f); }
// 4x4 ordered dither: any 4x4 box over it is exactly even
float bayer(vec2 p){ ivec2 i = ivec2(p) & 3; const int M[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(M[i.y * 4 + i.x]) + .5) / 16.; }
float vn2(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h12(i), h12(i + vec2(1, 0)), f.x), mix(h12(i + vec2(0, 1)), h12(i + 1.), f.x), f.y); }
`;

// ---------------------------------------------------------------- haze
// Exponential height fog. The optical depth is analytic, so extinction is noise free at full
// resolution; only the sun visibility along the ray is marched (half resolution).
export const HAZE = /* glsl */ `
uniform vec3 uSunDir;
uniform vec4 uHz;      // x density at y = 0, y 1/scale height, z soft start distance, w distance used for the sky
uniform vec4 uHzB;     // x brightness of near haze (far haze = the horizon), y shade level, z extra density far outside (room), w start of that
uniform vec3 uHW, uHS, uHE, uHG, uShW, uShE; // lit haze: west, side, east, glow round the sun; haze in shadow: west, east
vec3 hazeLit(float c){
  float w = c * .5 + .5;
  vec3 k = mix(uHE, uHS, smoothstep(0., .62, w));
  k = mix(k, uHW, smoothstep(.45, .98, w));
  float g = max(c, 0.); g *= g; g *= g; g *= g; float n = g * g; n *= n; n *= n;
  return k + uHG * (g * .22 + n * .50);
}
float hazeGain(float d){ return mix(uHzB.x, 1., smoothstep(140., 900., d)); }
vec3 hazeShade(float c){ return mix(uShE, uShW, smoothstep(.2, 1., c * .5 + .5)) * uHzB.y; }
// optical depth of a ray that starts at height y0 with slope dy, over distance d
float hazeTau(float y0, float dy, float d){
  float k = dy * uHz.y * d, f = abs(k) < .02 ? 1. - .5 * k + k * k / 6. : (1. - exp(-k)) / k;
  return uHz.x * exp(-max(y0, -6.) * uHz.y) * d * f * d / (d + uHz.z) + uHzB.z * max(0., d - uHzB.w);
}
`;

// ---------------------------------------------------------------- ring waves, twin of rippleHeight() in timeline.js
export const N_SHOCKS = SHOCKS.length;
export const RIPPLE = /* glsl */ `
uniform vec4 uShk[${N_SHOCKS}];  // x, z, age, amplitude * exp(-1.5 age); age < 0 = off
uniform float uShkS[${N_SHOCKS}]; // speed
float rippleHeight(vec2 p){
  float h = 0.;
  for (int i = 0; i < ${N_SHOCKS}; i++) {
    float a = uShk[i].z; if (a < 0.) continue;
    float d = distance(p, uShk[i].xy), q = (d - a * uShkS[i]) / (3.2 + a * 2.), q2 = q * q;
    if (q2 < 9.) h += uShk[i].w * 1.5 * exp(-q2) * cos(q * 2.4) * min(d / 5., 1.);
  }
  return h;
}
`;
export const shockUniforms = () => ({
  uShk: { value: new Float32Array(N_SHOCKS * 4) },
  uShkS: { value: new Float32Array(SHOCKS.map((s) => s.speed)) },
});
export function setShocks(u, t) {
  SHOCKS.forEach((s, i) => {
    const a = t - s.t0, on = a > 0 && a <= 3.2;
    u.uShk.value.set([s.x, s.z, on ? a : -1, on ? s.amp * Math.exp(-a * 1.5) : 0], i * 4);
  });
}

// ---------------------------------------------------------------- window in the room (desk mode)
// The sun comes through a tall window with mullions, left of the frame. q = position in the plane of the light.
export const GOBO = /* glsl */ `
float goboAt(vec2 q, float k){
  if (k <= 0.) return 1.;
  vec2 pitch = vec2(96., 104.), o = vec2(34., 6.), c = abs(fract((q - o) / pitch) - .5) * pitch; // distance to the middle of a pane
  float w = smoothstep(43.5, 36., c.x) * smoothstep(48.5, 38., c.y);
  w *= smoothstep(-172., -160., q.x) * smoothstep(330., 316., q.x) * smoothstep(228., 212., q.y);
  return mix(1., w, k);
}
`;
const RR = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), SUN_DIR).normalize(), UU = new THREE.Vector3().crossVectors(SUN_DIR, RR).normalize();
const v3 = (v) => `vec3(${v.x.toFixed(5)}, ${v.y.toFixed(5)}, ${v.z.toFixed(5)})`;
export const gobo3 = `uniform float uGobo; float gobo(vec3 p){ return goboAt(vec2(dot(p, ${v3(RR)}), dot(p, ${v3(UU)})), uGobo); }`;

// ---------------------------------------------------------------- depth and view rays
export const RAY = /* glsl */ `
uniform vec4 uPrj;  // P[0], P[5], P[8], P[9] of the jittered projection
uniform vec2 uNF;   // near, far
uniform mat3 uRot;  // camera rotation
uniform vec3 uCam;
float viewZ(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }   // depth buffer -> distance along the axis
vec3 rayOf(vec2 uv){ vec2 n = uv * 2. - 1.; return uRot * vec3((n.x + uPrj.z) / uPrj.x, (n.y + uPrj.w) / uPrj.y, -1.); } // length = 1 / cos
`;

export const FSQ_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }
`;
