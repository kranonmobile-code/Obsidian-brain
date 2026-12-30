// Single source of truth: scale, palette, keyboard layout, fixed places.
// 1 unit = 1.9 mm in the real (desk) world. Y up, X right/east, Z towards the desk chair/south.
import * as THREE from 'three';

export const FPS = 30;
export const DURATION = 30;
export const FRAMES = 900;
export const W = 1080;
export const H = 1920;

export const PAL = {
  black: '#0A0A0B',
  graphite: '#1B1D1F',
  silver: '#C7CCD1',
  coolWhite: '#F4F6F7',
  scarlet: '#C1121F',
  ruby: '#8A0F1A',
  oxblood: '#4A0E12',
  ivory: '#F1EDE4',
  // golden hour additions
  sun: '#FFB45E',
  amber: '#E8893A',
  skyTop: '#3A2A3F',
  skyMid: '#B4553A',
  skyLow: '#FFC27A',
  haze: '#E9A062',
};

// Direction TOWARDS the sun: 16 degrees north of west, 9.5 degrees above the horizon.
// Cameras looking west (S1, S2, S4, S7) are backlit; cameras looking east (S5, S6) are front lit.
export const SUN_DIR = new THREE.Vector3(-0.945, 0.165, -0.28).normalize();

// ---------------------------------------------------------------- keyboard = city
export const U = 10; // key pitch
export const KEY = {
  // cityness 1 = skyscrapers, cityness 0 = keycaps
  city: { base: 6.6, top: 5.2, h: 14, travel: 6 },
  board: { base: 8.7, top: 6.9, h: 5.6, travel: 2.2 },
};
export const ROW_Z = [-20, -10, 0, 10, 20];

const row = (r, startU, specs) => {
  const out = [];
  let u = startU;
  for (const s of specs) {
    const [id, label, wU = 1] = Array.isArray(s) ? s : [s, s];
    out.push({ id, label, x: (u + wU / 2 - 7.5) * U, z: ROW_Z[r], wU, dU: 1, row: r });
    u += wU;
  }
  return out;
};

// ISO board, QWERTY. V E R Y sit on the same spots on AZERTY.
export const KEYS = [
  ...row(0, 0, [['tick', '`'], '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ['minus', '-'], ['equal', '='], ['back', '', 2]]),
  ...row(1, 0, [['tab', '', 1.5], 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', ['lbr', '['], ['rbr', ']']]),
  ...row(2, 0, [['caps', '', 1.75], 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ['semi', ';'], ['quote', "'"], ['hash', '#']]),
  ...row(3, 0, [['lshift', '', 1.25], ['lt', '<'], 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ['comma', ','], ['dot', '.'], ['slash', '/'], ['rshift', '', 2.75]]),
  ...row(4, 0, [['lctrl', '', 1.25], ['lwin', '', 1.25], ['lalt', '', 1.25], ['space', '', 6.25], ['ralt', '', 1.25], ['rwin', '', 1.25], ['menu', '', 1.25], ['rctrl', '', 1.25]]),
  // ISO Enter: L-shape over rows 1 and 2. x/z is the centre of the shape's bounding box.
  { id: 'ENTER', label: '', x: 67.5, z: -5, wU: 1.5, dU: 2, row: 1, iso: true },
];
export const KEY_BY_ID = Object.fromEntries(KEYS.map((k) => [k.id, k]));
export const HERO_KEYS = ['V', 'E', 'Y', 'R', 'ENTER'];
// Skyline: in city mode heights vary around KEY.city.h, hero towers are exactly KEY.city.h
const LOW = { B: -6.5, N: -6, M: -3, space: -5, C: -2.5, T: -3.5, F: -3, D: -2.5, W: -2, G: -3.5, hash: -4, quote: -3, rbr: -4, rshift: -4.5, back: -3, slash: -4 };
export const cityHeight = (id) => {
  if (HERO_KEYS.includes(id)) return KEY.city.h;
  if (id in LOW) return KEY.city.h + LOW[id];
  const i = KEYS.findIndex((k) => k.id === id);
  const s = Math.sin(i * 91.7 + 3.1) * 4375.85;
  return KEY.city.h - 3.5 + (s - Math.floor(s)) * 6;
};

// Board slab (the "island"). Streets are at y = 0, the desk ("the sea") at y = DESK_Y.
export const BOARD = { w: 158, d: 58, y: 0, thick: 3 };
export const DESK_Y = -3;

// ---------------------------------------------------------------- the wall = the monitor
export const SCREEN = {
  w: 190, h: 150, // visible panel
  x: 0, y0: 22, z: -62, // bottom edge height, front face depth
  bezel: 4,
};
// Graffiti (1280x640) on the panel, in panel coordinates (origin = panel centre, y up)
export const GRAFFITI = { w: 172, h: 86, cx: 0, cy: 26 };
// Search field on the panel
export const SEARCH = { w: 172, h: 23, cx: 0, cy: -31 };
export const URL_TEXT = 'veyrjewelry.com';

// ---------------------------------------------------------------- landmarks = desk objects
// `big` = scale factor in city mode (cheated back to 1 during the pull-back).
export const PLACES = {
  shelf: { x: 0, z: -52, w: 214, d: 46, top: 14 }, // monitor riser, front edge at z = -29
  mug: { x: 37, z: -41.5, r: 15, h: 34 }, // mug on the shelf, close to the front edge, emblem facing south
  cuff: { x: -66, z: -46, zDesk: -54, r: 17, big: 2.2 }, // SLOT A on the shelf, upright C-shape, opening down
  pylonA: { x: -150, z: -26, h: 74 }, // SLOT B: chain hangs between two paint markers
  pylonB: { x: -96, z: 14, h: 74 },
  mouse: { x: 112, z: 14 },
  ringRoll: { y: 14, z: -35 }, // SLOT C rolls along the shelf on this line in S10
};
// The megaswarm forms the official emblem here (centre, width), just in front of the dark page on the monitor:
// above the search field, where the graffiti will be
export const EMBLEM_AIR = { x: 0, y: 125, z: -44, w: 90 };
