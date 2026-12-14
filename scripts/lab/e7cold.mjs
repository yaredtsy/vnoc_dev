// Cold page loads, each a full scripted scroll (7.5 px per frame, 1 screen / 2 s): the worst frame (gap between rAF callbacks) and the worst
// render(p) per chapter, with where it was. A fresh browser per run, so nothing is cached.
//   node scripts/lab/e7cold.mjs [runs=3] [--path /lab/circle]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const runs = Number(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 3);
const path = process.argv.includes('--path') ? process.argv[process.argv.indexOf('--path') + 1] : '/lab/circle';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const CH = [['C1', 270], ['C2', 80], ['C3', 110], ['C4', 160], ['C5', 110], ['C6', 170], ['C7', 90], ['C8', 330], ['C9', 130]];
const all = [];
for (let n = 0; n < runs; n++) {
  const b = await chromium.launch({ channel: 'chrome' });
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await pg.goto(`${process.env.BASE ?? 'http://localhost:4321'}${path}`, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(800);
  const rows = await pg.evaluate(async () => {
    const total = document.getElementById('circle').offsetHeight - innerHeight;
    const rows = []; let y = 0, last = performance.now();
    scrollTo(0, 0);
    await new Promise((done) => { function tick(now) { rows.push([y / total, now - last, window.__circle.stats().lastMs]); last = now; y += 7.5; if (y > total) return done(); scrollTo(0, y); requestAnimationFrame(tick); } requestAnimationFrame(tick); });
    return rows;
  });
  await b.close();
  const worst = rows.reduce((w, r) => (r[1] > w[1] ? r : w), [0, 0, 0]);
  let acc = 0; const per = {};
  CH.forEach(([id, vh]) => { const a = acc / 1450, bnd = (acc + vh) / 1450; acc += vh; const rs = rows.filter((r) => r[0] >= a && r[0] < bnd); const wr = rs.filter((r) => r[0] > 0.0005).reduce((w, r) => (r[2] > w[2] ? r : w), [0, 0, 0]); per[id] = { renderWorstMs: +wr[2].toFixed(2), at: +wr[0].toFixed(4), frameWorstMs: +Math.max(...rs.map((r) => r[1])).toFixed(1) }; });
  const rm = rows.slice(3).map((r) => r[2]).sort((x, y) => x - y); // not the frames of load (the first render is cold: all style and layout)
  all.push({ run: n + 1, frames: rows.length, worstFrameMs: +worst[1].toFixed(1), worstAtP: +worst[0].toFixed(4), framesOver20: rows.filter((r) => r[1] > 20).length, slow: rows.filter((r) => r[1] > 20).slice(0, 8).map((r) => [+r[0].toFixed(4), +r[1].toFixed(1)]), renderOver2ms: rows.slice(3).filter((r) => r[2] > 2).map((r) => [+r[0].toFixed(4), +r[2].toFixed(1)]), renderMs: { median: +rm[rm.length >> 1].toFixed(2), p99: +rm[Math.floor(rm.length * 0.99)].toFixed(2), worst: +rm.at(-1).toFixed(2) }, perChapter: per });
}
console.log(JSON.stringify(all, null, 1));
