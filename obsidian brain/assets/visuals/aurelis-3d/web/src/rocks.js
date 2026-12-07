/**
 * Rotsen (05-12; v5 met atlas v2; v11 kristallen met atlas v3, naar het item
 * sheet van Serhat: scherpe facetten in plaats van wazig gesteente; v12 atlas
 * v4: grillige rotsblokken met gelaagd, gebarsten gesteente waaruit scheve,
 * gebroken kristalscherven en kristalkorsten groeien). Abstracte kristalpartijen die uit het
 * water rijzen, naar Serhats schetsen: donker gepolijst gesteente met
 * gloeiende ribben en aders in de kleur van de gekozen colorway. Bewust niet
 * symmetrisch: links een hoge groep uitwaaierende spitsen, rechts een lager,
 * breder massief, en (v5) een lage verre groep zeestapels voor de diepte.
 *
 * De partijen zijn in Cycles gerenderd (blender/rocks_render.py) in drie
 * passen: `basis` (gesteente met structuur, met alfa), `gloed` (randlicht en
 * aders, grijs) en `zon` (v5: warm tegenlicht van de lage zon achter de
 * rotsen, grijs). Hier staan ze als verticale vlakken in het water; de shader
 * kleurt de gloed in de colorway en het tegenlicht in de luchtgloed, zodat één
 * atlas alle zeven kleuren dekt. Atmosfeer: hoe verder een vlak staat, hoe
 * meer het opgaat in exact de luchtkleur erachter (zelfde functie als de lucht).
 *
 * Laden gebeurt na de armband: tot de atlas binnen is, is er gewoon water.
 */
import {
  Color, Group, LinearMipmapLinearFilter, Mesh, PlaneGeometry, ShaderMaterial, SRGBColorSpace,
  Texture, Vector2, Vector3, Vector4,
} from 'three';
import { SKY_GLSL } from './sky.js';

// Hoofdtint per colorway-POSITIE (1-10): de gloed van de rotsen. (v11) 8-10
// goud met zwart/rood/groen: de steenkleur, met een warme gouden ondertoon.
export const ROCK_TINT = {
  1: '#ff9a3c', 2: '#8e9cc4', 3: '#ff2436', 4: '#22c2ff', 5: '#14e07f', 6: '#bcd6ff', 7: '#3a5bff',
  8: '#c99a64', 9: '#ff3a26', 10: '#47e06a',
};

// (v12) Atlas v4: rotspartijen met kristal (rotsen_pak.py, 3 rijen 900/720/400
// px, 1702x2020): u0, v0, du, dv + maten in meter. Overgenomen uit
// rotsen-atlas.json van die bouwstap; een nieuwe atlas vraagt nieuwe waarden
// (dev.js leest de json zelf in).
export const ROCK_ATLAS = {
  links: { rect: [0, 0.5528455, 0.9111111, 0.4471545], w: 0.3224587, h: 0.1922324, voet: -0.012 },
  rechts: { rect: [0, 0.195122, 1, 0.3577236], w: 0.3155316, h: 0.1371081, voet: -0.012 },
  ver: { rect: [0, 0, 0.8251852, 0.195122], w: 0.3921212, h: 0.112665, voet: -0.012 },
};

/** Zet de atlasmaten uit rotsen-atlas.json (bouwstap) in ROCK_ATLAS. */
export function setRockAtlas(json) {
  for (const [k, a] of Object.entries(json)) {
    ROCK_ATLAS[k] = {
      rect: [a.u0, a.v0, a.u1 - a.u0, a.v1 - a.v0], w: a.breedte_m, h: a.hoogte_m, voet: a.voet_m,
    };
  }
}

