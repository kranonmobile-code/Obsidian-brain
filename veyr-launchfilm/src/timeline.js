// The film as data. Everything on screen is a pure function of t (seconds).
import { KEYS, KEY, KEY_BY_ID, cityHeight } from './config.js';
import { clamp, inv, lerp, smooth, ss, ease, spring, track } from './util.js';

export const SHOTS = [
  { id: 'S1', name: 'THOCK', start: 0.0, end: 2.2 },
  { id: 'S2', name: 'HIM', start: 2.2, end: 4.7 },
  { id: 'S3', name: 'UNDER', start: 4.7, end: 7.2 },
  { id: 'S4', name: 'WIGGLE', start: 7.2, end: 8.8 },
  { id: 'S5', name: 'YYYYY', start: 8.8, end: 14.0 },
  { id: 'S6', name: 'SNEEZE', start: 14.0, end: 16.0 },
  { id: 'S7', name: 'ENTER', start: 16.0, end: 20.7 },
  { id: 'S8', name: 'REVEAL', start: 20.7, end: 24.5 },
  { id: 'S9', name: 'MUG', start: 24.5, end: 27.6 },
  { id: 'S10', name: 'HOME', start: 27.6, end: 30.0 },
];
export const shotAt = (t) => SHOTS.find((s) => t < s.end) || SHOTS[SHOTS.length - 1];
export const shotIndex = (t) => SHOTS.indexOf(shotAt(t));
// Shots that run on without a cut are one take: same camera drift, same traffic
export const takeOf = (id) => ({ S6: 'S5', S8: 'S7', S9: 'S7', S10: 'S7' })[id] || id;

// Key strikes: down = first contact, up = release starts
export const PRESS = {
  V: { down: 0.47, up: 1.6, amp: 1.0 },
  E: { down: 5.6, up: 6.9, amp: 1.0 },
  Y: { down: 9.3, up: 16.05, amp: 1.5 },
  R: { down: 15.05, up: 15.75, amp: 0.8 },
  ENTER: { down: 20.2, up: 99, amp: 2.2 },
};

export const EV = {
  toe: [1.2, 1.55], // one butterfly sits on his toe (the one that will find his nose later on)
  headTilt: [3.47, 4.66], // from the first blink he answers with his head to the last
  wiggle: [7.55, 8.5],
  leap: [8.8, 9.3],
  lieDown: [9.55, 10.3],
  yRepeat: [9.9, 13.6], // extra Y's keep coming
  noseLanding: 12.5,
  crossEyed: [12.7, 14.1],
  ah1: 14.1,
  ah2: 14.5,
  sneeze: 14.95,
  hover: [16.3, 18.3], // paw above ENTER
  pawSteps: [17.25, 17.65, 18.0], // three times a little closer
  stare: [16.95, 18.25], // eyes into the lens
  turnAway: [18.25, 19.15],
  cut7: 18.5, // from his face to the wide view, on the move
  tailMiss: 19.5, // sweeps over the emblem, just misses
  tailDrop: 20.2,
  swarmErupt: 20.55, // megaswarm leaves the windows
  pullBack: [20.9, 23.9],
  morph: [21.7, 22.9], // cityness 1 -> 0
  pageOff: [22.7, 23.02], // the page goes dark, like a site that is loading
  emblemForm: [22.6, 23.2], // megaswarm condenses into the VEYR emblem on the dark page
  emblemHold: 23.7, // ... then rains down, left to right, into the search field
  urlFill: [24.15, 25.0], // "jewelry.com" completes
  pageOn: [25.0, 25.2], // loaded: the lights come on
  glare: [25.42, 27.24], // eyes into the lens, the whole time he pushes
  nudges: [[25.75, 26.0], [26.3, 26.55], [26.9, 27.2]], // three times a little further
  jump: [27.7, 28.24], // leaves the scene of the crime: straight up, into his own outline
  ringTap: 29.18, // the ring he lost on the way rolls against the mug
  tip: 29.2, // and over it goes
};
// 1 = the page on the monitor is dark
export const pageDark = (t) => ss(...EV.pageOff, t) * (1 - ss(...EV.pageOn, t));

// How hot the emblem on ENTER glows: the closer paw or tail gets, the brighter. Lights his face from below.
const HEAT = [[15.9, 0.3], [16.5, 0.5], [17.25, 0.5], [17.42, 0.8], [17.65, 0.75], [17.82, 1.1], [18.0, 1.05], [18.14, 1.5], [18.24, 1.55], [18.45, 0.3], [19.28, 0.3], [19.5, 1.4], [19.72, 0.3], [20.08, 0.3], [20.2, 1.7], [20.9, 0.8], [23, 0.6]];
export const emblemHeat = (t) => track(HEAT, t);

// 1 = city, 0 = keyboard on a desk
export const cityness = (t) => 1 - ss(EV.morph[0], EV.morph[1], t);
// 0 = open golden sky, 1 = room with a window
export const roomness = (t) => ss(22.0, 23.4, t);

// Blocks that sag under his belly while he lies on Y (they do not type)
const BELLY = { U: 0.95, I: 0.9, H: 0.8, J: 0.85, T: 0.35, 6: 0.5, 7: 0.7, 8: 0.6 };
const belly = (id, t) => (id in BELLY ? BELLY[id] * ss(9.42, 10.2, t) * (1 - ss(15.98, 16.3, t)) : 0);

