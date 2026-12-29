// Everything is inlined by esbuild as data URLs, so the film runs from a single file without network.
import graffitiUrl from '../assets/graffiti-veyr-jewelry.jpg';
import emblemUrl from '../assets/emblem.png';
import black from '@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2';
import semi from '@fontsource/archivo/files/archivo-latin-600-normal.woff2';

const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const font = async (name, src, weight) => { const f = new FontFace(name, `url(${src})`, { weight }); await f.load(); document.fonts.add(f); };
export async function loadAssets() {
  const [graffiti, emblem] = await Promise.all([img(graffitiUrl), img(emblemUrl), font('Archivo Black', black, '400'), font('Archivo', semi, '600')]);
  return { graffiti, emblem };
}
