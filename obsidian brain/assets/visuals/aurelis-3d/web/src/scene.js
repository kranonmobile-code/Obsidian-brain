/**
 * AURELIS DREMPEL: één lus boven haar echte spiegelbeeld, boven lichtblauw
 * water onder een avondlucht, met de zon linksboven.
 *
 * Eenheden: meter. Wereld: y omhoog, water op y = 0, camera op +z.
 *
 * Hiërarchie:  pivot (hoogte + vrije rotatie q)  ->  tilt (lusvlak 30 graden
 *              achterover)  ->  schakels (InstancedMesh), fonkeling, sluiting
 * Schakel- en sluitingsframes komen uit ring.js (identiek aan Blender).
 *
 * Draaien (04-12): volledig vrij om beide schermassen, met traagheid. Draait
 * de lus zo dat een rand lager komt dan het water, dan tilt ze zich op tot ze
 * er net boven zweeft. Zoomen schuift de camera langs de lijn naar het
 * lusmidden: de armband komt dichterbij of gaat verder weg. Na een paar
 * seconden zonder invoer keert alles rustig terug naar de ruststand.
 */
import {
  AdditiveBlending, CanvasTexture, Color, CubeCamera, DirectionalLight, Group, HalfFloatType,
  InstancedMesh, LinearMipmapLinearFilter, Matrix4, Mesh, MeshPhysicalMaterial,
  NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Quaternion, Scene, Sprite,
  SpriteMaterial, SRGBColorSpace, Vector3, Vector4, WebGLCubeRenderTarget, WebGLRenderer,
} from 'three';
import { leesGlb } from './glb.js';
import { ringFrames } from './ring.js';
import { buildStudio, disposeStudio } from './studio.js';
import { METAAL, metaalStudio, polijst, zetMetaal } from './metaal.js';
import { bakeClouds, buildSky, disposeSkyBake, SUN_DIR, SKY_SUN_EL } from './sky.js';
import { createStoneMaterial, stonePlanes } from './stone.js';
import { createSparkles } from './sparkle.js';
import { WaterA } from './water.js';
import { Spray, SPRAY_WARM, SPRAY_COOL } from './spray.js';
import { createRocks, disposeRocks, ROCK_TINT } from './rocks.js';
export { setRockAtlas } from './rocks.js';
import { REST, T, entranceYaw, nodHeight, swapHeight, easeInOutSine } from './choreo.js';

const DEG = Math.PI / 180;
const AX = new Vector3(1, 0, 0);
const AY = new Vector3(0, 1, 0);
const ID = new Quaternion();

// Lineaire metaalkleur en steenabsorptie per mm, per colorway-POSITIE (1-10).
// (v11) 8-10: goud met zwarte, rode en groene stenen (Serhat 05-12: "groen,
// rood en zwart is er ook in het goud"). Zelfde steen als 2/3/5, goud metaal.
// Steen: Cycles-kalibratie op de productfoto's (28-09). Metaal (v17, 11-12):
// de look-dev uit blender/metaal_lookdev.py, zie metaal.js. Was (04-12)
// zilver 0,955/0,955/0,965 en goud 1/0,78/0,36: dat goud stond in de koele
// studio olijf en het zilver grijsblauw.
const SILVER = METAAL.zilver.kleur;
const GOLD = METAAL.goud.kleur;
export const COLOURWAYS = {
  1: { metal: GOLD, absorb: [0, 0, 0] },
  2: { metal: SILVER, absorb: [8, 8, 8], black: true },
  3: { metal: SILVER, absorb: [0.953, 4.481, 3.878] },
  4: { metal: SILVER, absorb: [2.667, 0.539, 0.374] },
  5: { metal: SILVER, absorb: [4.125, 1.018, 1.5] },
  6: { metal: SILVER, absorb: [0, 0, 0] },
  7: { metal: SILVER, absorb: [4.094, 1.942, 1.058] },
  8: { metal: GOLD, absorb: [8, 8, 8], black: true },
  9: { metal: GOLD, absorb: [0.953, 4.481, 3.878] },
  10: { metal: GOLD, absorb: [4.125, 1.018, 1.5] },
};

// Camerakaders, hoogte-vergrendeld: de armband van 19 cm is k x de
// sectiehoogte breed; de waterlijn ligt op `water` van boven. Een bredere
// sectie toont alleen meer water en lucht, nooit een ander kader - daarom
// passen de posters op elke breedte.
export const FRAMES = {
  M: { fov: 24, k: 0.46, elev: 4.5, water: 0.47 },
  D: { fov: 24, k: 0.5, elev: 4.5, water: 0.5 },
};

/**
 * (v6, 05-12) Serhat: "materiaal van onze bandjes niet smooth genoeg, bij
 * weerkaatsing zie je de low poly mesh". Naast fijnere geometrie (GLB v5)
 * krijgen de vlakke wanden van de zetting een lichte bolling in hun normalen,
 * zoals gepolijst gietzilver: een reflectie loopt dan als verloop over het
 * vlak in plaats van het hele vlak egaal grijs te kleuren. Alleen arcering;
 * silhouet en maten blijven exact gelijk aan het model. De sluiting niet.
 * k: kanteling per meter afstand tot het hart van de schakel (70 = ~8 graden
 * aan de buitenrand van een wand; v6 gebruikt 120).
 */
function kussen(geo, k) {
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  n.array.set(geo.userData.n0);
  const hart = new Vector3(0, 0, GEOM.cup.w / 2);
  const v = new Vector3(), m = new Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).sub(hart);
    m.fromBufferAttribute(n, i);
    v.addScaledVector(m, -v.dot(m));
    m.addScaledVector(v, k).normalize();
    n.setXYZ(i, m.x, m.y, m.z);
  }
  n.needsUpdate = true;
}

