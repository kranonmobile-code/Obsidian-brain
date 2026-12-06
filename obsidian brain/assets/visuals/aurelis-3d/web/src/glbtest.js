// Vergelijkt de eigen GLB-lezer bit voor bit met GLTFLoader (alleen lokaal).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { leesGlb } from './glb.js';
const NAMEN = ['VEYR_Stone', 'VEYR_Setting', 'VEYR_Clasp', 'VEYR_ClaspLatch'];
const gelijk = (a, b) => {
  if (!a || !b) return a === b;
  if (a.constructor !== b.constructor || a.length !== b.length) return false;
  const x = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), y = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
};
export async function vergelijk(url) {
  const buf = await (await fetch(url)).arrayBuffer();
  const gltf = await new GLTFLoader().parseAsync(buf.slice(0), '');
  const oud = (naam) => { let f = null; gltf.scene.traverse((o) => { if (!f && o.isMesh && (o.name === naam || o.name.startsWith(naam + '.') || o.name.startsWith(naam + '_'))) f = o; }); f.updateWorldMatrix(true, false); return f.geometry.clone().applyMatrix4(f.matrixWorld).rotateX(Math.PI / 2); };
  const delen = leesGlb(buf.slice(0));
  const nieuw = (naam) => { const f = delen.find((o) => o.name === naam || o.name.startsWith(naam + '.') || o.name.startsWith(naam + '_')); return f.geometry.clone().applyMatrix4(f.matrixWorld).rotateX(Math.PI / 2); };
  const uit = {};
  for (const n of NAMEN) {
    const a = oud(n), b = nieuw(n);
    const attrs = [...new Set([...Object.keys(a.attributes), ...Object.keys(b.attributes)])];
    uit[n] = {
      attrs: attrs.join(','),
      verts: a.attributes.position.count,
      position: gelijk(a.attributes.position.array, b.attributes.position.array),
      normal: gelijk(a.attributes.normal.array, b.attributes.normal.array),
      index: gelijk(a.index && a.index.array, b.index && b.index.array),
      itemSize: attrs.every((k) => a.attributes[k] && b.attributes[k] && a.attributes[k].itemSize === b.attributes[k].itemSize && a.attributes[k].normalized === b.attributes[k].normalized),
      bbox: JSON.stringify(a.boundingBox) === JSON.stringify((b.computeBoundingBox(), b.boundingBox)),
    };
  }
  return uit;
}
