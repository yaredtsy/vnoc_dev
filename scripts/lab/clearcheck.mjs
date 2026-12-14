// The clearance check alone (see e4check.mjs, check 7): 200 samples per flight in C4, C7 and C9; a flying box against every visible card's
// box and every other flying box. Prints the minimum clearance per flight, and which flight or card was nearest.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:4321/lab/circle?p=0', { waitUntil: 'networkidle' });
const r = await pg.evaluate(() => {
  const TOTAL = 1450, st = { C4: 460, C7: 900, C9: 1320 }, len = { C4: 160, C7: 90, C9: 130 };
  const P = (c, t) => (st[c] + t * len[c]) / TOTAL;
  const names = ['declareToolChanges', 'streamAssistantResponse', 'failToolCallsFromTruncatedMessage', 'executeToolCalls', 'executeToolCallsParallel', 'executeToolCallsSequential'];
  const outStart = [0.14, 0.24, 0.34, 0.44, 0.64, 0.72];
  const home = window.__circle.HOME;
  const C9 = window.__circle.C9;
  const wins = [
    ...names.map((n, k) => ({ name: n, kind: 'C4', a: P('C4', outStart[k]), b: P('C4', outStart[k] + 0.18) })),
    { name: 'runAgentLoop', kind: 'C7', a: P('C7', 0.45), b: P('C7', 0.63) },
    { name: 'executePreparedToolCall', kind: 'C7', a: P('C7', 0.63), b: P('C7', 0.81) },
    ...home.map((n, k) => ({ name: n, kind: 'C9', a: P('C9', window.__circle.HOME_START[k]), b: P('C9', window.__circle.HOME_START[k] + C9.len) })),
  ];
  const gap = (a, b) => { const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w)), dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h)); return dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy); };
  const hOf = (x) => Math.max(x.card > 0.01 ? (x.w / 240) * 46 : 0, x.row > 0.01 ? (x.w / 220) * 22 : 0);
  const out = []; let worst = Infinity;
  for (const w of wins) {
    let min = Infinity, at = 0, who = '';
    for (let i = 1; i < 200; i++) {
      const p = w.a + (w.b - w.a) * (i / 200);
      window.__circle.render(p);
      const fl = window.__circle.flights();
      const f = fl.find((x) => x.name === w.name);
      if (!f) continue;
      const box = { x: f.x, y: f.y, w: f.w, h: hOf(f) };
      const others = fl.filter((x) => x.name !== w.name).map((x) => ({ name: 'flight ' + x.name, x: x.x, y: x.y, w: x.w, h: hOf(x) }));
      for (const c of [...window.__circle.cardBoxes(), ...others]) { const g = gap(box, c); if (g < min) { min = g; at = i / 200; who = c.name; } }
    }
    out.push([w.kind, w.name.slice(0, 14), +min.toFixed(1), at, who.slice(0, 26)]);
    worst = Math.min(worst, min);
  }
  return { worst: +worst.toFixed(1), out };
});
console.log(r.worst); console.log(r.out.map((x) => x.join(' ')).join('\n'));
await b.close();
