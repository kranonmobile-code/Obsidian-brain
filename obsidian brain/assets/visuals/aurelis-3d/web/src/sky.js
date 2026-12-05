/**
 * Lucht achter en boven het water (v4, 05-12): bordeaux.
 *
 * Een koepel met een verloop op hoogte: bijna zwart bovenaan, diep bordeaux
 * lager, en een brede rode gloed laag achter links (waar de linkerrots staat,
 * zoals in Serhats mockup). Op de horizon ligt een band mist: verlicht door die
 * gloed, dus rozig-bordeaux en links lichter. Dezelfde functie kleurt het verre
 * water (water.js), dus water, mist en lucht lopen zonder naad in elkaar over.
 *
 * De lucht is in elke colorway bordeaux (merkkleur); alleen een zweem van de
 * colorway kleurt de gloed mee, zodat de rotsen en de lucht bij elkaar horen.
 *
 * Alleen de onderste ~12 graden van de lucht staan in beeld; het verloop is
 * daarom samengedrukt.
 */
import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from 'three';

// Lichtrichting voor metaal en water (ongewijzigd): zon links boven.
export const SUN_DIR = new Vector3(-0.78, 0.6, 0.18).normalize();
// Richting van de gloed in de lucht: laag, links achter.
export const GLOW_DIR = new Vector3(-0.42, 0.0, -1.0).normalize();

const VERT = /* glsl */`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;   // altijd op het verre vlak
  }`;

/**
 * Luchtkleur per kijkrichting, gedeeld met het water. Onder de horizon geldt
 * de horizonkleur met de mist erover.
 */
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
  float skyAz(vec3 d) {
    return dot(normalize(vec3(d.x, 0.0, d.z) + 1e-5), normalize(vec3(uSkySunDir.x, 0.0, uSkySunDir.z)));
  }
  vec3 skyCol(vec3 d) {
    d = normalize(d);
    float el = max(d.y, 0.0);
    vec3 c = mix(uHorizon, uHigh, smoothstep(0.0, 0.09, el));
    c = mix(c, uZenith, smoothstep(0.06, 0.30, el));
    // 1 - cos(hoek) tot de gloedrichting in azimut; het kader is maar ~20-40
    // graden breed, dus de gloed is smal (kern ~6 graden, halo ~15 graden)
    float a = 1.0 - skyAz(d);
    float kern = exp(-a / 0.0055);
    float halo = exp(-a / 0.035);
    float laag = exp(-el / 0.035);
    float hoog = exp(-el / 0.12);
    vec3 glow = mix(uSkySun, uTint * 0.9 + uSkySun * 0.35, uTintAmt * 0.35);
    c += glow * uGlow * (kern * (0.06 * hoog + laag) + 0.22 * halo * laag + 0.012 * hoog);
    // mist op de horizon, door de gloed verlicht
    float mist = exp(-el / 0.04);
    vec3 m = uMist * (0.55 + 0.9 * halo + 0.6 * kern);
    c = mix(c, m, uMistAmt * mist);
    return c;
  }`;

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
  };
}

export const SKY_LOOK = {
  zenith: '#030102', high: '#0c0306', horizon: '#200610', glowCol: '#b8283c', glow: 0.9,
  mist: '#6e3a48', mistAmt: 0.55, tintAmt: 0.5,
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
  const mesh = new Mesh(new SphereGeometry(10, 48, 24), mat);
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  return { mesh, cfg, uniforms: mat.uniforms };
}
