// E9d: the neon is off while the circle is on screen, and while the tab is hidden (08 §8), by real scrolling on the built page: live lights and running
// animations sampled every 250 ms in the hero (control, 20 s), at G5 / G7 / G14 (14 s each), after the circle (20 s), with the tab hidden (12 s); and at 390 idle (20 s, ≤ 2).
//   BASE=http://localhost:4322 node scripts/lab/e9dpinned.mjs
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4322';
const b = await chromium.launch({ channel: 'chrome' });
async function run(w, h, fn) { const pg = await b.newPage({ viewport: { width: w, height: h }, colorScheme: 'dark' });
  await pg.goto(`${base}/lab/backdrop?v=d`, { waitUntil: 'networkidle' }); if (w >= 768) await pg.waitForFunction(() => document.documentElement.dataset.ready === '1'); await fn(pg); await pg.close(); }
const count = (pg) => pg.evaluate(() => ({ lights: [...document.querySelectorAll('.bd-r:not(.x)')].length, dom: document.querySelectorAll('.bd-r').length,
  running: [...document.querySelectorAll('.bd-r')].flatMap((e) => e.getAnimations({ subtree: true })).filter((a) => a.playState === 'running').length,
  circle: (() => { const r = document.getElementById('circle'); if (!r) return false; const q = r.getBoundingClientRect(); return q.bottom > 0 && q.top < innerHeight; })() }));
async function sample(pg, ms) { let m = { lights: 0, dom: 0, running: 0 }, onCircle = false; for (let t = 0; t < ms; t += 250) { const c = await count(pg); m = { lights: Math.max(m.lights, c.lights), dom: Math.max(m.dom, c.dom), running: Math.max(m.running, c.running) }; onCircle ||= c.circle; await pg.waitForTimeout(250); } return { ...m, circleOnScreen: onCircle }; }
await run(1440, 900, async (pg) => {
  console.log('hero (control, 20 s)', JSON.stringify(await sample(pg, 20000)));
  const goP = (p) => pg.evaluate((p) => { const c = document.getElementById('circle'); const total = c.offsetHeight - innerHeight + 57; scrollTo(0, c.offsetTop - 57 + p * total); }, p);
  for (const [n, p] of [['G5', 0.311], ['G7', 0.42], ['G14', 0.70]]) { await goP(p); await pg.waitForTimeout(600); console.log(n, 'p', p, JSON.stringify(await sample(pg, 14000))); }
  await pg.evaluate(() => scrollTo(0, document.getElementById('install').getBoundingClientRect().top + scrollY - 300));
  console.log('after the circle (20 s)', JSON.stringify(await sample(pg, 20000)));
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(300);
  console.log('tab hidden (12 s)', JSON.stringify(await sample(pg, 12000)));
});
await run(390, 844, async (pg) => console.log('390 idle (20 s)', JSON.stringify(await sample(pg, 20000))));
await b.close();
