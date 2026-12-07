/**
 * Water, tier A: een echte planaire spiegel (Reflector, half-resolutie render
 * target) plus een golfhoogteveld op de GPU.
 *
 * Hoogteveld: discrete golfvergelijking op 256 x 460 cellen van ~1,17 mm over
 * x -0,15..0,15 m en z -0,12..0,42 m. h_nieuw = (som 4 buren)/2 - h_vorig, maal
 * demping. Met twee stappen per beeld (120 Hz) is de golfsnelheid
 * dx / (dt * sqrt 2) ~ 100 mm/s, zodat de kringen het spiegelbeeld (0,13-0,31 m
 * vóór het object) breken terwijl het uitdempt: de spiegel heelt als laatste.
 * Hoogte in millimeter, zodat HalfFloat genoeg precisie houdt.
 *
 * Kleur (04-12): helder lichtblauw water in plaats van de zwarte leegte. Het
 * lichaam is lichtblauw en iets lichter aan de zonkant (links); de spiegel toont
 * lucht en armband met Fresnel, dus dichtbij zie je vooral het blauwe water en
 * in de verte vooral de weerkaatste lucht. Ver weg loopt het water in nevel over
 * in de horizonkleur van de lucht (sky.js): de horizon heeft geen naad.
 */
import {
  Color, HalfFloatType, PlaneGeometry, Vector2, Vector3, Vector4,
} from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { GPUComputationRenderer } from 'three/addons/misc/GPUComputationRenderer.js';
import { SKY_GLSL } from './sky.js';

export const DOMAIN = { x0: -0.15, x1: 0.15, z0: -0.12, z1: 0.42, nx: 256, nz: 460 };
const MAX_IMP = 8;

const HEIGHT_FRAG = /* glsl */`
  uniform vec4 uImp[${MAX_IMP}];   // x, z (m), amplitude (mm), straal (m)
  uniform int uNImp;
  uniform float uDamp;
  uniform vec4 uDom;               // x0, z0, breedte, diepte (m)
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec2 px = 1.0 / resolution.xy;
    vec4 c = texture2D(heightmap, uv);
    float hl = texture2D(heightmap, uv - vec2(px.x, 0.0)).r;
    float hr = texture2D(heightmap, uv + vec2(px.x, 0.0)).r;
    float hd = texture2D(heightmap, uv - vec2(0.0, px.y)).r;
    float hu = texture2D(heightmap, uv + vec2(0.0, px.y)).r;
    float hn = (hl + hr + hd + hu) * 0.5 - c.g;
    hn *= uDamp;
    vec2 w = uDom.xy + uv * uDom.zw;
    for (int i = 0; i < ${MAX_IMP}; i++) {
      if (i >= uNImp) break;
      vec4 im = uImp[i];
      vec2 d = w - im.xy;
      hn += im.z * exp(-dot(d, d) / (im.w * im.w));
    }
    // randen zacht naar nul, anders kaatst de kring terug in beeld
    vec2 e = min(uv, 1.0 - uv);
    hn *= smoothstep(0.0, 0.04, min(e.x, e.y));
    hn = clamp(hn, -3.0, 3.0);   // (v5) ruimer: de plons mag hoger golven
    gl_FragColor = vec4(hn, c.r, 0.0, 1.0);
  }`;

