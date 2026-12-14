// A scripted scroll of the whole /lab/circle section at reading speed (1 screen / 2 s: 450 px/s, 7.5 px per 60 fps frame), in Chrome:
// the time it takes, each chapter's share, the worst frame (gap between requestAnimationFrame callbacks) and render(p) per chapter.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:4321/lab/circle', { waitUntil: 'networkidle' });
await pg.waitForTimeout(500);
const r = await pg.evaluate(async () => {
  const total = document.getElementById('circle').offsetHeight - innerHeight;
  const rows = []; window.__circle.resetStats();
  let y = 0, last = performance.now();
  scrollTo(0, 0);
  await new Promise((done) => { function tick(now) { rows.push([y / total, now - last, window.__circle.stats().lastMs]); last = now; y += 7.5; if (y > total) return done(); scrollTo(0, y); requestAnimationFrame(tick); } requestAnimationFrame(tick); });
  return { total, rows };
});
const CH = [['C1', 270], ['C2', 80], ['C3', 110], ['C4', 160], ['C5', 110], ['C6', 170], ['C7', 90], ['C8', 330], ['C9', 130]];
let acc = 0; const per = {};
CH.forEach(([id, vh]) => { const a = acc / 1450, bnd = (acc + vh) / 1450; acc += vh;
  const rows = r.rows.filter(([p]) => p >= a && p < bnd);
  const q = (i) => { const v = rows.map((x) => x[i]).sort((x, y) => x - y); return { worst: +v.at(-1).toFixed(1), p99: +v[Math.floor(v.length * 0.99)].toFixed(1), median: +v[v.length >> 1].toFixed(1) }; };
  per[id] = { vh, sharePct: +((vh / 1450) * 100).toFixed(1), seconds: +((vh / 100) * 2).toFixed(1), frames: rows.length, frameMs: q(1), renderMs: q(2) };
});
const all = (i) => { const v = r.rows.map((x) => x[i]).sort((x, y) => x - y); return { worst: +v.at(-1).toFixed(1), p99: +v[Math.floor(v.length * 0.99)].toFixed(1), median: +v[v.length >> 1].toFixed(1) }; };
const slow = r.rows.filter((x) => x[1] > 20).map((x) => [+x[0].toFixed(4), +x[1].toFixed(1)]);
const out = { scrollPx: r.total, viewportsOfScroll: +(r.total / 900).toFixed(2), scriptedSeconds_at_1screen_per_2s: +((r.total / 900) * 2).toFixed(1), frames: r.rows.length, frameMs: all(1), renderMs: all(2), framesOver20ms: slow.length, slowSamples: slow.slice(0, 12), perChapter: per };
writeFileSync('out/e7-trace.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
await b.close();
