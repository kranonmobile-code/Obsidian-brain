// The grade per moment: exposure, haze, vignette. Pure functions of t; values jump only where the film cuts.
import { shotAt, cityness, roomness } from '../timeline.js';
import { track, lerp } from '../util.js';

// [t, value] keys inside each shot
const E = {
  S1: [[0, 1.0]], S2: [[2.2, 0.95]], S3: [[4.7, 1.15], [5.6, 1.6], [7.2, 1.45]], S4: [[7.2, 0.95]], S5: [[8.8, 1.05]], S6: [[14, 1.05]], S7: [[16.0, 1.3], [20.2, 1.3], [20.7, 1.1]],
  S8: [[20.7, 1.1], [21.6, 1.05], [23.4, 1.2]], S9: [[24.5, 1.2]], S10: [[27, 1.2]],
};
const H = { // haze density factor
  S1: [[0, 1]], S2: [[2.2, 0.9]], S3: [[4.7, 0.9]], S4: [[7.2, 1]], S5: [[8.8, 1]], S6: [[14, 1]], S7: [[16.0, 1]], S8: [[20.7, 1], [21.0, 1], [21.7, 0.4]], S9: [[24.5, 0.4], [26.2, 1]], S10: [[27, 1]],
};
export function gradeAt(t) {
  const id = shotAt(t).id, room = roomness(t), city = cityness(t);
  return { id, room, city, exposure: track(E[id], t), haze: track(H[id], t), vignette: lerp(0.36, 0.46, room) };
}