const VERT = /* glsl */`
  varying vec2 vUv;
  varying vec3 vW;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const FRAG = /* glsl */`
  ${SKY_GLSL}
  uniform sampler2D uBase;
  uniform sampler2D uGlowTex;
  uniform sampler2D uZonTex;
  uniform vec4 uRect;
  uniform float uFlip;
  uniform vec2 uCrop;      // (v5) zichtbaar deel van de partij in u (0-1), geknipt in een spleet
  uniform vec3 uRockTint;
  uniform float uRockGlow;
  uniform float uZonAmt;
  uniform float uFade;
  uniform float uHazeAmt;
  uniform float uGlowMul;
  uniform vec3 uFoamCol;
  uniform vec3 uCamPos;
  uniform vec2 uWater;     // v van de waterlijn in dit vlak, hoogte van het vlak (m)
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vW;
  float h12(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float vn(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(h12(i), h12(i + vec2(1, 0)), u.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), u.x), u.y);
  }
  void main() {
    vec2 lu = vec2(mix(vUv.x, 1.0 - vUv.x, uFlip), vUv.y);
    if (lu.x < uCrop.x || lu.x > uCrop.y) discard;
    // (v11) zachte knip: een kristal dat de knip raakt, lost op in plaats van
    // af te breken op een rechte verticale lijn
    // (v13) Serhat: "deze vervaging is te hard te zien". De overgang is nu vijf
    // keer zo breed (15 % van de partij) en loopt in twee zachte stappen, zodat
    // geen rand meer valt aan te wijzen
    const float KW = 0.15;
    float kl = smoothstep(uCrop.x, uCrop.x + KW, lu.x);
    float kr = 1.0 - smoothstep(uCrop.y - KW, uCrop.y, lu.x);
    kl = kl * kl * (3.0 - 2.0 * kl);
    kr = kr * kr * (3.0 - 2.0 * kr);
    float knip = kl * kr;
    if (uCrop.x <= 0.0) knip = kr;
    if (uCrop.y >= 1.0) knip = kl;
    if (uCrop.x <= 0.0 && uCrop.y >= 1.0) knip = 1.0;
    vec2 uv = uRect.xy + lu * uRect.zw;
    vec4 b = texture2D(uBase, uv);
    if (b.a < 0.02) discard;
    float g = texture2D(uGlowTex, uv).r;
    float z = texture2D(uZonTex, uv).r;
    // (v12) rotspartij waar kristal doorheen breekt (rocks_render.py v4,
    // Serhat 06-12: "te rechtvormig ... ziet geen textuur en vorm erin").
    // Het gesteente blijft steen: neutraal-warm, met zijn eigen gelaagdheid,
    // barsten en korrel uit de basispas. Het kristal neemt de colorway aan:
    // een diep lichaam (de basispas geeft er glans en reflectie in), en de
    // gloedpas geeft het binnenste (sluiers, breukvlakken, ribben). Waar de
    // gloed boven ~0,04 komt is het kristal: de rots zelf is in die pas zwart
    // op een paar aders na, en die mogen de kleur dragen.
    float lum = dot(b.rgb, vec3(0.3, 0.55, 0.15));
    float m = smoothstep(0.035, 0.12, g);
    float L = pow(lum, 0.75);
    vec3 steen = mix(vec3(0.018, 0.010, 0.012), vec3(0.42, 0.36, 0.37), L);
    steen += uRockTint * 0.03 * L + vec3(smoothstep(0.55, 0.95, lum)) * 0.6;
    vec3 krist = uRockTint * (0.02 + 0.55 * lum) + vec3(0.015, 0.003, 0.008);
    krist += vec3(smoothstep(0.5, 1.0, lum)) * 0.6;            // glans op de facetten
    vec3 rock = mix(steen, krist, m);
    float ge = pow(g, 1.5);
    vec3 glow = (uRockTint * ge * 1.3 + vec3(pow(g, 3.0) * 0.6)) * uRockGlow * uGlowMul;
    // (v5) tegenlicht van de lage zon: warme rand aan de binnenkant
    vec3 zon = (uSkySun * 1.3 + uSunCore * 0.18) * pow(z, 1.15) * uZonAmt;
    vec3 col = rock + glow + zon;
    // (v16) Serhat: "geef de kristallen meer felle gebroken lichtlijntjes".
    // Hoogdoorlaat van gloed- en basispas: waar een breukvlak of facetrand
    // feller is dan zijn omgeving, een witte lichtlijn die traag fonkelt.
    float gb = texture2D(uGlowTex, uv, 2.5).r;
    float lb = dot(texture2D(uBase, uv, 2.5).rgb, vec3(0.3, 0.55, 0.15));
    float lijn = smoothstep(0.025, 0.11, g - gb) + 0.8 * smoothstep(0.05, 0.2, lum - lb);
    float fonk = 0.55 + 0.45 * sin(uTime * 2.3 + vW.x * 260.0 + vW.y * 170.0);
    col += (vec3(1.0, 0.97, 0.94) + uRockTint * 0.5) * clamp(lijn, 0.0, 1.4) * m * (0.65 + 0.6 * fonk);
    // voet: nat (donkerder, glanzend) en schuim dat tegen de rots slaat
    float y = (vUv.y - uWater.x) * uWater.y;                  // m boven het water
    float x = lu.x * 40.0;
    float tong = pow(vn(vec2(x * 0.9, 3.0 + uTime * 0.05)), 3.0);
    float rand = 0.0015 + 0.012 * tong + 0.0015 * vn(vec2(x * 5.0, uTime * 0.4));
    col *= mix(0.65, 1.0, smoothstep(0.0, 0.015, y));
    // (v16) koraalkorst op de natte voet: licht, knobbelig, perzik tot roze
    float kn = vn(vec2(x * 3.1, y * 700.0)) * 0.6 + vn(vec2(x * 7.3, y * 1500.0 + 3.0)) * 0.4;
    float korst = smoothstep(0.5, 0.72, kn) * (1.0 - smoothstep(0.004, 0.016, y)) * (1.0 - m);
    col = mix(col, mix(vec3(0.62, 0.3, 0.27), vec3(0.95, 0.72, 0.58), smoothstep(0.6, 0.85, kn)), korst * 0.75);
    // (v7) het schuim was blokkerig: de ruis (240 cellen per vlak, 900 per
    // meter hoogte) was fijner dan een pixel. Nu grover, twee octaven, met een
    // rand die meegroeit met de pixelmaat en naar het gemiddelde zakt waar de
    // cellen te klein worden.
    vec2 fq0 = vec2(x * 2.4, y * 300.0 - uTime * 0.6);
    float fq = max(length(vec2(dFdx(fq0.x), dFdy(fq0.x))), length(vec2(dFdx(fq0.y), dFdy(fq0.y))));
    float nf = vn(fq0) * 0.65 + vn(fq0 * 2.3 + 7.1) * 0.35;
    float wdt = 0.1 + 0.7 * fq;
    float gat = mix(smoothstep(0.47 - wdt, 0.47 + wdt, nf), 0.55, smoothstep(0.4, 0.9, fq));
    // (v5) ook de onderste rand gebroken: geen doorlopende witte streep
    float brk = smoothstep(0.25, 0.75, vn(vec2(x * 2.2, uTime * 0.25)));
    float sp = (1.0 - smoothstep(rand * 0.5, rand, y)) * mix(gat, 1.0, (1.0 - smoothstep(0.0, 0.003, y)) * brk);
    vec3 fcol = mix(uFoamCol, uSkySun * 1.2 + uSunCore * 0.08, 0.2) * 0.95;
    col = mix(col, fcol, clamp(sp, 0.0, 1.0) * 0.7 * (1.0 - uHazeAmt));
    // atmosfeer: opgaan in exact de luchtkleur erachter; laag tegen het water
    // hangt de mist dikker
    vec3 dir = normalize(vW - uCamPos);
    vec3 lucht = skyColZ(normalize(vec3(dir.x, 0.012, dir.z)), 0.0);
    float laag = exp(-max(y, 0.0) / 0.035) * (0.75 + 0.25 * vn(vec2(x * 0.6, uTime * 0.03)));
    col = mix(col, lucht, clamp(uHazeAmt + 0.12 * laag, 0.0, 0.9));   // (v16) minder waas tegen het water: de voet is nu leesbaar
    gl_FragColor = vec4(col, b.a * uFade * knip);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** Eén beeld laden en (waar de browser dat kan) buiten de hoofdthread decoderen. */
function beeld(url) {
  return new Promise((ok, fout) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') img.decode().then(() => ok(img), () => ok(img));
      else ok(img);
    };
    img.onerror = () => fout(new Error('rotsatlas ' + url));
    img.src = url;
  });
}

