// E9d: a 16-frame strip of the neon over 3 s (real time, 190 ms apart), cropped round the first light's path, with the time of each frame.
//   BASE=http://localhost:4321 node scripts/lab/e9strip.mjs [--out out/e9c] [--w 1440] [--h 900] [--scroll 0]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = a.out ?? 'out/e9c'; mkdirSync(out, { recursive: true });
const W = Number(a.w ?? 1440), H = Number(a.h ?? 900);
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4321';
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: W, height: H }, colorScheme: 'dark' });
await pg.goto(`${base}/lab/backdrop?v=d`, { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
if (W >= 768) await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
await pg.evaluate((y) => scrollTo(0, y), Number(a.scroll ?? 0));
// wait until a few lights are on screen, then crop round all of them (each `.bd-r` is one straight run of a light)
await pg.waitForFunction(() => document.querySelectorAll('.bd-r').length >= 8, null, { timeout: 30000 });
const box = await pg.evaluate(() => {
  const q = [...document.querySelectorAll('.bd-r')].map((e) => e.getBoundingClientRect());
  const x0 = Math.min(...q.map((r) => r.left)) - 60, y0 = Math.min(...q.map((r) => r.top)) - 60, x1 = Math.max(...q.map((r) => r.right)) + 60, y1 = Math.max(...q.map((r) => r.bottom)) + 60;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, runs: q.length };
});
const clip = { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.min(W - Math.max(0, box.x), box.w), height: Math.min(H - Math.max(0, box.y), box.h) };
const t0 = Date.now(), frames = [];
for (let i = 0; i < 16; i++) {
  const due = t0 + i * 190; const wait = due - Date.now(); if (wait > 0) await pg.waitForTimeout(wait);
  frames.push({ t: Date.now() - t0, png: (await pg.screenshot({ clip })).toString('base64') });
}
const sheet = await b.newPage({ viewport: { width: 1920, height: 400 } });
const cw = Math.round(1920 / 4), s = cw / clip.width, chh = Math.round(clip.height * s);
await sheet.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(4,${cw}px);font:12px monospace;color:#9cf">${frames.map((f, i) => `<figure style="margin:0;position:relative"><img style="width:${cw}px;display:block" src="data:image/png;base64,${f.png}"><figcaption style="position:absolute;left:4px;top:2px">${i + 1}  ${(f.t / 1000).toFixed(2)} s</figcaption></figure>`).join('')}</body>`);
await sheet.screenshot({ path: `${out}/neon-strip.png`, fullPage: true });
console.log(`${out}/neon-strip.png`, JSON.stringify({ path: box, clip, frameTimes: frames.map((f) => f.t) }));
await b.close();
