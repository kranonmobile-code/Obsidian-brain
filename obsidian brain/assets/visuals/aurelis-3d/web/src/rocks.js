/**
 * Rotsen (05-12, tweede versie): twee abstracte kristalpartijen die links en
 * rechts uit het water rijzen, naar Serhats twee schetsen. Donker gepolijst
 * gesteente met gloeiende ribben en een paar aders in de kleur van de gekozen
 * colorway; de zonkant (links) vangt warm licht. Bewust niet symmetrisch en
 * niet gelijk: links een hoge groep uitwaaierende spitsen, rechts een lager,
 * breder massief met schuine koppen. Geen rechte zuilen.
 *
 * De partijen zijn in Cycles gerenderd (blender/rocks_render.py) in twee
 * passen: `basis` (kleur onder zon en vullicht, met alfa) en `gloed`
 * (randlicht en aders, grijs). Hier staan ze als twee verticale vlakken in het
 * water; de shader kleurt de gloed in de colorway, zodat één atlas van
 * ~150 kB alle zeven kleuren dekt. Het water verbergt de voet en spiegelt de
 * rest; water.js leest dezelfde alfa om schuim langs de voet te leggen.
 *
 * Laden gebeurt na de armband: tot de atlas binnen is, is er gewoon water.
 */
import {
  Color, Group, LinearMipmapLinearFilter, Mesh, PlaneGeometry, ShaderMaterial, SRGBColorSpace,
  TextureLoader, Vector2, Vector3, Vector4,
} from 'three';

// Hoofdtint per colorway-POSITIE (1-7): de gloed van de rotsen en de lucht.
export const ROCK_TINT = {
  1: '#ff9a3c', 2: '#8e9cc4', 3: '#ff2436', 4: '#22c2ff', 5: '#14e07f', 6: '#bcd6ff', 7: '#3a5bff',
};

// Atlas (rotsen_pak.py): links boven, rechts onder. u0, v0, du, dv + maten in meter.
export const ROCK_ATLAS = {
  links: { rect: [0, 0.5, 0.600843, 0.5], w: 0.300798, h: 0.225058, voet: -0.012 },
  rechts: { rect: [0, 0, 1, 0.5], w: 0.322568, h: 0.145063, voet: -0.012 },
};

