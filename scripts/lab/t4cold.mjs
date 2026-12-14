// T4: the frame criterion of 04 §14 on the built site (astro build + astro preview): N cold loads (a fresh browser each), each a full scripted scroll of
// the circle (7.5 px per frame), with the gap between rAF callbacks, render(p) per frame and, with --count, the number of elements animated per frame.
//   BASE=http://localhost:4322 node scripts/lab/t4cold.mjs [--runs 3] [--path /] [--w 1440 --h 900] [--count]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : '1']] : acc), []));
const runs = Number(a.runs ?? 3), path = a.path ?? '/', W = Number(a.w ?? 1440), H = Number(a.h ?? 900);
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const q = '';
const out = [];
for (let n = 0; n < runs; n++) {
  const b = await chromium.launch({ channel: 'chrome' });
  const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.goto(`${process.env.BASE ?? 'http://localhost:4321'}${path}${q}`, { waitUntil: 'networkidle' });
  await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await pg.waitForTimeout(800);
  const rows = await pg.evaluate(async (count) => {
    const sec = document.getElementById('circle');
    const top = sec.getBoundingClientRect().top + scrollY - 57, total = sec.offsetHeight - innerHeight;
    const rows = []; let y = 0, last = performance.now(), muts = new Set();
    let mo = null;
    if (count) { mo = new MutationObserver((l) => l.forEach((m) => { if (m.attributeName === 'style' || m.attributeName === 'class') muts.add(m.target); })); mo.observe(sec, { attributes: true, subtree: true, attributeFilter: ['style', 'class', 'transform', 'd', 'stroke-dashoffset'] }); }
    scrollTo(0, top);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await new Promise((done) => { function tick(now) {
      let n = 0; if (mo) { mo.takeRecords().forEach((m) => muts.add(m.target)); n = muts.size; muts = new Set(); }
      rows.push([y / total, now - last, window.__circle.stats().lastMs, n]); last = now; y += 7.5; if (y > total) return done(); scrollTo(0, top + y); requestAnimationFrame(tick); } requestAnimationFrame(tick); });
    return rows;
  }, !!a.count);
  await b.close();
  const fr = rows.slice(2); const gaps = fr.map((r) => r[1]).sort((x, y) => x - y);
  const rm = rows.slice(3).map((r) => r[2]).sort((x, y) => x - y);
  const maxAnim = rows.reduce((m, r) => (r[3] > m[3] ? r : m), [0, 0, 0, 0]);
  out.push({ run: n + 1, frames: fr.length, p99: +gaps[Math.floor(gaps.length * 0.99)].toFixed(1), median: +gaps[gaps.length >> 1].toFixed(1), worst: +gaps.at(-1).toFixed(1), over20: fr.filter((r) => r[1] > 20).length,
    over50: fr.filter((r) => r[1] > 50).length, slow: fr.filter((r) => r[1] > 20).map((r) => [+r[0].toFixed(4), +r[1].toFixed(1)]),
    render: { p99: +rm[Math.floor(rm.length * 0.99)].toFixed(2), worst: +rm.at(-1).toFixed(2), median: +rm[rm.length >> 1].toFixed(2) }, ...(a.count ? { maxAnimated: maxAnim[3], at: +maxAnim[0].toFixed(4) } : {}) });
}
console.log(JSON.stringify({ path, W, H, runs: out }));
