/**
 * Lucht achter en boven het water (v5, 05-12): bloedrode zonsondergang.
 *
 * v4 was te roze (mauve mist, magenta gloed bij Royal Blue). Serhat wees twee
 * referenties aan: een diepe karmijnrode lucht met lichtstralen die achter een
 * wolkenbank uitwaaieren, en rode wolken die van onderen door de zon worden
 * aangelicht. Daaruit, niet nagebouwd:
 *   - verloop van bijna zwart-rood boven naar fel rood-oranje op de horizon;
 *   - een lage zon die net op de horizon rust, half in de mist;
 *   - lichtstralen die vanuit de zon omhoog waaieren, alleen tussen de wolken;
 *   - een wolkenlaag (perspectivisch, naar de horizon samengedrukt): donker
 *     karmijn, aan de kant van de zon met een oranje rand;
 *   - mist op de horizon in rood, niet in mauve.
 * De lucht is in elke colorway rood (merkkleur bordeaux/karmijn); de colorway
 * kleurt alleen de rotsen.
 *
 * Dezelfde functie kleurt de mist over het verre water (water.js), dus water,
 * mist en lucht lopen zonder naad in elkaar over. De zon staat net boven de
 * horizon, zodat het water op elevatie 0 haar gloed maar niet haar schijf krijgt.
 */
import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from 'three';

// Lichtrichting voor metaal en water (ongewijzigd): zon links boven.
export const SUN_DIR = new Vector3(-0.78, 0.6, 0.18).normalize();
// Richting van de zon in de lucht; per kader gezet in scene.js (azimut) en
// hier de elevatie (net boven de horizon, rad).
export const SKY_SUN_EL = 0.009;
export const GLOW_DIR = new Vector3(-0.42, SKY_SUN_EL, -1.0).normalize();

const VERT = /* glsl */`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;   // altijd op het verre vlak
  }`;

export const SKY_GLSL = /* glsl */`
  uniform vec3 uZenith;
  uniform vec3 uHigh;
  uniform vec3 uHorizon;
  uniform vec3 uSkySun;
  uniform vec3 uSkySunDir;
  uniform float uGlow;
  uniform vec3 uTint;
  uniform float uTintAmt;
  uniform vec3 uMist;
  uniform float uMistAmt;
  uniform vec3 uSunCore;
  uniform float uSunSize;
  uniform float uRays;
  uniform float uCloud;
  uniform vec3 uCloudCol;
  uniform float uCloudSeed;
  float skH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float skN(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(skH(i), skH(i + vec2(1, 0)), u.x), mix(skH(i + vec2(0, 1)), skH(i + vec2(1, 1)), u.x), u.y);
  }
  float skF(vec2 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { s += a * skN(p); p = p * 2.03 + vec2(17.1, 9.4); a *= 0.5; }
    return s;
  }
  float skyAz(vec3 d) {
    return dot(normalize(vec3(d.x, 0.0, d.z) + 1e-5), normalize(vec3(uSkySunDir.x, 0.0, uSkySunDir.z)));
  }
  // wolkendichtheid op het wolkenvlak (p = d.xz / (d.y + h))
  float skCloud(vec2 p) {
    vec2 w = vec2(skF(p * 0.55 + 4.0), skF(p * 0.55 - 3.0)) - 0.5;
    return skF(p + w * 1.4 + uCloudSeed);
  }
  // zon = 1 voor de lucht zelf; het water vraagt 0 voor zijn mist (anders
  // tekent de zonneschijf een verticale balk in het verre water)
  vec3 skyColZ(vec3 d, float zon) {
    d = normalize(d);
    vec3 S = normalize(uSkySunDir);
    float el = max(d.y, 0.0);
    float a = 1.0 - skyAz(d);
    vec3 glow = mix(uSkySun, uTint, uTintAmt);
    // verloop: rood-oranje op de horizon, karmijn hoger, bijna zwart bovenaan
    vec3 c = mix(uHorizon, uHigh, smoothstep(0.0, 0.11, el));
    c = mix(c, uZenith, smoothstep(0.07, 0.36, el));
    // gloed rond de zon: smal en fel laag, breed en zacht hoger
    float laag = exp(-el / 0.05);
    float halo = exp(-a / 0.05);
    float breed = exp(-a / 0.4);
    c += glow * uGlow * (0.7 * halo * laag + 0.22 * breed * laag + 0.06 * halo * exp(-el / 0.2));
    // hoek tot de zon en een vlak rond haar richting (voor de stralen)
    float cz = clamp(dot(d, S), -1.0, 1.0);
    float ang = acos(cz);
    vec3 rx = normalize(cross(S, vec3(0.0, 1.0, 0.0)));
    vec3 ry = cross(rx, S);
    float th = atan(dot(d, ry), dot(d, rx));
    // wolken: een vlak boven het water, naar de horizon samengedrukt
    vec2 cp = d.xz / (d.y + 0.045);
    float dens = skCloud(cp * vec2(0.5, 0.5));
    vec2 naarZon = normalize(S.xz / (S.y + 0.045) - cp + 1e-4);
    float licht = dens - skCloud((cp + naarZon * 0.35) * vec2(0.5, 0.5));
    float band = smoothstep(0.012, 0.05, el) * (1.0 - smoothstep(0.2, 0.42, el) * 0.55);
    float bank = smoothstep(0.004, 0.02, el) * (1.0 - smoothstep(0.035, 0.07, el));
    float cov = smoothstep(0.5, 0.72, dens) * band + smoothstep(0.42, 0.6, dens) * bank * 0.9;
    cov = clamp(cov, 0.0, 1.0) * uCloud;
    // stralen: alleen boven de horizon en tussen de wolken
    float r1 = skN(vec2(th * 9.0, 0.5));
    float r2 = skN(vec2(th * 23.0, 3.1));
    float ray = smoothstep(0.42, 0.9, r1 * 0.65 + r2 * 0.35);
    float rm = smoothstep(0.01, 0.05, el) * exp(-ang / 0.32) * smoothstep(uSunSize * 2.0, uSunSize * 9.0, ang);
    c += glow * uGlow * uRays * ray * rm * (1.0 - 0.8 * cov);
    // wolken: donker karmijn, van onderen en aan de zonkant aangelicht
    float aan = clamp(0.2 + 3.2 * licht, 0.0, 1.0);
    vec3 cc = mix(uCloudCol, glow * (0.4 + 0.7 * halo), aan * (0.3 + 0.7 * breed) * (0.5 + 0.5 * laag));
    // zilverrand vlak bij de zon
    cc += uSunCore * smoothstep(0.02, 0.12, licht) * exp(-ang / 0.05) * 0.35;
    c = mix(c, cc, cov);
    // de zon zelf, met corona; achter de wolken gedempt
    float schijf = 1.0 - smoothstep(uSunSize * 0.82, uSunSize, ang);
    float corona = exp(-ang / (uSunSize * 1.4));
    float aureool = exp(-ang / 0.08);
    c += (uSunCore * schijf + mix(glow, uSunCore, 0.35) * corona * 0.9) * (1.0 - 0.85 * cov) * zon;
    c += glow * aureool * 0.3;
    // mist op de horizon, rood en door de zon verlicht
    float mist = exp(-el / 0.028);
    vec3 m = uMist * (0.6 + 1.6 * halo + 0.8 * exp(-ang / 0.05));
    c = mix(c, m, uMistAmt * mist);
    return c;
  }
  vec3 skyCol(vec3 d) { return skyColZ(d, 1.0); }`;

