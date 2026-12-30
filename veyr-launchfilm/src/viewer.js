// Interactive version of the film: scrub, free camera, layers, blockout mode, jewel markers.
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createFilm } from './film.js';
import { SHOTS, shotAt } from './timeline.js';
import { FPS, FRAMES, DURATION } from './config.js';
import { cameraAt } from './director.js';
import slots from '../out/slots.json';
import audioUrl from '../out/enter-audio.m4a';

const $ = (id) => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const NL = {
  S1: 'Een reuzenpoot landt op een wolkenkrabber. De toren zakt weg als een toets. Eén vlinder gaat op zijn teen zitten.', S2: 'Hij wordt zichtbaar, tegen de zon in. De cursor tikt, hij kijkt om.', S3: 'Duik de natte straat in, onder zijn buik door. De E.',
  S4: 'Jij bent de prooi. Zijn kont wiebelt.', S5: 'Hij landt op de Y en gaat erop liggen. De vlinder vindt zijn neus.', S6: 'Ah… ah… nies. Zijn kop bonkt op de R.', S7: 'ENTER. Hij twijfelt, trekt terug en wandelt weg. Zijn staart niet.',
  S8: 'Hij kijkt om, en vlucht. De stad blijkt een toetsenbord. Het embleem.', S9: 'De URL is compleet. Hij kijkt je aan en duwt toch.', S10: 'Hij was het niet. Zijn ring wel.',
};
const film = await createFilm($('film'));
window.__film = film;
const audio = new Audio(audioUrl); audio.preload = 'auto';
let t = 0, playing = false, last = 0, dirty = true, free = false, height = 960;

const size = () => { const h = height, w = Math.round((h * 9) / 16); film.resize(w, h); Object.assign($('marks'), { width: w, height: h }); dirty = true; };
const go = (x) => { t = Math.min(DURATION - 1 / FPS, Math.max(0, x)); if (playing) audio.currentTime = t; dirty = true; };
const play = (on) => { playing = on; $('play').textContent = on ? '❚❚' : '▶'; if (on) { if (t >= DURATION - 2 / FPS) t = 0; audio.currentTime = t; audio.play().catch(() => {}); last = performance.now(); } else audio.pause(); };

// timeline: shots on top, jewel slots under it
for (const s of SHOTS) {
  const part = el('div', { textContent: s.name }); part.style.flex = String(s.end - s.start); part.dataset.id = s.id; part.dataset.n = s.id.slice(1); $('segs').append(part);
  const b = el('button', { type: 'button', onclick: () => go(s.start) }, el('span', { textContent: s.start.toFixed(1).replace('.', ',') }), el('span', { textContent: s.name })); b.dataset.id = s.id; $('shots').append(b);
}
for (const s of slots.slots) {
  const r = el('div', { title: s.label }); for (const [a, b] of s.spans) { const x = el('b'); x.style.left = (a / DURATION) * 100 + '%'; x.style.width = ((b - a) / DURATION) * 100 + '%'; r.append(x); }
  r.append(el('span', { textContent: `${s.id} ${s.label}` })); $('slots').append(r);
}
const check = (host, label, on, fn) => { const i = el('input', { type: 'checkbox', checked: on, onchange: () => { fn(i.checked); dirty = true; } }); $(host).append(el('label', {}, i, label)); };
const P = film.parts, hidden = new Set();
for (const [k, label] of [['city', 'Stad en toetsen'], ['desk', 'Bureau en kamer'], ['panther', 'Panter'], ['swarm', 'Zwerm en deeltjes']]) check('layers', label, true, (v) => (v ? hidden.delete(k) : hidden.add(k)));
let marks = true; check('layers', 'Juweelmarkers', true, (v) => (marks = v));
const S = film.look.settings || {};
for (const [k, label, on] of [['clay', 'Kleimodus', false], ['haze', 'Mist en lichtbundels', true], ['reflections', 'Reflecties', true], ['bloom', 'Gloed', true], ['grain', 'Korrel', true]]) check('looks', label, on, (v) => (S[k] = v));
let sharp = false; check('looks', 'Motion blur (trager)', false, (v) => (sharp = v));