const VERT = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }`;

const FRAG = /* glsl */`
  uniform sampler2D uBase;
  uniform sampler2D uGlowTex;
  uniform vec4 uRect;
  uniform vec3 uTint;
  uniform float uGlow;
  uniform float uFade;
  uniform vec3 uHaze;
  uniform float uHazeAmt;
  uniform vec3 uFoamCol;
  uniform vec2 uWater;     // v van de waterlijn in dit vlak, hoogte van het vlak (m)
  uniform float uTime;
  varying vec2 vUv;
  float h12(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float vn(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(h12(i), h12(i + vec2(1, 0)), u.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), u.x), u.y);
  }
  void main() {
    vec2 uv = uRect.xy + vUv * uRect.zw;
    vec4 b = texture2D(uBase, uv);
    if (b.a < 0.02) discard;
    float g = texture2D(uGlowTex, uv).r;
    // gesteente: lichtjes naar de tint getrokken; gloed: volledig in de tint,
    // met een lichte kern waar ze het felst is (zoals gekleurd licht)
    // (v4) gesteente donker en glanzend (zwart gepolijst, zoals de mockup); de
    // kleur zit in de gloed van de ribben, niet in het hele lichaam
    float lum = dot(b.rgb, vec3(0.3, 0.55, 0.15));
    vec3 rock = mix(vec3(lum), b.rgb, 0.6) * mix(vec3(1.0), 0.6 + 0.6 * uTint, 0.3) * 0.48;
    rock += vec3(pow(lum, 4.0) * 0.9);                      // witte glansplekken blijven
    // (v4) gloed geconcentreerd op ribben en randen, niet over hele vlakken
    float ge = pow(g, 1.6);
    vec3 glow = uTint * ge * uGlow + vec3(pow(g, 3.0) * 0.3 * uGlow);
    vec3 col = rock + glow;
    // voet: nat (donkerder, glanzend) en schuim dat tegen de rots slaat
    float y = (vUv.y - uWater.x) * uWater.y;                  // m boven het water
    float x = vUv.x * 40.0;
    // waterlijn: meestal een dun nat randje, hier en daar een opspattende tong
    float tong = pow(vn(vec2(x * 0.9, 3.0 + uTime * 0.05)), 3.0);
    float rand = 0.0015 + 0.012 * tong + 0.0015 * vn(vec2(x * 5.0, uTime * 0.4));
    col *= mix(0.65, 1.0, smoothstep(0.0, 0.015, y));
    float gat = smoothstep(0.3, 0.6, vn(vec2(x * 6.0, y * 900.0 - uTime * 0.8)));
    float sp = (1.0 - smoothstep(rand * 0.5, rand, y)) * mix(gat, 1.0, 1.0 - smoothstep(0.0, 0.004, y));
    col = mix(col, uFoamCol, clamp(sp, 0.0, 1.0) * 0.5);
    // (v4) atmosfeer: de verre rots staat dieper in de bordeaux nevel, en laag
    // tegen het water hangt de mist dikker
    float laag = exp(-max(y, 0.0) / 0.035) * (0.75 + 0.25 * vn(vec2(x * 0.6, uTime * 0.03)));
    col = mix(col, uHaze, clamp(uHazeAmt + 0.4 * laag, 0.0, 0.85));
    gl_FragColor = vec4(col, b.a * uFade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/**
 * @param {{basis: string, gloed: string}} urls
 * @param {(r: object) => void} onReady  zodra beide texturen binnen zijn
 */
export function createRocks(urls, onReady) {
  const tint = new Color(ROCK_TINT[6]);
  const loader = new TextureLoader();
  const r = { ready: false };
  const check = () => {
    if (r.ready || !r.base.userData.ok || !r.glow.userData.ok) return;
    r.ready = true;
    r.left.visible = r.right.visible = true;
    if (onReady) onReady(r);
  };
  const tex = (url) => {
    const t = loader.load(url, () => { t.userData.ok = true; check(); });
    t.colorSpace = SRGBColorSpace;
    t.minFilter = LinearMipmapLinearFilter;
    t.anisotropy = 4;
    return t;
  };
  const group = new Group();
  const shared = {
    uBase: { value: null },
    uGlowTex: { value: null },
    uTint: { value: new Vector3(tint.r, tint.g, tint.b) },
    uGlow: { value: 1.05 },
    uFade: { value: 0 },
    uHaze: { value: new Vector3(0.17, 0.045, 0.06) },
    uFoamCol: { value: new Vector3(0.83, 0.97, 1.0) },
    uTime: { value: 11.3 },
  };
  const maak = (naam) => {
    const a = ROCK_ATLAS[naam];
    const geo = new PlaneGeometry(a.w, a.h);
    geo.translate(0, a.voet + a.h / 2, 0);
    const mat = new ShaderMaterial({
      name: 'VEYR_Rock_' + naam,
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: true,
      uniforms: {
        ...shared,
        uRect: { value: new Vector4(...a.rect) },
        uHazeAmt: { value: naam === 'links' ? 0.05 : 0.12 },
        uWater: { value: new Vector2(-a.voet / a.h, a.h) },
      },
    });
    const m = new Mesh(geo, mat);
    m.frustumCulled = false;
    m.visible = false;
    m.userData.atlas = a;
    group.add(m);
    return m;
  };
  Object.assign(r, { group, uniforms: shared, left: maak('links'), right: maak('rechts') });
  r.base = tex(urls.basis);
  r.glow = tex(urls.gloed);
  shared.uBase.value = r.base;
  shared.uGlowTex.value = r.glow;
  return r;
}

export function disposeRocks(r) {
  for (const m of [r.left, r.right]) { m.geometry.dispose(); m.material.dispose(); }
  r.base.dispose();
  r.glow.dispose();
}
