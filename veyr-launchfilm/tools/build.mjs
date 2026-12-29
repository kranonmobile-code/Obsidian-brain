// Bundles an entry to one self-contained HTML file. usage: node tools/build.mjs [entry] [out.html]
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export async function bundle(entry = 'src/main.js', out = 'out/film.html', { minify = false, html } = {}) {
  const r = await build({
    entryPoints: [resolve(ROOT, entry)], bundle: true, write: false, format: html?.includes('type="module"') ? 'esm' : 'iife', target: 'es2022', minify,
    loader: { '.jpg': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl', '.m4a': 'dataurl', '.glsl': 'text', '.css': 'text' }, logLevel: 'warning', legalComments: 'none',
  });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const page = (html || '<!doctype html><html><head><meta charset="utf-8"><title>ENTER</title><style>html,body{margin:0;background:#000}canvas{display:block}</style></head><body><canvas></canvas><script>/*JS*/</script></body></html>').replace('/*JS*/', () => js);
  const file = resolve(ROOT, out);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page);
  return file;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(await bundle(process.argv[2], process.argv[3]));
