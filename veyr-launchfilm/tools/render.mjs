// Renders the film: frames, then a video with sound. Can be stopped and started again: finished frames are skipped.
// node tools/render.mjs [--w 1080 --h 1920] [--from 0 --to 900] [--step 1] [--sub auto|N] [--min 6 --max 16] [--scale 1]
//                       [--jobs 3] [--frames out/frames] [--out out/enter.mp4] [--crf 18] [--preset slow] [--plan 1] [--minutes 110]
import { open } from './browser.mjs';
import { bundle } from './build.mjs';
import { mkdirSync, writeFileSync, renameSync, existsSync, readdirSync, copyFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const a = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map((s) => { const [k, ...v] = s.trim().split(' '); return [k, v.join(' ') || true]; }));
const w = +(a.w || 1080), h = +(a.h || 1920), from = +(a.from || 0), to = +(a.to || 900), step = +(a.step || 1), jobs = +(a.jobs || 3), scale = +(a.scale || 1);
const dir = resolve(ROOT, a.frames || 'out/frames'), sub = a.sub && a.sub !== 'auto' ? +a.sub : 'auto', min = +(a.min || 6), max = +(a.max || 16);
const name = (f) => `${dir}/${String(f).padStart(4, '0')}.png`;
mkdirSync(dir, { recursive: true });

// the page is copied next to the frames, so a later change in the code cannot slip into a render that is half done
const page = `${dir}/page.html`;
if (!existsSync(page) || a.fresh) copyFileSync(await bundle('src/main.js', 'out/render-page.html'), page);

const todo = []; for (let f = from; f < to; f += step) if (!existsSync(name(f))) todo.push(f);
const total = todo.length, t0 = Date.now(), deadline = a.minutes ? t0 + a.minutes * 60e3 : Infinity;

if (a.plan) {
  const { browser, page: p } = await open(page);
  const n = await p.evaluate(([list, h, min, max]) => list.map((f) => window.__film.look.autoSub(f / 30, h, { min, max })), [todo, h, min, max]);
  await browser.close();
  const sum = n.reduce((x, y) => x + y, 0), hist = {}; for (const x of n) hist[x] = (hist[x] || 0) + 1;
  console.log(`${total} frames, ${sum} sub-frames, ${(sum / total).toFixed(1)} per frame`, JSON.stringify(hist));
  process.exit(0);
}

let done = 0, subs = 0;
async function worker() {
  let s = null, since = 0;
  while (todo.length && Date.now() < deadline) {
    if (!s) { s = await open(page); await s.page.evaluate(([w, h]) => window.__film.resize(w, h), [w, h]); since = 0; }
    const f = todo.shift();
    try {
      const [data, n] = await s.page.evaluate(([f, q]) => {
        const film = window.__film; if (q.sub === 'auto') q.sub = film.look.autoSub(f / 30, q.h, { min: q.min, max: q.max });
        film.renderIndex(f, q); return [document.querySelector('canvas').toDataURL('image/png'), q.sub];
      }, [f, { sub, min, max, scale, h }]);
      writeFileSync(name(f) + '.tmp', Buffer.from(data.split(',')[1], 'base64')); renameSync(name(f) + '.tmp', name(f));
      done++; subs += n; since++;
      if (done % 30 === 0 || done === total) { const s1 = (Date.now() - t0) / 1000; console.log(`${done}/${total}  ${(s1 / done).toFixed(2)} s/frame  ${(s1 / subs).toFixed(2)} s/sub  still ${((s1 / done) * (total - done) / 60).toFixed(0)} min`); }
    } catch (e) { console.log('frame', f, 'failed, new browser:', e.message.slice(0, 200)); todo.unshift(f); await s.browser.close().catch(() => {}); s = null; }
    if (since >= 150 && s) { await s.browser.close(); s = null; } // a fresh browser now and then keeps memory flat
  }
  if (s) await s.browser.close();
}
await Promise.all(Array.from({ length: Math.min(jobs, total) }, worker));

const have = readdirSync(dir).filter((f) => /^\d{4}\.png$/.test(f)).length, want = Math.ceil((to - from) / step);
if (have < want) { console.log(`${have} of ${want} frames so far, start again to go on`); process.exit(0); }
if (a.out) {
  const out = resolve(ROOT, a.out), crf = String(a.crf || 18), fps = 30 / step;
  const list = `${dir}/list.txt`, files = []; for (let f = from; f < to; f += step) files.push(`file '${name(f)}'\nduration ${1 / fps}`);
  writeFileSync(list, files.join('\n') + '\n');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-r', String(fps), '-f', 'concat', '-safe', '0', '-i', list, '-ss', String(from / 30), '-t', String((to - from) / 30), '-i', `${ROOT}/out/enter-audio.wav`,
    '-map', '0:v', '-map', '1:a', '-r', String(fps), '-c:v', 'libx264', '-preset', a.preset || 'slow', '-crf', crf, '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-frames:v', String(files.length), out], { stdio: 'inherit' });
  console.log(out, execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,nb_frames,duration', '-show_entries', 'format=duration,size', '-of', 'compact', out]).toString());
}
