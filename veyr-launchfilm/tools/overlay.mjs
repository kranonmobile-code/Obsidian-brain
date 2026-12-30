// Slots version: burns timecode, shot name and jewel markers into the finished film.
// node tools/overlay.mjs in.mp4 out.mp4 [crf]
import { readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { bundle } from './build.mjs';
import { open } from './browser.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [src, dst, crf = '26'] = process.argv.slice(2), dir = resolve(ROOT, 'out/overlay');
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const { browser, page } = await open(await bundle('src/overlay.js', 'out/overlay/page.html'));
const data = JSON.parse(readFileSync(resolve(ROOT, 'out/slots.json'), 'utf8'));
await page.evaluate((d) => window.__init(d), data);
for (let f = 0; f < 900; f++) writeFileSync(`${dir}/${String(f).padStart(4, '0')}.png`, Buffer.from((await page.evaluate((f) => window.__draw(f), f)).split(',')[1], 'base64'));
await browser.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-framerate', '30', '-i', `${dir}/%04d.png`, '-filter_complex', '[0:v][1:v]overlay=format=auto,format=yuv420p', '-c:v', 'libx264', '-crf', crf, '-preset', 'slow', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'copy', '-movflags', '+faststart', dst], { stdio: 'inherit' });
rmSync(dir, { recursive: true, force: true });
console.log(dst);
