// The grade per moment: exposure, haze, vignette. Pure functions of t; values jump only where the film cuts.
import { shotAt, cityness, roomness } from '../timeline.js';
import { track, lerp } from '../util.js';

// [t, value] keys inside each shot
const E = {
  S1: [[0, 1.1]], S2: [[2.2, 0.95]], S3: [[4.7, 1.15], [5.3, 1.45], [5.75, 2.0], [6.3, 2.1], [6.9, 1.5], [7.2, 1.4]], S4: [[7.2, 1.3]], S5: [[8.8, 1.05]], S6: [[14, 1.05]], S7: [[16.0, 1.5], [18.49, 1.5], [18.5, 1.15], [20.2, 1.2], [20.7, 1.1]],
  S8: [[20.7, 1.1], [21.5, 1.25], [22.0, 1.5], [22.45, 1.2], [23.2, 1.2]], S9: [[24.5, 1.2]], S10: [[27.6, 1.2]],
};
const H = { // haze density factor
  S1: [[0, 1]], S2: [[2.2, 0.9]], S3: [[4.7, 0.9], [5.1, 0.8], [5.35, 0.45], [5.85, 0.45], [6.3, 0.9]], S4: [[7.2, 0.7]], S5: [[8.8, 1]], S6: [[14, 1]], S7: [[16.0, 1], [18.49, 1], [18.5, 0.5], [20.7, 0.6]], S8: [[20.7, 0.6], [21.2, 0.25], [21.6, 0.04], [22.7, 0.04], [23.6, 0.4]], S9: [[24.5, 0.4], [26.2, 1]], S10: [[27.6, 1]],
};
export function gradeAt(t) {
  const id = shotAt(t).id, room = roomness(t), city = cityness(t);
  return { id, room, city, exposure: track(E[id], t), haze: track(H[id], t), vignette: lerp(0.36, 0.46, room) };
}
