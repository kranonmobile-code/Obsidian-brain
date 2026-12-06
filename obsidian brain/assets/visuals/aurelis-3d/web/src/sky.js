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
import {
  BackSide, Color, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RGFormat, Scene, ShaderMaterial,
  SphereGeometry, UnsignedByteType, Vector2, Vector3, Vector4, WebGLRenderTarget,
} from 'three';

// Lichtrichting voor metaal en water (ongewijzigd): zon links boven.
export const SUN_DIR = new Vector3(-0.78, 0.6, 0.18).normalize();
// Richting van de zon in de lucht; per kader gezet in scene.js (azimut) en
// hier de elevatie (net boven de horizon, rad).
// (v11) Serhat: "zon omlaag, net boven het wateroppervlak": de onderrand van
// de schijf raakt nu bijna het water (was 0,009: ~4 px lucht ertussen).
export const SKY_SUN_EL = 0.0068;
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
  uniform vec3 uRamp;       // (v6) waar rood -> karmijn en karmijn -> zwart overgaat
  uniform vec3 uRampR;      // dezelfde overgangen voor de spiegeling in het water (v5)
  uniform vec3 uHighR;
  uniform vec3 uZenithR;
  uniform vec3 uCloudColR;
  uniform float uRefl;      // 1 tijdens de render van de waterspiegeling
  uniform float uSunBoost;  // (v6) alleen de schijf en corona in de lucht zelf
  uniform float uNight;     // (v6) hoe zwart de lucht boven de gloed wordt (0 = v5)
  uniform float uSunFlat;    // (v7) hoogte/breedte-verhouding van de lage zon (1 = rond)
  uniform float uSunEdge;
  uniform vec3 uSunHot;      // (v7) kern- en randkleur van de schijf (lineair, absoluut)
  uniform vec3 uSunLimb;
  uniform float uSunLow;     // (v7) helderheid van de onderrand
  uniform float uSunBloom;
  uniform sampler2D uCloudTex; // (v7) gebakken wolken: r = dichtheid, g = licht naar de zon
  uniform vec4 uCloudWin;      // (v7) azimut van..tot, hoogste elevatie, 1 = gebakken
  float gSkyCov;
  // (v11) 0 = zonder zonneschijf (de mist over het verre water draagt wel de
  // gloed rond de zon, maar niet de schijf zelf)
  float gSkyDisc = 1.0;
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
  // (v7) De wolken staan stil en hangen alleen af van de kijkrichting en de
  // zon. Ze worden per kader één keer gebakken (bakeClouds) en daarna gelezen:
  // dertig ruisstappen per pixel worden één textuurlezing, in de lucht, in de
  // spiegeling en in de mist van water en rotsen. Elevatie wortelgeschaald, zodat
  // de smalle strook boven de horizon de meeste texels krijgt.
  vec2 skyWolk(vec3 d, vec3 S, vec2 cp) {
  #ifdef SKY_BAKE
    float dens = skCloud(cp * 0.5);
    vec2 naarZon = normalize(S.xz / (S.y + 0.045) - cp + 1e-4);
    return vec2(dens, dens - skCloud((cp + naarZon * 0.35) * 0.5));
  #else
    if (uCloudWin.w < 0.5) {
      float dens = skCloud(cp * 0.5);
      vec2 naarZon = normalize(S.xz / (S.y + 0.045) - cp + 1e-4);
      return vec2(dens, dens - skCloud((cp + naarZon * 0.35) * 0.5));
    }
    vec2 uv = vec2((atan(d.x, -d.z) - uCloudWin.x) / (uCloudWin.y - uCloudWin.x),
                   sqrt(clamp(asin(clamp(d.y, 0.0, 1.0)) / uCloudWin.z, 0.0, 1.0)));
    vec2 t = texture2D(uCloudTex, uv).rg;
    return vec2(t.x, t.y * 0.4 - 0.1);
  #endif
  }
  // zon = 1 voor de lucht zelf; het water vraagt 0 voor zijn mist (anders
  // tekent de zonneschijf een verticale balk in het verre water)
  vec3 skyColZ(vec3 d, float zon) {
    d = normalize(d);
    vec3 S = normalize(uSkySunDir);
    float el = max(d.y, 0.0);
    float a = 1.0 - skyAz(d);
    vec3 glow = mix(uSkySun, uTint, uTintAmt);
    // verloop: rood-oranje op de horizon, karmijn hoger, zwart bovenaan.
    // (v6) Serhat: "een iesjes donkerdere sunset": het rood blijft een smalle
    // band op de horizon, daarboven zakt de lucht snel naar zwart. Het water
    // spiegelt de lucht van v5 (uRefl), want dat water was goed zoals het was.
    vec3 rp = mix(uRamp, uRampR, uRefl);
    vec3 c = mix(uHorizon, mix(uHigh, uHighR, uRefl), smoothstep(0.0, rp.x, el));
    c = mix(c, mix(uZenith, uZenithR, uRefl), smoothstep(rp.y, rp.z, el));
    // gloed rond de zon: smal en fel laag, breed en zacht hoger
    // (v6) in de eigen lucht laag gehouden: de gloed hangt op de horizon
    float nacht = uNight * (1.0 - uRefl);
    float laag = exp(-el / mix(0.05, 0.026, nacht));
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
    vec2 wk = skyWolk(d, S, cp);
    float dens = wk.x;
    float licht = wk.y;
    float band = smoothstep(0.012, 0.05, el) * (1.0 - smoothstep(0.2, 0.42, el) * 0.55);
    // (v13) Serhat: 'die lijn onder de zon is te hard': de wolkenbank begon op el 0,004 met een rechte rand; nu rolt ze zacht in vanaf de horizon
    float bank = smoothstep(0.0, 0.034, el) * (1.0 - smoothstep(0.045, 0.08, el));
    float cov = smoothstep(0.5, 0.72, dens) * band + smoothstep(0.42, 0.6, dens) * bank * 0.9;
    cov = clamp(cov, 0.0, 1.0) * uCloud;
    gSkyCov = cov;
    // stralen: alleen boven de horizon en tussen de wolken
    float r1 = skN(vec2(th * 9.0, 0.5));
    float r2 = skN(vec2(th * 23.0, 3.1));
    float ray = smoothstep(0.42, 0.9, r1 * 0.65 + r2 * 0.35);
    float rm = smoothstep(0.01, 0.05, el) * exp(-ang / 0.32) * smoothstep(uSunSize * 2.0, uSunSize * 9.0, ang);
    c += glow * uGlow * uRays * ray * rm * (1.0 - 0.8 * cov);
    // wolken: donker karmijn, van onderen en aan de zonkant aangelicht
    float aan = clamp(0.2 + 3.2 * licht, 0.0, 1.0);
    vec3 cc = mix(mix(uCloudCol, uCloudColR, uRefl), glow * (0.4 + 0.7 * halo),
                  aan * (0.3 + 0.7 * breed) * mix(0.5 + 0.5 * laag, 0.1 + 0.9 * laag, nacht));
    // (v6) van onderen door de zon aangelicht: een oranje onderrand, het
    // sterkst laag en aan de kant van de zon (referentie: donkere wolken met
    // gloeiende randen in een zwarte lucht)
    cc += mix(glow, uSunCore * 0.35, 0.35) * smoothstep(0.0, 0.1, licht) * breed * (0.25 + 0.75 * laag) * (1.0 - uRefl) * 0.55;
    // zilverrand vlak bij de zon
    cc += uSunCore * smoothstep(0.02, 0.12, licht) * exp(-ang / 0.05) * 0.35;
    c = mix(c, cc, cov);
    // (v6) boven de gloed zakt alles naar de nacht, behalve vlak rond de zon:
    // daar blijft het warm, zoals in een echte late zonsondergang
    float donker = smoothstep(uRamp.y, uRamp.z, el) * (1.0 - 0.75 * exp(-ang / 0.035));
    c *= 1.0 - 0.9 * donker * nacht;
    // de zon zelf, met corona; achter de wolken gedempt
    float schijf = 1.0 - smoothstep(uSunSize * 0.82, uSunSize, ang);
    float corona = exp(-ang / (uSunSize * 1.4));
    // (v6) in de eigen lucht een strakke aureool: het zichtbare stuk hemel is
    // maar ~7 graden hoog, een brede gloed kleurde het helemaal rood
    float aureool = exp(-ang / mix(0.08, 0.028, nacht));
    float sb = mix(uSunBoost, 1.0, uRefl);
    vec3 cor = mix(glow, uSunCore, 0.35) * corona * 0.9 * mix(1.0, sb, 0.6);
    float wolkZon = (1.0 - 0.85 * cov) * zon;
    if (uRefl < 0.5) {
      // (v7) een echte lage zon in plaats van een vlakke perzikkleurige schijf:
      //  - iets platter dan rond (straalbreking vlak boven de horizon);
      //  - randverduistering: een hete geelwitte kern naar een diep oranje rand;
      //  - de onderkant roder en zwakker (dat licht gaat door meer lucht);
      //  - de schijf is ondoorzichtig: ze ligt óver de gloed in plaats van erbij
      //    op te tellen, anders trekt de tonemapping haar naar pastel;
      //  - een warme gloed vlak rond de rand. Rand ~1,5 px zacht.
      vec2 sd = vec2(dot(d, rx), dot(d, ry) * uSunFlat);
      float rr = length(sd) / uSunSize;
      float rand = 1.0 - smoothstep(1.0 - uSunEdge, 1.0, rr);
      float mu = sqrt(max(1.0 - rr * rr, 0.0));
      float onder = clamp(0.5 - 0.5 * sd.y / uSunSize, 0.0, 1.0);
      vec3 schijfC = mix(uSunLimb, uSunHot, pow(mu, 0.6)) * (0.84 + 0.16 * mu) * mix(1.0, uSunLow, onder * onder);
      vec3 bloei = mix(glow, uSunCore, 0.6) * exp(-max(rr - 1.0, 0.0) / 0.9) * uSunBloom;
      c += (cor + bloei) * (1.0 - rand * gSkyDisc) * wolkZon;
      c = mix(c, schijfC, rand * wolkZon * gSkyDisc);
    } else {
      c += (uSunCore * schijf * sb * gSkyDisc + cor) * wolkZon;
    }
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
  uniform float uStarT;
  uniform float uStars;
  uniform float uMeteor;
  // (v6) Sterren in het zwart bovenaan: de sectie begint in dezelfde nacht als
  // de site erboven en zakt dan pas de zonsondergang in. Koel wit tegen het
  // rood, klein, en elk met een eigen trage fonkeling. Niet achter wolken, niet
  // in de gloed, niet in de spiegeling.
  // (v14) Serhat: "meer vallende sterren en sterren in de achtergrond". Drie
  // lagen: fijn en dicht (stof), de oude laag met meer sterren, en een
  // zeldzame grote laag met een kruisvormige glinstering. Vallende sterren:
  // drie onafhankelijke stromen die elkaar overlappen.
  float sterLaag(vec3 d, float schaal, float dichtheid, float grootte, float seed) {
    vec2 uv = vec2(atan(d.x, -d.z), asin(clamp(d.y, -1.0, 1.0))) * schaal;
    vec2 i = floor(uv), f = fract(uv);
    float h = skH(i + 0.37 + seed);
    if (h < dichtheid) return 0.0;
    vec2 p = vec2(skH(i + 7.1 + seed), skH(i + 3.3 + seed)) * 0.6 + 0.2;
    vec2 q = f - p;
    float r = length(q);
    float sz = grootte * (0.6 + 0.9 * skH(i + 1.7 + seed));
    float tw = 0.55 + 0.45 * sin(uStarT * (0.6 + 1.8 * skH(i + 9.2 + seed)) + 6.283 * skH(i + 4.4 + seed));
    float kern = smoothstep(sz, 0.0, r);
    float kruis = grootte > 0.12 ? 0.5 * smoothstep(sz * 3.2, 0.0, min(abs(q.x), abs(q.y)) * 6.0 + r) * smoothstep(sz * 6.0, 0.0, r) : 0.0;
    return (kern + kruis) * tw * (0.3 + 0.7 * pow(skH(i + 2.2 + seed), 2.0));
  }
  float sterren(vec3 d) {
    return sterLaag(d, 190.0, 0.86, 0.15, 0.0)
         + 0.7 * sterLaag(d, 420.0, 0.82, 0.12, 11.0)
         + 1.5 * sterLaag(d, 85.0, 0.955, 0.20, 23.0);
  }
  // vallende ster: hoog, kort, schuin naar de horizon
  float meteoorStroom(vec3 d, float per, float kans, float duur, float seed) {
    float k = floor(uStarT / per);
    float t = uStarT - k * per;
    if (t > duur || skH(vec2(k, 1.3 + seed)) < kans) return 0.0;
    vec2 a = vec2(atan(d.x, -d.z), asin(clamp(d.y, -1.0, 1.0)));
    vec2 s0 = vec2(mix(-0.55, 0.55, skH(vec2(k, 2.1 + seed))), mix(0.10, 0.22, skH(vec2(k, 5.7 + seed))));
    vec2 dir = normalize(vec2(skH(vec2(k, 8.3 + seed)) < 0.5 ? -1.0 : 1.0, -mix(0.25, 0.6, skH(vec2(k, 3.9 + seed)))));
    float u = t / duur;
    vec2 kop = s0 + dir * 0.2 * u;
    vec2 v = a - kop;
    float langs = dot(v, -dir);
    float dw = abs(v.x * dir.y - v.y * dir.x);
    float staart = 0.075 * (1.0 - u * 0.4);
    float sp = clamp(langs / staart, 0.0, 1.0);
    float breed = mix(0.0011, 0.0003, sp);
    float m = smoothstep(breed, 0.0, dw) * pow(1.0 - sp, 2.0) * step(-0.0015, langs);
    m += 0.8 * exp(-dot(v, v) / 0.000004);
    return m * sin(3.1416 * u);
  }
  float meteoor(vec3 d) {
    return meteoorStroom(d, 5.3, 0.15, 0.8, 0.0) + meteoorStroom(d, 7.9, 0.2, 0.9, 40.0) + meteoorStroom(d, 11.3, 0.1, 0.7, 80.0);
  }
  void main() {
    vec3 c = skyCol(vDir);
    float el = vDir.y;
    float nacht = smoothstep(0.012, 0.04, el) * (1.0 - gSkyCov) * (1.0 - uRefl);
    vec3 koel = vec3(0.78, 0.86, 1.0);
    c += koel * (sterren(vDir) * 2.6 * uStars + meteoor(vDir) * 3.0 * uMeteor) * nacht;
    gl_FragColor = vec4(c, 1.0);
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
    uRamp: { value: new Vector3(...cfg.ramp) },
    uRampR: { value: new Vector3(...SKY_V5.ramp) },
    uHighR: { value: lin(SKY_V5.high) },
    uZenithR: { value: lin(SKY_V5.zenith) },
    uCloudColR: { value: lin(SKY_V5.cloudCol) },
    uRefl: { value: 0 },
    uSunBoost: { value: cfg.sunBoost },
    uNight: { value: cfg.night },
    uSunFlat: { value: cfg.sunFlat ?? 1.1 },
    uSunEdge: { value: cfg.sunEdge ?? 0.06 },
    uSunHot: { value: new Vector3(...(cfg.sunHot ?? [3.0, 2.0, 0.6])) },
    uSunLimb: { value: new Vector3(...(cfg.sunLimb ?? [2.2, 0.72, 0.07])) },
    uSunLow: { value: cfg.sunLow ?? 0.72 },
    uSunBloom: { value: cfg.sunBloom ?? 0.5 },
    uCloudTex: { value: null },
    uCloudWin: { value: new Vector4(-1, 1, 0.5, 0) },
  };
}

