// With JavaScript disabled the windows must show the whole 1100 × 700 design, nothing clipped: the home page and /lab/fold at 1440 and 390 wide.
// page.evaluate does not run without JS, so this reads layout through locators only (bounding boxes) and takes full-page screenshots.
//   node scripts/lab/nojs.mjs [--out out/s6-nojs]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = resolve(a.out ?? 'out/s6-nojs');
mkdirSync(out, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const path of ['/', '/lab/fold']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, javaScriptEnabled: false, colorScheme: 'dark', deviceScaleFactor: w < 500 ? 2 : 1 });
    const pg = await ctx.newPage();
    await pg.goto(`http://localhost:4321${path}`, { waitUntil: 'networkidle' });
    const frames = pg.locator('.fold-static .r-frame');
    const n = await frames.count();
    const rows = [];
    for (let i = 0; i < n; i++) {
      const f = frames.nth(i), win = f.locator('.r-win').first();
      const fb = await f.boundingBox(), wb = await win.boundingBox();
      rows.push({ frame: [Math.round(fb.width), Math.round(fb.height)], win: [Math.round(wb.width), Math.round(wb.height)], ratio: +(wb.width / fb.width).toFixed(3) });
    }
    console.log(`${w} px ${path}`, JSON.stringify(rows));
    const name = `${path === '/' ? 'home' : 'lab'}-${w}`;
    await pg.locator('.fold-static').screenshot({ path: `${out}/${name}-static-scenes.png` });
    await ctx.close();
  }
}
await b.close();