const volgendBeeld = () => new Promise((ok) => requestAnimationFrame(() => ok()));

/**
 * (v10) Atlas laden zonder schok. Voorheen decodeerde Safari de drie beelden
 * (1693 x 1800) en zette ze op de GPU in hetzelfde beeld waarin de rotsen
 * verschenen: een zichtbare hapering midden in de entree. Nu decodeert de
 * browser ze vooraf (img.decode) en gaat er per beeld één textuur naar de GPU,
 * elk in een eigen beeld. Pixels, filtering en kleurruimte blijven gelijk.
 */
async function laadAtlas(r, lijst, renderer, onReady) {
  try {
    const imgs = await Promise.all(lijst.map(([, url]) => beeld(url)));
    for (let i = 0; i < lijst.length; i++) {
      if (r.disposed) return;
      const t = lijst[i][0];
      t.image = imgs[i];
      t.needsUpdate = true;
      if (renderer) {
        renderer.initTexture(t);
        await volgendBeeld();
      }
    }
    if (r.disposed) return;
    r.ready = true;
    for (const m of r.meshes) m.visible = !m.userData.off;
    if (onReady) onReady(r);
  } catch {
    // geen atlas (netwerk): gewoon water, zonder rotsen
  }
}

/**
 * @param {{basis: string, gloed: string, zon?: string}} urls
 * @param {Array<{naam: string, flip?: boolean, haze?: number, glow?: number}>} spec  één vlak per item
 * @param {object} sky  lucht-uniforms (gedeeld; sky.js)
 * @param {(r: object) => void} onReady  zodra de texturen binnen zijn
 * @param {import('three').WebGLRenderer} [renderer]  om de texturen gespreid te uploaden
 */
