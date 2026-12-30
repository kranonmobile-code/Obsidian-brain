// scratch probe: glyph metrics, boards and key positions
import { loadAssets } from '../src/assets.js';
import { boardOf, letterPos } from '../src/boards.js';
import { EXTRA_Y, EV, PRESS, SHOTS } from '../src/timeline.js';
import { KEYS, KEY_BY_ID, HERO_KEYS } from '../src/config.js';
import { cameraFrame, cameraAt } from '../src/director.js';
import * as THREE from 'three';
window.__ready = loadAssets().then(() => {
  const c = document.createElement('canvas'); c.width = c.height = 1200;
  const g = c.getContext('2d', { willReadFrequently: true });
  const out = { glyph: {}, boards: {}, extra: EXTRA_Y, n: KEYS.length };
  for (const ch of 'VEYRI') {
    g.font = '1000px "Archivo Black"';
    const m = g.measureText(ch);
    out.glyph[ch] = [m.width, -m.actualBoundingBoxLeft, m.actualBoundingBoxRight, m.actualBoundingBoxAscent, m.actualBoundingBoxDescent];
  }
  g.font = '600 150px "Archivo"';
  out.url = [...'veyrjewelry.com'].map((_, i) => [ 'veyrjewelry.com'.slice(0, i + 1), g.measureText('veyrjewelry.com'.slice(0, i + 1)).width]);
  for (const s of SHOTS) { const b = boardOf(s.id); if (b) out.boards[s.id] = { o: b.origin.toArray().map((x) => +x.toFixed(1)), h: +b.h.toFixed(2), adv: +b.advance.toFixed(2), cols: b.cols, n: b.normal.toArray().map((x) => +x.toFixed(3)), r: b.right.toArray().map((x) => +x.toFixed(3)), up: b.up.toArray().map((x) => +x.toFixed(3)) }; }
  out.hero = Object.fromEntries(HERO_KEYS.map((k) => [k, [KEY_BY_ID[k].x, KEY_BY_ID[k].z]]));
  document.title = JSON.stringify(out);
  return true;
});
