// E9: a 12-frame strip of one rail signal and one join signal (08 §2 L2), and a count of the signals' animations at chosen places.
// The run is paused and stepped with the Web Animations API (currentTime), so the frames are exact: 12 steps over the 2.4 s run.
//   BASE=http://localhost:4321 node scripts/lab/e9signal.mjs [--out out/e9/signal]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = a.out ?? 'out/e9/signal'; mkdirSync(out, { recursive: true });
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4321';
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
await pg.goto(`${base}/lab/backdrop?v=c`, { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
// a part of the page with no window on the rails (a window hides the rail behind it); wait for the first rail run, then freeze it
await pg.evaluate(() => scrollTo(0, document.querySelector('#status').getBoundingClientRect().top + scrollY - 120));
await pg.waitForFunction(() => document.querySelector('.bd-trk.run'), null, { timeout: 15000 });
const info = await pg.evaluate(() => {
  const t = document.querySelector('.bd-trk.run'); const r = t.getBoundingClientRect();
  const an = t.getAnimations({ subtree: true });
  return { side: t.className, rect: [r.left, r.top, r.width, r.height], anims: an.map((x) => [x.animationName, x.playState, x.effect.getTiming().duration]) };
});
console.log(JSON.stringify(info));
const [x, y, , h] = info.rect;
const frames = [];
for (let k = 0; k < 12; k++) {
  const t = Math.round((k / 11) * 2400);
  await pg.evaluate((t) => { document.querySelector('.bd-trk.run').getAnimations({ subtree: true }).forEach((an) => { an.pause(); an.currentTime = t; }); }, t);
  await pg.waitForTimeout(60);
  const f = `${out}/rail-${String(k).padStart(2, '0')}.png`;
  await pg.screenshot({ path: f, clip: { x: Math.max(0, x - 40), y: Math.max(57, y), width: 80, height: Math.min(h, 900 - Math.max(57, y)) } });
  frames.push(f);
}
// join: scroll a join into view, wait for its run, step it the same way
await pg.evaluate(() => document.querySelectorAll('.bd-trk').forEach((t) => t.classList.remove('run')));
await pg.evaluate(() => scrollTo(0, document.querySelector('#real').getBoundingClientRect().top + scrollY - 500));
await pg.waitForSelector('.bd-j', { timeout: 8000 });
const jr = await pg.evaluate(() => { const j = document.querySelector('.bd-j'); const r = j.getBoundingClientRect(); return [r.left, r.top, r.width]; });
const jf = [];
for (let k = 0; k < 12; k++) {
  const t = Math.round((k / 11) * 2400);
  await pg.evaluate((t) => document.querySelector('.bd-j').getAnimations({ subtree: true }).forEach((an) => { an.pause(); an.currentTime = t; }), t);
  await pg.waitForTimeout(60);
  const f = `${out}/join-${String(k).padStart(2, '0')}.png`;
  await pg.screenshot({ path: f, clip: { x: Math.max(0, jr[0] - 60), y: jr[1] - 14, width: jr[2] + 120, height: 28 } });
  jf.push(f);
}
console.log(JSON.stringify({ rail: frames.length, join: jf.length, joinRect: jr }));
await b.close();