const orbit = new OrbitControls(film.camera, $('film')); orbit.enabled = false; orbit.addEventListener('change', () => {
  const p = film.camera.position; if (p.y < 1.5) { p.y = 1.5; film.camera.lookAt(orbit.target); } // never under the streets
  dirty = true;
});
const setFree = (v) => { free = v; $('free').checked = v; $('stage').classList.toggle('free', v); film.setFreeCamera(v); orbit.enabled = v; if (v) { orbit.target.set(...cameraAt(t).l); orbit.update(); } dirty = true; };
$('free').onchange = (e) => setFree(e.target.checked); $('reset').onclick = () => setFree(false);
$('play').onclick = () => play(!playing); $('scrub').oninput = (e) => go(+e.target.value / FPS);
$('res').oninput = (e) => { height = +e.target.value; $('resv').textContent = height + ' px'; size(); };
$('png').onclick = () => { draw(4); $('film').toBlob((b) => { const a = el('a', { href: URL.createObjectURL(b), download: `enter-${String(Math.round(t * FPS)).padStart(3, '0')}.png` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }); };
addEventListener('keydown', (e) => {
  if (e.target.matches?.('input[type=range]') && e.key.startsWith('Arrow')) return;
  if (e.key === ' ') { e.preventDefault(); play(!playing); } else if (e.key === 'ArrowRight') go(t + 1 / FPS); else if (e.key === 'ArrowLeft') go(t - 1 / FPS);
  else if (/^\d$/.test(e.key)) go(SHOTS[(+e.key + 9) % 10].start);
});

// jewel markers: boxes measured by tools/slots.mjs, only valid for the directed camera
function drawMarks() {
  const c = $('marks'), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); if (!marks || free) return;
  const f = Math.round(t * FPS), k = c.width / 1080; g.lineWidth = 3 * k; g.strokeStyle = '#F4F6F7'; g.fillStyle = '#F4F6F7'; g.font = `600 ${26 * k}px Archivo`;
  for (const s of slots.slots) { const b = s.boxes[f] || s.boxes[f - (f % (slots.step || 1))]; if (!b) continue; const [x, y, w, h] = b.map((v) => v * c.width); g.strokeRect(x, y, w, h); g.fillText(`${s.id} ${s.label}`, x, y - 10 * k); }
}
function draw(sub = 1) {
  film.renderTime(t, { sub, shutter: 0.5 });
  drawMarks();
  const s = shotAt(t), f = Math.round(t * FPS);
  $('scrub').value = f; $('time').textContent = `00:${String(Math.floor(f / FPS)).padStart(2, '0')}:${String(f % FPS).padStart(2, '0')}`; $('shotname').textContent = NL[s.id];
  for (const n of document.querySelectorAll('[data-id]')) { const on = n.dataset.id === s.id; n.classList.toggle('on', on); if (n.tagName === 'BUTTON') n.setAttribute('aria-current', on); }
}
// layers are switched after every update, so the film itself does not need to know
const upd = film.parts.swarm.update.bind(film.parts.swarm);
film.parts.swarm.update = (...a) => { upd(...a); for (const k of Object.keys(P)) if (hidden.has(k)) P[k].group.visible = false; else if (k !== 'swarm' && k !== 'panther') P[k].group.visible = true; };
$('resv').textContent = height + ' px'; size(); $('load').remove();
let slow = 0;
const loop = (now) => {
  if (playing) { const dt = (now - last) / 1000; last = now; t = audio.paused ? t + dt : audio.currentTime; if (t >= DURATION - 1 / FPS) { t = 0; audio.currentTime = 0; audio.play().catch(() => {}); } dirty = true; slow = dt > 0.08 ? slow + 1 : Math.max(0, slow - 1); if (slow > 12 && height > 480) { height -= 160; $('res').value = height; $('resv').textContent = height + ' px'; size(); slow = 0; } }
  if (dirty) { dirty = false; draw(sharp ? 6 : 1); }
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
window.__viewer = { go, play, setFree };
