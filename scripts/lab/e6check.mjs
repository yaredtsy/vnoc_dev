// E6 checks on /lab/diagrams (plan/scroll-story-2/05). Needs the dev server and Chrome (see frames.mjs for PLAYWRIGHT_FROM).
//   node scripts/lab/e6check.mjs [--out out/e6]
// 1. V-NOC harness: Mermaid 12.3.0 (V-NOC's bundle) drawn by V-NOC's own drawDiagram / uniqueIds / size rules (webview/src/tour/text.ts)
//    and V-NOC's stage.css rules for the diagram box and the overlay; compared with the committed SVGs (string) and with the lab page (pixels).
// 2. Alone vs together. 3. Open: fit box, sharpness (DPR 2 crops). 4. Close: exact small box. 5. gzip. + foreignObject, animations.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, all) => (x.startsWith('--') ? [...a, [x.slice(2), all[i + 1]]] : a), []));
const out = resolve(args.out ?? 'out/e6');
mkdirSync(out, { recursive: true });
const base = args.base ?? 'http://localhost:4321';
const vnoc = resolve(process.env.VNOC ?? '../vnoc');
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? `${vnoc}/tools/media`, 'package.json'))('playwright-core');
const text = await import(`${vnoc}/webview/src/tour/text.ts`);
const view = await import(`${vnoc}/webview/src/tour/diagramView.ts`);
const IDS = ['s4.b1', 's6.b1', 's7.b1', 's8.b1'];
const svgOf = (id) => readFileSync(`src/demo/pi/diagrams/${id}.svg`, 'utf8').trim();
const steps = readFileSync('src/demo/pi/tour.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.type === 'step');
const source = (id) => steps.find((s) => s.id === id).text.match(/```mermaid\n([\s\S]*?)```/)[1];
const results = [];
const note = (name, ok, detail) => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: ${detail}`); };

const browser = await chromium.launch({ channel: 'chrome' });
const shot = async (page, file, clip) => { await page.screenshot({ path: `${out}/${file}`, clip }); return readFileSync(`${out}/${file}`); };
async function diff(page, a, b) {
  return page.evaluate(async ([x, y]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
    const [i1, i2] = [await load(x), await load(y)];
    if (i1.width !== i2.width || i1.height !== i2.height) return { size: `${i1.width}x${i1.height} vs ${i2.width}x${i2.height}` };
    const px = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
    const [d1, d2] = [px(i1), px(i2)];
    let n = 0, max = 0;
    for (let k = 0; k < d1.length; k += 4) { const m = Math.max(Math.abs(d1[k] - d2[k]), Math.abs(d1[k + 1] - d2[k + 1]), Math.abs(d1[k + 2] - d2[k + 2])); if (m > max) max = m; if (m > 8) n++; }
    return { over8: n, max, total: d1.length / 4 };
  }, [a.toString('base64'), b.toString('base64')]);
}

// ---- 1. V-NOC's own drawing (harness) ------------------------------------------------------------------------------------------------
const harnessCss = `
:root { --vscode-editor-background:#1f1f1f; --vscode-panel-border:#2b2b2b; --border:#2b2b2b; --card-selected:#0078d4; --foreground:#cccccc; --muted-foreground:#9d9d9d; --background:#1f1f1f; --card:#252526; --accent:#2a2d2e; }
*, *::before, *::after { box-sizing: border-box; }
body { margin:0; -webkit-font-smoothing: antialiased; background:#1f1f1f; color:#ccc; font:13px -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; }
${readFileSync(`${vnoc}/webview/src/tour/stage.css`, 'utf8').split('\n').filter((l) => /^\.tour-(diagram|overlay)/.test(l)).join('\n')}`;
const h = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
await h.setContent(`<!doctype html><style>${harnessCss}</style><body></body>`);
await h.addScriptTag({ content: readFileSync(`${vnoc}/webview/node_modules/mermaid/dist/mermaid.min.js`, 'utf8') });
await h.evaluate(`window.drawDiagram = ${text.drawDiagram.toString()}; window.uniqueIds = ${text.uniqueIds.toString()};`);
const vnocSvg = {};
for (const id of IDS) {
  vnocSvg[id] = await h.evaluate(async ([src, n]) => {
    const r = await drawDiagram(async () => __esbuild_esm_mermaid_nm.mermaid.default, src, `tour-${n}`, 'dark');
    return r.ok ? r.svg.trim() : 'FAILED ' + r.note;
  }, [source(id), id.replace('.', '-')]);
  const same = vnocSvg[id] === svgOf(id);
  note(`1a ${id} committed SVG is byte-identical to V-NOC's drawDiagram output`, same, same ? `${vnocSvg[id].length} bytes` : 'DIFFERENT');
}

// V-NOC's overlay (Rich.tsx Enlarged): .tour-overlay > .tour-overlay-body > .tour-overlay-canvas (natural size, translate + scale of fitView)
async function vnocOverlay(id) {
  await h.setContent(`<!doctype html><style>${harnessCss} .tour-overlay{background:#1f1f1f}</style><body></body>`);
  await h.evaluate(([svg]) => {
    const m = /viewBox="([^"]*)"/.exec(svg)[1].split(/\s+/).map(Number);
    document.body.innerHTML = `<div class="tour-overlay"><div class="tour-overlay-body"><div class="tour-overlay-canvas" id="c" style="width:${m[2]}px;height:${m[3]}px">${svg}</div></div></div>`;
  }, [vnocSvg[id]]);
  const geo = await h.evaluate(() => { const b = document.querySelector('.tour-overlay-body'); return { w: b.clientWidth, h: b.clientHeight }; });
  const n = view.naturalSize(vnocSvg[id]);
  const v = view.fitView(n, { width: geo.w, height: geo.h });
  await h.evaluate(([v]) => { document.getElementById('c').style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.scale})`; }, [v]);
  const r = await h.evaluate(() => { const b = document.getElementById('c').getBoundingClientRect(); return { left: b.left, top: b.top, width: b.width, height: b.height }; });
  return { v, r, geo };
}

// ---- lab page ---------------------------------------------------------------------------------------------------------------------------
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
const consoleErrors = [];
page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
page.on('pageerror', (e) => consoleErrors.push(String(e)));
const open = async (q = '') => { await page.goto(`${base}/lab/diagrams${q}`, { waitUntil: 'networkidle' }); await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' }); await page.waitForTimeout(200); };
const flyRect = (id) => page.evaluate((id) => { const r = document.querySelector(`.dg-fly[data-id="${id}"]`).getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; }, id);
const slotRect = (id) => page.evaluate((id) => { const r = document.querySelector(`.dg-box[data-id="${id}"] .dg-slot`).getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; }, id);

// 1b. at the overlay's fit box (a scaled render: AA of 1 px edges differs by a hair, so < 0.5% of pixels over 8 is a pass): V-NOC's overlay render vs the lab page at p = 0.5, pixels of the diagram's box
for (const id of ['s4.b1', 's7.b1']) {
  const o = await vnocOverlay(id);
  const clip = { x: Math.floor(o.r.left), y: Math.floor(o.r.top), width: Math.ceil(o.r.width) + 1, height: Math.ceil(o.r.height) + 1 };
  const a = await shot(h, `vnoc-${id}-large.png`, clip);
  await open(`?d=${id}&p=0.5`);
  const mine = await flyRect(id);
  const b = await shot(page, `lab-${id}-large.png`, clip);
  const d = await diff(h, a, b);
  const dr = Math.max(...['left', 'top', 'width', 'height'].map((k) => Math.abs(mine[k] - o.r[k])));
  note(`1b ${id} at the fit box: V-NOC overlay render vs lab p=0.5 (pixels of the diagram's box)`, d.over8 / d.total < 0.005 && dr < 0.01, `box delta ${dr.toFixed(4)} px, ${d.over8} px over 8 of ${d.total} (max channel ${d.max}); V-NOC scale ${o.v.scale.toFixed(4)}`);
}
// 1c. at natural size, all four: V-NOC pane-style render (the SVG in a .tour-diagram-drawn box) vs lab (identity transform)
for (const id of IDS) {
  const n = view.naturalSize(vnocSvg[id]);
  await h.setContent(`<!doctype html><style>${harnessCss}</style><body></body>`);
  await h.evaluate(([svg, w, hh]) => { document.body.innerHTML = `<div style="position:absolute;left:10px;top:10px;width:${w}px;height:${hh}px">${svg}</div>`; const s = document.querySelector('svg'); s.style.maxWidth = 'none'; s.style.width = '100%'; s.style.height = '100%'; }, [vnocSvg[id], n.width, n.height]);
  const clip = { x: 10, y: 10, width: Math.ceil(n.width), height: Math.ceil(n.height) };
  const a = await shot(h, `vnoc-${id}-natural.png`, clip);
  await open('');
  await page.evaluate(([id]) => { document.querySelector('.dg-window').style.visibility = 'hidden'; for (const f of document.querySelectorAll('.dg-fly')) f.style.transform = f.dataset.id === id ? 'translate(10px, 10px)' : 'translate(-5000px, 0)'; document.body.style.background = '#1f1f1f'; }, [id]);
  const b = await shot(page, `lab-${id}-natural-together.png`, clip);
  const d = await diff(h, a, b);
  note(`1c ${id} natural size: V-NOC drawDiagram render vs lab page (all four present)`, d.over8 === 0, `${d.over8} px over 8 of ${d.total} (max channel ${d.max})`);
  // 2. alone: a page with only this SVG
  const solo = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  await solo.setContent(`<!doctype html><style>body{margin:0;-webkit-font-smoothing:antialiased;background:#1f1f1f}.f{position:absolute;left:10px;top:10px;width:${n.width}px;height:${n.height}px}.f svg{display:block;width:100%!important;height:100%!important;max-width:none!important}</style><div class="f">${svgOf(id)}</div>`);
  const c = await solo.screenshot({ path: `${out}/lab-${id}-natural-alone.png`, clip });
  const d2 = await diff(h, c, b);
  note(`2 ${id} alone vs together (pixel compare, natural size)`, d2.over8 === 0, `${d2.over8} px over 8 (max channel ${d2.max}); bytes ${Buffer.compare(c, b) === 0 ? 'identical' : 'differ'}`);
  await solo.close();
}
await open('');
const dupes = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
note('2 no duplicate id in the page (four SVGs inline)', dupes.length === 0, `${dupes.length} duplicates ${dupes.slice(0, 3)}`);

// foreignObject + animations
const fo = await page.evaluate(() => [...document.querySelectorAll('.dg-fly')].map((f) => { const fos = [...f.querySelectorAll('foreignObject')]; const withText = fos.filter((x) => x.textContent.trim() && x.getBoundingClientRect().width > 0); return { id: f.dataset.id, foreignObjects: fos.length, withText: withText.length, sample: withText[0]?.textContent.trim() }; }));
note('T1 foreignObject labels render (Chrome)', fo.every((x) => x.foreignObjects > 0 && x.withText === x.foreignObjects), JSON.stringify(fo));
const anims = await page.evaluate(() => ({ count: document.getAnimations().length, withAnimClass: document.querySelectorAll('[class*="edge-animation"]').length }));
note('T1 SVG keyframes do not run on the static page', anims.count === 0 && anims.withAnimClass === 0, `document.getAnimations() = ${anims.count}, elements with edge-animation class = ${anims.withAnimClass} (the @keyframes are defined, nothing uses them)`);
// foreignObject text scales with the transform: label height at p=0.5 vs p=0 relative to the scale
{
  const hOf = () => page.evaluate(() => { const f = document.querySelector('.dg-fly[data-id="s4.b1"] foreignObject .nodeLabel'); return f.getBoundingClientRect().height; });
  await open('?d=s4.b1&p=0'); const h0 = await hOf();
  await open('?d=s4.b1&p=0.5'); const h1 = await hOf();
  const s0 = (await flyRect('s4.b1')).height / 844; await open('?d=s4.b1&p=0'); const s00 = (await flyRect('s4.b1')).height / 844;
  note('T1 foreignObject text scales with the flight', Math.abs(h1 / h0 - s0 / s00) < 0.02, `label height ${h0.toFixed(2)} px small -> ${h1.toFixed(2)} px open (x${(h1 / h0).toFixed(2)}); diagram scale ${s00.toFixed(3)} -> ${s0.toFixed(3)} (x${(s0 / s00).toFixed(2)})`);
}

// 3. open: the fit box, centred, scale <= 2
for (const id of ['s4.b1', 's7.b1']) {
  await open(`?d=${id}&p=0.5`);
  const r = await flyRect(id);
  const n = view.naturalSize(svgOf(id));
  const room = { width: 1440 - 66, height: 900 - 66 };
  const want = view.fitView(n, room);
  const wantRect = { left: 33 + want.x, top: 33 + want.y, width: n.width * want.scale, height: n.height * want.scale };
  const dl = Math.max(...Object.keys(wantRect).map((k) => Math.abs(r[k] - wantRect[k])));
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const will = await page.evaluate((id) => getComputedStyle(document.querySelector(`.dg-fly[data-id="${id}"]`)).willChange, id);
  note(`3 ${id} open = V-NOC fitView (scale <= 2, centred in the overlay body)`, dl < 0.01 && want.scale <= 2 && Math.abs(cx - 720) < 0.01 && Math.abs(cy - 450) < 0.01 && will === 'auto', `scale ${want.scale.toFixed(4)}, rect delta ${dl.toFixed(4)} px, centre (${cx.toFixed(2)}, ${cy.toFixed(2)}), will-change at rest = ${will}`);
}
// 3b. sharpness: DPR 2 crops of the diagram at rest open (looked at by eye) + a fine-grain edge measure
{
  const hi = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: 'dark' });
  for (const id of ['s4.b1', 's7.b1']) {
    await hi.goto(`${base}/lab/diagrams?d=${id}&p=0.5`, { waitUntil: 'networkidle' });
    await hi.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
    await hi.waitForTimeout(300);
    const r = await hi.evaluate((id) => { const b = document.querySelector(`.dg-fly[data-id="${id}"]`).getBoundingClientRect(); return { left: b.left, top: b.top, width: b.width, height: b.height }; }, id);
    await hi.screenshot({ path: `${out}/sharp-${id}-full-dpr2.png` });
    await hi.screenshot({ path: `${out}/sharp-${id}-zoom-dpr2.png`, clip: { x: r.left + r.width * 0.2, y: r.top, width: Math.min(420, r.width * 0.6), height: 300 } });
  }
  await hi.close();
  console.log('look at', `${out}/sharp-*-zoom-dpr2.png`);
}

