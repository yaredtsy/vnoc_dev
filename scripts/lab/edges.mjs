// E2 criterion 4 on numbers: for p in [0.78, 1], where does each edge start and end on screen, against the DOM?
//   start: the lit call-site line's right edge / vertical middle in runLoop's open card (header middle for lines scrolled out of view)
//   end:   the callee card's left edge, vertical middle.  Reports the largest distance in screen px.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('http://localhost:4321/lab/fold?p=0.78', { waitUntil: 'networkidle' });
const r = await pg.evaluate(() => {
  const out = [];
  const edges = [...document.querySelectorAll('.edge')];
  const slot = (n) => document.querySelector(`.cardslot[data-card="${n}"]`);
  const pt = (path, at) => { const m = path.getScreenCTM(); const q = path.getPointAtLength(at ? path.getTotalLength() : 0); return [m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]; };
  const names2 = ['declareToolChanges', 'streamAssistantResponse', 'failToolCallsFromTruncatedMessage', 'executeToolCalls'];
  const names3 = ['executeToolCallsSequential', 'executeToolCallsParallel'];
  const lines = [221, 252, 279, 280];
  for (let k = 0; k <= 44; k++) {
    const p = 0.78 + (0.22 * k) / 44;
    window.__fold.render(p);
    const open = slot('runLoop').querySelector('.open').getBoundingClientRect();
    const codeLines = [...slot('runLoop').querySelectorAll('.open .line')];
    const body = slot('runLoop').querySelector('.open .ob').getBoundingClientRect();
    const head = slot('runLoop').querySelector('.open .r-card-head').getBoundingClientRect();
    edges.forEach((e, i) => {
      const d = e.getAttribute('d');
      if (!d || parseFloat(document.querySelectorAll('.draw')[i].style.strokeDashoffset) >= 0.999) return; // only edges that are showing
      const [sx, sy] = pt(e, 0);
      const [ex, ey] = pt(e, 1);
      let tx, ty, tex, tey;
      if (i < 4) {
        const l = codeLines[lines[i] - 173].getBoundingClientRect();
        const inBody = l.top + l.height / 2 >= body.top && l.top + l.height / 2 <= body.bottom;
        tx = open.right; ty = inBody ? l.top + l.height / 2 : head.top + 15 * (head.height / 30);
        const c = slot(names2[i]).querySelector('.small').getBoundingClientRect();
        tex = c.left; tey = c.top + c.height / 2;
      } else {
        const a = slot('executeToolCalls').querySelector('.small').getBoundingClientRect();
        tx = a.right; ty = a.top + a.height / 2;
        const c = slot(names3[i - 4]).querySelector('.small').getBoundingClientRect();
        tex = c.left; tey = c.top + c.height / 2;
      }
      out.push({ p, i, start: Math.hypot(sx - tx, sy - ty), end: Math.hypot(ex - tex, ey - tey), startDy: sy - ty });
    });
  }
  return out;
});
const worst = (k) => r.reduce((w, x) => (x[k] > w.v ? { v: x[k], p: x.p, i: x.i } : w), { v: 0 });
console.log(JSON.stringify({ samples: r.length, worstStart: worst('start'), worstEnd: worst('end') }));
await b.close();