// v5-lucht: wat het water spiegelt (Serhat 05-12: "het water is heel goed").
const SKY_V5 = { zenith: '#050001', high: '#200103', cloudCol: '#140002', ramp: [0.11, 0.07, 0.36] };

// (v6, 05-12) donkerder: zwart boven, rood alleen laag, een fellere zon.
// Horizon, gloed en zonnekleur blijven gelijk: die kleuren ook het verre water.
export const SKY_LOOK = {
  zenith: '#000000', high: '#0d0102', horizon: '#5c0204', glowCol: '#c40a08', glow: 0.65,
  mist: '#4a0405', mistAmt: 0.6, tintAmt: 0.0,
  sunCore: '#ffa640', sunGain: 2.2, sunSize: 0.0115, rays: 0.22, sunBoost: 1.6,
  cloud: 1.0, cloudCol: '#060001', cloudSeed: 3.7, ramp: [0.025, 0.008, 0.06], night: 1.0,
  stars: 1.0, meteor: 1.0,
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
    uniforms: {
      ...skyUniforms(cfg),
      uStarT: { value: 0 },
      uStars: { value: cfg.stars },
      uMeteor: { value: cfg.meteor },
    },
  });
  const mesh = new Mesh(new SphereGeometry(10, 64, 32), mat);
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  return { mesh, cfg, uniforms: mat.uniforms };
}

