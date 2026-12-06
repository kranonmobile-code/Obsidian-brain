/**
 * (v10) Minimale GLB-lezer voor de AURELIS-schakel. Vervangt GLTFLoader
 * (met SkeletonUtils en BufferGeometryUtils, ~45 KB geminificeerd): de scène
 * gebruikt uit het bestand alleen de geometrie per knoopnaam, met de
 * wereldmatrix van die knoop. Materialen maakt de scène zelf.
 *
 * Bewust beperkt: één primitief per mesh, driehoeken, niet-verweven
 * accessors zonder sparse. Al het andere geeft een duidelijke fout, zodat een
 * nieuwe export nooit stilletjes verkeerd wordt gelezen.
 *
 * Gelijk aan GLTFLoader, bit voor bit: dezelfde typen en waarden, dezelfde
 * namen (PropertyBinding.sanitizeNodeName), dezelfde matrixopbouw (TRS via
 * compose; een losse matrix via decompose + compose, zoals Object3D dat doet)
 * en dezelfde volgorde (diepte eerst, vanaf de scène).
 */
import { BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three';

const SOORT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const MAAT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const NAAM = { POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv', TANGENT: 'tangent', COLOR_0: 'color' };

const fout = (m) => new Error('GLB: ' + m);
const zuiver = (n) => n.replace(/\s/g, '_').replace(/[[\]\.:\/]/g, '');

/** Geeft [{ name, geometry, matrixWorld }] in scènevolgorde (diepte eerst). */
export function leesGlb(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67 || dv.getUint32(4, true) !== 2) throw fout('geen glTF 2.0');
  let p = 12;
  let json = null;
  let bin = -1;
  while (p + 8 <= buf.byteLength) {
    const len = dv.getUint32(p, true);
    const soort = dv.getUint32(p + 4, true);
    if (soort === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, p + 8, len)));
    else if (soort === 0x004e4942) bin = p + 8;
    p += 8 + len;
  }
  if (!json || bin < 0) throw fout('JSON- of BIN-deel ontbreekt');
  if ((json.extensionsRequired || []).length) throw fout('vereiste extensies niet ondersteund');

  const accessor = (i) => {
    const a = json.accessors[i];
    if (!a || a.sparse || a.bufferView == null) throw fout('accessor ' + i + ' niet ondersteund');
    const bv = json.bufferViews[a.bufferView];
    const T = SOORT[a.componentType];
    const n = MAAT[a.type];
    if (bv.buffer !== 0 || !T || !n) throw fout('accessor ' + i + ' niet ondersteund');
    if (bv.byteStride && bv.byteStride !== n * T.BYTES_PER_ELEMENT) throw fout('verweven data niet ondersteund');
    // kopie, net als GLTFLoader (die de bufferView eerst afsnijdt)
    const van = bin + (bv.byteOffset || 0) + (a.byteOffset || 0);
    const arr = new T(buf.slice(van, van + a.count * n * T.BYTES_PER_ELEMENT));
    return new BufferAttribute(arr, n, a.normalized === true);
  };

  const mesh = (i) => {
    const prims = json.meshes[i].primitives;
    if (prims.length !== 1) throw fout('mesh ' + i + ': precies één primitief verwacht');
    const pr = prims[0];
    if (pr.mode !== undefined && pr.mode !== 4) throw fout('mesh ' + i + ': alleen driehoeken');
    if (pr.targets) throw fout('mesh ' + i + ': morph targets niet ondersteund');
    const g = new BufferGeometry();
    for (const [k, v] of Object.entries(pr.attributes)) {
      const naam = NAAM[k];
      if (naam) g.setAttribute(naam, accessor(v));
    }
    if (pr.indices !== undefined) g.setIndex(accessor(pr.indices));
    return g;
  };

  const uit = [];
  const t = new Vector3();
  const q = new Quaternion();
  const s = new Vector3();
  const knoop = (i, ouder) => {
    const k = json.nodes[i];
    const lokaal = new Matrix4();
    if (k.matrix) {
      lokaal.fromArray(k.matrix).decompose(t, q, s);
      lokaal.compose(t, q, s);
    } else {
      t.fromArray(k.translation || [0, 0, 0]);
      q.fromArray(k.rotation || [0, 0, 0, 1]);
      s.fromArray(k.scale || [1, 1, 1]);
      lokaal.compose(t, q, s);
    }
    const wereld = new Matrix4().multiplyMatrices(ouder, lokaal);
    if (k.mesh !== undefined) uit.push({ name: zuiver(k.name || ''), geometry: mesh(k.mesh), matrixWorld: wereld });
    for (const c of k.children || []) knoop(c, wereld);
  };
  const sc = json.scenes[json.scene ?? 0];
  for (const i of sc.nodes) knoop(i, new Matrix4());
  return uit;
}
