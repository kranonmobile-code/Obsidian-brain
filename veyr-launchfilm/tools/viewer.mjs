// Builds the interactive scene as one offline HTML file. node tools/viewer.mjs [out.html]
import { readFileSync, statSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { bundle } from './build.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), at = (f) => resolve(ROOT, f);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', at('out/enter-audio.wav'), '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', at('out/enter-audio.m4a')]);
const html = readFileSync(at('src/viewer.html'), 'utf8').replace('/*CSS*/', () => readFileSync(at('src/viewer.css'), 'utf8'));
const file = await bundle('src/viewer.js', process.argv[2] || 'out/enter-scene.html', { minify: true, html });
console.log(file, (statSync(file).size / 1e6).toFixed(1) + ' MB');
