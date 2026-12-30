// Light of the film in scene-linear HDR. 1.0 is a bright, not yet white surface.
import * as THREE from 'three';
const v = (r, g, b) => new THREE.Vector3(r, g, b);

export const LIGHT = {
  sun: v(1.0, 0.475, 0.155), // colour of direct sun
  sunE: 16.5, // directional light intensity
  disc: v(62, 40, 16), // sun disc
  // haze with the sun in it, by direction: towards the sun, 90 degrees off, away from it, extra glow close to the sun
  hazeW: v(1.70, 0.63, 0.185),
  hazeS: v(0.56, 0.225, 0.165),
  hazeE: v(0.215, 0.128, 0.170),
  glow: v(3.8, 1.95, 0.60),
  // haze that lies in shadow: plum, not brown
  shadeW: v(0.225, 0.098, 0.098),
  shadeE: v(0.088, 0.056, 0.082),
};
// Sky layers by elevation: [west, side, east]. The east has the pink arch above the blue shadow of the earth.
export const SKY = {
  e7: [v(1.36, 0.505, 0.135), v(0.60, 0.215, 0.150), v(0.36, 0.165, 0.185)],
  e20: [v(0.74, 0.235, 0.115), v(0.36, 0.125, 0.125), v(0.225, 0.110, 0.165)],
  e42: [v(0.215, 0.082, 0.100), v(0.130, 0.062, 0.102), v(0.088, 0.055, 0.108)],
  top: v(0.044, 0.030, 0.068),
};