const FRAG = /* glsl */`
  varying vec3 vDir;
  ${SKY_GLSL}
  void main() {
    gl_FragColor = vec4(skyCol(vDir), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function lin(hex) { const c = new Color(hex); return new Vector3(c.r, c.g, c.b); }

export function skyUniforms(cfg) {
  return {
    uZenith: { value: lin(cfg.zenith) },
    uHigh: { value: lin(cfg.high) },
    uHorizon: { value: lin(cfg.horizon) },
    uSkySun: { value: lin(cfg.glowCol) },
    uSkySunDir: { value: GLOW_DIR.clone() },
    uGlow: { value: cfg.glow },
    uTint: { value: new Vector3(0.6, 0.7, 0.9) },
    uTintAmt: { value: cfg.tintAmt },
    uMist: { value: lin(cfg.mist) },
    uMistAmt: { value: cfg.mistAmt },
    uSunCore: { value: lin(cfg.sunCore).multiplyScalar(cfg.sunGain) },
    uSunSize: { value: cfg.sunSize },
    uRays: { value: cfg.rays },
    uCloud: { value: cfg.cloud },
    uCloudCol: { value: lin(cfg.cloudCol) },
    uCloudSeed: { value: cfg.cloudSeed },
  };
}

export const SKY_LOOK = {
  zenith: '#050001', high: '#200103', horizon: '#5c0204', glowCol: '#c40a08', glow: 0.65,
  mist: '#4a0405', mistAmt: 0.6, tintAmt: 0.0,
  sunCore: '#ffa640', sunGain: 2.2, sunSize: 0.0115, rays: 0.4,
  cloud: 1.0, cloudCol: '#140002', cloudSeed: 3.7,
};

export function buildSky(o = {}) {
  const cfg = { ...SKY_LOOK, ...o };
  const mat = new ShaderMaterial({
    name: 'VEYR_Sky',
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: BackSide,
    depthWrite: false,
    depthTest: true,
    uniforms: skyUniforms(cfg),
  });
  const mesh = new Mesh(new SphereGeometry(10, 64, 32), mat);
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  return { mesh, cfg, uniforms: mat.uniforms };
}
