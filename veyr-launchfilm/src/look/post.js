// Once per frame: bloom, exposure, film curve, grade, vignette, grain.
import * as THREE from 'three';
import { NOISE, FSQ_VERT } from './glsl.js';
import { fsq } from './fsq.js';

const LEVELS = 7;
const pass = (uniforms, fragmentShader, extra) => new THREE.ShaderMaterial({ uniforms, vertexShader: FSQ_VERT, fragmentShader, depthTest: false, depthWrite: false, ...extra });

export function createPost(renderer) {
  const type = THREE.HalfFloatType, mk = () => new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const down = Array.from({ length: LEVELS }, mk), upT = Array.from({ length: LEVELS - 1 }, mk);
  const ldr = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });

  const dU = { tSrc: { value: null }, uPx: { value: new THREE.Vector2() }, uFirst: { value: 0 } };
  const downM = pass(dU, /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uPx; uniform float uFirst;
vec4 s(vec2 o){ vec4 c = textureLod(tSrc, vUv + o * uPx, 0.); return uFirst > .5 ? vec4(min(c.rgb, vec3(60.)) * (1. - .55 * c.a), 1.) : c; }
void main(){ // 13 taps, no shimmer
  vec4 a = s(vec2(0.)) * .125;
  a += (s(vec2(-1, -1)) + s(vec2(1, -1)) + s(vec2(-1, 1)) + s(vec2(1, 1))) * .125;
  a += (s(vec2(-2, 0)) + s(vec2(2, 0)) + s(vec2(0, 2)) + s(vec2(0, -2))) * .0625;
  a += (s(vec2(-2, -2)) + s(vec2(2, -2)) + s(vec2(-2, 2)) + s(vec2(2, 2))) * .03125;
  gl_FragColor = a;
}`);
  const uU = { tSrc: { value: null }, tLow: { value: null }, uPx: { value: new THREE.Vector2() }, uTint: { value: new THREE.Vector3() }, uKeep: { value: 1 } };
  const upM = pass(uU, /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc, tLow; uniform vec2 uPx; uniform vec3 uTint; uniform float uKeep;
vec3 l(float x, float y){ return textureLod(tLow, vUv + vec2(x, y) * uPx, 0.).rgb; }
void main(){
  vec3 b = l(0., 0.) * .25 + (l(-1., 0.) + l(1., 0.) + l(0., 1.) + l(0., -1.)) * .125 + (l(-1., -1.) + l(1., -1.) + l(-1., 1.) + l(1., 1.)) * .0625;
  gl_FragColor = vec4(textureLod(tSrc, vUv, 0.).rgb * uTint + b * uKeep, 1.);
}`);

  const gU = {
    tHdr: { value: null }, tBloom: { value: null }, uPx: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2() },
    uBloom: { value: 1 }, uExposure: { value: 1 }, uGrain: { value: 0 }, uSeed: { value: 0 }, uClay: { value: 0 },
    uVig: { value: 0.34 }, uShadowTint: { value: new THREE.Vector3(0.040, 0.004, 0.066) }, uLift: { value: 0 }, uFinish: { value: 1 }, uContrast: { value: 1.0 }, uSat: { value: 1.0 },
  };
  const FINISH = /* glsl */ `
vec3 finish(vec3 g, vec2 px){
  // grain: fine, strongest in the mid tones, almost none in the deepest blacks and whites
  float l = dot(g, vec3(.3, .59, .11));
  vec2 s = px + vec2(uSeed * 71.7, uSeed * 37.3);
  float n = h12(s) + h12(s + 191.7) - 1., n2 = h12(floor(s * .5) + 7.) + h12(floor(s * .5) + 77.) - 1.;
  float amp = uGrain * (.25 + 1.6 * l * (1. - l) * 1.6);
  g += (n * .62 + n2 * .5) * amp;
  return g + (h12(s + 411.) + h12(s + 97.) - 1.) / 255.; // dither
}`;
  const gradeM = pass(gU, /* glsl */ `
varying vec2 vUv; uniform sampler2D tHdr, tBloom; uniform vec2 uPx, uRes; uniform vec3 uShadowTint;
uniform float uBloom, uExposure, uGrain, uSeed, uClay, uVig, uLift, uFinish, uContrast, uSat;
${NOISE}
${FINISH}
// Uchimura's film curve: straight middle, soft toe and shoulder
vec3 curve(vec3 x){
  const float m = .20, l0 = .34, S0 = m + l0, C2 = 1. / (1. - S0);
  vec3 w0 = 1. - smoothstep(0., m, x), w2 = step(S0, x), w1 = 1. - w0 - w2;
  return m * pow(max(x, 0.) / m, vec3(1.30)) * w0 + x * w1 + (1. - (1. - S0) * exp(-C2 * (x - S0))) * w2;
}
const vec3 LUM = vec3(.2126, .7152, .0722);
void main(){
  vec4 h = textureLod(tHdr, vUv, 0.); vec3 b = textureLod(tBloom, vUv, 0.).rgb; float m = clamp(h.a, 0., 1.);
  vec3 c = h.rgb + b * uBloom * (1. - .72 * m);
  vec2 q = (vUv - .5) * vec2(uRes.x / uRes.y, 1.) * 1.25; float r2 = dot(q, q);
  c *= uExposure * (1. - uVig * smoothstep(.05, .72, r2));
  // film: channels burn out separately, but part of the hue survives
  float mx = max(max(c.r, c.g), max(c.b, 1e-5));
  vec3 g = mix(c / mx * curve(vec3(mx)), curve(c), .50);
  float y = dot(g, LUM); g = max(mix(vec3(y), g, uSat), 0.);
  g = pow(g, vec3(1. / 2.2));
  // split tone: plum in the shadows, gold in the lights
  float l = dot(g, vec3(.3, .59, .11));
  g += uShadowTint * pow(1. - l, 3.5) * smoothstep(-.02, .12, l) + uLift;
  g = mix(g, g * vec3(1.015, 1., .955), smoothstep(.35, .95, l));
  g = mix(g, g * g * (3. - 2. * g), uContrast * .22);
  // scarlet is locked on the line black - #C1121F - a brighter version of the same red
  if (m > .003) {
    float R = curve(vec3(c.r * .92)).r;
    vec3 s = vec3(.5333, .00605, .01370) / .5333 * min(R, .5333), hot = vec3(.80, .021, .034);
    s = mix(s, hot, smoothstep(.50, 1., R) * .8);
    s = pow(s, vec3(1. / 2.2));
    g = mix(g, s, smoothstep(0., .85, m));
  }
  gl_FragColor = vec4(uFinish > .5 ? finish(g, gl_FragCoord.xy) : g, 1.);
}`);
  // preview only: FXAA on the graded picture, grain afterwards
  const aaM = pass({ tSrc: { value: ldr.texture }, uPx: gU.uPx, uGrain: gU.uGrain, uSeed: gU.uSeed }, /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uPx; uniform float uGrain, uSeed;
${NOISE}
${FINISH}
float L(vec2 o){ return dot(textureLod(tSrc, vUv + o * uPx, 0.).rgb, vec3(.3, .59, .11)); }
void main(){
  float nw = L(vec2(-1., -1.)), ne = L(vec2(1., -1.)), sw = L(vec2(-1., 1.)), se = L(vec2(1., 1.)), m = L(vec2(0.));
  float lo = min(m, min(min(nw, ne), min(sw, se))), hi = max(m, max(max(nw, ne), max(sw, se)));
  vec3 c = textureLod(tSrc, vUv, 0.).rgb;
  if (hi - lo > max(.03, hi * .11)) {
    vec2 d = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se));
    float k = 1. / (min(abs(d.x), abs(d.y)) + max((nw + ne + sw + se) * .03, .008));
    d = clamp(d * k, -8., 8.) * uPx;
    vec3 a = .5 * (textureLod(tSrc, vUv + d * (1. / 3. - .5), 0.).rgb + textureLod(tSrc, vUv + d * (2. / 3. - .5), 0.).rgb);
    vec3 b = a * .5 + .25 * (textureLod(tSrc, vUv - d * .5, 0.).rgb + textureLod(tSrc, vUv + d * .5, 0.).rgb);
    float lb = dot(b, vec3(.3, .59, .11));
    c = lb < lo || lb > hi ? a : b;
  }
  gl_FragColor = vec4(finish(c, gl_FragCoord.xy), 1.);
}`);

  // level tints: tight core neutral, wide halation warm
  const TINT = [[1, 1, 1, 0.30], [1, 0.97, 0.92, 0.26], [1, 0.93, 0.82, 0.24], [1, 0.86, 0.68, 0.24], [1, 0.78, 0.56, 0.26], [1, 0.70, 0.47, 0.30], [1, 0.62, 0.42, 0.34]];
  return {
    uniforms: gU,
    resize(w, h) {
      let x = w, y = h;
      for (let i = 0; i < LEVELS; i++) { x = Math.max(2, Math.ceil(x / 2)); y = Math.max(2, Math.ceil(y / 2)); down[i].setSize(x, y); if (i < LEVELS - 1) upT[i].setSize(x, y); }
      ldr.setSize(w, h); gU.uPx.value.set(1 / w, 1 / h); gU.uRes.value.set(w, h);
    },
    render(hdr, target, { bloom = true, aa = false } = {}) {
      let src = hdr;
      gU.tHdr.value = hdr.texture;
      if (bloom) {
        for (let i = 0; i < LEVELS; i++) { dU.tSrc.value = src.texture; dU.uPx.value.set(1 / src.width, 1 / src.height); dU.uFirst.value = i ? 0 : 1; fsq(renderer, downM, down[i]); src = down[i]; }
        let low = down[LEVELS - 1];
        for (let i = LEVELS - 2; i >= 0; i--) {
          const [r, g, b, k] = TINT[i], q = TINT[LEVELS - 1];
          uU.tSrc.value = down[i].texture; uU.tLow.value = low.texture; uU.uPx.value.set(1 / low.width, 1 / low.height);
          uU.uTint.value.set(r * k, g * k, b * k); uU.uKeep.value = i === LEVELS - 2 ? q[3] : 1;
          fsq(renderer, upM, upT[i]); low = upT[i];
        }
        gU.tBloom.value = low.texture;
      }
      gU.uBloom.value = bloom ? gU.uBloom.value : 0;
      gU.uFinish.value = aa ? 0 : 1;
      fsq(renderer, gradeM, aa ? ldr : target);
      if (aa) fsq(renderer, aaM, target);
    },
  };
}
