// E9: no backdrop pixel under any text box (08 §4 rule 1). For each viewport position: screenshot with the backdrop on and off (same page, same text), diff
// the two, and count the differing pixels inside every text box (each text node's client rects, outside the replica windows, which are opaque).
// Signals are hidden in both (they are moving and checked by 08 §4 rule 1's own exception); the glow, the rails, the joins and the dots are in.
//   BASE=http://localhost:4322 node scripts/lab/e9text.mjs [--w 1440 --h 900] [--scheme dark] [--v c]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const W = Number(a.w ?? 1440), H = Number(a.h ?? 900), scheme = a.scheme ?? 'dark', v = a.v ?? 'c';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4322';
const OFF = '.bd, .bd-gs { display: none !important } main > *::before, main > *::after, .hero .wide::before, .hero .wide::after { content: none !important }';
const HIDE_SIG = '.bd-trk, .bd-j { display: none !important }';
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: W, height: H }, colorScheme: scheme });
// diff two PNG buffers inside boxes, in the browser (a canvas), so no image library is needed
const diffPage = await b.newPage();
await diffPage.setContent('<canvas id=c></canvas>');
async function diffBoxes(on, off, boxes) {
  return diffPage.evaluate(async ([on, off, boxes, vw, bg]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
    const [A, B] = await Promise.all([load(on), load(off)]);
    const cv = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height); };
    const da = cv(A), db = cv(B), out = []; const sc = A.width / vw;
    for (const [x, y, w, h, t] of boxes) {
      let n = 0, mx = 0;
      for (let yy = Math.max(0, Math.floor(y * sc)); yy < Math.min(A.height, Math.ceil((y + h) * sc)); yy++)
        for (let xx = Math.max(0, Math.floor(x * sc)); xx < Math.min(A.width, Math.ceil((x + w) * sc)); xx++) {
          const k = (yy * A.width + xx) * 4; const d = Math.max(Math.abs(da.data[k] - db.data[k]), Math.abs(da.data[k + 1] - db.data[k + 1]), Math.abs(da.data[k + 2] - db.data[k + 2]));
          // only where the page is plain background without the backdrop: a glyph's edge pixel or a chip's corner can differ by 1 – 2 / 255 between two compositions of the same text
          const plain = db.data[k] === bg[0] && db.data[k + 1] === bg[1] && db.data[k + 2] === bg[2];
          if (d > 0 && plain) { n++; if (d > mx) mx = d; }
        }
      if (n) out.push({ t, box: [x, y, w, h].map(Math.round), pixels: n, maxDelta: mx });
    }
    return out;
  }, [on.toString('base64'), off.toString('base64'), boxes, W, BG]);
}
const textBoxes = () => pg.evaluate((top) => {
  const out = [], seen = new Set();
  const w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement; if (el.closest('.r-fit, .circle-static .r-fit, video, svg, script, style, [hidden], .sr-only')) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) o *= +getComputedStyle(e).opacity; if (o < 0.05) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    // the visible part of the text: clipped by every ancestor that clips (overflow other than visible)
    let cl = [0, top, innerWidth, innerHeight];
    for (let e = el; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const k = e.getBoundingClientRect(); cl = [Math.max(cl[0], k.left), Math.max(cl[1], k.top), Math.min(cl[2], k.right), Math.min(cl[3], k.bottom)]; } }
    for (const q of r.getClientRects()) {
      const x0 = Math.max(q.left, cl[0]), y0 = Math.max(q.top, cl[1]), x1 = Math.min(q.right, cl[2]), y1 = Math.min(q.bottom, cl[3]);
      if (x1 - x0 < 1 || y1 - y0 < 1) continue; out.push([x0, y0, x1 - x0, y1 - y0, n.textContent.trim().slice(0, 28)]);
    }
  }
  return out;
}, 57);
let BG = [0, 0, 0];
const report = { w: W, h: H, scheme, v, frames: 0, boxes: 0, violations: [], dumped: 0 };
async function frame(label) {
  BG = await pg.evaluate(() => getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0, 3).map(Number));
  const boxes = await textBoxes();
  await pg.addStyleTag({ content: OFF }).then((s) => (pg.__off = s));
  await pg.waitForTimeout(80);
  const off = await pg.screenshot();
  await pg.evaluate(() => { document.querySelectorAll('style').forEach((s) => { if (s.textContent.startsWith('.bd, .bd-gs { display: none')) s.remove(); }); });
  await pg.waitForTimeout(80);
  const on = await pg.screenshot();
  const bad = await diffBoxes(on, off, boxes);
  report.frames++; report.boxes += boxes.length;
  bad.forEach((x) => report.violations.push({ at: label, ...x }));
  if (bad.length && a.dump && report.dumped++ < Number(a.dump)) { mkdirSync('out/e9/dump', { recursive: true }); writeFileSync(`out/e9/dump/${label}-on.png`, on); writeFileSync(`out/e9/dump/${label}-off.png`, off); }
}
async function open(q) {
  await pg.goto(`${base}/lab/backdrop?v=${v}${q}`, { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' + HIDE_SIG });
  if (W >= 768) await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await pg.waitForTimeout(400);
}
// 1. the page outside the circle, scrolled in steps (the circle's scroll length is skipped: the section is pinned and checked at G1 – G20 below)
await open('');
const total = await pg.evaluate(() => document.documentElement.scrollHeight);
const circ = await pg.evaluate(() => { const c = document.getElementById('circle'); return c && getComputedStyle(c).display !== 'none' ? [c.offsetTop, c.offsetTop + c.offsetHeight] : null; });
for (let y = 0; y < total; y += H - 120) {
  if (circ && y + H > circ[0] + 60 && y < circ[1] - 60) { y = circ[1] - (H - 120) + 120 - 1; continue; }
  await pg.evaluate((y) => scrollTo(0, y), y); await pg.waitForTimeout(150); await frame(`y=${y}`);
}
// 2. the circle at G1 – G20
if (circ) {
  const G = JSON.parse((await import('node:fs')).readFileSync(new URL('./g.json', import.meta.url), 'utf8')).G;
  for (let i = 0; i < G.length; i++) {
    await open(`&p=${G[i]}`);
    await pg.evaluate(() => scrollTo(0, document.getElementById('circle').offsetTop + 2)); await pg.waitForTimeout(450);
    await frame(`G${i + 1}`);
  }
}
await b.close();
mkdirSync('out/e9', { recursive: true });
writeFileSync(`out/e9/text-${W}-${scheme}.json`, JSON.stringify(report, null, 1));
console.log(JSON.stringify({ w: W, scheme, v, frames: report.frames, textBoxes: report.boxes, underText: report.violations.length, sample: report.violations.slice(0, 6) }));
