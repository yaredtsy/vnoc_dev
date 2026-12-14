// Scrolls the whole #fold section at reading speed (~1 screen / 2 s) in Chrome, with a performance trace, and reports frame times.
//   node scripts/lab/trace.mjs [--path /lab/fold] [--out out/e1-trace.json] [--cpu 1]
// Frame time = gap between requestAnimationFrame callbacks; render ms = time inside render(p) (needs the page's window.__fold).
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: Number(a.w ?? 1440), height: Number(a.h ?? 900) } });
await page.goto(`http://localhost:4321${a.path ?? '/lab/fold'}?debug${a.anim ? '&anim' : ''}`, { waitUntil: 'networkidle' });
if (a.css) await page.addStyleTag({ content: a.css }); // --css '<rules>': experiments (what does hiding X cost?)
await page.waitForTimeout(Number(a.warm ?? 0)); // --warm <ms>: idle time after load before the scroll starts
if (a.cpu) { const c = await page.context().newCDPSession(page); await c.send('Emulation.setCPUThrottlingRate', { rate: Number(a.cpu) }); }
await browser.startTracing(page, { path: resolve(a.out ?? 'out/e1-trace.json'), categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'gpu'] });
const loops = Number(a.loops ?? 1); // --loops N: scroll the section N times in one page (more samples for the rare slow frame)
const r = await page.evaluate(async (loops) => {
  const total = document.getElementById('fold').offsetHeight - innerHeight;
  const rows = []; // [p, frame ms, render ms]
  window.__fold.resetStats();
  for (let l = 0; l < loops; l++) {
    let last = performance.now(), y = 0;
    scrollTo(0, 0);
    await new Promise((done) => {
      function tick(now) {
        rows.push([y / total, now - last, window.__fold.stats().lastMs]);
        last = now;
        y += 7.5; // px per frame ≈ 450 px/s at 60 fps
        if (y > total) return done();
        scrollTo(0, y);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
  return rows;
}, loops);
await browser.stopTracing();
const b1 = r.filter(([p]) => p >= 0.12 && p <= 0.45);
const stat = (rows, i) => { const v = rows.map((x) => x[i]).sort((x, y) => x - y); return { worst: +v.at(-1).toFixed(1), p99: +v[Math.floor(v.length * 0.99)].toFixed(1), median: +v[v.length >> 1].toFixed(1) }; };
const slow = r.map((x, i) => [...x, i]).filter((x, i) => i > 1 && x[0] > 0).filter((x) => x[1] > 20).map((x) => [x[3], +x[0].toFixed(3), +x[1].toFixed(1), +x[2].toFixed(1)]);
console.log(JSON.stringify({ over20ms_all: slow, frames: r.length, framesB1: b1.length, frameMs_all: stat(r.slice(2), 1), frameMs_B1: stat(b1, 1), renderMs_B1: stat(b1, 2),
  over20ms_B1: b1.filter((x) => x[1] > 20).map((x) => [+x[0].toFixed(3), +x[1].toFixed(1)]) }, null, 1));
await browser.close();
