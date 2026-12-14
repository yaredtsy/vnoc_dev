// E2 numbers: code font size on screen at F6, caption overlap, camera per beat, max card travel check.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:4321/lab/fold?p=0.7', { waitUntil: 'networkidle' });
console.log(JSON.stringify(await pg.evaluate(() => {
  const F = window.__fold;
  F.render(0.7);
  const line = document.querySelector('.cardslot[data-card="runLoop"] .open .line');
  const lh = line.getBoundingClientRect().height; // 16 design px × zoom × window scale
  const fontPx = (lh / 16) * 11.5;
  let worstOverlap = 0, worstAt = 0;
  const caps = [...document.querySelectorAll('.cap')];
  for (let i = 0; i <= 2000; i++) {
    const p = i / 2000; F.render(p);
    const o = caps.map((c) => parseFloat(c.style.opacity || '0')).sort((a, b) => b - a);
    const m = Math.min(o[0], o[1]); // the second-brightest caption: how much a second one shows
    if (m > worstOverlap) { worstOverlap = m; worstAt = p; }
  }
  const cam = {};
  for (const p of [0.45, 0.56, 0.6, 0.7, 0.72, 0.8, 0.95, 1]) { F.render(p); cam[p] = F.cam.slice(0, 3).map((x) => +x.toFixed(2)); }
  return { codeFontPxAtF6: +fontPx.toFixed(2), secondCaptionMaxOpacity: +worstOverlap.toFixed(3), at: worstAt, cam };
}), null, 1));
await b.close();
