// E5 checks (plan/scroll-story-2/05 §E5) on /lab/circle: pi's page in the docs panel against the page alone.
//   node scripts/lab/e5check.mjs --scratch <dir> [--out out/e5-checks]
// The page alone is a scratch copy of src/demo/pi/doc-executeToolCalls.html (frontmatter removed) in <dir>: it is stepped with its own Back /
// Next buttons (reduced motion makes each step immediate); nothing is injected into the page's script.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = resolve(a.out ?? 'out/e5-checks'); mkdirSync(out, { recursive: true });
const scratch = resolve(a.scratch); mkdirSync(scratch, { recursive: true });
const raw = readFileSync('src/demo/pi/doc-executeToolCalls.html', 'utf8');
writeFileSync(`${scratch}/page.html`, raw.replace(/^---\n[\s\S]*?\n---\n/, ''));
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const res = {};

// chapter maths (04 §1): C6 starts at 900 vh of 1450; its clock runs over local t 0.28 – 0.70
const C6P = (t) => (730 + 0.0 + 0) / 1450 * 0 + (730 + t * 170) / 1450;
const clockP = (k) => C6P(0.28 + 0.42 * (k / 16));
const DARK = ':root{--vnoc-bg:#1f1f1f;--vnoc-fg:#cccccc;--vnoc-muted:#9d9d9d;--vnoc-border:#2b2b2b;--vnoc-accent:#4daafc;--vnoc-warn:#cca700;color-scheme:dark}';

// ---- the page alone, stepped by its own buttons: status text and the picture's geometry at every tick
const ctxA = await b.newContext({ viewport: { width: 379, height: 900 }, deviceScaleFactor: 0.815, reducedMotion: 'reduce', colorScheme: 'dark' });
const A = await ctxA.newPage();
await A.goto(`file://${scratch}/page.html`);
await A.addStyleTag({ content: DARK });
const geom = (root) => root.evaluate((r) => {
  const q = (s) => [...document.querySelectorAll(s)];
  const svg = document.querySelector('figure.diagram svg').getBoundingClientRect();
  const u = svg.width / 340;
  return {
    bars: q('.bar[data-lane]').map((e) => { const r = e.getBoundingClientRect(); return [+(r.width / u).toFixed(2), getComputedStyle(e).visibility]; }),
    labels: q('.bl').map((e) => getComputedStyle(e).visibility),
    chips: q('.chip[data-lane], .cl').map((e) => getComputedStyle(e).visibility),
  };
});
// Back to 0
for (let i = 0; i < 17; i++) { const d = await A.$eval('[data-back]', (e) => e.disabled); if (d) break; await A.click('[data-back]'); }
const pageA = [];
for (let k = 0; k <= 16; k++) {
  pageA.push({ k, status: await A.$eval('[data-status]', (e) => e.textContent), geom: await geom(A) });
  if (k === 0 || k % 4 === 0) await A.locator('figure.diagram').screenshot({ path: `${out}/fig-page-${k}.png` });
  if (k < 16) await A.click('[data-next]');
}

