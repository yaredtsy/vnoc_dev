// E9: layout shift of the page with the backdrop, at 1440 and 390, the web font delayed 800 ms (as scripts/lab/fontcls.mjs), full scroll of the page after load
// (the backdrop's joins and signals appear while scrolling). CLS = sum of layout-shift entries without recent input.
//   BASE=http://localhost:4322 node scripts/lab/e9cls.mjs [--path '/lab/backdrop?v=c']
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4322';
const path = a.path ?? '/lab/backdrop?v=c';
const b = await chromium.launch({ channel: 'chrome' });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: 'dark' });
  const pg = await ctx.newPage();
  await pg.route(/\.woff2?$/, async (r) => { await new Promise((s) => setTimeout(s, 800)); r.continue(); });
  await pg.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  await pg.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(1200);
  const atLoad = await pg.evaluate(() => window.__cls);
  const total = await pg.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 600) { await pg.evaluate((y) => scrollTo(0, y), y); await pg.waitForTimeout(40); }
  await pg.waitForTimeout(500);
  console.log(`${w}×${h} ${path}  CLS at load ${atLoad.toFixed(4)}  after a full scroll ${(await pg.evaluate(() => window.__cls)).toFixed(4)}`);
  await ctx.close();
}
await b.close();
