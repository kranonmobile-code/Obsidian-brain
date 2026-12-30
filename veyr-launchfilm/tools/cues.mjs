// Exports the timing of the film for tools/audio.py, so picture and sound can never drift apart.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHOTS, PRESS, EV, EXTRA_Y, cursorOn, emblemHeat, SHOCK_SPEED } from '../src/timeline.js';
import { KEYS, KEY_BY_ID, FPS, DURATION } from '../src/config.js';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cursor = [];
for (let f = 1; f < DURATION * FPS; f++) if (cursorOn(f / FPS) && !cursorOn((f - 1) / FPS)) cursor.push(f / FPS);
const e = KEY_BY_ID.ENTER;
const wave = KEYS.filter((k) => k.id !== 'ENTER').map((k) => ({ t: +(PRESS.ENTER.down + 0.08 + Math.hypot(k.x - e.x, k.z - e.z) / SHOCK_SPEED).toFixed(3), x: k.x })).sort((a, b) => a.t - b.t);
mkdirSync(resolve(ROOT, 'out'), { recursive: true });
writeFileSync(resolve(ROOT, 'out/cues.json'), JSON.stringify({ fps: FPS, duration: DURATION, shots: SHOTS, press: PRESS, ev: EV, extraY: EXTRA_Y, cursor, wave, heat0: 15.6, heat: Array.from({ length: 270 }, (_, i) => +emblemHeat(15.6 + i / 50).toFixed(3)) }, null, 1));
console.log('cursor', cursor.join(' '), '\nextraY', EXTRA_Y.map((x) => x.toFixed(2)).join(' '), '\nwave', wave[0].t, wave.at(-1).t);