// Bouwmaten (d = 4 mm), gelijk aan veyr_aurelis_build.py.
const D_MM = 4.0;
const GEOM = {
  pitch: 1.02 * D_MM / 1000,
  lc: 3.6 * D_MM / 1000,
  cup: new Vector4(0.43 * D_MM / 1000, 0.08 * D_MM / 1000, 0.135 * D_MM / 1000, 0.60 * D_MM / 1000),
  tableZ: 0.79 * D_MM / 1000,
};
const D_OUT_19 = 2 * (0.030257 + 0.95 * D_MM / 1000);
const LIFT_CLEAR = 0.005;      // vrije ruimte boven het water bij het draaien
const ZOOM_MIN = 0.8;
const ZOOM_MAX = 1.5;
const IDLE_RETURN = 4.5;       // s zonder invoer, dan terug naar rust
// Rotsen: [ndc-midden, z (m), schaal], gemeten op een referentiebreedte per
// kader (mobiel 375 x 442, desktop 16:9). Daarna staan ze vast in de wereld,
// net als de armband: een bredere sectie toont meer water ernaast, en de
// posters (zelfde wereld) blijven pixelgelijk aan het eerste 3D-beeld.
// Links dichterbij en hoger, rechts verder en lager; op mobiel buiten de
// armband, op desktop aan de buitenranden achter de tekstvleugels.
// (v5) Vier vlakken: de twee hoofdpartijen dichterbij en groter (Serhat: op
// mobiel te ver en te leeg), en twee lage verre groepen in de mist achter de
// armband voor diepte. `items` volgt ROCK_SET; null = niet in dit kader.
// De zon (gloed) staat midden achter de lus.
export const ROCK_SET = [
  { naam: 'links', haze: 0.02 },
  { naam: 'rechts', haze: 0.05 },
  { naam: 'ver', haze: 0.42, glow: 0.55 },
  { naam: 'ver', flip: true, haze: 0.5, glow: 0.5 },
];
export const ROCK_PLACE = {
  // (v5) mobiel dichterbij en groter (Serhat: "te leeg, ietsjes te ver"),
  // binnenste spitsen weggeknipt in een spleet zodat de lus vrij blijft; de
  // verre zeestapels stonden hier binnen de lus naast de zon en vallen weg
  // (v11) kristallen (atlas v3): knippen in natuurlijke spleten van het
  // silhouet (rotsen-atlas v3: links zakt het profiel bij u 0,56, rechts begint
  // de grote spits pas na u 0,30), rechts daarom iets verder naar buiten
  // (v12) atlas v4: links valt het profiel na de hoge scherf bij u 0,60 terug
  // op lage rots (knip 0,635), rechts begint de eerste scherf bij u 0,298
  // (knip 0,265); ver: twee stukken tussen scherven, 0,305-0,572 en 0,552-0,83
  // mobiel rechts pas na de eerste, naar links hellende scherf (u 0,30-0,39):
  // die stond achter de rand van de lus
  M: { asp: 375 / 442, gloed: 0.0, items: [[-0.7, -0.42, 0.95, 0, 0.74], [0.7, -0.6, 1.1, 0.26, 1], null, null] },
  // (v5) desktop: twee volle partijen die de lus omlijsten, de verre
  // zeestapels als twee kleine groepjes (geknipt) in plaats van een rij
  D: { asp: 16 / 9, gloed: 0.0, items: [[-0.78, -0.45, 1.15, 0, 0.635], [0.82, -0.65, 1.3, 0.265, 1], [-0.55, -3.0, 1.7, 0.305, 0.572], [0.58, -3.4, 1.9, 0.552, 0.83]] },
};
// (v9) Serhat: "het water mag nooit stilstaan, zo'n grote plas is altijd in
// beweging". (v10) Ook nooit meer trager: altijd 30 beelden per seconde. Een
// toestel dat dat niet haalt, krijgt een lagere scherpte (QUALITY), nooit
// minder beweging. Daarvoor zakte het water na 2 minuten rust naar 20 en op
// een traag toestel naar 15 beelden per seconde: dat las als haperen.
const AMBIENT_FPS = 30;        // levend water zonder invoer: hooguit zo vaak
const RIPPLE_HOLD = 7.0;       // s na de laatste impuls: hoogteveld volledig
const RIPPLE_FADE = 3.0;       // s daarna: het veld vervaagt in de deining
// (v10) Het hoogteveld rekende 2 stappen per beeld: op 30 Hz (iPhone in
// energiebesparing) liepen de kringen daardoor half zo snel. Nu een vast
// aantal stappen per seconde, de demping (0,9965 per stap) is daarop geijkt.
const SIM_HZ = 120;

/**
 * (v10) Kwaliteitstreden, van scherp naar licht. Een trede lager kost alleen
 * scherpte; beweging, vorm, kleur en de 30 beelden per seconde blijven.
 *   dpr      bovengrens van de pixelratio van het canvas
 *   refl     pixelratio van de spiegeling (0 = regel van v8: gelijk tot 1,5,
 *            daarboven 0,6x)
 *   msaa     randvloeiing in de spiegeling (alleen tier A)
 *   bounces  lichtstuiters in de steen
 * De regelaar (govern) zakt een trede als meer dan een kwart van de beelden
 * trager is dan LATE, en probeert na ~16 s rust eenmalig een trede terug.
 */
export const QUALITY = [
  { dpr: 2, refl: 0, msaa: 4, bounces: 3 },
  { dpr: 2, refl: 1.2, msaa: 0, bounces: 3 },
  { dpr: 1.5, refl: 1.0, msaa: 0, bounces: 2 },
  { dpr: 1.25, refl: 0.85, msaa: 0, bounces: 2 },
  { dpr: 1.0, refl: 0.75, msaa: 0, bounces: 2 },
  { dpr: 0.85, refl: 0.65, msaa: 0, bounces: 2 },
  { dpr: 0.75, refl: 0.55, msaa: 0, bounces: 2 },
];
// Een beeld dat later komt dan dit (s) is een hapering: onder ~20 per seconde.
// Bewust ruim: 30 Hz (energiebesparing) en 30 fps-water zijn geen hapering.
const LATE = 0.0487;
const GOV_WINDOW = 40;         // beelden per oordeel
const GOV_CALM = 12;           // rustige oordelen (~16 s) voor een trede terug

/** Even de hoofdthread teruggeven tussen zware opbouwstappen. */
const pauze = () => new Promise((res) => setTimeout(res, 0));

