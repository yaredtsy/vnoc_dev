// T4: layout shift from the web font swap, with and without the metric-matched fallback (04 §19). The font files are delayed 800 ms so the swap happens
// after first paint, as on a slow phone. `--nofallback` puts the old stack back (system-ui) by an injected style.
//   BASE=http://localhost:4322 node scripts/lab/fontcls.mjs
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4321';
const b = await chromium.launch({ channel: 'chrome' });
for (const [w, h] of [[390, 844], [360, 740], [1440, 900]]) {
  for (const old of [true, false]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: 'dark' });
    const pg = await ctx.newPage();
    await pg.route(/\.woff2?$/, async (r) => { await new Promise((s) => setTimeout(s, 800)); r.continue(); });
    await pg.addInitScript((old) => {
      window.__cls = 0;
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
      if (old) document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ":root{--font-sans:'IBM Plex Sans',system-ui,sans-serif!important}"; document.head.append(s); });
    }, old);
    await pg.goto(`${base}/`, { waitUntil: 'networkidle' });
    await pg.waitForTimeout(1200);
    console.log(`${w}×${h} ${old ? 'old stack (system-ui)' : 'with fallback      '}  CLS ${(await pg.evaluate(() => window.__cls)).toFixed(4)}`);
    await ctx.close();
  }
}
await b.close();
