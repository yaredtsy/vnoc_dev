// The four anchors of the story: #file, #structure, #focus, #calls land on the p of their beat at 1440 × 900, and on their static scene at 390 × 844.
//   node scripts/lab/anchors.mjs [--out out/s3-anchors]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = resolve(a.out ?? 'out/s3-anchors');
mkdirSync(out, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const want = { file: 0.05, structure: 0.56, focus: 0.7, calls: 0.985 };
const hide = 'astro-dev-toolbar{display:none!important}';
// desktop: load with the hash, click a link, and change the hash
const d = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
for (const id of Object.keys(want)) {
  await d.goto(`http://localhost:4321/#${id}`, { waitUntil: 'networkidle' });
  await d.addStyleTag({ content: hide });
  await d.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await d.waitForTimeout(700);
  const r = await d.evaluate(() => ({ p: +window.__fold.p().toFixed(3), y: Math.round(scrollY) }));
  await d.screenshot({ path: `${out}/desktop-${id}.png` });
  console.log('desktop load  #' + id, JSON.stringify(r), 'want', want[id], Math.abs(r.p - want[id]) < 0.005 ? 'ok' : 'WRONG');
}
await d.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await d.waitForFunction(() => document.documentElement.dataset.ready === '1');
await d.click('a[href="#file"]'); await d.waitForTimeout(500);
console.log('desktop click "See it work" (#file)', JSON.stringify(await d.evaluate(() => ({ p: +window.__fold.p().toFixed(3), hash: location.hash }))));
for (const id of ['focus', 'calls', 'structure']) {
  await d.evaluate((id) => { location.hash = '#' + id; }, id); await d.waitForTimeout(500);
  const p = await d.evaluate(() => +window.__fold.p().toFixed(3));
  console.log('desktop hashchange #' + id, p, 'want', want[id], Math.abs(p - want[id]) < 0.005 ? 'ok' : 'WRONG');
}
// phone: the static scene's heading must be in view
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' });
const ph = await ctx.newPage();
for (const id of Object.keys(want)) {
  await ph.goto(`http://localhost:4321/#${id}`, { waitUntil: 'networkidle' });
  await ph.addStyleTag({ content: hide });
  await ph.waitForTimeout(700);
  const r = await ph.evaluate((id) => { const e = document.getElementById(id).getBoundingClientRect(); return { top: Math.round(e.top), foldShown: getComputedStyle(document.getElementById('fold')).display !== 'none', anim: document.documentElement.classList.contains('anim') }; }, id);
  await ph.screenshot({ path: `${out}/phone-${id}.png` });
  console.log('phone  load  #' + id, JSON.stringify(r), r.top >= 0 && r.top < 200 && !r.anim ? 'ok' : 'CHECK');
}
await b.close();
