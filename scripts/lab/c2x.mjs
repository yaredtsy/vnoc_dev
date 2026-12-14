// The screen x (window design px) of one card per grid column at every 0.002 of p over C1's tail and C2 (E8 fix, 03 §0b):
// agentLoop (column 1), agentLoopContinue (column 2), runAgentLoop (column 3). Criteria: column 1 keeps its x through C2 (± 1 px); no card
// moves left in C2; in C1 the x changes only in the fold's tail, in steps no larger than STEP px per 0.002.
//   node scripts/lab/c2x.mjs [--path /lab/circle] [--from 0.150 --to 0.241 --step 0.002]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto(`http://localhost:4321${a.path ?? '/lab/circle'}?p=0`, { waitUntil: 'networkidle' });
const rows = await pg.evaluate(([from, to, step]) => {
  const names = ['agentLoop', 'agentLoopContinue', 'runAgentLoop'];
  const out = [];
  for (let p = from; p <= to + 1e-9; p += step) {
    window.__circle.render(p);
    const { cx, s, sx } = window.__circle.last;
    const cs = window.__circle.cards();
    out.push([+p.toFixed(4), ...names.map((n) => { const c = cs.find((x) => x.name === n); return +(sx + (c.x - cx) * s).toFixed(2); })]);
  }
  return out;
}, [Number(a.from ?? 0.15), Number(a.to ?? 0.241), Number(a.step ?? 0.002)]);
const C2 = 0.18621; // C2 starts (270 / 1450)
console.log('p        col1      col2      col3      Δcol1   Δcol2   Δcol3');
rows.forEach((r, i) => { const d = i ? r.slice(1).map((v, k) => (v - rows[i - 1][k + 1]).toFixed(2)) : ['', '', '']; console.log(`${r[0].toFixed(3)}  ${r.slice(1).map((v) => v.toFixed(2).padStart(8)).join('  ')}   ${d.map((v) => String(v).padStart(6)).join('  ')}${r[0] >= C2 && r[0] - 0.002 < C2 ? '   ← C2 starts' : ''}`); });
const inC2 = rows.filter((r) => r[0] >= C2);
const c1 = rows.filter((r) => r[0] < C2);
const dxs = (rs, k) => rs.slice(1).map((r, i) => r[k + 1] - rs[i][k + 1]);
const res = {
  col1_range_in_C2_px: +(Math.max(...inC2.map((r) => r[1])) - Math.min(...inC2.map((r) => r[1]))).toFixed(2),
  min_step_any_card_in_C2_px: +Math.min(...[0, 1, 2].flatMap((k) => dxs(inC2, k))).toFixed(2),
  c1_max_abs_step_px_per_0_002: +Math.max(...[0, 1, 2].flatMap((k) => dxs(c1, k).map(Math.abs))).toFixed(2),
  c1_x_changes_from_p: (() => { const i = c1.findIndex((r, j) => j && Math.abs(r[1] - c1[j - 1][1]) > 0.005); return i < 0 ? null : c1[i][0]; })(),
  c1_total_shift_col1_px: +(c1.at(-1)[1] - c1[0][1]).toFixed(2),
};
console.log(JSON.stringify(res));
await b.close();
