// E7 checks (plan/scroll-story-2/05 §E7) on /lab/circle. The expected values are read from the tour's own file (src/demo/pi/tour.jsonl)
// and the shifts are applied here independently of src/demo/pi.ts: +1 from raw line 171, +2 from raw 517.
//   node scripts/lab/e7check.mjs [--out out/e7-checks]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = resolve(a.out ?? 'out/e7-checks'); mkdirSync(out, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const shift = (n) => n + (n >= 171 ? 1 : 0) + (n >= 517 ? 1 : 0);
const recs = readFileSync('src/demo/pi/tour.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const steps = ['s3', 's4', 's5', 's6', 's7', 's8'].map((id) => recs.find((r) => r.type === 'step' && r.stop === id));
const expected = steps.map((s) => ({ id: s.id, title: s.title, lines: s.lines.map(shift), text: s.text.split(/```mermaid/)[0].trim() }));
// chapter maths: C8 starts at 1320 − 330 − 0 … (vh): C1 270 C2 80 C3 110 C4 160 C5 110 C6 170 C7 90 = 990; C8 330; C9 130
const VH = (v) => v / 1450;
const STOP_START = [0, 45, 120, 165, 210, 285], OWN = [45, 45, 45, 45, 45, 45];
const stopP = (i, t) => VH(990 + STOP_START[i] + t * OWN[i]);
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto((process.env.BASE ?? 'http://localhost:4321') + '/lab/circle?p=0', { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
const render = (p) => pg.evaluate((p) => window.__circle.render(p), p);
const res = {};

// check 2: stop 4 is the card that was opened in C5: the same world position, the same card; side by side, one crop each
await render(VH(730 - 8)); // C5's end (0.5034 − a little: executeToolCalls open)
const c5 = await pg.evaluate(() => { const c = window.__circle.cards().find((x) => x.name === 'executeToolCalls'); return { x: c.x, y: c.y }; });
const c5box = await pg.locator('.cardslot[data-card="executeToolCalls"] .open.ex').boundingBox();
await pg.screenshot({ path: `${out}/stop4-c5.png` });
await render(stopP(3, 0.9));
const s4 = await pg.evaluate(() => { const c = window.__circle.cards().find((x) => x.name === 'executeToolCalls'); return { x: c.x, y: c.y }; });
await pg.screenshot({ path: `${out}/stop4-c8.png` });
res.c2 = { c5: c5, stop4: s4, samePosition: c5.x === s4.x && c5.y === s4.y, header: await pg.$eval('.cardslot[data-card="executeToolCalls"] .small .r-card-head', (e) => e.textContent) };

// check 3: lit lines of every step view, read from the page's code blocks (line numbers = the block's first line + the index of the lit line)
res.c3 = await pg.evaluate((exp) => exp.map((e, i) => {
  const block = document.querySelector(`.tstop[data-tstop="${i}"] .r-code`);
  const start = Number(block.style.getPropertyValue('--start')) + 1;
  const lines = [...block.querySelectorAll('.line')];
  const lit = lines.map((l, k) => (l.classList.contains('lit') ? start + k : null)).filter((x) => x !== null);
  return { id: e.id, expected: e.lines, lit: [lit[0], lit[lit.length - 1]], equal: lit[0] === e.lines[0] && lit[lit.length - 1] === Math.min(e.lines[1], start + lines.length - 1) };
}), expected);

// check 4: the camera centres the stop's card in the canvas frame (side bar's right edge … window's right edge; top … the stage's top)
res.c4 = [];
for (let i = 0; i < 6; i++) {
  const p = stopP(i, 0.95);
  await render(p);
  const r = await pg.evaluate((name) => {
    const el = document.querySelector(`.cardslot[data-card="${name}"] .cardface.small`).getBoundingClientRect();
    const sb = document.querySelector('#circle .sb').getBoundingClientRect();
    const vp = document.querySelector('#circle .vp').getBoundingClientRect();
    const st = document.querySelector('#circle .tstage').getBoundingClientRect();
    const sc = document.querySelector('#circle .r-win').getBoundingClientRect().width / 1100;
    const f = { cx: (sb.right + vp.right) / 2, cy: (vp.top + st.top) / 2 };
    return { dxPx: +((el.left + el.width / 2 - f.cx)).toFixed(2), dyPx: +((el.top + el.height / 2 - f.cy)).toFixed(2), designPx: [+((el.left + el.width / 2 - f.cx) / sc).toFixed(2), +((el.top + el.height / 2 - f.cy) / sc).toFixed(2)] };
  }, ['runAgentLoop', 'runLoop', 'streamAssistantResponse', 'executeToolCalls', 'executeToolCallsSequential', 'executePreparedToolCall'][i]);
  res.c4.push({ stop: i + 1, ...r });
}

// check 5: route segments start and end at card edges at every p (200 samples over C7 and C8) wherever a segment is drawn
res.c5 = await pg.evaluate(([p0, p1]) => {
  const names = ['runAgentLoop', 'runLoop', 'streamAssistantResponse', 'executeToolCalls', 'executeToolCallsSequential', 'executePreparedToolCall'];
  const segs = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5]];
  let drawn = 0, bad = 0, worst = 0, hidden = 0;
  for (let i = 0; i < 200; i++) {
    const p = p0 + ((p1 - p0) * i) / 199;
    window.__circle.render(p);
    const cards = window.__circle.cards();
    const ends = [...document.querySelectorAll('.rseg')].map((e) => e.getAttribute('d'));
    const offs = [...document.querySelectorAll('.rdraw')].map((e) => parseFloat(e.style.strokeDashoffset || '1'));
    segs.forEach(([a, b], j) => {
      if (offs[j] >= 0.999 || !ends[j]) return;
      drawn++;
      const m = ends[j].match(/M(-?[\d.]+) (-?[\d.]+)C[^]*? (-?[\d.]+) (-?[\d.]+)$/);
      const A = cards.find((c) => c.name === names[a]), B = cards.find((c) => c.name === names[b]);
      if (!A || !B || A.o < 0.2 || B.o < 0.2) { hidden++; return; } // a segment never draws toward a card that is not there
      const dA = Math.hypot(Number(m[1]) - (A.x + 240), Number(m[2]) - (A.y + 23));
      const dB = Math.hypot(Number(m[3]) - B.x, Number(m[4]) - (B.y + 23));
      worst = Math.max(worst, dA, dB);
      if (dA > 0.01 || dB > 0.01) bad++;
    });
  }
  return { samples: 200, segmentsDrawn: drawn, segmentsDrawnTowardAMissingCard: hidden, endpointsOffEdge: bad, worstEndpointErrorPx: +worst.toFixed(3) };
}, [VH(900), VH(1320)]);

// check 6: the stage's text equals the step's text, verbatim (Mermaid block removed; inline code marks and bold marks are markup, not text)
res.c6 = await pg.evaluate((exp) => exp.map((e, i) => {
  const t = document.querySelector(`.tstop[data-tstop="${i}"]`);
  const text = t.querySelector('.tcopy p').textContent;
  const want = e.text.replace(/`/g, '').replace(/\*\*/g, '');
  return { id: e.id, titleEqual: t.querySelector('.tcopy h4').textContent === e.title, textEqual: text === want };
}), expected);

// round trip 1 → 0 → 1 at G20, with real scrolling
await pg.goto((process.env.BASE ?? 'http://localhost:4321') + '/lab/circle', { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
const go = async (p) => { await pg.evaluate((p) => { const s = document.getElementById('circle'); scrollTo(0, p * (s.offsetHeight - innerHeight)); }, p); await pg.waitForTimeout(300); };
await go(1); const g1 = await pg.screenshot();
await go(0); await go(0.5); await go(1.0 - 1e-9 > 0 ? 0 : 0); await go(1);
const g2 = await pg.screenshot();
const diff = (x, y) => pg.evaluate(async ([x, y]) => {
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
  const px = async (s) => { const i = await load(s); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
  const [d1, d2] = [await px(x), await px(y)]; let n = 0, max = 0;
  for (let k = 0; k < d1.length; k += 4) { const m = Math.max(Math.abs(d1[k] - d2[k]), Math.abs(d1[k + 1] - d2[k + 1]), Math.abs(d1[k + 2] - d2[k + 2])); if (m > max) max = m; if (m > 8) n++; }
  return { over8: n, max };
}, [x.toString('base64'), y.toString('base64')]);
res.roundTrip_G20 = await diff(g1, g2);
writeFileSync(`${out}/g20-a.png`, g1);
console.log(JSON.stringify(res, null, 1));
await b.close();
