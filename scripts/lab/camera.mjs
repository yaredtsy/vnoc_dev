// Camera smoothness on numbers: (cx, cy, s) at 1000 values of p in [0, 0.45], from the page's own render(p).
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:4321/lab/fold?p=0', { waitUntil: 'networkidle' });
const rows = await pg.evaluate(() => Array.from({ length: 1000 }, (_, i) => { const p = (0.45 * i) / 999; window.__fold.render(p); return [p, ...window.__fold.cam]; }));
const b1 = rows.filter((r) => r[0] >= 0.12);
const d = (arr, k) => arr.slice(1).map((r, i) => r[k] - arr[i][k]);
const med = (v) => { const a = v.map(Math.abs).sort((x, y) => x - y); return a[a.length >> 1]; };
const dy = d(b1, 2), dyAll = d(rows, 2);
const m = med(dy);
const worst = dy.reduce((w, v, i) => (Math.abs(v) > Math.abs(w[0]) ? [v, b1[i + 1][0]] : w), [0, 0]);
const rev = dy.map((v, i) => [v, b1[i + 1][0]]).filter(([v]) => v < -1e-6);
// relative to the anchor (the top of the gap before runLoop, which moves as the catch-up cascade folds): the front's motion on screen
const relRows = b1.map((r) => [r[0], r[1], r[2] - r[4]]);
const drel = d(relRows, 2);
const mrel = med(drel);
const wrel = drel.reduce((w, v, i) => (Math.abs(v) > Math.abs(w[0]) ? [v, relRows[i + 1][0]] : w), [0, 0]);
const revRel = drel.map((v, i) => [v, relRows[i + 1][0]]).filter(([v]) => v < -1e-6);
const dx = d(b1, 1), ds = d(b1, 3);
console.log(JSON.stringify({
  samples: rows.length, B1_samples: b1.length, medianStepCy: +m.toFixed(3), maxStepCy: +Math.abs(worst[0]).toFixed(3), maxAt_p: +worst[1].toFixed(3), ratio: +(Math.abs(worst[0]) / m).toFixed(2),
  allRange_maxStepCy: +Math.max(...dyAll.map(Math.abs)).toFixed(3), cyReversals_B1: rev.length, 
  maxStepCx: +Math.max(...dx.map(Math.abs)).toFixed(3), maxStepS: +Math.max(...ds.map(Math.abs)).toFixed(5),
  anchorRelative: { medianStep: +mrel.toFixed(3), maxStep: +Math.abs(wrel[0]).toFixed(3), maxAt_p: +wrel[1].toFixed(3), ratio: +(Math.abs(wrel[0]) / mrel).toFixed(2), reversals: revRel.length, firstReversals: revRel.slice(0, 4).map(([v, p]) => [+v.toFixed(3), +p.toFixed(3)]) },
  cy_end: +rows.at(-1)[2].toFixed(1), s_end: +rows.at(-1)[3].toFixed(3),
}, null, 1));
await b.close();
