// E9: signals paused while the circle is pinned (08 §3, §4 rule 4): by real scrolling, count the backdrop's running animations at G7 and G14 (0 expected),
// and, as a control, in the hero (≥ 1 at some moment within 20 s) and after the circle (a join run). Also: with the tab hidden, 0.
//   BASE=http://localhost:4322 node scripts/lab/e9pinned.mjs
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4322';
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
await pg.goto(`${base}/lab/backdrop?v=c`, { waitUntil: 'networkidle' });
await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
const count = () => pg.evaluate(() => {
  const els = [...document.querySelectorAll('.bd-trk, .bd-j')];
  const running = els.flatMap((e) => e.getAnimations({ subtree: true })).filter((a) => a.playState === 'running');
  return { inDom: els.length, running: running.length, circleOnScreen: (() => { const r = document.getElementById('circle').getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })() };
});
// sample for `ms`, every 250 ms; returns the max running and the max in the DOM
async function sample(ms) { let r = 0, d = 0; for (let t = 0; t < ms; t += 250) { const c = await count(); r = Math.max(r, c.running); d = Math.max(d, c.inDom); await pg.waitForTimeout(250); } return { maxRunning: r, maxInDom: d }; }
console.log('hero (control, 20 s)', JSON.stringify(await sample(20000)));
const goP = (p) => pg.evaluate((p) => { const c = document.getElementById('circle'); const total = c.offsetHeight - innerHeight + 57; scrollTo(0, c.offsetTop - 57 + p * total); }, p);
for (const [n, p] of [['G7', 0.42], ['G14', 0.70]]) {
  await goP(p); await pg.waitForTimeout(600);
  const s = await sample(14000); // longer than one 7 – 11 s gap: a run would have started
  console.log(n, 'p', p, 'on screen', (await count()).circleOnScreen, JSON.stringify(s), 'rail tracks with .run:', await pg.evaluate(() => document.querySelectorAll('.bd-trk.run').length));
}
// after the circle: they come back
await pg.evaluate(() => scrollTo(0, document.getElementById('install').getBoundingClientRect().top + scrollY - 300));
console.log('after the circle (20 s)', JSON.stringify(await sample(20000)));
// hidden tab: the run is paused (visibilitychange), and no new run starts
await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
console.log('tab hidden (12 s)', JSON.stringify(await sample(12000)));
await b.close();
