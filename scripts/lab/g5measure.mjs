// Size of runLoop's open card and its code on screen at a given p (default G5 = 0.315), 1440 × 900.
//   node scripts/lab/g5measure.mjs [p]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const p = Number(process.argv[2] ?? 0.315);
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto(`http://localhost:4321/lab/circle?p=${p}`, { waitUntil: 'networkidle' });
const r = await pg.evaluate(() => {
  const open = document.querySelector('.cardslot[data-card="runLoop"] .open').getBoundingClientRect();
  const sb = document.querySelector('#circle .sb').getBoundingClientRect();
  const vp = document.querySelector('#circle .vp').getBoundingClientRect();
  const line = document.querySelector('.cardslot[data-card="runLoop"] .open .r-code .line');
  const lr = line.getBoundingClientRect();
  const win = document.querySelector('#circle .r-win').getBoundingClientRect();
  const winScale = win.width / 1100;
  const cam = window.__circle.last;
  return {
    zoom: +cam.s.toFixed(3), windowScale: +winScale.toFixed(3),
    cardOnScreen: { w: +open.width.toFixed(1), h: +open.height.toFixed(1), left: +open.left.toFixed(1) },
    canvasFrame: { left: +sb.right.toFixed(1), right: +vp.right.toFixed(1), width: +(vp.right - sb.right).toFixed(1) },
    cardLeftInFrameFraction: +((open.left - sb.right) / (vp.right - sb.right)).toFixed(3),
    cardRightInFrameFraction: +((open.right - sb.right) / (vp.right - sb.right)).toFixed(3),
    codeLinePitchPx: +lr.height.toFixed(2), codeFontPx: +(11.5 * cam.s * winScale).toFixed(2),
  };
});
console.log(JSON.stringify(r));
await b.close();
