// Contact sheet of rendered frames: node tools/sheet.mjs --frames out/draft --from 0 --to 150 --step 3 --cols 14 --w 140 --out out/sheet.png
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const a = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map((s) => { const [k, ...v] = s.trim().split(' '); return [k, v.join(' ') || true]; }));
const dir = resolve(ROOT, a.frames || 'out/draft'), args = [];
const list = a.list ? String(a.list).split(',').map(Number) : (() => { const l = []; for (let f = +(a.from || 0); f < +(a.to || 900); f += +(a.step || 3)) l.push(f); return l; })();
for (const f of list) { const p = `${dir}/${String(f).padStart(4, '0')}.png`; if (existsSync(p)) args.push('-label', `${f}  ${(f / 30).toFixed(2)}`, p); }
execFileSync('montage', [...args, '-tile', `${a.cols || 14}x`, '-geometry', `${a.w || 140}x+3+3`, '-background', '#111', '-fill', '#ddd', '-pointsize', '11', resolve(ROOT, a.out || 'out/sheet.png')]);
