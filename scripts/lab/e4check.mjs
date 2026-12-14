// E4 checks (plan/scroll-story-2/05 §E4) on /lab/circle, from the page's own render(p) (window.__circle).
//   node scripts/lab/e4check.mjs [--out out/e4-checks]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = resolve(a.out ?? 'out/e4-checks'); mkdirSync(out, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:4321/lab/circle?p=0', { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
// chapter starts in p (04 §1)
const C = { C3: [350, 110], C4: [460, 160], C7: [900, 90], C9: [1320, 130] };
const P = (c, t) => (C[c][0] + t * C[c][1]) / 1450;
const shot = async (p, name, clip) => { await pg.evaluate((p) => window.__circle.render(p), p); const buf = await pg.screenshot(clip ? { clip } : {}); if (name) writeFileSync(`${out}/${name}.png`, buf); return buf; };
const diff = (x, y) => pg.evaluate(async ([x, y]) => {
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
  const px = async (s) => { const i = await load(s); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
  const [d1, d2] = [await px(x), await px(y)]; let n = 0, max = 0;
  for (let k = 0; k < d1.length; k += 4) { const m = Math.max(Math.abs(d1[k] - d2[k]), Math.abs(d1[k + 1] - d2[k + 1]), Math.abs(d1[k + 2] - d2[k + 2])); if (m > max) max = m; if (m > 8) n++; }
  return { over8: n, max };
}, [x.toString('base64'), y.toString('base64')]);
const res = {};

// check 1: mid-flight frames of one flight (the third: failToolCalls…, 0.34 → 0.52 of C4), t = 0.3, 0.5, 0.7; and the faces' opacities
res.c1 = [];
for (const t of [0.3, 0.5, 0.7]) {
  const p = P('C4', 0.34 + 0.18 * t);
  await shot(p, `c1-t${t}`);
  res.c1.push({ t, p: +p.toFixed(4), flights: await pg.evaluate(() => window.__circle.flights()) });
}

// check 2: handover. For every landing (C4) and every take-off (C9): the frame 0.0003 p before and after, pixel diff of the card's area
const handover = async (name, pEnd, kind) => {
  // the frame just before and just after (1e-7 of p: nothing else has moved), the card's box on screen ± 3 px, both with the card
  // and the flight present in the DOM; which of the two is showing is the page's choice
  const eps = 1e-7;
  await pg.evaluate((p) => window.__circle.render(p), pEnd + 1e-6);
  // the card's box on screen: the world card when it is showing, else the flying card (a take-off: the world card has gone and its rect is stale)
  const r = await pg.evaluate((name) => {
    const w = document.querySelector(`.cardslot[data-card="${name}"]`);
    const showing = getComputedStyle(w).visibility === 'visible' && Number(getComputedStyle(w).opacity) > 0.01;
    const e = (showing ? w.querySelector('.cardface') : document.querySelector(`.fl[data-fly="${name}"] .fl-card`)).getBoundingClientRect();
    return { x: e.x, y: e.y, w: e.width, h: e.height };
  }, name);
  const clip = { x: Math.max(0, Math.floor(r.x) - 3), y: Math.max(0, Math.floor(r.y) - 3), width: Math.ceil(r.w) + 8, height: Math.ceil(r.h) + 8 };
  const A = await shot(pEnd - eps, null, clip), B = await shot(pEnd + eps, null, clip);
  return { name, kind, ...(await diff(A, B)) };
};
const names = ['declareToolChanges', 'streamAssistantResponse', 'failToolCallsFromTruncatedMessage', 'executeToolCalls', 'executeToolCallsSequential', 'executeToolCallsParallel'];
const outStart = [0.14, 0.24, 0.34, 0.44, 0.72, 0.64]; // names order: …, Sequential, Parallel (the pair lands bottom card first)
res.c2 = [];
for (let k = 0; k < 6; k++) res.c2.push(await handover(names[k], P('C4', outStart[k] + 0.18), 'C4 landing'));
const homeOrder = await pg.evaluate(() => window.__circle.HOME);
const C9T = await pg.evaluate(() => window.__circle.C9);
const HS = await pg.evaluate(() => window.__circle.HOME_START);
for (let k = 0; k < 9; k++) { const s = HS[k]; res.c2.push(await handover(homeOrder[k], P('C9', s), 'C9 take-off')); }
res.c2.push(await handover('runAgentLoop', P('C7', 0.63), 'C7 landing'));
res.c2.push(await handover('executePreparedToolCall', P('C7', 0.81), 'C7 landing'));

// check 3: the last flight lands while the camera moves (C4 camera 0.80 – 0.92; the last flight ends at 0.90)
res.c3 = await pg.evaluate((pEnd) => { const f = (p) => { window.__circle.render(p); const l = window.__circle.last; return { s: +l.s.toFixed(4), side: +l.side.toFixed(3), cx: +l.cx.toFixed(1) }; }; return { before: f(pEnd - 0.01), at: f(pEnd), after: f(pEnd + 0.01) }; }, P('C4', 0.9));
await shot(P('C4', 0.84), 'c3-before-landing'); await shot(P('C4', 0.9), 'c3-landing'); await shot(P('C4', 0.92), 'c3-after');

// check 4: C3's rows never overlap (20 frames, boxes in the DOM)
res.c4 = await pg.evaluate((range) => {
  const worst = { minGap: 1e9, at: 0 };
  for (let i = 0; i <= 40; i++) {
    const p = range[0] + (range[1] - range[0]) * (i / 40);
    window.__circle.render(p);
    const vis = window.__circle.rows().filter((r) => r.role !== 'child' && r.o > 0.01).sort((a, b) => a.y - b.y);
    for (let k = 1; k < vis.length; k++) { const gap = vis[k].y - vis[k - 1].y; if (gap < worst.minGap) { worst.minGap = +gap.toFixed(2); worst.at = +p.toFixed(4); } }
  }
  return worst;
}, [P('C3', 0), P('C3', 1)]);

// check 5: round trip C4 end → C3 start → C4 end
const e1 = await shot(P('C4', 1), 'c5-a'); await shot(P('C3', 0)); await shot(P('C4', 0.5)); await shot(0.1);
const e2 = await shot(P('C4', 1), 'c5-b');
res.c5 = await diff(e1, e2);
const f1 = await shot(P('C9', 0.5), 'c5-c9-a'); await shot(0.2); await shot(P('C9', 0.5)); const f2 = await shot(P('C9', 0.5), 'c5-c9-b');
res.c5_c9 = await diff(f1, f2);

// check 6: worst frame while scrolling C4 at reading speed (7.5 px / frame, as trace.mjs), render ms and rAF gaps
await pg.goto('http://localhost:4321/lab/circle?debug', { waitUntil: 'networkidle' });
const trace = await pg.evaluate(async ([a, z]) => {
  const sec = document.getElementById('circle'); const total = sec.offsetHeight - innerHeight;
  const rows = []; window.__circle.resetStats();
  let y = a * total, last = performance.now(); scrollTo(0, y);
  await new Promise((done) => { function tick(now) { rows.push([y / total, now - last, window.__circle.stats().lastMs]); last = now; y += 7.5; if (y > z * total) return done(); scrollTo(0, y); requestAnimationFrame(tick); } requestAnimationFrame(tick); });
  return rows;
}, [P('C4', 0), P('C4', 1)]);
const st = (i) => { const v = trace.map((r) => r[i]).sort((x, y) => x - y); return { worst: +v.at(-1).toFixed(1), p99: +v[Math.floor(v.length * 0.99)].toFixed(1), median: +v[v.length >> 1].toFixed(1) }; };
res.c6 = { frames: trace.length, frameMs: st(1), renderMs: st(2) };

// check 7 (04 §11): a flying box never intersects a visible card's box. 200 samples per flight (C4's six and C9's six); the box is the
// larger of its two faces' boxes (the card face is 240 × 46 at the box's width, the row face 220 × 22); the gap is the distance between
// the two rectangles (negative: they intersect).
const flightWindows = [
  ...names.map((n, k) => ({ name: n, kind: 'C4', a: P('C4', outStart[k]), b: P('C4', outStart[k] + 0.18) })),
  { name: 'runAgentLoop', kind: 'C7', a: P('C7', 0.45), b: P('C7', 0.63) },
  { name: 'executePreparedToolCall', kind: 'C7', a: P('C7', 0.63), b: P('C7', 0.81) },
  ...homeOrder.map((n, k) => ({ name: n, kind: 'C9', a: P('C9', HS[k]), b: P('C9', HS[k] + C9T.len) })),
];
res.c7 = await pg.evaluate((wins) => {
  const gap = (a, b) => { const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w)), dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h)); return dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy); };
  const out = []; let worst = Infinity;
  for (const w of wins) {
    let min = Infinity, at = 0, who = '', above = Infinity;
    for (let i = 1; i < 200; i++) {
      const p = w.a + (w.b - w.a) * (i / 200);
      window.__circle.render(p);
      const f = window.__circle.flights().find((x) => x.name === w.name);
      if (!f) continue;
      const h = Math.max(f.card > 0.01 ? (f.w / 240) * 46 : 0, f.row > 0.01 ? (f.w / 220) * 22 : 0);
      const box = { x: f.x, y: f.y, w: f.w, h };
      // the other flights in the air count as cards too: two flights never overlap
      const others = window.__circle.flights().filter((x) => x.name !== w.name).map((x) => ({ name: 'flight ' + x.name, x: x.x, y: x.y, w: x.w, h: Math.max(x.card > 0.01 ? (x.w / 240) * 46 : 0, x.row > 0.01 ? (x.w / 220) * 22 : 0) }));
      for (const c of [...window.__circle.cardBoxes(), ...others]) {
        const g = gap(box, c); if (g < min) { min = g; at = i / 200; who = c.name; }
        if (c.name === 'runLoop' && box.x < c.x + c.w && box.x + box.w > c.x) above = Math.min(above, c.y - (box.y + box.h)); // while it passes over the open card
      }
    }
    out.push({ flight: w.name, kind: w.kind, minClearancePx: +min.toFixed(1), at, nearest: who, minAboveOpenCardPx: +above.toFixed(1) });
    worst = Math.min(worst, min);
  }
  return { worst: +worst.toFixed(1), flights: out };
}, flightWindows);
console.log(JSON.stringify(res, null, 1));
await b.close();