// (v7) Wolken bakken: een volle-schermdriehoek over het venster (azimut x
// wortel van de elevatie) in een RG8-doel. Kost één keer ongeveer één beeld
// lucht, bij elk nieuw kader of een andere zonrichting.
const BAKE_FRAG = /* glsl */`
  #define SKY_BAKE
  ${SKY_GLSL}
  uniform vec2 uRes;
  void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    float az = mix(uCloudWin.x, uCloudWin.y, uv.x);
    float el = uv.y * uv.y * uCloudWin.z;
    vec3 d = vec3(sin(az) * cos(el), sin(el), -cos(az) * cos(el));
    vec3 S = normalize(uSkySunDir);
    vec2 w = skyWolk(d, S, d.xz / (d.y + 0.045));
    gl_FragColor = vec4(w.x, clamp((w.y + 0.1) / 0.4, 0.0, 1.0), 0.0, 1.0);
  }`;

export function bakeClouds(renderer, sky, az0, az1, w, h) {
  const u = sky.uniforms;
  let b = sky.bake;
  if (!b) {
    const mat = new ShaderMaterial({
      name: 'VEYR_SkyBake',
      vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: BAKE_FRAG,
      uniforms: { ...u, uRes: { value: new Vector2() } },
      depthTest: false, depthWrite: false,
    });
    const geo = new PlaneGeometry(2, 2);
    const scene = new Scene();
    scene.add(new Mesh(geo, mat));
    b = sky.bake = { mat, geo, scene, cam: new OrthographicCamera(-1, 1, 1, -1, 0, 1), rt: null };
  }
  if (!b.rt || b.rt.width !== w || b.rt.height !== h) {
    if (b.rt) b.rt.dispose();
    b.rt = new WebGLRenderTarget(w, h, {
      format: RGFormat, type: UnsignedByteType, minFilter: LinearFilter, magFilter: LinearFilter,
      depthBuffer: false, generateMipmaps: false,
    });
  }
  u.uCloudWin.value.set(az0, az1, u.uCloudWin.value.z, 0);
  b.mat.uniforms.uRes.value.set(w, h);
  const prev = renderer.getRenderTarget();
  renderer.setRenderTarget(b.rt);
  renderer.render(b.scene, b.cam);
  renderer.setRenderTarget(prev);
  u.uCloudTex.value = b.rt.texture;
  u.uCloudWin.value.w = 1;
}

export function disposeSkyBake(sky) {
  const b = sky.bake;
  if (!b) return;
  b.mat.dispose(); b.geo.dispose();
  if (b.rt) b.rt.dispose();
  sky.bake = null;
}
