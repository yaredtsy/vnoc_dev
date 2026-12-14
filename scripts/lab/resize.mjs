// E3: resize during the sequence. At p ≈ 0.5 and 0.9, change the window size; p must not jump and the window must show the same
// frame at the new scale (the window is compared after scaling both shots to the same size).
//   node scripts/lab/resize.mjs
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:4321/lab/fold', { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
mkdirSync('out/e3-resize', { recursive: true });
const go = async (p) => { await pg.evaluate((p) => { const s = document.getElementById('fold'); scrollTo(0, p * (s.offsetHeight - innerHeight)); }, p); await pg.waitForTimeout(300); };
const win = () => pg.locator('.fold-win .r-frame');
const state = () => pg.evaluate(() => ({ p: +window.__fold.p().toFixed(4), cam: window.__fold.cam.slice(0, 3).map((x) => +x.toFixed(2)), cards: window.__fold.cards().map((c) => [Math.round(c.x), Math.round(c.y)]).join() }));
const cmp = (x, y) => pg.evaluate(async ([x, y]) => {
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
  const [i1, i2] = [await load(x), await load(y)];
  const W = 600, H = Math.round((600 * i1.height) / i1.width);
  const px = (i) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
  const [d1, d2] = [px(i1), px(i2)];
  let sum = 0, big = 0;
  for (let k = 0; k < d1.length; k += 4) { const m = Math.max(Math.abs(d1[k] - d2[k]), Math.abs(d1[k + 1] - d2[k + 1]), Math.abs(d1[k + 2] - d2[k + 2])); sum += m; if (m > 48) big++; }
  return { meanDiff: +(sum / (d1.length / 4)).toFixed(2), pixelsOver48: big, ofPixels: W * H };
}, [x, y]);
for (const p of [0.5, 0.9]) {
  await pg.setViewportSize({ width: 1440, height: 900 });
  await go(p);
  const before = await state(); const sa = await win().screenshot({ path: `out/e3-resize/p${p}-1440x900.png` });
  const wa = await win().boundingBox();
  await pg.setViewportSize({ width: 1100, height: 760 }); await pg.waitForTimeout(500);
  const mid = await state(); const sb = await win().screenshot({ path: `out/e3-resize/p${p}-1100x760.png` });
  await pg.setViewportSize({ width: 1440, height: 900 }); await pg.waitForTimeout(500);
  const back = await state(); const sc = await win().screenshot();
  const wb = await win().boundingBox();
  console.log(JSON.stringify({ p, before: before.p, afterShrink: mid.p, afterBack: back.p, sameCamera: JSON.stringify(before.cam) === JSON.stringify(mid.cam), sameCards: before.cards === mid.cards, windowPx: [Math.round(wa.width), Math.round(wb.width)],
    shrinkVsOrig: await cmp(sa.toString('base64'), sb.toString('base64')), backVsOrig: await cmp(sa.toString('base64'), sc.toString('base64')) }));
}
await b.close();