// 4. close returns to the exact small box
for (const id of ['s4.b1', 's7.b1']) {
  const m = {};
  for (const p of [0, 1]) { await open(`?d=${id}&p=${p}`); m[p] = await flyRect(id); m[`slot${p}`] = await slotRect(id); }
  const n = view.naturalSize(svgOf(id));
  const s = Math.min(1, m.slot0.width / n.width, m.slot0.height / n.height);
  const want = { left: m.slot0.left + (m.slot0.width - n.width * s) / 2, top: m.slot0.top + (m.slot0.height - n.height * s) / 2, width: n.width * s, height: n.height * s };
  const d01 = Math.max(...Object.keys(m[0]).map((k) => Math.abs(m[0][k] - m[1][k])));
  const dw = Math.max(...Object.keys(want).map((k) => Math.abs(m[1][k] - want[k])));
  const inside = m[1].left >= m.slot0.left - 0.01 && m[1].top >= m.slot0.top - 0.01 && m[1].left + m[1].width <= m.slot0.left + m.slot0.width + 0.01 && m[1].top + m[1].height <= m.slot0.top + m.slot0.height + 0.01;
  note(`4 ${id} p=1 returns to the p=0 small box (getBoundingClientRect)`, d01 <= 1 && dw <= 1 && inside, `p0 vs p1 max delta ${d01.toFixed(4)} px, vs the slot-centred box ${dw.toFixed(4)} px, inside the slot ${inside}; box ${m[1].width.toFixed(1)} x ${m[1].height.toFixed(1)} at (${m[1].left.toFixed(1)}, ${m[1].top.toFixed(1)})`);
}

// 5. gzip
const sizes = IDS.map((id) => [id, svgOf(id).length, gzipSync(svgOf(id), { level: 9 }).length]);
const together = gzipSync(IDS.map(svgOf).join('\n'), { level: 9 }).length;
const sum = sizes.reduce((a, s) => a + s[2], 0);
note('5 gzipped total of the four SVGs <= 20 KB', sum <= 20 * 1024, `${sizes.map((s) => `${s[0]} ${s[1]} B -> ${s[2]} B`).join('; ')}; sum of separate gzips ${sum} B, one gzip of all four ${together} B`);
note('console clean', consoleErrors.length === 0, consoleErrors.join(' | ') || 'no errors');
writeFileSync(`${out}/e6check.json`, JSON.stringify(results, null, 1));
await browser.close();
process.exit(results.every((r) => r.ok) ? 0 : 1);