// ---- mine, at the same ticks
const M = await b.newPage({ viewport: { width: 1440, height: 900 } });
const logs = [];
M.on('console', (m) => logs.push(`${m.type()}: ${m.text()}`));
M.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));
await M.goto('http://localhost:4321/lab/circle?p=0', { waitUntil: 'networkidle' });
await M.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
const mine = [];
const geomMine = () => M.evaluate(() => {
  const sr = document.querySelector('#circle .doc-host').shadowRoot;
  const q = (s) => [...sr.querySelectorAll(s)];
  const svg = sr.querySelector('figure.diagram svg').getBoundingClientRect();
  const u = svg.width / 340;
  return {
    bars: q('.bar[data-lane]').map((e) => { const r = e.getBoundingClientRect(); return [+(r.width / u).toFixed(2), getComputedStyle(e).visibility]; }),
    labels: q('.bl').map((e) => getComputedStyle(e).visibility),
    chips: q('.chip[data-lane], .cl').map((e) => getComputedStyle(e).visibility),
  };
});
// A bar starts, ends or a chip shows exactly on a tick, and the scroll cannot hit an integer clock exactly (float rounding): so mine is
// taken a hair before (clock k − 6e-5) and a hair after (k + 6e-5); an element matches the page if it equals the page's state in either.
const EPS = 2e-7;
for (let k = 0; k <= 16; k++) {
  const lo = clockP(k) - EPS, hi = clockP(k) + EPS;
  await M.evaluate((p) => window.__circle.render(p), k === 16 ? clockP(k) : hi);
  const gHi = await geomMine();
  await M.evaluate((p) => window.__circle.render(p), k === 0 ? clockP(k) : lo);
  const gLo = await geomMine();
  const status = await M.evaluate(() => window.__circle.docs().status); // at clock k − ε: the tick is k (the page's ceil), as the page's own step to k
  mine.push({ k, status, geom: gHi, geomLo: gLo });
  await M.evaluate((p) => window.__circle.render(p), k === 16 ? clockP(k) : hi);
  if (k === 0 || k % 4 === 0) await M.locator('#circle .doc-host figure.diagram').screenshot({ path: `${out}/fig-mine-${k}.png` });
}

// check 2: the figure, per element
let maxW = 0, visMismatch = 0, worst = null;
const mism = [];
for (let k = 0; k <= 16; k++) {
  const x = pageA[k].geom, y = mine[k].geom, z = mine[k].geomLo;
  x.bars.forEach(([w, v], i) => { const d = Math.min(Math.abs(w - y.bars[i][0]), Math.abs(w - z.bars[i][0])); if (d > maxW) { maxW = d; worst = { k, i, page: w, mine: [y.bars[i][0], z.bars[i][0]] }; } if (v !== y.bars[i][1] && v !== z.bars[i][1]) { visMismatch++; mism.push(['bar', k, i, v, y.bars[i][1], z.bars[i][1]]); } });
  x.labels.forEach((v, i) => { if (v !== y.labels[i] && v !== z.labels[i]) { visMismatch++; mism.push(['label', k, i, v, y.labels[i], z.labels[i]]); } });
  x.chips.forEach((v, i) => { if (v !== y.chips[i] && v !== z.chips[i]) { visMismatch++; mism.push(['chip', k, i, v, y.chips[i], z.chips[i]]); } });
}
res.c2 = { clocks: [0, 4, 8, 12, 16], maxBarWidthDiffUserUnits: +maxW.toFixed(2), worst, visibilityMismatches: visMismatch, firstMismatches: mism.slice(0, 6), elements: 18 + 18 + 12, ticksCompared: 17 };

// check 3: the status line at every tick
const bad = [];
for (let k = 0; k <= 16; k++) { const want = k === 0 ? '' : pageA[k].status; /* the page's "Press Play…" at 0 is wrong without its buttons: empty */ if (want !== mine[k].status) bad.push({ k, page: want, mine: mine[k].status }); }
res.c3 = { ticks: 17, equal: 17 - bad.length, mismatches: bad };