function hash01(k) {
  const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function glintTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.08, 'rgba(255,255,255,0.85)');
  r.addColorStop(0.25, 'rgba(255,255,255,0.12)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const s = g.createLinearGradient(0, 0, 128, 0);
  s.addColorStop(0, 'rgba(255,255,255,0)');
  s.addColorStop(0.5, 'rgba(255,255,255,0.55)');
  s.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = s;
  g.fillRect(0, 63, 128, 2);
  g.save(); g.translate(64, 64); g.rotate(Math.PI / 2); g.translate(-64, -64);
  g.fillRect(0, 63, 128, 2);
  g.restore();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export class AurelisScene {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} cfg
   *   glb: ArrayBuffer | string (url)
   *   tier: 'A' | 'B'
   *   dpr, exposure, reducedMotion
   *   links: {17: 38, 19: 43}
   *   colour, size: startstand (positie 1-7, maat 17/19)
   *   photoPose: ijkmodus in de fotopose van de productreferenties
   *   preserve: preserveDrawingBuffer (alleen voor posters en tests)
   */
  constructor(canvas, cfg) {
    this.canvas = canvas;
    this.cfg = {
      tier: 'A', dpr: Math.min(window.devicePixelRatio || 1, 2), exposure: 1.0,
      reducedMotion: false, links: { 17: 38, 19: 43 }, colour: 6, size: 19,
      photoPose: false, preserve: false, studio: {}, sky: {}, water: {}, sun: 2.6,
      rocks: null, onState: null, ...cfg,
    };
    // levend water (caustics, rimpels, schuim) alleen waar het toestel het
    // draagt en de bezoeker beweging niet heeft uitgezet
    // (v9) ook tier B: het water ademt altijd, alleen niet bij reduced motion
    this.ambient = this.cfg.ambient ?? (!this.cfg.reducedMotion && !this.cfg.photoPose);
    this.ambFps = AMBIENT_FPS;
    this.ambSpeed = this.ambient ? 1 : 0;
    this.waterTime = 11.3;
    this.simAcc = 0;
    // (v10) kwaliteitstrede: tier A begint scherp, tier B twee treden lichter
    const q0 = this.cfg.quality ?? (this.cfg.tier === 'A' ? 0 : 2);
    this.qLevel = Math.max(0, Math.min(QUALITY.length - 1, q0));
    this.gov = {
      on: this.cfg.govern !== false && !this.cfg.preserve && !this.cfg.photoPose,
      top: this.qLevel, n: 0, late: 0, calm: 0, hold: 0, tries: {},
    };
    this.colour = this.cfg.colour;
    this.size = this.cfg.size;
    this.q = new Quaternion();
    this.av = { x: 0, y: 0 };            // graden per seconde: x = om Y (links-rechts), y = om X
    this.zoom = 1; this.zoomTarget = 1;
    this.drag = null; this.lastInput = -1e9; this.focused = false;
    this.swap = null; this.pre = null; this.nod = null; this.entranceState = null; this.dip = null;
    this.lastImpulse = -1e9;
    this.running = false; this.visible = true;
    this.log = [];
    this.now = 0;
    this.center = new Vector3();
  }

  async init() {
    const c = this.cfg;
    const r = this.renderer = new WebGLRenderer({
      canvas: this.canvas,
      antialias: c.tier === 'A' && c.dpr < 2,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: c.preserve,
    });
    r.setPixelRatio(this.pixelRatio());
    r.toneMapping = NeutralToneMapping;
    r.toneMappingExposure = c.exposure;

    const scene = this.scene = new Scene();
    scene.background = new Color(c.photoPose ? '#EBE7E4' : '#03070c');

    // (v10) De opbouw loopt in stukken met telkens een pauze ertussen: zo
    // blijft de pagina scrollen en animeren terwijl de 3D in de achtergrond
    // klaargezet wordt (voorheen één blok van honderden ms op een telefoon).
    await pauze();

    // ---- licht: wereldvaste studio met de zon linksboven
    this.studio = buildStudio(c.studio);
    const pmrem = new PMREMGenerator(r);
    this.envRT = pmrem.fromScene(this.studio.scene, 0, 0.1, 100, { size: 256 });
    await pauze();
    // (v6) de sluiting en haar klep houden de studio van v5, zonder lichtbanden
    // en warme horizon (Serhat 05-12: "de clasp is perfect")
    const s5 = buildStudio({ ...c.studio, bands: 0, warmAmt: 0 });
    this.envRT5 = pmrem.fromScene(s5.scene, 0, 0.1, 100, { size: 256 });
    disposeStudio(s5);
    // (v17) het metaal krijgt een eigen, neutrale studio (metaal.js); stenen,
    // water en lucht houden de bestaande. De sluiting houdt haar bandloze
    // variant, zoals in v6.
    this.metalEnv = {};
    this.metalEnv5 = {};
    for (const soort of ['goud', 'zilver']) {
      const sm = metaalStudio(c.studio, soort);
      this.metalEnv[soort] = pmrem.fromScene(sm.scene, 0, 0.1, 100, { size: 256 });
      disposeStudio(sm);
      const sm5 = metaalStudio(c.studio, soort, { banden: false });
      this.metalEnv5[soort] = pmrem.fromScene(sm5.scene, 0, 0.1, 100, { size: 256 });
      disposeStudio(sm5);
    }
    pmrem.dispose();
    scene.environment = this.envRT.texture;
    this.cubeRT = new WebGLCubeRenderTarget(c.tier === 'A' ? 256 : 128, {
      type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter,
    });
    new CubeCamera(0.05, 100, this.cubeRT).update(r, this.studio.scene);
    this.sun = new DirectionalLight(0xffffff, c.sun);
    this.sun.position.copy(SUN_DIR);
    scene.add(this.sun);
    await pauze();

    // ---- geometrie
    const buf = typeof c.glb === 'string' ? await (await fetch(c.glb)).arrayBuffer() : c.glb;
    this.glbBuffer = buf;
    // (v10) eigen GLB-lezer in plaats van GLTFLoader: zelfde geometrie, bit
    // voor bit, ~45 KB minder code om te laden en te compileren
    const delen = leesGlb(buf);
    const part = (naam) => {
      const found = delen.find((o) => o.name === naam || o.name.startsWith(naam + '.') || o.name.startsWith(naam + '_'));
      if (!found) throw new Error('GLB mist ' + naam);
      // glTF (y omhoog) terug naar het Blender-schakelframe: X keten, Y bandbreedte, Z naar buiten
      return found.geometry.clone().applyMatrix4(found.matrixWorld).rotateX(Math.PI / 2);
    };
    const gStone = part('VEYR_Stone');
    const gSetting = part('VEYR_Setting');
    // (v6) gepolijste bolling, alleen in de schaduwnormalen (de vorm blijft exact)
    gSetting.userData.n0 = gSetting.attributes.normal.array.slice();
    kussen(gSetting, c.pillow ?? 120);
    const gClasp = part('VEYR_Clasp');
    const gLatch = part('VEYR_ClaspLatch');
    this.geos = [gStone, gSetting, gClasp, gLatch];
    this.planes = stonePlanes(gStone);
    await pauze();

    this.metal = polijst(new MeshPhysicalMaterial({
      name: 'VEYR_Metal', metalness: 1, roughness: 0.05, envMapIntensity: 1.0, envMap: this.metalEnv.zilver.texture,
    }), METAAL.zilver);
    this.stoneMat = createStoneMaterial({ planes: this.planes, envTex: this.cubeRT.texture, cup: GEOM.cup });
    const su = this.stoneMat.uniforms;
    su.uBounces.value = Math.min(QUALITY[this.qLevel].bounces, c.tier === 'A' ? 3 : 2);
    su.uLodK.value = 5000;
    su.uSunDir.value.copy(SUN_DIR);
    // (v6) helderder: meer licht uit de studio door de steen, kortere absorptie
    su.uEnvGain.value = c.stoneGain ?? 1.55;
    this.absorbScale = c.absorbScale ?? 0.6;

    const maxN = Math.max(...Object.values(c.links), 41);
    this.pivot = new Group();
    this.tilt = new Group();
    this.tilt.rotation.x = c.photoPose ? -90 * DEG : -60 * DEG;
    this.pivot.add(this.tilt);
    this.stones = new InstancedMesh(gStone, this.stoneMat, maxN);
    this.settings = new InstancedMesh(gSetting, this.metal, maxN);
    this.sparkles = createSparkles(maxN, { sunDir: SUN_DIR, tableZ: GEOM.tableZ });
    this.claspMat = polijst(new MeshPhysicalMaterial({
      name: 'VEYR_MetalClasp', metalness: 1, roughness: 0.05, envMapIntensity: 1.0, envMap: this.metalEnv5.zilver.texture,
    }), METAAL.zilver);
    this.clasp = new Mesh(gClasp, this.claspMat);
    // de klep is geborsteld (productfoto binnenkant), de rest gepolijst
    this.latchMat = new MeshPhysicalMaterial({
      name: 'VEYR_MetalBrushed', metalness: 1, roughness: 0.26, envMapIntensity: 1.0, envMap: this.metalEnv5.zilver.texture,
    });
    this.latch = new Mesh(gLatch, this.latchMat);
    for (const m of [this.clasp, this.latch]) m.matrixAutoUpdate = false;
    this.tilt.add(this.stones, this.settings, this.clasp, this.latch, this.sparkles);
    for (const m of [this.stones, this.settings, this.clasp, this.latch]) m.frustumCulled = false;
    scene.add(this.pivot);

    // ---- klik-glint op de sluiting
    this.glintSprite = new Sprite(new SpriteMaterial({
      map: glintTexture(), blending: AdditiveBlending, depthWrite: false, transparent: true,
      toneMapped: false, opacity: 0,
    }));
    this.glintSprite.scale.setScalar(0.0045);
    this.glintSprite.visible = false;
    scene.add(this.glintSprite);

    // ---- lucht en water
    if (!c.photoPose) {
      await pauze();
      this.sky = buildSky(c.sky);
      // (v7) de lucht als laatste van het ondoorzichtige werk: waar water,
      // armband of rots al staat, slaat de GPU haar pixels over (diepte 1,0)
      this.sky.mesh.renderOrder = 1;
      scene.add(this.sky.mesh);
      const msaa = c.tier === 'A' ? QUALITY[this.qLevel].msaa : 0;
      this.water = new WaterA(r, { samples: msaa, sunDir: SUN_DIR, look: c.water, sky: this.sky.uniforms });
      scene.add(this.water.mesh);
      // (v6) de spiegeling in het water rendert de lucht van v5 (zonder sterren):
      // de lucht zelf is donkerder geworden, het water moest blijven zoals het was
      const refl = this.water.mesh;
      const voor = refl.onBeforeRender;
      const su = this.sky.uniforms;
      refl.onBeforeRender = function (...a) {
        su.uRefl.value = 1;
        try { voor.apply(this, a); } finally { su.uRefl.value = 0; }
      };
      this.sky.uniforms.uStarT.value = this.waterTime;
      // (v5) spatwater bij een duik; alleen tier A en zonder reduced motion
      if (c.tier === 'A' && !c.reducedMotion) {
        this.spray = new Spray({ warm: SPRAY_WARM, cool: SPRAY_COOL });
        scene.add(this.spray.points);
      }
      // rotsen links en rechts, getint in de colorway (05-12); laden na de armband
      if (c.rocks) {
        this.rocks = createRocks(c.rocks, ROCK_SET, this.sky.uniforms, (rk) => this.rocksReady(rk), r);
        scene.add(this.rocks.group);
      }
    }

    // ---- camera
    this.camera = new PerspectiveCamera(24, 1, 0.005, 20);
    this.applyColour(this.colour);
    this.applySize(this.size);
    await pauze();
    this.resize(this.canvas.clientWidth || 375, this.canvas.clientHeight || 442);
    await pauze();
    if (r.compileAsync) await r.compileAsync(scene, this.camera);
    this.renderOnce();
  }

  /** (v10) Pixelratio van het canvas voor de huidige kwaliteitstrede. */
  pixelRatio() {
    return Math.min(this.cfg.dpr, QUALITY[this.qLevel].dpr);
  }

  /**
   * (v10) Kwaliteitstrede zetten (0 = scherpst). Alleen scherpte: pixelratio,
   * resolutie en randvloeiing van de spiegeling, lichtstuiters in de steen.
   */
  setQuality(lvl) {
    const n = Math.max(0, Math.min(QUALITY.length - 1, Math.round(lvl)));
    const Q = QUALITY[n];
    this.qLevel = n;
    if (this.stoneMat) this.stoneMat.uniforms.uBounces.value = Math.min(Q.bounces, this.cfg.tier === 'A' ? 3 : 2);
    if (this.water) {
      const rt = this.water.mesh.getRenderTarget();
      const s = this.cfg.tier === 'A' ? Q.msaa : 0;
      // three bouwt het doel bij het volgende gebruik opnieuw op
      if (rt.samples !== s) { rt.samples = s; rt.dispose(); }
    }
    const r = this.renderer;
    const pr = this.pixelRatio();
    if (Math.abs(r.getPixelRatio() - pr) > 1e-3) {
      r.setPixelRatio(pr);
      if (this.w) this.resize(this.w, this.h);
    } else if (this.w) {
      this.sizeWater();
    }
    const g = this.gov;
    g.hold = this.clock() + 1.2;
    g.n = g.late = 0;
    if (this.cfg.onQuality) this.cfg.onQuality(n);
    if (!this.running) this.renderOnce();
  }

  /**
   * (v10) De regelaar: na elk getekend beeld. Telt beelden die later komen dan
   * LATE. Zodra een kwart van een venster (10 van 40) te laat is, meteen een
   * trede lichter: een echt trage GPU hoeft dus niet eerst 40 trage beelden
   * uit te zitten. Pauzes boven 1 s (tabwissel, lang scrollen, slaapstand)
   * tellen niet: die komen van de pagina, niet van de GPU. Een stabiele 30 Hz
   * (iOS in energiebesparing) is geen hapering. Nooit terug naar een poster:
   * de laagste trede blijft gewoon draaien.
   */
  govern(t) {
    const g = this.gov;
    const prev = this.lastRenderT;
    if (!g.on || this.manual || prev == null || t < g.hold) return;
    const iv = t - prev;
    if (iv <= 0 || iv > 1.0) return;
    g.n++;
    if (iv > LATE) g.late++;
    if (g.late >= GOV_WINDOW * 0.25) {
      g.n = g.late = g.calm = 0;
      if (this.qLevel < QUALITY.length - 1) this.setQuality(this.qLevel + 1);
      return;
    }
    if (g.n < GOV_WINDOW) return;
    const frac = g.late / g.n;
    g.n = g.late = 0;
    if (frac < 0.05 && this.qLevel > g.top) {
      g.calm++;
      const hoger = this.qLevel - 1;
      if (g.calm >= GOV_CALM && !g.tries[hoger]) {
        g.tries[hoger] = true;
        g.calm = 0;
        this.setQuality(hoger);
      }
    } else {
      g.calm = 0;
    }
  }

  /** Studio opnieuw opbouwen (alleen voor afstemming op de ontwikkelpagina). */
  /** (v6, dev) helderheid van de stenen bijstellen. */
  setStone(gain, absorbScale) {
    this.stoneMat.uniforms.uEnvGain.value = gain;
    this.absorbScale = absorbScale;
    this.applyColour(this.colour);
  }

  /** (v6, dev) bolling van de zettingwanden bijstellen. */
  setPillow(k) {
    const g = this.geos[1];
    kussen(g, k);
  }

  rebuildEnv(studioCfg) {
    const r = this.renderer;
    disposeStudio(this.studio);
    this.studio = buildStudio({ ...this.cfg.studio, ...studioCfg });
    this.cfg.studio = this.studio.cfg;
    const pmrem = new PMREMGenerator(r);
    const old = this.envRT;
    this.envRT = pmrem.fromScene(this.studio.scene, 0, 0.1, 100, { size: 256 });
    pmrem.dispose();
    old.dispose();
    this.scene.environment = this.envRT.texture;
    new CubeCamera(0.05, 100, this.cubeRT).update(r, this.studio.scene);
    this.renderOnce();
  }

  // ------------------------------------------------------------ opbouw
  applyColour(pos) {
    const cw = COLOURWAYS[pos] || COLOURWAYS[6];
    this.colour = pos;
    this.metal.color.setRGB(...cw.metal);
    if (this.claspMat) this.claspMat.color.setRGB(...cw.metal);
    if (this.latchMat) this.latchMat.color.setRGB(...cw.metal);
    const soort = cw.metal === GOLD ? 'goud' : 'zilver';
    const tex = (rt) => ({ goud: rt.goud.texture, zilver: rt.zilver.texture });
    zetMetaal(this.metal, soort, tex(this.metalEnv));
    if (this.claspMat) zetMetaal(this.claspMat, soort, tex(this.metalEnv5), true);
    if (this.latchMat) zetMetaal(this.latchMat, soort, tex(this.metalEnv5), true);
    // tint van rotsen en lucht: vloeiend naar de nieuwe kleur (in tick)
    const tc = new Color(ROCK_TINT[pos] || ROCK_TINT[6]);
    this.tintTarget = new Vector3(tc.r, tc.g, tc.b);
    if (!this.tint) this.snapTint();
    // (v6) Serhat vroeg om lichtere, helderdere stenen. Kortere
    // absorptie in dezelfde verhouding: zelfde tint, lichtere toon. Zwart (2)
    // blijft zwart - dat is de kleur van het product.
    const sc = cw.black ? 1 : this.absorbScale;
    this.stoneMat.uniforms.uAbsorb.value.set(...cw.absorb.map((a) => a * sc));
    this.stoneMat.uniforms.uCupTint.value.set(...cw.metal);
    // zwarte stenen kaatsen alleen aan het oppervlak: minder, maar wel fonkeling
    this.sparkles.material.uniforms.uGain.value = cw.black ? 0.55 : 1.0;
  }

  snapTint() {
    if (!this.tintTarget) return;
    this.tint = this.tintTarget.clone();
    this.pushTint();
  }

  pushTint() {
    if (this.rocks) this.rocks.uniforms.uRockTint.value.copy(this.tint);
    if (this.sky) this.sky.uniforms.uTint.value.copy(this.tint);
  }

  /**
   * Rotsen links en rechts, vast in de wereld per kader (zie ROCK_PLACE).
   * Links dichterbij en hoger, rechts verder weg: de twee partijen spiegelen
   * elkaar niet.
   */
  placeRocks() {
    const f = FRAMES[this.frameKey()];
    const dist = D_OUT_19 / (2 * Math.tan((f.fov * DEG) / 2) * f.k);
    const camZ = dist * Math.cos(f.elev * DEG);
    const D = this.frameKey() === 'D';
    const asp = ROCK_PLACE[D ? 'D' : 'M'].asp;
    // (v4) de gloed in de lucht staat per kader net binnen de linkerrots
    if (this.sky) {
      const gl = ROCK_PLACE[D ? 'D' : 'M'].gloed;
      const tanH = Math.tan((f.fov * DEG) / 2) * asp;
      this.sky.uniforms.uSkySunDir.value.set(gl * tanH, Math.tan(SKY_SUN_EL), -1).normalize();
    }
    if (!this.rocks) return;
    // ndc = midden van de partij (-1 linkerrand, 1 rechterrand) op de referentiebreedte
    const zet = (m, ndc, z, s) => {
      const halfW = (camZ - z) * Math.tan((f.fov * DEG) / 2) * asp;
      m.position.set(ndc * halfW, 0, z);
      m.scale.setScalar(s);
    };
    const L = ROCK_PLACE[D ? 'D' : 'M'];
    this.rocks.meshes.forEach((m, i) => {
      const it = L.items[i];
      m.userData.off = !it;
      if (it) {
        zet(m, it[0], it[1], it[2]);
        m.material.uniforms.uCrop.value.set(it[3] ?? 0, it[4] ?? 1);
      }
      m.visible = !!it && this.rocks.ready;
    });
    // schuim: water.js weet waar elke voet in het water staat
    if (this.water) {
      const u = this.water.uniforms;
      // (v5) alleen het zichtbare (geknipte) deel krijgt schuim
      const voet = (m, v, rect) => {
        const a = m.userData.atlas;
        const w = a.w * m.scale.x;
        const c = m.material.uniforms.uCrop.value;
        v.set(m.position.x - w / 2 + c.x * w, m.position.z, (c.y - c.x) * w, -a.voet / a.h);
        rect.set(a.rect[0] + c.x * a.rect[2], a.rect[1], (c.y - c.x) * a.rect[2], a.rect[3]);
      };
      voet(this.rocks.left, u.uRockA.value, u.uRectA.value);
      voet(this.rocks.right, u.uRockB.value, u.uRectB.value);
    }
  }

  /** Atlas binnen: rotsen en schuim aan, met een korte fade als de lus loopt. */
  rocksReady(rk) {
    if (this.disposed) return;
    const u = this.water.uniforms;
    u.uRockTex.value = rk.base;
    u.uRectA.value.copy(rk.left.material.uniforms.uRect.value);
    u.uRectB.value.copy(rk.right.material.uniforms.uRect.value);
    u.uRockOn.value = 1;
    this.placeRocks();
    if (this.running && !this.cfg.reducedMotion) {
      this.rocksT0 = this.clock();
    } else {
      rk.uniforms.uFade.value = 1;
      this.renderOnce();
    }
  }

  applySize(size) {
    const n = this.cfg.photoPose ? (this.cfg.n || 41) : (this.cfg.links[size] || 43);
    this.size = size;
    this.n = n;
    const { R, links, clasp } = ringFrames(n, GEOM.pitch, GEOM.lc);
    this.R = R;
    this.frames = links;
    const rz = new Matrix4();
    const half = (n - 1) / 2;
    links.forEach((M, k) => {
      // Gespiegelde steen-azimut per paar k <-> N-1-k: in rust licht ook de
      // fonkeling symmetrisch op.
      const pair = Math.min(k, n - 1 - k);
      const sgn = k > half ? -1 : k < half ? 1 : 0;
      const az = sgn * (hash01(pair) * 45) * DEG;
      const S = M.clone().multiply(rz.makeRotationZ(az));
      this.stones.setMatrixAt(k, S);
      this.sparkles.setMatrixAt(k, S);
      this.settings.setMatrixAt(k, M);
    });
    this.stones.count = this.settings.count = this.sparkles.count = n;
    for (const m of [this.stones, this.settings, this.sparkles]) m.instanceMatrix.needsUpdate = true;
    this.clasp.matrix.copy(clasp);
    this.latch.matrix.copy(clasp);
    this.claspFrame = clasp;
    this.measure();
  }

  /**
   * Laagste punten en omvang in het pivot-frame (na de kanteling), plus een
   * puntenwolk van de omhullende hoeken voor het optillen bij vrij draaien.
   */
  measure() {
    const tiltM = new Matrix4().makeRotationFromEuler(this.tilt.rotation);
    const v = new Vector3();
    const low = (geo, M) => {
      const p = geo.attributes.position;
      let best = { y: 1e9, x: 0, z: 0 }, top = -1e9;
      const TM = tiltM.clone().multiply(M);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(TM);
        if (v.y < best.y) best = { y: v.y, x: v.x, z: v.z };
        if (v.y > top) top = v.y;
      }
      return { ...best, top };
    };
    this.linkLow = this.frames.map((M) => {
      const a = low(this.geos[1], M), b = low(this.geos[0], M);
      return a.y < b.y ? a : b;
    });
    const cl = low(this.geos[2], this.claspFrame);
    const lt = low(this.geos[3], this.claspFrame);
    this.claspLow = cl.y < lt.y ? cl : lt;
    const yMin = Math.min(...this.linkLow.map((l) => l.y), this.claspLow.y);
    const yMax = Math.max(...this.linkLow.map((l) => l.top), cl.top, lt.top);
    this.yMin = yMin;
    this.Hmm = (yMax - yMin) * 1000;
    this.HtopMm = (Math.max(cl.top, lt.top) - yMin) * 1000;
    // puntenwolk: de 8 hoeken van elk bakje (met steen) en van de sluiting
    const corners = (geo, M) => {
      geo.computeBoundingBox();
      const b = geo.boundingBox;
      const TM = tiltM.clone().multiply(M);
      const out = [];
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
        out.push(new Vector3(x, y, Math.max(z, z)).applyMatrix4(TM));
      }
      return out;
    };
    const sb = this.geos[1].clone();
    sb.computeBoundingBox();
    sb.boundingBox.max.z = Math.max(sb.boundingBox.max.z, GEOM.tableZ);
    this.cloud = [];
    for (const M of this.frames) this.cloud.push(...corners(sb, M));
    this.cloud.push(...corners(this.geos[2], this.claspFrame), ...corners(this.geos[3], this.claspFrame));
    sb.dispose();
    // glintpunt: midden van de sluiting, aan de polskant
    this.geos[3].computeBoundingBox();
    const bb = this.geos[3].boundingBox;
    this.glintLocal = new Vector3((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, bb.min.z)
      .applyMatrix4(tiltM.clone().multiply(this.claspFrame));
  }

  /** Laagste y van de lus (t.o.v. het lusmidden) bij rotatie q; zet ook de hoogste. */
  lowest(q) {
    let m = 1e9, M = -1e9;
    const v = new Vector3();
    for (const p of this.cloud) {
      v.copy(p).applyQuaternion(q);
      if (v.y < m) m = v.y;
      if (v.y > M) M = v.y;
    }
    this.highRel = M;
    return m;
  }

  // ------------------------------------------------------------ kader
  resize(w, h) {
    this.w = w; this.h = h;
    const r = this.renderer;
    r.setSize(w, h, false);
    const cam = this.camera;
    cam.aspect = w / h;
    if (this.cfg.photoPose) {
      // Cycles: lens 300 mm op 36 mm sensorbreedte, 768 x 1280, shift_y -0,073
      const buiten = this.R + 0.95 * D_MM / 1000;
      const breedte = (2 * buiten) / 0.92;
      const L = breedte / ((2 * 18) / 300);
      cam.fov = 2 * Math.atan((18 / 300) * (h / w)) / DEG;
      const e = (this.cfg.elev || 28.5) * DEG;
      cam.position.set(0, L * Math.sin(e), L * Math.cos(e));
      cam.near = 0.01; cam.far = 3;
      cam.lookAt(0, 0, 0);
      cam.setViewOffset(w, h, 0, (this.cfg.shift ?? 0.073) * w, w, h);
      cam.updateProjectionMatrix();
    } else {
      this.placeCamera();
      this.placeRocks();
      this.bakeSky();
    }
    if (this.spray) this.spray.setScale(h * r.getPixelRatio(), this.camera.fov);
    this.sizeWater();
    // het bakken van de wolken kost één zwaar beeld: niet als hapering tellen
    if (this.gov) this.gov.hold = Math.max(this.gov.hold, this.clock() + 0.6);
    this.renderOnce();
  }

  /**
   * Spiegel-RT. Trede 0 (v8): volle resolutie tot DPR 1,5, daarboven 0,6x,
   * 4x MSAA op tier A. Lichtere treden (v10): een vaste bovengrens.
   */
  sizeWater() {
    if (!this.water || !this.w) return;
    const pr = this.renderer.getPixelRatio();
    const Q = QUALITY[this.qLevel];
    const rp = Q.refl ? Math.min(pr, Q.refl) : (pr <= 1.5 ? pr : 0.6 * pr);
    this.water.setSize(this.w * rp, this.h * rp);
  }

  /**
   * (v7) Wolken bakken voor dit kader. De kijkrichtingen hangen alleen af van
   * fov en stand van de camera (zoom verschuift haar, draait haar niet), dus
   * het venster is het frustum plus marge; de spiegeling kijkt in dezelfde
   * azimut. Breedte volgt het canvas, hoogte 1024 (wortelgeschaalde elevatie).
   */
  bakeSky() {
    if (!this.sky || this.cfg.cloudBake === false) return;
    const cam = this.camera;
    cam.updateMatrixWorld();
    const v = new Vector3();
    let lo = Infinity, hi = -Infinity;
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) {
      v.set(x, y, 0.5).unproject(cam).sub(cam.position);
      const a = Math.atan2(v.x, -v.z);
      lo = Math.min(lo, a); hi = Math.max(hi, a);
    }
    const m = (hi - lo) * 0.08 + 0.02;
    const pr = this.renderer.getPixelRatio();
    const w = Math.min(2048, Math.max(256, Math.round(this.w * pr * 1.15)));
    bakeClouds(this.renderer, this.sky, lo - m, hi + m, w, 1024);
  }

  /** Camera uit het kader en de zoom: rust-positie P0, daarna langs P0 -> lusmidden. */
  placeCamera() {
    const f = FRAMES[this.frameKey()];
    const cam = this.camera;
    const dist = D_OUT_19 / (2 * Math.tan((f.fov * DEG) / 2) * f.k);
    cam.fov = f.fov;
    const P0 = new Vector3(0, dist * Math.sin(f.elev * DEG), dist * Math.cos(f.elev * DEG));
    cam.position.copy(P0);
    cam.lookAt(0, 0, 0);
    // zoomen naar het actuele lusmidden: de armband blijft in het midden staan
    const C = new Vector3(0, Math.max(REST / 1000 - (this.yMin ?? -0.02), this.center.y), 0);
    // Past de (opgetilde) lus niet meer onder de bovenrand, dan wijkt de camera
    // zacht terug: een rechtop gedraaide lus blijft heel in beeld.
    const pxPerM = this.h / (2 * Math.tan((f.fov * DEG) / 2) * dist);
    const ruimte = (f.water * this.h - (this.frameKey() === 'M' ? 62 : 34)) / pxPerM;
    const top = this.topY ?? 0;
    const fitDoel = top > ruimte ? ruimte / top : 1;
    this.fit = this.fit == null ? fitDoel : this.fit + (fitDoel - this.fit) * 0.25;
    const z = this.zoom * Math.min(1, this.fit);
    cam.position.lerp(C, 1 - 1 / z);
    cam.setViewOffset(this.w, this.h, 0, (0.5 - f.water) * this.h, this.w, this.h);
    cam.updateProjectionMatrix();
    if (this.water) this.water.uniforms.uCam.value.copy(cam.position);
    if (this.rocks) this.rocks.uniforms.uCamPos.value.copy(cam.position);
  }

  frameKey() {
    if (this.cfg.frame) return this.cfg.frame;
    return this.w >= 1024 ? 'D' : 'M';
  }

  // ------------------------------------------------------------ interactie
  atRest() {
    return Math.abs(this.q.angleTo(ID)) < 0.3 * DEG && Math.abs(this.zoom - 1) < 0.01;
  }

  /** Nieuwe keuze. Commit (UI, variant) gebeurt buiten; dit is alleen beeld. */
  select(colour, size) {
    const t = this.clock();
    const target = { colour, size };
    if (this.cfg.reducedMotion) {
      this.dip = { t0: t, target, done: false };
      this.wake();
      return;
    }
    if (this.pre) { this.pre.target = target; this.wake(); return; }
    if (this.swap) {
      const e = t - this.swap.t0;
      if (e < T.swap) this.swap.to = target;          // retarget: alleen de laatste telt
      else this.swap.queued = target;                  // na de wissel: in de wachtrij
      this.wake();
      return;
    }
    if (colour === this.colour && size === this.size) {
      this.nod = { t0: t };
      this.wake();
      return;
    }
    this.drag = null;
    this.av.x = this.av.y = 0;
    this.entranceState = null;
    if (!this.atRest()) {
      // eerst rustig terug naar de ruststand, dan de duik
      this.pre = { t0: t, q0: this.q.clone(), z0: this.zoom, y0: this.center.y, target, dur: 0.5 };
      this.wake();
      return;
    }
    this.startSwap(t, target, REST);
  }

  startSwap(t, target, y0) {
    this.swap = { t0: t, to: target, y0, Ha: this.Hmm, swapped: false, queued: null, HtopB: this.HtopMm };
    this.log = [{ ev: 'commit', t: 0 }];
    this.wake();
  }

  /** Na een geslaagde toevoeging: één rustige kring onder het lusmidden. */
  added() {
    if (!this.water || this.cfg.reducedMotion) return;
    this.water.impulse(0, 0.0, 0.2, 0.006);
    this.lastImpulse = this.clock();
    this.wake();
  }

  entrance() {
    if (this.cfg.reducedMotion) return;
    this.entranceState = { t0: this.clock() };
    this.wake();
  }

  busyDive() { return !!(this.swap || this.pre); }

  dragStart() {
    if (this.busyDive()) return false;
    this.drag = { t: this.clock() };
    this.av.x = this.av.y = 0;
    this.lastInput = this.clock();
    this.entranceState = null;
    this.wake();
    return true;
  }

  /** Draai met dx graden om de verticale as en dy graden om de horizontale schermas. */
  dragBy(dx, dy, dt) {
    if (!this.drag || this.busyDive()) return;
    this.rotate(dx, dy);
    if (dt > 0) {
      this.av.x = 0.6 * this.av.x + 0.4 * (dx / dt);
      this.av.y = 0.6 * this.av.y + 0.4 * (dy / dt);
    }
    this.lastInput = this.clock();
    this.wake();
  }

  rotate(dx, dy) {
    const qx = new Quaternion().setFromAxisAngle(AX, dy * DEG);
    const qy = new Quaternion().setFromAxisAngle(AY, dx * DEG);
    this.q.premultiply(qx).premultiply(qy).normalize();
  }

  dragEnd(cancel) {
    if (!this.drag) return;
    this.drag = null;
    if (cancel || this.cfg.reducedMotion) this.av.x = this.av.y = 0;
    const lim = 540;
    this.av.x = Math.max(-lim, Math.min(lim, this.av.x));
    this.av.y = Math.max(-lim, Math.min(lim, this.av.y));
    this.lastInput = this.clock();
    this.wake();
  }

  /** Stap (toetsenbord): draaien in graden, zonder traagheid. */
  turn(dx, dy) {
    if (this.busyDive()) return;
    this.entranceState = null;
    this.rotate(dx, dy);
    this.lastInput = this.clock();
    this.wake();
  }

  zoomBy(factor) {
    if (this.busyDive()) return;
    this.zoomTarget = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, this.zoomTarget * factor));
    this.lastInput = this.clock();
    this.wake();
  }

  resetView() {
    this.lastInput = -1e9;
    this.av.x = this.av.y = 0;
    this.returning = true;
    this.wake();
  }

  /** Benaderde draaiing voor ARIA: yaw (om verticaal) en pitch (om horizontaal), graden. */
  angles() {
    const f = new Vector3(0, 0, 1).applyQuaternion(this.q);
    return {
      yaw: Math.round(Math.atan2(f.x, f.z) / DEG),
      pitch: Math.round(Math.asin(Math.max(-1, Math.min(1, -f.y))) / DEG),
      zoom: this.zoom,
    };
  }

  setFocus(on) { this.focused = on; this.lastInput = this.clock(); this.wake(); }
  locked() { return this.busyDive(); }

  /**
   * Actuele tijd in seconden, op dezelfde klok als de rAF-tijdstempels. Een
   * slapende scene onthoudt de tijd van haar laatste beeld; wie daarop een
   * keuze plant, slaat de hele duik over (gemeten 03-12: wissel na 9,8 s).
   * Tests en posters zetten manual = true en sturen de klok zelf.
   */
  clock() { return this.manual ? this.now : performance.now() / 1000; }

  // ------------------------------------------------------------ lus
  setVisible(on) {
    this.visible = on;
    if (on) this.wake(); else this.sleep();
  }

  wake() {
    if (this.running || !this.visible || this.disposed) return;
    this.running = true;
    this.wokeAt = this.clock();
    this.lastT = null;
    // de eerste beelden na het wakker worden zijn onrustig: niet meten
    this.gov.hold = Math.max(this.gov.hold, this.wokeAt + 1.0);
    this.renderer.setAnimationLoop((ms) => this.tick(ms / 1000));
  }

  sleep() {
    if (!this.running) return;
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  /** Eén stap op tijdstip t (s). Ook bruikbaar zonder rAF (tests, posters). */
  tick(tAbs) {
    const t = tAbs;
    const dt = this.lastT == null ? 1 / 60 : Math.min(0.05, Math.max(0, t - this.lastT));
    this.lastT = t;
    this.now = t;
    let busy = false;

    // -- terug naar rust vóór een duik
    if (this.pre) {
      busy = true;
      const e = Math.min(1, (t - this.pre.t0) / this.pre.dur);
      const k = easeInOutCubic(e);
      this.q.slerpQuaternions(this.pre.q0, ID, k);
      this.zoom = this.zoomTarget = this.pre.z0 + (1 - this.pre.z0) * k;
      if (e >= 1) {
        const target = this.pre.target;
        this.pre = null;
        this.q.identity();
        this.zoom = this.zoomTarget = 1;
        this.placeCamera();
        this.startSwap(t, target, REST);
      }
    }

    // -- hoogte en wissel
    let yb = REST;
    if (this.swap) {
      busy = true;
      const s = this.swap;
      const e = t - s.t0;
      yb = swapHeight(e, s.y0, s.Ha, s.HtopB, !s.queued);
      if (e >= T.swap && !s.swapped) {
        s.swapped = true;
        if (s.to.size !== this.size) this.applySize(s.to.size);
        if (s.to.colour !== this.colour) this.applyColour(s.to.colour);
        s.HtopB = this.HtopMm;
        yb = swapHeight(e, s.y0, s.Ha, s.HtopB, !s.queued);
        this.log.push({ ev: 'swap', t: e });
        if (this.cfg.onState) this.cfg.onState({ colour: this.colour, size: this.size });
      }
      if (e >= T.apex && s.queued) {
        const q = s.queued;
        this.swap = null;
        if (q.colour !== this.colour || q.size !== this.size) this.startSwap(t, q, yb);
      } else if (e >= T.settle) {
        this.swap = null;
      }
    } else if (this.nod) {
      const e = t - this.nod.t0;
      yb = nodHeight(e);
      busy = true;
      if (e > 0.32) this.nod = null;
    }

    // -- reduced motion: belichtingsdip in plaats van een duik
    let exposure = this.cfg.exposure;
    if (this.dip) {
      busy = true;
      const e = t - this.dip.t0;
      if (e < 0.125) exposure *= 1 - 0.8 * (e / 0.125);
      else if (!this.dip.done) {
        this.dip.done = true;
        const q = this.dip.target;
        if (q.size !== this.size) this.applySize(q.size);
        if (q.colour !== this.colour) this.applyColour(q.colour);
        this.snapTint();
        this.q.identity();
        this.zoom = this.zoomTarget = 1;
        if (this.cfg.onState) this.cfg.onState({ colour: this.colour, size: this.size });
      }
      if (e >= 0.125 && e < 0.25) exposure *= 0.2 + 0.8 * ((e - 0.125) / 0.125);
      if (e >= 0.25) this.dip = null;
    }
    this.renderer.toneMappingExposure = exposure;

    // -- rotatie: entree, sleep, traagheid, terugkeer
    if (this.entranceState) {
      const e = t - this.entranceState.t0;
      this.q.setFromAxisAngle(AY, entranceYaw(e) * DEG);
      busy = true;
      if (e > 2.9) { this.entranceState = null; this.q.identity(); }
    } else if (!this.drag && !this.busyDive()) {
      const spin = Math.abs(this.av.x) + Math.abs(this.av.y);
      if (spin > 2) {
        this.rotate(this.av.x * dt, this.av.y * dt);
        const decay = Math.exp(-dt / 0.55);
        this.av.x *= decay; this.av.y *= decay;
        busy = true;
      } else {
        this.av.x = this.av.y = 0;
        const idle = t - this.lastInput;
        if (this.returning || (!this.focused && !this.cfg.reducedMotion && idle > IDLE_RETURN)) {
          const a = this.q.angleTo(ID);
          if (a > 0.05 * DEG || Math.abs(this.zoomTarget - 1) > 0.002) {
            this.q.slerp(ID, 1 - Math.exp(-dt * 2.6));
            this.zoomTarget += (1 - this.zoomTarget) * (1 - Math.exp(-dt * 2.6));
            busy = true;
          } else {
            this.q.identity();
            this.zoomTarget = 1;
            this.returning = false;
          }
        } else if (!this.atRest() && idle <= IDLE_RETURN && !this.focused && !this.cfg.reducedMotion) {
          busy = true; // wacht op de terugkeer
        }
      }
    }
    if (this.drag) busy = true;

    // -- zoom (veergedempt naar het doel)
    if (Math.abs(this.zoomTarget - this.zoom) > 1e-4) {
      this.zoom += (this.zoomTarget - this.zoom) * (1 - Math.exp(-dt * 14));
      busy = true;
    } else {
      this.zoom = this.zoomTarget;
    }
    if (!this.cfg.photoPose) this.placeCamera();

    // -- pose: lusmidden, opgetild als een rand onder de waterlijn zou komen
    let cy = yb / 1000 - this.yMin;
    if (!this.swap && !this.cfg.photoPose) cy = Math.max(cy, LIFT_CLEAR - this.lowest(this.q));
    this.center.set(0, this.cfg.photoPose ? 0 : cy, 0);
    this.pivot.position.copy(this.center);
    this.pivot.quaternion.copy(this.q);
    if (this.highRel == null) this.lowest(this.q);
    this.topY = cy + this.highRel;

    // -- water: kruisingen prikken het hoogteveld
    if (this.water) {
      const world = (l) => new Vector3(l.x, l.y, l.z).applyQuaternion(this.q);
      const prev = this.prevLow || [];
      const cur = this.linkLow.map((l) => cy + l.y);
      const claspY = cy + this.claspLow.y;
      if (prev.length === cur.length && this.swap) {
        const e = t - this.swap.t0;
        cur.forEach((y, k) => {
          const p = prev[k];
          // (v5) sterkere impact: de eerste aanraking slaat een echte golf
          // en een kroon van druppels; elke volgende schakel spat licht
          if (p > 0 && y <= 0) {
            const first = !this.log.some((x) => x.ev === 'contact');
            const w = world(this.linkLow[k]);
            this.water.impulse(w.x, w.z, first ? 1.5 : 0.34, first ? 0.009 : 0.005);
            if (this.spray) {
              if (first) this.spray.crown(w.x, w.z, 56, 1.0);
              else if (k % 2 === 0) this.spray.crown(w.x, w.z, 3, 0.55);
            }
            if (first) this.log.push({ ev: 'contact', t: e, k });
            this.lastImpulse = t;
          } else if (p < 0 && y >= 0) {
            const w = world(this.linkLow[k]);
            this.water.impulse(w.x, w.z, -0.22, 0.005);
            this.log.push({ ev: 'up', t: e, k });
            this.lastImpulse = t;
            this.dripFrom = this.dripFrom ?? t;
            this.dripUntil = t + 1.5;
          }
        });
        if (this.prevClasp > 0 && claspY <= 0) {
          const w = world(this.claspLow);
          this.water.impulse(w.x, w.z, 0.5, 0.006);
          if (this.spray) this.spray.crown(w.x, w.z, 16, 0.7);
          this.log.push({ ev: 'clasp-under', t: e });
          this.lastImpulse = t;
        } else if (this.prevClasp < 0 && claspY >= 0) {
          const w = world(this.claspLow);
          this.water.impulse(w.x, w.z, -0.8, 0.007);
          this.log.push({ ev: 'clasp-up', t: e });
          this.lastImpulse = t;
        }
      }
      this.prevLow = cur;
      this.prevClasp = claspY;
      // (v5) water loopt van de bovengekomen lus af: losse druppels vallen
      // terug, het meest vlak na het bovenkomen
      if (this.spray && this.dripUntil != null) {
        if (t < this.dripUntil) {
          const rate = 34 * Math.exp(-(t - this.dripFrom) / 0.55);
          let kans = rate * dt;
          while (kans > 0) {
            if (this.spray.rand() < kans) {
              const k = Math.floor(this.spray.rand() * this.linkLow.length);
              const w = world(this.linkLow[k]);
              const y = cur[k];
              if (y > 0.002) this.spray.drip(w.x, y - 0.0008, w.z);
            }
            kans -= 1;
          }
        } else {
          this.dripUntil = null;
          this.dripFrom = null;
        }
        busy = true;
      }
      if (this.spray && this.spray.active) {
        this.spray.step(dt, (x, z, sz) => this.water.impulse(x, z, 0.05 + sz * 140, 0.0022 + sz));
        this.lastImpulse = t;
        busy = true;
      }
      // (v9) na een plons liep het veld na 7 s in één beeld naar nul: het
      // water stond dan zichtbaar plots stil. Nu loopt het door en vervaagt
      // het in drie seconden in de deining, die zelf nooit stopt.
      const sinds = t - this.lastImpulse;
      const hg = this.water.uniforms.uHeightGain;
      // (v10) SIM_HZ stappen per seconde, ongeacht de beeldfrequentie
      // (hooguit 4 per beeld; daaronder lopen de kringen iets trager)
      const stappen = () => {
        this.simAcc += dt * SIM_HZ;
        const n = Math.floor(this.simAcc);
        this.simAcc -= n;
        return Math.min(4, n);
      };
      if (sinds < RIPPLE_HOLD || this.water.pending.length) {
        this.water.step(stappen());
        hg.value = Math.min(1, hg.value + dt * 3);
        busy = true;
      } else if (this.water.active) {
        const f = Math.min(1, (sinds - RIPPLE_HOLD) / RIPPLE_FADE);
        hg.value = Math.min(hg.value, 1 - f * f * (3 - 2 * f));
        if (f >= 1) {
          this.water.reset();
          this.water.step(0);
          hg.value = 1;
        } else {
          this.water.step(stappen());
          busy = true;
        }
      }
    }

    // -- tint van rotsen en lucht loopt mee met de colorway
    if (this.tint && this.tintTarget && this.tint.distanceTo(this.tintTarget) > 0.002) {
      this.tint.lerp(this.tintTarget, 1 - Math.exp(-dt * 4.5));
      this.pushTint();
      busy = true;
    }

    // -- rotsen infaden zodra hun atlas binnen is
    if (this.rocksT0 != null) {
      const k = Math.min(1, (t - this.rocksT0) / 0.6);
      this.rocks.uniforms.uFade.value = k * k * (3 - 2 * k);
      if (k >= 1) this.rocksT0 = null;
      busy = true;
    }

    // -- klik-glint, ~1,25 s na de commit, op de sluiting
    this.updateGlint(t);
    if (this.glintSprite.visible) busy = true;

    // -- levend water: de tijd loopt altijd, 30 beelden per seconde (v10: ook
    // na lange rust en op trage toestellen; die krijgen minder scherpte)
    let ambientOn = false;
    const fps = this.ambFps;
    if (this.water && this.ambient) {
      this.ambSpeed += (1 - this.ambSpeed) * (1 - Math.exp(-dt * 1.2));
      this.waterTime += dt * this.ambSpeed;
      ambientOn = true;
      this.water.uniforms.uTime.value = this.waterTime;
      if (this.rocks) this.rocks.uniforms.uTime.value = this.waterTime;
      if (this.sky) this.sky.uniforms.uStarT.value = this.waterTime;
    }
    // Ruime marge (80 % van de periode): een beeld dat door haperende vsync
    // net iets te vroeg komt, mag niet overgeslagen worden; anders wordt 30 Hz
    // (energiebesparing) of 60 Hz met jitter een interval van 50–66 ms.
    if (!busy && ambientOn && t - (this.lastRenderT ?? -1) < 0.8 / fps) return true;

    this.render();
    this.govern(t);
    this.lastRenderT = t;
    if (!busy && !ambientOn && this.running) this.sleep();
    return busy || ambientOn;
  }

  updateGlint(t) {
    let a = 0;
    if (this.swap || this.glintT0 != null) {
      if (this.swap && this.glintT0 == null && t - this.swap.t0 >= T.glint - 0.18) this.glintT0 = this.swap.t0 + T.glint - 0.18;
      if (this.glintT0 != null) {
        const e = t - this.glintT0;
        if (e < 0.18) a = easeInOutSine(e / 0.18);
        else if (e < 0.58) a = 1 - easeInOutSine((e - 0.18) / 0.4);
        else { a = 0; this.glintT0 = null; }
      }
    }
    const s = this.glintSprite;
    s.visible = a > 0.001;
    s.material.opacity = 0.8 * a;
    if (s.visible) s.position.copy(this.glintLocal).applyQuaternion(this.q).add(this.center);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  renderOnce() {
    if (!this.pivot) return;
    if (!this.running) {
      if (!this.swap) {
        let cy = REST / 1000 - this.yMin;
        if (!this.cfg.photoPose) cy = Math.max(cy, LIFT_CLEAR - this.lowest(this.q));
        this.center.set(0, this.cfg.photoPose ? 0 : cy, 0);
        this.pivot.position.copy(this.center);
        this.lowest(this.q);
        this.topY = cy + this.highRel;
        this.fit = null;
      }
      this.pivot.quaternion.copy(this.q);
      if (!this.cfg.photoPose) this.placeCamera();
      this.render();
    }
  }

  /** Directe stand zonder animatie: voor posters, deeplinks en reduced motion. */
  setState(colour, size) {
    if (size !== this.size) this.applySize(size);
    if (colour !== this.colour) this.applyColour(colour);
    this.snapTint();
    this.q.identity(); this.zoom = this.zoomTarget = 1;
    this.swap = null; this.pre = null;
    this.renderOnce();
  }

  getLog() { return this.log.slice(); }

  dispose() {
    this.disposed = true;
    this.sleep();
    this.geos.forEach((g) => g.dispose());
    this.metal.dispose();
    this.latchMat.dispose();
    if (this.rocks) disposeRocks(this.rocks);
    this.stoneMat.dispose();
    this.sparkles.geometry.dispose();
    this.sparkles.material.dispose();
    this.glintSprite.material.map.dispose();
    this.glintSprite.material.dispose();
    this.envRT.dispose();
    this.envRT5.dispose();
    for (const rt of [...Object.values(this.metalEnv), ...Object.values(this.metalEnv5)]) rt.dispose();
    this.claspMat.dispose();
    this.cubeRT.dispose();
    disposeStudio(this.studio);
    if (this.sky) { disposeSkyBake(this.sky); this.sky.mesh.geometry.dispose(); this.sky.mesh.material.dispose(); }
    if (this.water) this.water.dispose();
    if (this.spray) this.spray.dispose();
    this.stones.dispose();
    this.settings.dispose();
    this.sparkles.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