// ---- key travel, 0 = up, 1 = fully down (may overshoot a little)
export function press(id, t) {
  const p = PRESS[id];
  if (!p || t < p.down) return Math.max(belly(id, t), shockPress(id, t));
  const d = t - p.down;
  if (t < p.up) return clamp(d / 0.07) * (1 + 0.1 * Math.exp(-9 * d) * Math.cos(38 * d)) + (id === 'Y' ? purr(t) * 0.012 : 0);
  return Math.max(-0.12, 1 - spring(t - p.up, 3.2, 9)) + shockPress(id, t);
}
// Purring shakes the block he lies on (S5)
export const purr = (t) => ss(10.4, 11.0, t) * (1 - ss(13.7, 14.0, t)) * Math.sin(t * 2 * Math.PI * 13);

// ENTER's ring wave pushes every other key down once, outwards from ENTER
export const SHOCK_SPEED = 150; // units per second
function shockPress(id, t) {
  const k = KEY_BY_ID[id], e = KEY_BY_ID.ENTER;
  if (!k || id === 'ENTER') return 0;
  const d = Math.hypot(k.x - e.x, k.z - e.z);
  const local = t - (PRESS.ENTER.down + 0.08 + d / SHOCK_SPEED);
  if (local < 0 || local > 1.2) return 0;
  return Math.sin(clamp(local / 0.3) * Math.PI) * 0.75 * (local < 0.3 ? 1 : 0);
}

// Ripple sources on the streets: ring waves
export const SHOCKS = Object.entries(PRESS).map(([id, p]) => ({
  id, x: KEY_BY_ID[id].x, z: KEY_BY_ID[id].z, t0: p.down, amp: p.amp,
  speed: id === 'ENTER' ? SHOCK_SPEED : 46,
}));
// Height of the travelling ring at distance d, JS twin of the GLSL in world/ and look/
export function rippleHeight(x, z, t) {
  let h = 0;
  for (const s of SHOCKS) {
    const a = t - s.t0;
    if (a <= 0 || a > 3.2) continue;
    const d = Math.hypot(x - s.x, z - s.z), front = a * s.speed;
    const w = 3.2 + a * 2.0;
    const q = (d - front) / w;
    h += s.amp * 1.5 * Math.exp(-q * q) * Math.cos(q * 2.4) * Math.exp(-a * 1.5) * clamp(d / 5);
  }
  return h;
}

// Key geometry state for a key at time t
export function keyState(id, t) {
  const c = cityness(t), k = KEY_BY_ID[id];
  const base = lerp(KEY.board.base, KEY.city.base, c), top = lerp(KEY.board.top, KEY.city.top, c);
  const h = lerp(KEY.board.h, cityHeight(id), c), travel = lerp(KEY.board.travel, KEY.city.travel, c);
  const p = press(id, t) || 0;
  // neighbours bounce when a wave passes
  const bounce = id in PRESS && t >= PRESS[id].down && t < PRESS[id].up ? 0 : rippleHeight(k.x, k.z, t) * 0.5 * c;
  return { base, top, h, press: p, y: -p * travel + bounce, roof: h - p * travel + bounce, cityness: c };
}

// ---- typed text in the sky (S1-S7) and in the search field (S8-S10)
export const TYPED = [
  { ch: 'V', t0: PRESS.V.down, key: 'V' },
  { ch: 'E', t0: PRESS.E.down, key: 'E' },
  { ch: 'Y', t0: PRESS.Y.down, key: 'Y' },
  { ch: 'R', t0: PRESS.R.down, key: 'R' },
];
// Extra Y's: times at which each one starts, getting faster
export const EXTRA_Y = (() => {
  const out = [];
  let t = EV.yRepeat[0], gap = 0.34;
  while (t < EV.yRepeat[1]) { out.push(t); t += gap; gap = Math.max(0.075, gap * 0.87); }
  return out;
})();
export const extraYCount = (t) => EXTRA_Y.filter((x) => x <= t).length;
// Cursor blink: on/off, restarts after every strike
export function cursorOn(t) {
  let last = 0;
  for (const p of Object.values(PRESS)) if (t >= p.down) last = Math.max(last, p.down);
  const a = t - last;
  return a < 0.5 || Math.floor(a / 0.5) % 2 === 0;
}
// Characters visible in the search field
export function searchText(t) {
  const full = 'veyrjewelry.com';
  if (t < EV.urlFill[0]) return 'veyr';
  return full.slice(0, 4 + Math.round(inv(EV.urlFill[0], EV.urlFill[1], t) * 11));
}

// Camera shake from impacts: returns amplitude 0..1+
export function shakeAmp(t) {
  let a = 0;
  for (const p of Object.values(PRESS)) {
    const d = t - p.down;
    if (d >= 0) a += p.amp * Math.exp(-d * 5.5);
  }
  const s = t - EV.sneeze;
  if (s >= 0) a += 0.9 * Math.exp(-s * 5);
  return a;
}
export const ALL_KEY_IDS = KEYS.map((k) => k.id);
