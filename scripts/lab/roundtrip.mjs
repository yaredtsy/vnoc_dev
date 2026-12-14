// Criterion (E1 6, E2 7): a frame after a scroll round trip equals the same frame rendered fresh.
// Compares pixels, not bytes: counts pixels where any channel differs by more than 8.
//   node scripts/lab/roundtrip.mjs [--ps 0,0.1,0.5,1]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:4321/lab/fold', { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
const go = async (p) => { await pg.evaluate((p) => { const s = document.getElementById('fold'); scrollTo(0, p * (s.offsetHeight - innerHeight)); }, p); await pg.waitForTimeout(250); };
const diff = (x, y) => pg.evaluate(async ([x, y]) => {
  const load = (b64) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + b64; });
  const px = async (b64) => { const i = await load(b64); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
  const [d1, d2] = [await px(x), await px(y)];
  let n = 0, max = 0;
  for (let k = 0; k < d1.length; k += 4) { const m = Math.max(Math.abs(d1[k] - d2[k]), Math.abs(d1[k + 1] - d2[k + 1]), Math.abs(d1[k + 2] - d2[k + 2])); if (m > max) max = m; if (m > 8) n++; }
  return { pixelsOver8: n, maxChannelDiff: max };
}, [x, y]);
mkdirSync('out', { recursive: true });
const out = {};
for (const p of (a.ps ?? '0,0.1,0.3,0.5,0.7,0.9,1').split(',').map(Number)) {
  await go(p); const fresh = await pg.screenshot();
  await go(p === 1 ? 0 : 0.44); await go(0.2); await go(p === 0 ? 0.6 : 0); await go(p); const again = await pg.screenshot();
  out[p] = await diff(fresh.toString('base64'), again.toString('base64'));
  if (out[p].pixelsOver8) { writeFileSync(`out/rt-${p}-a.png`, fresh); writeFileSync(`out/rt-${p}-b.png`, again); }
}
console.log(JSON.stringify(out));
await b.close();