// check 5: no leak, no script
await M.evaluate((p) => window.__circle.render(p), C6P(0.6));
const panelLeft = await M.evaluate(() => document.querySelector('#circle .docs').getBoundingClientRect().left);
const withPage = await M.screenshot({ clip: { x: 0, y: 0, width: Math.floor(panelLeft) - 3, height: 900 } });
await M.evaluate(() => { const h = document.querySelector('#circle .doc-host'); h.dataset.keep = h.outerHTML; h.replaceChildren(); });
await M.evaluate((p) => window.__circle.render(p), C6P(0.6));
const noPage = await M.screenshot({ clip: { x: 0, y: 0, width: Math.floor(panelLeft) - 3, height: 900 } });
const dpx = (x, y) => M.evaluate(async ([x, y]) => {
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
  const px = async (s) => { const i = await load(s); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
  const [d1, d2] = [await px(x), await px(y)]; let n = 0, max = 0;
  for (let k = 0; k < d1.length; k += 4) { const m = Math.max(Math.abs(d1[k] - d2[k]), Math.abs(d1[k + 1] - d2[k + 1]), Math.abs(d1[k + 2] - d2[k + 2])); if (m > max) max = m; if (m > 8) n++; }
  return { over8: n, max };
}, [x.toString('base64'), y.toString('base64')]);
res.c5_leak = { regionLeftOfPanel: `0 – ${Math.floor(panelLeft) - 3} px`, ...(await dpx(withPage, noPage)) };
// fresh page for script / console / stepper checks (the DOM above was emptied)
await M.goto('http://localhost:4321/lab/circle?p=0', { waitUntil: 'networkidle' });
for (let i = 0; i <= 40; i++) await M.evaluate((p) => window.__circle.render(p), C6P(i / 40));
res.c5_script = await M.evaluate(() => {
  const sr = document.querySelector('#circle .doc-host').shadowRoot;
  const bar = sr.querySelector('.stepper-bar');
  return { scriptsInShadowRoot: sr.querySelectorAll('script').length, stepperBarDisplay: getComputedStyle(bar).display, buttonsVisible: [...sr.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width > 0).length };
});
res.c5_console = logs.filter((l) => !/Download the React DevTools|\[vite\]|astro/i.test(l));

// check 6: scrolling back restores the clock and the frame
const at = (t) => C6P(t);
await M.evaluate((p) => window.__circle.render(p), at(0.2));
const s0 = await M.screenshot();
await M.evaluate((p) => window.__circle.render(p), at(0.95));
await M.evaluate((p) => window.__circle.render(p), at(0.5));
await M.evaluate((p) => window.__circle.render(p), at(0.2));
const s1 = await M.screenshot();
res.c6 = { clockAtStart: await M.evaluate(() => window.__circle.docs().clock), roundTrip: await dpx(s0, s1) };

// check 4: Layout events while scrolling C6 (trace)
await M.goto('http://localhost:4321/lab/circle', { waitUntil: 'networkidle' });
await M.waitForTimeout(500);
await b.startTracing(M, { path: `${out}/c6-trace.json`, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
const frames = await M.evaluate(async ([p0, p1]) => {
  const total = document.getElementById('circle').offsetHeight - innerHeight;
  let y = p0 * total, last = performance.now(), n = 0, worst = 0;
  const rms = [];
  scrollTo(0, y);
  await new Promise((done) => { function tick(now) { worst = Math.max(worst, now - last); last = now; n++; rms.push(window.__circle.stats().lastMs); y += 7.5; if (y > p1 * total) return done(); scrollTo(0, y); requestAnimationFrame(tick); } requestAnimationFrame(tick); });
  rms.sort((a, b) => a - b);
  return { frames: n, worstFrameMs: +worst.toFixed(1), renderMs: { median: +rms[rms.length >> 1].toFixed(2), p99: +rms[Math.floor(rms.length * 0.99)].toFixed(2), worst: +rms.at(-1).toFixed(2) } };
}, [C6P(0), C6P(1)]);
await b.stopTracing();
const tr = JSON.parse(readFileSync(`${out}/c6-trace.json`, 'utf8'));
const ev = (tr.traceEvents ?? tr);
const count = (n) => ev.filter((e) => e.name === n && (e.ph === 'X' || e.ph === 'B'));
const layouts = count('Layout');
res.c4 = { ...frames, layoutEvents: layouts.length, layoutTotalMs: +(layouts.reduce((s, e) => s + (e.dur ?? 0), 0) / 1000).toFixed(2), layoutMaxMs: +(Math.max(0, ...layouts.map((e) => e.dur ?? 0)) / 1000).toFixed(2), layoutOver1ms: layouts.filter((e) => (e.dur ?? 0) > 1000).length, layoutMedianMs: +((layouts.map((e) => e.dur ?? 0).sort((a, b) => a - b)[layouts.length >> 1] ?? 0) / 1000).toFixed(2), updateLayoutTree: count('UpdateLayoutTree').length, ticksInRange: 16 };
console.log(JSON.stringify(res, null, 1));
await b.close();
