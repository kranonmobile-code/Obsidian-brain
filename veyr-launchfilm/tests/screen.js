// Flat view of the monitor picture. t: 0 = hole, 1 = field "veyr", 2 = complete
import { loadAssets } from '../src/assets.js';
import { createScreen } from '../src/world/screen.js';
const canvas = document.querySelector('canvas');
window.__ready = loadAssets().then((assets) => {
  const s = createScreen({ assets });
  const g = canvas.getContext('2d');
  window.__film = {
    resize: (w, h) => { canvas.width = w; canvas.height = h; },
    renderTime: (t) => {
      if (t === 3) { g.fillStyle = '#888'; g.fillRect(0, 0, canvas.width, canvas.height); g.drawImage(s.art.panther, 0, 0, canvas.width, canvas.width / 2); g.drawImage(s.disp.image, 0, canvas.width / 2, canvas.width, canvas.width * 0.41); return; }
      s.draw({ missing: t < 2, field: t === 0 ? 0 : 1, text: t < 2 ? 'veyr' : 'veyrjewelry.com', splash: 0 });
      g.drawImage(s.tex.image, 0, 0, canvas.width, canvas.height);
    },
  };
  return true;
});
