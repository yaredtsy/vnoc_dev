// E9d: text contrast with level d against the same page without the grid layer (08 §8: ≥ 4.5 and within 3 % of today's). For each scroll position (and each
// circle G frame): two screenshots with every glyph made transparent, the grid layer (and the lights in it) shown / hidden; for every text box, per pixel:
// the contrast of the text colour (its alpha and its ancestors' opacity applied) over that pixel, with and without the grid.
//   BASE=http://localhost:4322 node scripts/lab/e9contrast.mjs [--w 1440 --h 900] [--scheme dark] [--v d]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const W = Number(a.w ?? 1440), H = Number(a.h ?? 900), scheme = a.scheme ?? 'dark', v = a.v ?? 'd';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4322';
const NOTEXT = 'main *, main *::before, main *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; caret-color: transparent !important }';
const OFF = '.bd .gr { display: none !important }';
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: W, height: H }, colorScheme: scheme });
const calc = await b.newPage(); await calc.setContent('<canvas></canvas>');
const textBoxes = () => pg.evaluate((top) => {
  const out = [];
  const w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement; if (el.closest('.r-fit, video, svg, script, style, [hidden], .sr-only, .bd')) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) o *= +getComputedStyle(e).opacity; if (o < 0.05) continue;
    const col = cs.color.match(/[\d.]+/g).map(Number); const alpha = (col[3] ?? 1) * o;
    const r = document.createRange(); r.selectNodeContents(n);
    let cl = [0, top, innerWidth, innerHeight];
    for (let e = el; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const k = e.getBoundingClientRect(); cl = [Math.max(cl[0], k.left), Math.max(cl[1], k.top), Math.min(cl[2], k.right), Math.min(cl[3], k.bottom)]; } }
    const tag = el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '');
    for (const q of r.getClientRects()) {
      const x0 = Math.max(q.left, cl[0]), y0 = Math.max(q.top, cl[1]), x1 = Math.min(q.right, cl[2]), y1 = Math.min(q.bottom, cl[3]);
      if (x1 - x0 < 1 || y1 - y0 < 1) continue;
      out.push({ box: [x0, y0, x1 - x0, y1 - y0], rgb: col.slice(0, 3), alpha, text: n.textContent.trim().slice(0, 30), tag, docY: Math.round(y0 + scrollY) });
    }
  }
  return out;
}, 57);
async function measure(on, off, items) {
  return calc.evaluate(async ([on, off, items, vw]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
    const [A, B] = await Promise.all([load(on), load(off)]);
    const cv = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; };
    const da = cv(A), db = cv(B), sc = A.width / vw;
    const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const ratio = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    return items.map((it) => {
      const [x, y, w, h] = it.box; let minA = 99, minB = 99, drop = 0, n = 0; const sa = [0, 0, 0], sb = [0, 0, 0];
      for (let yy = Math.max(0, Math.floor(y * sc)); yy < Math.min(A.height, Math.ceil((y + h) * sc)); yy++)
        for (let xx = Math.max(0, Math.floor(x * sc)); xx < Math.min(A.width, Math.ceil((x + w) * sc)); xx++) {
          const k = (yy * A.width + xx) * 4;
          const eff = (d) => [0, 1, 2].map((c) => it.alpha * it.rgb[c] + (1 - it.alpha) * d[k + c]);
          const ra = ratio(lum(...eff(da)), lum(da[k], da[k + 1], da[k + 2])), rb = ratio(lum(...eff(db)), lum(db[k], db[k + 1], db[k + 2]));
          for (let c = 0; c < 3; c++) { sa[c] += da[k + c]; sb[c] += db[k + c]; }
          if (ra < minA) minA = ra; if (rb < minB) minB = rb; const dr = (rb - ra) / rb * 100; if (dr > drop) drop = dr; n++;
        }
      // the box as a whole: the text over the mean background colour of its box (the grid's lines cover ~4 % of a box)
      const mean = (s2) => s2.map((c) => c / Math.max(1, n)), over = (m) => ratio(lum(...[0, 1, 2].map((c) => it.alpha * it.rgb[c] + (1 - it.alpha) * m[c])), lum(...m));
      const ma = over(mean(sa)), mb = over(mean(sb));
      return { ...it, minA, minB, drop, n, meanA: ma, meanB: mb, dropMean: (mb - ma) / mb * 100 };
    });
  }, [on.toString('base64'), off.toString('base64'), items, W]);
}
const seen = new Map(); let frames = 0;
async function frame(label) {
  const items = await textBoxes();
  const s1 = await pg.addStyleTag({ content: NOTEXT });
  const hide = await pg.addStyleTag({ content: OFF });
  await pg.waitForTimeout(80); const off = await pg.screenshot();
  await hide.evaluate((e) => e.remove()); await pg.waitForTimeout(80); const on = await pg.screenshot();
  await s1.evaluate((e) => e.remove());
  for (const m of await measure(on, off, items)) {
    const key = `${m.text}|${m.tag}|${m.docY}|${Math.round(m.box[0])}`; const old = seen.get(key);
    if (!old || m.drop > old.drop || m.dropMean > old.dropMean) seen.set(key, { ...m, at: label });
  }
  frames++;
}
async function open(q) {
  await pg.goto(`${base}/lab/backdrop?v=${v}${q}`, { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important} .bd-r{display:none!important}' });
  if (W >= 768) await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await pg.waitForTimeout(400);
}
await open('');
const total = await pg.evaluate(() => document.documentElement.scrollHeight);
const circ = await pg.evaluate(() => { const c = document.getElementById('circle'); return c && getComputedStyle(c).display !== 'none' ? [c.offsetTop, c.offsetTop + c.offsetHeight] : null; });
for (let y = 0; y < total; y += H - 120) {
  if (circ && y + H > circ[0] + 60 && y < circ[1] - 60) { y = circ[1] - (H - 120) + 120 - 1; continue; }
  await pg.evaluate((y) => scrollTo(0, y), y); await pg.waitForTimeout(900); await frame(`y=${y}`);
}
if (circ) {
  const G = JSON.parse(readFileSync(new URL('./g.json', import.meta.url), 'utf8')).G;
  for (let i = 0; i < G.length; i++) { await open(`&p=${G[i]}`); await pg.evaluate(() => scrollTo(0, document.getElementById('circle').offsetTop + 2)); await pg.waitForTimeout(450); await frame(`G${i + 1}`); }
}
await b.close();
const all = [...seen.values()];
const lo = (k) => all.reduce((m, x) => (x[k] < m[k] ? x : m)), hi = (k) => all.reduce((m, x) => (x[k] > m[k] ? x : m));
const f = (x) => ({ text: x.text, tag: x.tag, at: x.at, alpha: +x.alpha.toFixed(2), worstPixel: [+x.minA.toFixed(2), +x.minB.toFixed(2)], boxMean: [+x.meanA.toFixed(2), +x.meanB.toFixed(2)], dropPixelPct: +x.drop.toFixed(2), dropMeanPct: +x.dropMean.toFixed(3) });
// [with d, without]
const rep = { w: W, scheme, v, frames, elements: all.length,
  boxMean: { minWithD: f(lo('meanA')), minWithout: f(lo('meanB')), largestDrop: f(hi('dropMean')), below45WithD: all.filter((x) => x.meanA < 4.5).length, below45Without: all.filter((x) => x.meanB < 4.5).length, dropOver3pct: all.filter((x) => x.dropMean > 3).length },
  worstPixel: { minWithD: f(lo('minA')), minWithout: f(lo('minB')), largestDrop: f(hi('drop')), below45WithD: all.filter((x) => x.minA < 4.5).length, below45Without: all.filter((x) => x.minB < 4.5).length, dropOver3pct: all.filter((x) => x.drop > 3).length },
  lowOnBoth: all.filter((x) => x.minB < 4.5).slice(0, 12).map(f) };
mkdirSync('out/e9c', { recursive: true }); writeFileSync(`out/e9c/contrast-${W}-${scheme}.json`, JSON.stringify(rep, null, 1));
console.log(JSON.stringify(rep, null, 1));
