// Page entry. window.__film is what tools/*.mjs talk to.
import { createFilm } from './film.js';
const canvas = document.querySelector('canvas');
window.__ready = createFilm(canvas).then((film) => { window.__film = film; return true; });