export function createRocks(urls, spec, sky, onReady, renderer) {
  const tint = new Color(ROCK_TINT[6]);
  const r = { ready: false, disposed: false };
  const lijst = [];
  const tex = (url) => {
    const t = new Texture();
    t.colorSpace = SRGBColorSpace;
    t.minFilter = LinearMipmapLinearFilter;
    t.anisotropy = 4;
    lijst.push([t, url]);
    return t;
  };
  const group = new Group();
  const shared = {
    ...sky,
    uBase: { value: null },
    uGlowTex: { value: null },
    uZonTex: { value: null },
    uRockTint: { value: new Vector3(tint.r, tint.g, tint.b) },
    uRockGlow: { value: 1.05 },
    uZonAmt: { value: 1.0 },
    uFade: { value: 0 },
    uFoamCol: { value: new Vector3(0.83, 0.97, 0.95) },
    uCamPos: { value: new Vector3() },
    uTime: { value: 11.3 },
  };
  const maak = (s) => {
    const a = ROCK_ATLAS[s.naam];
    const geo = new PlaneGeometry(a.w, a.h);
    geo.translate(0, a.voet + a.h / 2, 0);
    const mat = new ShaderMaterial({
      name: 'VEYR_Rock_' + s.naam,
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: true,
      uniforms: {
        ...shared,
        uRect: { value: new Vector4(...a.rect) },
        uFlip: { value: s.flip ? 1 : 0 },
        uCrop: { value: new Vector2(0, 1) },
        uHazeAmt: { value: s.haze ?? 0.05 },
        uGlowMul: { value: s.glow ?? 1 },
        uWater: { value: new Vector2(-a.voet / a.h, a.h) },
      },
    });
    const m = new Mesh(geo, mat);
    m.frustumCulled = false;
    m.visible = false;
    m.userData.atlas = a;
    m.userData.spec = s;
    group.add(m);
    return m;
  };
  Object.assign(r, { group, uniforms: shared, meshes: spec.map(maak) });
  r.left = r.meshes[0];
  r.right = r.meshes[1];
  r.base = tex(urls.basis);
  r.glow = tex(urls.gloed);
  r.zon = urls.zon ? tex(urls.zon) : null;
  shared.uBase.value = r.base;
  shared.uGlowTex.value = r.glow;
  // zonder zon-atlas (oude atlas v1): de gloedtextuur met uZonAmt 0
  shared.uZonTex.value = r.zon || r.glow;
  if (!r.zon) shared.uZonAmt.value = 0;
  laadAtlas(r, lijst, renderer, onReady);
  return r;
}

export function disposeRocks(r) {
  r.disposed = true;
  for (const m of r.meshes) { m.geometry.dispose(); m.material.dispose(); }
  r.base.dispose();
  r.glow.dispose();
  if (r.zon) r.zon.dispose();
}
