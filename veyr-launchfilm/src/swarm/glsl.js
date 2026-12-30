// Shared GLSL for everything the swarm draws. Output is linear HDR, no fog, no tone mapping of our own:
// the two three.js chunks at the end of OUT are empty when the look renders into an HDR target and only
// do something when a test page renders straight to the canvas.
import * as THREE from 'three';
import { PAL, SUN_DIR } from '../config.js';

const lin = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k); // THREE.Color(hex) is already linear

// One set of uniforms, shared by reference by every swarm material. `gain`, `glow`, `ambient` are the
// three knobs for the grade: overall brightness, light through the wing, fill light.
export function createUniforms(look) {
  const s = look?.shared || {};
  return {
    uT: { value: 0 },
    uCam: { value: new THREE.Vector3() },
    uCamR: { value: new THREE.Vector3(1, 0, 0) },
    uCamU: { value: new THREE.Vector3(0, 1, 0) },
    uCamF: { value: new THREE.Vector3(0, 0, -1) },
    uTan: { value: new THREE.Vector2(0.3, 0.5) }, // half frame width/height at distance 1
    uSunDir: s.uSunDir || { value: SUN_DIR.clone() },
    uSunColor: s.uSunColor || { value: new THREE.Color(PAL.sun) },
    uSun: { value: 1.9 }, // sun strength on top of uSunColor. Red above ~1.5 turns orange in a filmic curve: stay below
    uGlow: { value: 1.0 }, // light through the wing
    uAmb: { value: 0.72 }, // fill light
    uGain: { value: 1.0 },
    uWing: { value: lin(PAL.scarlet) },
    uRim: { value: lin(PAL.ruby, 0.36) },
    uBody: { value: lin('#1A0507') },
    uThru: { value: new THREE.Color(0.72, 0.016, 0.075) }, // scarlet glass with the sun behind it (the blue keeps it off orange)
    uCity: { value: 1 }, // 1 = canyons are in the shade, 0 = open desk
    uLow: { value: 0 }, // 1 while the reflection pass draws fewer, larger butterflies
  };
}

export const HEAD = /* glsl */ `
#define TAU 6.2831853
uniform float uT, uSun, uGlow, uAmb, uGain, uCity, uLow;
uniform vec3 uCam, uCamR, uCamU, uCamF, uSunDir, uSunColor, uWing, uRim, uBody, uThru;
uniform vec2 uTan;
float sat(float x){ return clamp(x, 0., 1.); }
float ss(float a, float b, float x){ float k = clamp((x - a) / (b - a), 0., 1.); return k * k * (3. - 2. * k); }
float ss5(float a, float b, float x){ float k = clamp((x - a) / (b - a), 0., 1.); return k * k * k * (k * (k * 6. - 15.) + 10.); }
vec3 orth(vec3 v, vec3 n){ return v - n * dot(v, n); }
vec3 safeN(vec3 v, vec3 alt){ float l = dot(v, v); return l > 1e-10 ? v * inversesqrt(l) : alt; }
// rotate v around unit axis k
vec3 rot(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1. - c); }
// smooth wobble, three detuned sines per axis: cheap and band limited
vec3 wob(float t, vec3 ph){ return vec3(sin(t * 1.0 + ph.x * TAU) + .5 * sin(t * 2.3 + ph.y * TAU), sin(t * 1.2 + ph.y * TAU) + .5 * sin(t * 1.9 + ph.z * TAU), sin(t * .9 + ph.z * TAU) + .5 * sin(t * 2.7 + ph.x * TAU)) * .6667; }
`;

// Wing beat. Angle 0 = flat, + = raised. ph 0..1, sp = beats per second. The downstroke is faster than the
// upstroke and every butterfly holds its wings now and then (glide).
export const FLAP = /* glsl */ `
float beatPhase(float t, float ph, float sp){ return TAU * (t * sp + ph * 7.13); }
float flapFly(float t, float ph, float sp, float lag){
  float x = beatPhase(t, ph, sp) - lag, b = sin(x + .45 * sin(x));
  float glide = ss(.62, .9, sin(t * (1.3 + ph * 1.1) + ph * 41.));
  return mix(.38 + .86 * b, .30 + .10 * b, glide);
}
// Sitting in a letter: open, breathing, with an occasional lazy close
float flapSit(float t, float ph, float lag){
  float per = 2.6 + 2.8 * fract(ph * 5.7), q = fract(t / per + ph * 3.3) * per;
  float close = ss(0., .16, q) * (1. - ss(.2, .55, q));
  return .14 + .11 * sin(t * (2.2 + 2.6 * ph) + ph * 57. - lag) + .95 * close;
}
`;

// Light on a paper-thin wing. n = wing normal (either side), v = towards the eye, p = position.
// lit side: diffuse. other side: the sun shines through and the wing burns warmer.
export const LIGHT = /* glsl */ `
void wingLight(vec3 n, vec3 v, vec3 p, out vec3 dif, out vec3 thru){
  float nl = dot(n, uSunDir), nv = dot(n, v), s = nl * nv > 0. ? 1. : 0., a = abs(nl);
  float up = (nv < 0. ? -n.y : n.y) * .5 + .5;
  float shade = mix(1., .12 + .88 * ss(3., 17., p.y), uCity);
  vec3 sun = uSunColor * uSun * shade;
  dif = mix(vec3(.62, .46, .60), vec3(1.10, .92, 1.00), up) * uAmb + sun * a * s;
  thru = uThru * sun * uGlow * (1. - s) * a * (.5 + .5 * a);
}
`;

export const OUT = /* glsl */ `
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