const WATER_VERT = /* glsl */`
  uniform mat4 textureMatrix;
  varying vec4 vUv;
  varying vec3 vW;
  void main() {
    vUv = textureMatrix * vec4(position, 1.0);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const WATER_FRAG = /* glsl */`
  ${SKY_GLSL}
  uniform vec3 color;
  uniform sampler2D tDiffuse;
  uniform sampler2D uHeight;
  uniform float uUseHeight;
  uniform vec4 uDom;
  uniform vec2 uTexel;
  uniform float uCellMm;
  uniform vec3 uCam;
  uniform vec3 uNear;
  uniform vec3 uFar;
  uniform vec3 uSand;
  uniform vec3 uCoral;
  uniform vec3 uFoamCol;
  uniform vec2 uFog;
  uniform vec3 uSunDir;
  uniform vec3 uSunCol;
  uniform float uSun;
  uniform float uDistort;
  uniform float uRipDistort;
  uniform vec3 uDeep;
  uniform float uReflGain;
  uniform float uReflMax;
  uniform float uTime;
  uniform float uRipple;
  uniform float uCaust;
  uniform float uDepth;
  uniform sampler2D uRockTex;
  uniform float uRockOn;
  uniform vec4 uRockA;     // x links (m), z (m), breedte (m), v op de waterlijn
  uniform vec4 uRockB;
  uniform vec4 uRectA;     // atlasrechthoek u0, v0, du, dv
  uniform vec4 uRectB;
  uniform vec4 uRing;      // midden x, z (m), helling, golflengte (m)
  uniform float uMistWisp;
  uniform float uSunPath;
  uniform float uHeightGain;
  uniform float uSwell;
  uniform float uSwellDistort;
  uniform float uGust;
  uniform vec2 uClear;     // (v16) m achter de lus: begin en einde van de overgang helder → spiegelend
  varying vec4 vUv;
  varying vec3 vW;

  // ---- ruis (eigen, deterministisch)
  vec2 h22(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453);
  }
  float h12(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(h12(i), h12(i + vec2(1, 0)), u.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
    return s;
  }
  // afstand tot de celrand (F2 - F1); de cellen ademen langzaam met de tijd
  float cellEdge(vec2 x, float t) {
    vec2 n = floor(x), f = fract(x);
    float d1 = 8.0, d2 = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = h22(n + g);
      o = 0.5 + 0.42 * sin(t + 6.2831 * o);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
    }
    return sqrt(d2) - sqrt(d1);
  }

  // caustics op de bodem: twee verschoven celnetten, gebogen door ruis;
  // de kruisingen lichten het felst op, zoals gebundeld zonlicht
  float caustic(vec2 p, float t, float fw) {
    vec2 w = vec2(fbm(p * 0.35 + 3.1), fbm(p * 0.35 - 7.7)) - 0.5;
    vec2 q = p + w * 1.6;
    float e1 = cellEdge(q, t * 0.9);
    float e2 = cellEdge(mat2(0.8, -0.6, 0.6, 0.8) * q * 1.37 + 4.2, -t * 0.7 + 1.3);
    float k = 0.05 + fw * 1.5;
    float l1 = exp(-e1 * e1 / (k * k * 2.0));
    float l2 = exp(-e2 * e2 / (k * k * 3.0));
    float c = 0.55 * l1 + 0.35 * l2 + 0.9 * l1 * l2;
    // te klein in beeld: naar het gemiddelde, geen moiré
    return mix(c, 0.22, smoothstep(0.12, 0.45, fw));
  }

  // fijne windrimpels als hellingen (dh/dx, dh/dz), uitgedoofd waar ze kleiner
  // dan een pixel worden
  vec2 ripples(vec2 p, float t, float fw) {
    vec2 g = vec2(0.0);
    const int N = 5;
    vec3 W[5];
    W[0] = vec3(0.95, 0.31, 260.0); W[1] = vec3(-0.6, 0.8, 410.0); W[2] = vec3(0.2, -0.98, 330.0);
    W[3] = vec3(-0.92, -0.38, 620.0); W[4] = vec3(0.55, 0.83, 780.0);
    for (int i = 0; i < N; i++) {
      vec2 d = normalize(W[i].xy);
      float k = W[i].z;
      float fade = 1.0 - smoothstep(0.25, 0.7, fw * k / 6.2831);
      float ph = dot(d, p) * k - t * sqrt(k * 9.81) * 0.12 + float(i) * 1.7;
      ph += 1.8 * vnoise(p * k * 0.08 + float(i));
      g += d * cos(ph) * fade / sqrt(k) * 0.55;
    }
    return g;
  }

  // (v9) deining: lange, trage golven die nooit stilvallen. Een grote plas
  // ligt nooit helemaal stil; ook zonder plons deinen de spiegeling en het
  // zonnepad zacht. Hellingen (dh/dx, dh/dz), golflengte 3-7 cm, periode
  // ~3-6 s: in deze schaal leest dat als een kalm meer, niet als rimpels.
  vec2 swell(vec2 p, float t) {
    vec2 g = vec2(0.0);
    vec3 S[4];
    S[0] = vec3(0.92, 0.39, 95.0); S[1] = vec3(-0.45, 0.89, 140.0);
    S[2] = vec3(0.30, -0.95, 118.0); S[3] = vec3(-0.85, -0.53, 186.0);
    for (int i = 0; i < 4; i++) {
      vec2 d = normalize(S[i].xy);
      float k = S[i].z;
      float ph = dot(d, p) * k - t * sqrt(9.81 * k) * 0.055 + float(i) * 2.3;
      // golven lopen in groepen: de amplitude ademt langzaam per golf
      float groep = 0.65 + 0.35 * sin(t * (0.21 + 0.07 * float(i)) + dot(d, p) * k * 0.13 + float(i));
      g += d * cos(ph) * groep * (110.0 / k);
    }
    return g * 0.012;
  }

  // (v4) kringen onder de armband: druppels die van de lus vallen. Lopende
  // golven die naar buiten zwakker worden, in hellingen; uitgedoofd waar de
  // golflengte onder een paar pixels zakt.
  vec2 rings(vec2 p, float t, float fw, out float crest) {
    crest = 0.0;
    if (uRing.z <= 0.0) return vec2(0.0);
    vec2 d = p - uRing.xy;
    float r = length(d) + 1e-5;
    float k = 6.2831 / uRing.w;
    float fade = 1.0 - smoothstep(0.2, 0.55, fw / uRing.w);
    float env = exp(-r / 0.04) * smoothstep(0.002, 0.012, r);
    float a = cos(r * k - t * 2.2) * (0.65 + 0.35 * sin(t * 0.37 + r * 40.0));
    float b = cos(r * k * 1.31 - t * 2.9 + 1.7) * 0.45;
    // (v4) kam van de kring: vangt de gloed als een dunne lichtlijn
    crest = pow(max(a + b, 0.0) / 1.45, 6.0) * env * fade;
    return (d / r) * uRing.z * (a + b) * env * fade;
  }

  float rockFoam(vec4 R, vec4 rect, vec2 p, float t, out float cov) {
    cov = 0.0;
    float u = (p.x - R.x) / R.z;
    float dz = p.y - R.y;
    if (u < -0.05 || u > 1.05 || dz < -0.01 || dz > 0.35) return 0.0;
    vec2 auv = rect.xy + vec2(clamp(u, 0.0, 1.0), R.w + 0.012) * rect.zw;
    // (v4) dekking per spits, niet als één doorlopende band: lagere mip, en
    // alleen waar de rots echt in het water staat
    cov = texture2D(uRockTex, auv, 1.5).a;
    cov = smoothstep(0.35, 0.9, cov);
    float d = max(dz, 0.0);
    // Scherende blik: 10 cm diepte is op een meter afstand maar ~3 mm hoog in
    // beeld. Afstanden in z zijn daarom groot (en vast in meter: dan krimpt
    // het schuim in beeld net als de rots met de afstand). v4: korter, zodat
    // het schuim aan de rots kleeft in plaats van een witte streep te vormen.
    float br = 0.025 + 0.12 * vnoise(vec2(p.x * 22.0, 2.0)) * vnoise(vec2(p.x * 7.0, 7.0));
    float dens = cov * exp(-d / br);
    // kern: een dun, onderbroken schuimrandje tegen de voet
    float rim = cov * exp(-d / 0.012) * smoothstep(0.48, 0.66, fbm(p * vec2(420.0, 30.0) + vec2(t * 0.05, 0.0)));
    // kant: een net van schuimdraden, uitgerekt in x, dichter bij de voet
    vec2 q = p * vec2(130.0, 8.0);
    q += 0.6 * vec2(fbm(q * 0.5 + 3.0), fbm(q * 0.5 - 2.0)) + vec2(t * 0.02, -t * 0.08);
    float e = cellEdge(q, t * 0.25);
    float lace = (1.0 - smoothstep(0.02, 0.06 + 0.1 * dens, e)) * smoothstep(0.08, 0.5, dens);
    // vlokken: losse plekken, vooral dichtbij
    float vlok = smoothstep(0.66, 0.82, fbm(p * vec2(170.0, 11.0) - vec2(0.0, t * 0.06)) + 0.3 * dens - 0.12);
    // waas: opgeklopt water rond de voet, zodat het schuim een massa is
    float waas = dens * 0.22 * (0.6 + 0.4 * fbm(p * vec2(60.0, 5.0)));
    cov *= exp(-d / 0.045);   // (v16) het rif ligt tegen de voet, niet in een brede band ervoor
    return clamp(max(max(rim * 0.8, waas), max(lace * 0.6, vlok * dens * 1.1)), 0.0, 1.0);
  }

  void main() {
    vec2 huv = (vW.xz - uDom.xy) / uDom.zw;
    float hx = 0.0, hz = 0.0, hc = 0.0;
    if (uUseHeight > 0.5 && huv.x > 0.0 && huv.x < 1.0 && huv.y > 0.0 && huv.y < 1.0) {
      hc = texture2D(uHeight, huv).r;
      float hl = texture2D(uHeight, huv - vec2(uTexel.x, 0.0)).r;
      float hr = texture2D(uHeight, huv + vec2(uTexel.x, 0.0)).r;
      float hd = texture2D(uHeight, huv - vec2(0.0, uTexel.y)).r;
      float hu = texture2D(uHeight, huv + vec2(0.0, uTexel.y)).r;
      hx = (hr - hl) / (2.0 * uCellMm);
      hz = (hu - hd) / (2.0 * uCellMm);
      // (v9) na een plons vervaagt het veld in de deining, nooit in één beeld
      hc *= uHeightGain; hx *= uHeightGain; hz *= uHeightGain;
    }
    vec2 p = vW.xz;
    float fw = length(fwidth(p));                 // pixelvoetafdruk in meter
    // (v9) windvlagen: plekken met meer rimpeling drijven traag over het water
    float vlaag = mix(1.0, 0.35 + 1.25 * fbm(p * 7.0 + vec2(uTime * 0.045, uTime * 0.018)), uGust);
    vec2 rg = ripples(p, uTime, fw) * uRipple * vlaag;
    vec2 sw = swell(p, uTime) * uSwell * (1.0 - smoothstep(0.004, 0.02, fw));
    float rcr;
    vec2 rr = rings(p, uTime, fw, rcr);
    vec3 n = normalize(vec3(-hx - rg.x - rr.x - sw.x, 1.0, -hz - rg.y - rr.y - sw.y));
    vec3 V = normalize(uCam - vW);
    float F = 0.02 + 0.98 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
    // het spiegelbeeld van de armband blijft leesbaar: de windrimpels laten
    // het alleen licht trillen, de kringen van een duik breken het echt
    vec2 ruv = vUv.xy / vUv.w + vec2(-hx, -hz) * uDistort - rg * uRipDistort - rr * 0.16 - sw * uSwellDistort;
    vec3 refl = texture(tDiffuse, ruv).rgb * uReflGain;

    // ---- bodem door het water: zand en koraalplekken, door de breking verschoven
    vec3 rd = refract(-V, n, 1.0 / 1.33);
    vec2 b = p + rd.xz / max(-rd.y, 0.2) * uDepth;
    // drie lagen: wit zand (turkoois), diepere geulen (blauw), koraalplekken
    // (donker, met fijne knobbels); alles licht vervormd zodat er geen
    // rechte randen zijn
    vec2 bw = b + 0.012 * vec2(fbm(b * 30.0), fbm(b * 30.0 + 5.2));
    float geul = smoothstep(0.42, 0.7, fbm(bw * 4.0 + 9.1));
    float plek = fbm(bw * 11.0 + 1.7);
    float knob = fbm(bw * 120.0);
    float rif = smoothstep(0.5, 0.62, plek + 0.22 * knob - 0.05);
    vec3 bodem = mix(uSand, uDeep, geul * 0.85);
    vec3 kor = uCoral * (0.6 + 0.8 * knob);
    bodem = mix(bodem, kor, rif * 0.9);
    bodem *= 0.92 + 0.16 * fbm(b * 70.0);
    float fwb = fw * 55.0;
    float cs = caustic(b * 55.0, uTime * 0.6, fwb) * uCaust * (1.0 - 0.6 * rif) * (1.0 - 0.45 * geul);

    // lichaam: dichtbij helder turkoois, verder diep blauwgroen; zonkant lichter
    float dist = length(uCam - vW);
    float ver = smoothstep(0.15, 0.95, dist);
    vec3 body = mix(bodem + uSand * cs, uFar, ver) * 0.78;
    float zonkant = clamp(0.5 - vW.x * 4.0, 0.0, 1.0);
    body *= 0.86 + 0.3 * zonkant;
    body *= 0.9 + 0.25 * max(dot(n, normalize(uSunDir)), 0.0);
    vec3 col = mix(body, refl, min(F, uReflMax));

    // (v16) Serhat: "die roodheid van de zon mag tot in de verte zijn; alles
    // daaronder lichtblauw, rimpelend, schuimend zandwater". Achter de lus
    // spiegelt het water de zonsondergang; ervoor is het ondiep en helder:
    // licht zand met een net van caustics door turkoois water, schuimslierten,
    // minder en koelere spiegeling. Felle delen (de armband) houden hun kleur.
    float achter = uRing.y - p.y;
    float dicht = 1.0 - smoothstep(uClear.x, uClear.y, achter);
    if (dicht > 0.001) {
      vec3 zandL = vec3(0.78, 0.66, 0.46);
      vec3 aqua = vec3(0.0, 0.42, 0.68);
      float diep = smoothstep(uClear.x - 0.5, uClear.y, achter);
      vec3 ondiep = mix(zandL * vec3(0.7, 0.92, 0.9), aqua, 0.22 + 0.7 * diep);
      ondiep *= 0.84 + 0.24 * fbm(b * 26.0);
      float zr = sin(dot(b, vec2(120.0, 190.0)) + fbm(b * 16.0) * 6.0);
      ondiep *= 0.95 + 0.07 * zr;
      float cs2 = caustic(b * 62.0, uTime * 0.5, fw * 62.0);
      ondiep += vec3(0.9, 0.98, 1.0) * (cs * 0.55 + pow(cs2, 1.6) * 0.9) * (1.0 - 0.45 * diep);
      ondiep *= 0.92 + 0.22 * clamp(n.x * 5.0 + n.z * 4.0, -1.0, 1.0);
      vec2 sq = p * vec2(55.0, 18.0) + vec2(uTime * 0.03, -uTime * 0.05);
      sq += 0.7 * vec2(fbm(sq * 0.4 + 1.3), fbm(sq * 0.4 - 4.1));
      float se = cellEdge(sq, uTime * 0.2);
      float schuim = (1.0 - smoothstep(0.02, 0.075, se)) * smoothstep(0.48, 0.74, fbm(p * 6.0 + vec2(uTime * 0.02, 0.0)));
      ondiep = mix(ondiep, uFoamCol * 1.05, schuim * 0.42);
      float rl = dot(refl, vec3(0.3, 0.55, 0.15));
      vec3 koel = mix(refl, vec3(rl) * vec3(0.8, 1.0, 1.06), 0.75 * (1.0 - smoothstep(0.25, 0.7, rl)));
      float Fd = min(F, mix(uReflMax, 0.34, dicht));
      col = mix(col, mix(ondiep, koel, Fd), dicht);
    }

    // zon op golfflanken: zilveren haarlijnen in de kringen, stil water blijft glad
    vec3 H = normalize(uSunDir + V);
    float helling = length(vec2(hx, hz));
    col += uSunCol * uSun * pow(max(dot(n, H), 0.0), 220.0) * smoothstep(0.01, 0.06, helling);
    // (v5) zonnepad: de lage zon kaatst in de golfjes, een glinsterend spoor
    // van de horizon naar de kijker (zoals in Serhats referenties)
    vec3 Rv = reflect(-V, n);
    float sg = max(dot(Rv, normalize(uSkySunDir)), 0.0);
    col += uSunCore * (pow(sg, 3000.0) * 4.0 + pow(sg, 500.0) * 0.07) * uSunPath * (1.0 - 0.9 * dicht);
    // (v4) kringen onder de armband: kammen lichten op in de gloed van de lucht
    col += (uSkySun * 0.7 + uNear * 0.25 + vec3(0.08)) * rcr * 1.1;

    // (v5) wit water op de golven van een plons: waar het water hoog opstuwt
    // en steil staat breekt het, in gebroken vlokken; de kam vangt de gloed
    float ww = smoothstep(0.3, 1.3, hc) * smoothstep(0.04, 0.16, helling);
    ww *= smoothstep(0.42, 0.72, fbm(p * 700.0 + vec2(uTime * 0.7, 0.0)) + 0.2 * ww);
    col = mix(col, uFoamCol * (0.62 + 0.25 * zonkant), clamp(ww, 0.0, 1.0) * 0.55);
    col += uSkySun * smoothstep(0.15, 0.9, hc) * 0.18;

    // ---- schuim langs de voet van de rotsen
    if (uRockOn > 0.5) {
      float c1, c2;
      float fo = max(rockFoam(uRockA, uRectA, p, uTime, c1), rockFoam(uRockB, uRectB, p, uTime, c2));
      // (v5) schuim vangt de zonsondergang: warm wit, geen koud witte streep
      // (v16) Serhat: "wat moet dat zijn aan de voet? koraal? lichter, meer structuur".
      // Een rif: knobbelig licht koraal (perzik tot roze) onder een kant van wit schuim.
      float cvr = max(c1, c2);
      float knb = fbm(p * vec2(260.0, 60.0));
      float koraal = smoothstep(0.42, 0.62, knb + 0.25 * fbm(p * vec2(900.0, 160.0))) * smoothstep(0.15, 0.6, cvr);
      vec3 korC = mix(vec3(0.85, 0.42, 0.36), vec3(1.0, 0.78, 0.62), smoothstep(0.5, 0.8, knb));
      col = mix(col, korC * (0.55 + 0.45 * zonkant), koraal * 0.7);
      vec3 fc = mix(uFoamCol, uSkySun * 1.2 + uSunCore * 0.08, 0.2) * (0.8 + 0.25 * zonkant);
      col = mix(col, fc, fo * 0.68);
      // lichte turkooise gloed in het water rond de voet (opgewerveld, ondiep)
      col += uNear * 0.12 * max(c1, c2) * (1.0 - fo);
    }

    // (v4) mist over het verre water: de horizonkleur van de lucht (met haar
    // mistband), in trage slierten die over het water drijven
    float sl = fbm(p * vec2(1.6, 7.0) + vec2(uTime * 0.012, 0.0));
    float mistD = smoothstep(uFog.x, uFog.y, dist);
    mistD = clamp(mistD * (1.0 - uMistWisp + uMistWisp * 1.6 * sl) + smoothstep(1.2, 3.0, dist), 0.0, 1.0);
    // (v11) Serhat: "die lijn, kleurverschil is te hard". De mist nam de lucht
    // op hoogte 0 zonder de gloed van de zon; de lucht erboven heeft die gloed
    // wel, dus lag er een harde naad op de horizon en een donkere band eronder.
    // Nu: de gespiegelde lucht met de gloed rond de zon (zonder de schijf), zo
    // loopt de gloed zonder naad over de horizon het water in.
    gSkyDisc = 0.0;
    vec3 mistC = skyColZ(vec3(-V.x, V.y, -V.z), 1.0);
    gSkyDisc = 1.0;
    // (v13) Serhat: de lijn onder de zon was nog te hard. De mist op de allerverste
    // rand van het water was lichter dan de lucht erboven op de horizon (221 tegen
    // 197 in rood, 92 tegen 71 in groen); daar de mist iets dimmen zodat de naad weg is
    mistC *= mix(vec3(0.76, 0.56, 0.7), vec3(1.0), smoothstep(0.004, 0.04, V.y));
    col = mix(col, mistC, mistD);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export class WaterA {
  constructor(renderer, { width = 512, height = 512, samples = 4, sunDir, look = {}, sky }) {
    this.renderer = renderer;
    const L = {
      // (v5) donkerder, op de Tiffany-blauwe bliksem van de sectie erboven
      // (#81d8d0 / #57b5b9 / #226b77): diep blauwgroen dichtbij, bijna zwart ver
      near: '#0f4f58', far: '#04161c', sand: '#1d6f74', deep: '#0a3540', coral: '#051e25', foam: '#d8f4f0', sun: '#fff6ea', ...look,
    };
    const lin = (hex) => { const c = new Color(hex); return new Vector3(c.r, c.g, c.b); };
    this.gpu = new GPUComputationRenderer(DOMAIN.nx, DOMAIN.nz, renderer);
    this.gpu.setDataType(HalfFloatType);
    const h0 = this.gpu.createTexture();
    this.hVar = this.gpu.addVariable('heightmap', HEIGHT_FRAG, h0);
    this.gpu.setVariableDependencies(this.hVar, [this.hVar]);
    const u = this.hVar.material.uniforms;
    u.uImp = { value: Array.from({ length: MAX_IMP }, () => new Vector4()) };
    u.uNImp = { value: 0 };
    // 0,9965 per stap = 0,66 per seconde. De brief schatte 0,40/s; gemeten op
    // de ontwikkelpagina (03-12) waren de kringen dan op 13-29 cm vóór het object
    // al 0,01-0,03 mm en verschoof het spiegelbeeld hooguit 2 px: onzichtbaar.
    // Rimpels van een paar centimeter dempen in echt water trager dan dat.
    u.uDamp = { value: 0.9965 };
    u.uDom = { value: new Vector4(DOMAIN.x0, DOMAIN.z0, DOMAIN.x1 - DOMAIN.x0, DOMAIN.z1 - DOMAIN.z0) };
    const err = this.gpu.init();
    if (err !== null) throw new Error('hoogteveld: ' + err);
    this.pending = [];
    this.maxH = 0;
    this.active = false;

    this.mesh = new Reflector(new PlaneGeometry(5, 5), {
      textureWidth: width, textureHeight: height, clipBias: 0, multisample: samples,
      shader: {
        name: 'VEYR_Water',
        uniforms: {
          color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
          uHeight: { value: null }, uUseHeight: { value: 1 },
          uDom: { value: new Vector4(DOMAIN.x0, DOMAIN.z0, DOMAIN.x1 - DOMAIN.x0, DOMAIN.z1 - DOMAIN.z0) },
          uTexel: { value: new Vector2(1 / DOMAIN.nx, 1 / DOMAIN.nz) },
          uCellMm: { value: ((DOMAIN.x1 - DOMAIN.x0) / DOMAIN.nx) * 1000 },
          uCam: { value: new Vector3() },
          uNear: { value: lin(L.near) },
          uFar: { value: lin(L.far) },
          uSand: { value: lin(L.sand) },
          uCoral: { value: lin(L.coral) },
          uFoamCol: { value: lin(L.foam) },
          ...sky,
          uFog: { value: new Vector2(0.42, 1.5) },
          uSunDir: { value: sunDir.clone() },
          uSunCol: { value: lin(L.sun) },
          uSun: { value: 2.5 },
          uDistort: { value: 0.35 },
          uReflGain: { value: 1.0 },
          uReflMax: { value: 0.72 },
          uRipDistort: { value: 0.05 },
          uDeep: { value: lin(L.deep) },
          uTime: { value: 11.3 },
          uRipple: { value: 1.0 },
          uCaust: { value: 0.4 },
          uDepth: { value: 0.018 },
          uRockTex: { value: null },
          uRockOn: { value: 0 },
          uRockA: { value: new Vector4(-1, -1, 0.1, 0.05) },
          uRockB: { value: new Vector4(-1, -1, 0.1, 0.05) },
          uRectA: { value: new Vector4(0, 0, 1, 1) },
          uRectB: { value: new Vector4(0, 0, 1, 1) },
          uRing: { value: new Vector4(0, 0.02, L.ring ?? 0.05, 0.008) },
          uMistWisp: { value: 0.5 },
          uSunPath: { value: 1.0 },
          uHeightGain: { value: 1.0 },
          uSwell: { value: L.swell ?? 1.0 },
          uSwellDistort: { value: 0.22 },
          uGust: { value: 0.8 },
          uClear: { value: new Vector2(0.01, 0.2) },
        },
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
      },
    });
    // Reflector kloont zijn uniforms; de lucht-uniforms moeten gedeeld blijven,
    // anders volgt het verre water (en zijn mist) de gloedrichting en tint van
    // de lucht niet en ontstaat er een harde naad op de horizon
    if (sky) for (const k of Object.keys(sky)) this.mesh.material.uniforms[k] = sky[k];
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.set(0, 0, -1.5);
    this.mesh.material.depthWrite = true;
    this.mesh.renderOrder = -1;
  }

  get uniforms() { return this.mesh.material.uniforms; }

  setSize(w, h) {
    this.mesh.getRenderTarget().setSize(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)));
  }

  /** Prik in het hoogteveld: x, z in meter, amplitude in mm, straal in meter. */
  impulse(x, z, ampMm, r) {
    if (this.pending.length >= 64) return;
    this.pending.push(new Vector4(x, z, ampMm, r));
    this.active = true;
  }

  step(n = 2) {
    const u = this.hVar.material.uniforms;
    for (let s = 0; s < n; s++) {
      if (s === 0 && this.pending.length) {
        // hoogstens MAX_IMP per beeld; de rest volgt in het volgende beeld
        const nu = this.pending.splice(0, MAX_IMP);
        nu.forEach((v, i) => u.uImp.value[i].copy(v));
        u.uNImp.value = nu.length;
      } else {
        u.uNImp.value = 0;
      }
      this.gpu.compute();
    }
    this.uniforms.uHeight.value = this.gpu.getCurrentRenderTarget(this.hVar).texture;
  }

  /** Zet het veld stil op nul (na een wissel in reduced motion, of bij opruimen). */
  reset() {
    const rts = this.hVar.renderTargets;
    const r = this.renderer;
    const prev = r.getRenderTarget();
    const cc = new Color(); r.getClearColor(cc); const ca = r.getClearAlpha();
    r.setClearColor(0x000000, 0);
    for (const rt of rts) { r.setRenderTarget(rt); r.clear(true, false, false); }
    r.setRenderTarget(prev);
    r.setClearColor(cc, ca);
    this.active = false;
    this.pending.length = 0;
  }

  dispose() {
    this.gpu.dispose();
    this.mesh.dispose();
    this.mesh.geometry.dispose();
  }
}
