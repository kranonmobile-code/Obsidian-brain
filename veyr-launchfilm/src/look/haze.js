// Volumetric haze: sun visibility along every view ray, marched through the shadow map at half resolution
// (plus a little ambient occlusion from the same depth), and the full resolution composite.
import * as THREE from 'three';
import { NOISE, HAZE, RAY, GOBO, gobo3, FSQ_VERT } from './glsl.js';

export function createHaze(shared) {
  const own = {
    tDepth: { value: null }, uFrame: { value: 0 }, uAO: { value: new THREE.Vector4(2.6, 1, 0, 0) }, // radius (units), strength
    uMarch: { value: 400 }, uFull: { value: new THREE.Vector2(1, 1) },
  };
  const march = new THREE.ShaderMaterial({
    uniforms: { ...shared, ...own }, vertexShader: FSQ_VERT, depthTest: false, depthWrite: false,
    defines: { STEPS: 16 },
    fragmentShader: /* glsl */ `
precision highp sampler2DShadow;
varying vec2 vUv;
uniform highp sampler2D tDepth; uniform highp sampler2DShadow tShadow; uniform mat4 uShadowM; uniform float uShadowB;
uniform float uFrame, uMarch; uniform vec4 uAO;
${NOISE}
${HAZE}
${RAY}
${GOBO}
${gobo3}
uniform vec2 uFull;
// always whole texels: a sample on the border between two texels flips from row to row
vec3 viewPos(ivec2 q){ q = clamp(q, ivec2(0), ivec2(uFull) - 1); float z = viewZ(texelFetch(tDepth, q, 0).r); vec2 n = (vec2(q) + .5) / uFull * 2. - 1.; return vec3((n.x + uPrj.z) / uPrj.x, (n.y + uPrj.w) / uPrj.y, -1.) * z; }
void main(){
  int fr4 = int(mod(uFrame, 4.)); ivec2 px = min(ivec2(gl_FragCoord.xy) * 2 + ivec2(fr4 & 1, ((fr4 >> 1) ^ fr4) & 1), ivec2(uFull) - 1);
  vec2 uv = (vec2(px) + .5) / uFull;
  float raw = texelFetch(tDepth, px, 0).r; bool sky = raw >= 1.;
  float vz = viewZ(raw); vec3 ray = rayOf(uv); float L = length(ray); vec3 rd = ray / L;
  float d = sky ? uHz.w : vz * L, dm = min(d, uMarch);
  float bay = bayer(gl_FragCoord.xy), xi = fract(bay + uFrame * .61803399);

  // the ray in shadow map space is a straight line
  vec3 a = (uShadowM * vec4(uCam, 1.)).xyz, b = mat3(uShadowM) * rd; a.z -= uShadowB;
  float s0 = 0., tau = 0., sw = 0., sv = 0., hd = uHz.x * exp(-max(uCam.y, -6.) * uHz.y), k = rd.y * uHz.y;
  for (int i = 0; i < STEPS; i++) {
    float u = (float(i) + 1.) / float(STEPS), s1 = dm * u * sqrt(u), ds = s1 - s0, s = s0 + ds * xi;
    float sig = hd * exp(-max(s * k, -3.)) * s / (s + uHz.z), dt = sig * ds, w = exp(-tau - dt * xi) * dt;
    vec3 q = a + b * s;
    float v = (min(q.x, q.y) < 0. || max(q.x, q.y) > 1. || q.z > 1.) ? 1. : texture(tShadow, q);
    if (uGobo > 0.) v *= gobo(uCam + rd * s);
    sv += w * v; sw += w; tau += dt; s0 = s1;
  }
  float vis = sw > 1e-6 ? sv / sw : 1.;
  // beyond the marched part everything is lit
  float Ta = exp(-hazeTau(uCam.y, rd.y, d)), Tm = exp(-hazeTau(uCam.y, rd.y, dm));
  vis = clamp((vis * (1. - Tm) + Tm - Ta) / max(1. - Ta, 1e-4), 0., 1.);

  // ambient occlusion: a few taps in a world-space radius
  float ao = 1.;
  if (!sky && uAO.y > 0.) {
    vec3 P = viewPos(px), a1 = viewPos(px + ivec2(1, 0)) - P, a0 = P - viewPos(px - ivec2(1, 0)), b1 = viewPos(px + ivec2(0, 1)) - P, b0 = P - viewPos(px - ivec2(0, 1));
    vec3 N = normalize(cross(abs(a1.z) < abs(a0.z) ? a1 : a0, abs(b1.z) < abs(b0.z) ? b1 : b0)); if (dot(N, P) > 0.) N = -N;
    float r = uAO.x * uPrj.y * .5 / vz, occ = 0.; // radius in uv (height)
    r = min(r, .16);
    if (r > .0015) {
      float ang = (bay + fract(uFrame * .38196601)) * 6.2831853;
      for (int i = 0; i < 7; i++) {
        float fr = (float(i) + .25 + .75 * fract(bay * 5. + uFrame * .7548777)) / 7., an = ang + float(i) * 2.399963;
        vec2 o = vec2(cos(an) * uPrj.x / uPrj.y, sin(an)) * r * fr;
        vec3 q = viewPos(ivec2((uv + o) * uFull)) - P; float l2 = dot(q, q), nd = dot(q, N) - .012 * vz * .1;
        occ += max(nd, 0.) / (l2 + .06 * uAO.x * uAO.x) * step(l2, uAO.x * uAO.x * 2.2);
      }
      ao = clamp(1. - occ * uAO.x * uAO.y * .30, 0., 1.);
    }
  }
  gl_FragColor = vec4(vis, ao, sky ? 5000. : vz, 1.);
}`,
  });

  // a 4x4 box, aware of depth, removes the 4x4 ordered dither completely
  const boxU = { tHaze: { value: null } };
  const box = new THREE.ShaderMaterial({
    uniforms: boxU, vertexShader: FSQ_VERT, depthTest: false, depthWrite: false,
    fragmentShader: /* glsl */ `
uniform sampler2D tHaze;
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy), mx = textureSize(tHaze, 0) - 1; float z = texelFetch(tHaze, p, 0).b; vec2 a = vec2(0.); float sw = 0.;
  for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec3 s = texelFetch(tHaze, clamp(p + ivec2(x, y), ivec2(0), mx), 0).rgb; float w = 1. / (.02 + max(abs(s.b - z) / z - .01, 0.)); a += s.rg * w; sw += w; }
  gl_FragColor = vec4(a / sw, z, 1.);
}`,
  });

  const comp = {
    tColor: { value: null }, tDepth: own.tDepth, tHaze: { value: null }, uHazeSize: { value: new THREE.Vector2(1, 1) },
    uWeight: { value: 1 }, uClay: { value: 0 }, uSkyLit: { value: 1 },
  };
  const composite = new THREE.ShaderMaterial({
    uniforms: { ...shared, ...comp }, vertexShader: FSQ_VERT, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true,
    fragmentShader: /* glsl */ `
varying vec2 vUv;
uniform sampler2D tColor, tHaze; uniform highp sampler2D tDepth;
uniform vec2 uHazeSize; uniform float uWeight, uClay;
${HAZE}
${RAY}
void main(){
  vec4 c = textureLod(tColor, vUv, 0.); float raw = textureLod(tDepth, vUv, 0.).r; bool sky = raw >= 1.;
  float vz = sky ? 5000. : viewZ(raw); vec3 ray = rayOf(vUv); float L = length(ray); vec3 rd = ray / L;
  // depth aware upsampling of the half resolution pass
  vec2 hp = vUv * uHazeSize - 1., f = fract(hp); // the box below sits half a texel to the right
  ivec2 b = ivec2(floor(hp)), mx = ivec2(uHazeSize) - 1;
  vec2 acc = vec2(0.); float sw = 1e-5;
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) {
    vec3 s = texelFetch(tHaze, clamp(b + ivec2(x, y), ivec2(0), mx), 0).rgb;
    vec2 g = 1. - abs(vec2(x, y) - f); float w = (g.x * g.y + .001) / (.03 + abs(s.b - vz) / vz);
    acc += s.rg * w; sw += w;
  }
  acc /= sw;
  vec3 col = min(c.rgb, vec3(90.));
  // scarlet keeps its colour in the haze
  float m = sky ? 0. : smoothstep(.885, .955, 1. - max(col.g, col.b * .8) / max(col.r, 1e-4)) * smoothstep(.006, .03, col.r);
  if (uClay > .5) { col = mix(col, vec3(dot(col, vec3(.3, .5, .2)) * 1.4), m); m = 0.; }
  float d = sky ? uHz.w : vz * L, T = exp(-hazeTau(uCam.y, rd.y, d)), k = dot(rd, uSunDir);
  vec3 lit = hazeLit(k) * hazeGain(d), sh = hazeShade(k), o;
  if (sky) o = col * mix(vec3(1.), min(sh / lit, 1.), (1. - T) * (1. - acc.x));
  else { float Tc = mix(T, pow(T, .34), m); o = col * acc.y * Tc + mix(sh, lit, acc.x) * (1. - Tc); m *= .35 + .65 * Tc; }
  gl_FragColor = vec4(o, m) * uWeight;
}`,
  });
  // low resolution sub-frame -> full resolution accumulation: normalised Gaussian around the real sample positions
  const up = {
    tLow: { value: null }, uLow: { value: new THREE.Vector2() }, uJit: { value: new THREE.Vector2() },
  };
  const resolve = new THREE.ShaderMaterial({
    uniforms: up, vertexShader: FSQ_VERT, depthTest: false, depthWrite: false,
    blending: composite.blending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true,
    fragmentShader: /* glsl */ `
varying vec2 vUv; uniform sampler2D tLow; uniform vec2 uLow, uJit;
void main(){
  vec2 p = vUv * uLow - .5 - uJit; ivec2 b = ivec2(floor(p)), mx = ivec2(uLow) - 1; vec2 f = p - vec2(b);
  vec4 s = vec4(0.); float sw = 0.;
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec2 q = vec2(x, y) - f; float w = exp(-dot(q, q) * 2.6); s += texelFetch(tLow, clamp(b + ivec2(x, y), ivec2(0), mx), 0) * w; sw += w; }
  gl_FragColor = s / sw;
}`,
  });
  return { march, box, boxU, composite, resolve, own, comp, up };
}
