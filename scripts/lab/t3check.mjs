// T3: the circle on the home page. Anchors (1440 × 900: the p each lands on, and 390 × 844: the static scene), the chapter rail, frames of the home
// page vs /lab/circle (the window element, G1 – G20), the sections after the circle vs the old home page (/lab/oldhome), and layout shift.
//   node scripts/lab/t3check.mjs [--out out/t3] [--only anchors,rail,frames,after,cls]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const out = resolve(a.out ?? 'out/t3');
const only = new Set((a.only ?? 'anchors,rail,frames,after,cls').split(','));
const base = process.env.BASE ?? 'http://localhost:4321';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const hide = 'astro-dev-toolbar{display:none!important}';
const IDS = ['file', 'structure', 'focus', 'calls', 'read', 'docs', 'tours', 'back'];
// the chapters (02 §2): where each starts, in p
const CH = [['C1', 0], ['C2', 0.186], ['C3', 0.241], ['C4', 0.317], ['C5', 0.428], ['C6', 0.503], ['C7', 0.621], ['C8', 0.683], ['C9', 0.910], ['end', 1.0001]];
const chapterOf = (p) => { let i = 0; while (CH[i + 1][1] <= p) i++; return { id: CH[i][0], t: (p - CH[i][1]) / (CH[i + 1][1] - CH[i][1]) }; };
const b = await chromium.launch({ channel: 'chrome' });
const ready = (pg) => pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
const lastP = (pg) => pg.evaluate(() => window.__circle.p());

if (only.has('anchors')) {
  mkdirSync(`${out}/anchors`, { recursive: true });
  console.log('\n== anchors, 1440 × 900 (load with the hash; then change the hash on the loaded page)');
  const d = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  for (const id of IDS) {
    await d.goto(`${base}/#${id}`, { waitUntil: 'networkidle' });
    await d.addStyleTag({ content: hide });
    await ready(d);
    await d.waitForTimeout(900);
    const p1 = await lastP(d);
    await d.screenshot({ path: `${out}/anchors/${id}.png` });
    // the other way in: a link on the loaded page (hashchange)
    await d.goto(`${base}/`, { waitUntil: 'networkidle' });
    await ready(d);
    await d.evaluate((id) => { location.hash = id; }, id);
    await d.waitForTimeout(900);
    const p2 = await lastP(d);
    const c = chapterOf(p1);
    console.log(id.padEnd(10), `load: p ${p1.toFixed(4)} = ${c.id} t ${c.t.toFixed(3)}   hashchange: p ${p2.toFixed(4)}`);
  }
  console.log('\n== anchors, 390 × 844 (the static scene each lands on)');
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  mkdirSync(`${out}/anchors-phone`, { recursive: true });
  for (const id of IDS) {
    await m.goto(`${base}/#${id}`, { waitUntil: 'networkidle' });
    await m.addStyleTag({ content: hide });
    await m.waitForTimeout(500);
    const r = await m.evaluate((id) => { const e = document.getElementById(id); const r = e.getBoundingClientRect(); return { top: Math.round(r.top), h: Math.round(r.height), visible: e.offsetParent !== null, kind: e.tagName + '.' + e.className }; }, id);
    await m.screenshot({ path: `${out}/anchors-phone/${id}.png` });
    console.log(id.padEnd(10), JSON.stringify(r));
  }
  await d.close(); await m.close();
}

if (only.has('rail')) {
  console.log('\n== the chapter rail (click each label)');
  const d = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  await d.goto(`${base}/`, { waitUntil: 'networkidle' });
  await d.addStyleTag({ content: hide });
  await ready(d);
  await d.evaluate(() => scrollTo(0, document.getElementById('circle').offsetTop + 400));
  await d.waitForTimeout(400);
  for (const id of ['structure', 'focus', 'calls', 'read', 'docs', 'tours', 'back']) {
    await d.locator(`#circle .rail a[data-rail=${id}]`).click();
    await d.waitForTimeout(900);
    const p = await lastP(d);
    const c = chapterOf(p);
    const lit = await d.evaluate(() => [...document.querySelectorAll('#circle .rail a')].filter((a) => a.classList.contains('on')).map((a) => a.dataset.rail));
    console.log(id.padEnd(10), `p ${p.toFixed(4)} = ${c.id} t ${c.t.toFixed(3)}  hash ${await d.evaluate(() => location.hash)}  lit ${lit}`);
  }
  await d.close();
}

if (only.has('frames')) {
  const { G } = JSON.parse(readFileSync(new URL('./g.json', import.meta.url), 'utf8'));
  for (const [name, path] of [['home', '/'], ['lab', '/lab/circle']]) {
    mkdirSync(`${out}/frames-${name}`, { recursive: true });
    const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
    for (const p of G) {
      await pg.goto(`${base}${path}?p=${p}`, { waitUntil: 'networkidle' });
      await pg.addStyleTag({ content: hide });
      await ready(pg);
      await pg.evaluate(() => scrollTo(0, document.getElementById('circle').offsetTop + 2));
      await pg.waitForTimeout(250);
      const r = await pg.evaluate(() => { const e = document.querySelector('#circle .r-frame').getBoundingClientRect(); return [e.x, e.y]; });
      // a window-sized clip at the rounded corner, the same size on both pages
      await pg.screenshot({ path: `${out}/frames-${name}/p-${p.toFixed(4)}.png`, clip: { x: Math.round(r[0]), y: Math.round(r[1]), width: 897, height: 571 } });
      if (p === G[0]) console.log(name, 'window corner', r.map((v) => +v.toFixed(2)).join(','));
      if (name === 'home' && [G[0], G[6], G[12], G[19]].includes(p)) {
        mkdirSync(`${out}/frames-home-full`, { recursive: true });
        await pg.screenshot({ path: `${out}/frames-home-full/p-${p.toFixed(4)}.png` });
      }
    }
    await pg.close();
  }
  console.log('\n== frames written: run  node scripts/lab/pixeldiff.mjs out/t3/frames-home out/t3/frames-lab');
}

if (only.has('after')) {
  mkdirSync(`${out}/after`, { recursive: true });
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    for (const [name, path] of [['new', '/'], ['old', '/lab/oldhome']]) {
      const pg = await b.newPage({ viewport: { width: w, height: h }, colorScheme: 'dark' });
      await pg.goto(`${base}${path}`, { waitUntil: 'networkidle' });
      await pg.addStyleTag({ content: hide });
      await pg.waitForTimeout(400);
      for (const id of ['agents', 'search', 'real', 'install']) {
        const el = pg.locator(`#${id}`);
        await el.scrollIntoViewIfNeeded();
        await pg.waitForTimeout(150);
        await el.screenshot({ path: `${out}/after/${w}-${id}-${name}.png` });
      }
      await pg.close();
    }
  }
  console.log('\n== after-sections written: out/t3/after/<width>-<id>-{new,old}.png');
}

if (only.has('cls')) {
  console.log('\n== layout shift (load, then scrolling from the top to the footer in steps)');
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: 'dark' });
    const pg = await ctx.newPage();
    await pg.addInitScript(() => {
      window.__cls = { total: 0, entries: [] };
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) { window.__cls.total += e.value; window.__cls.entries.push([Math.round(performance.now()), +e.value.toFixed(5), (e.sources || []).map((s) => s.node && (s.node.id || s.node.className || s.node.nodeName)).join(',')]); } })).observe({ type: 'layout-shift', buffered: true });
    });
    await pg.goto(`${base}/`, { waitUntil: 'networkidle' });
    await pg.waitForTimeout(800);
    const onLoad = await pg.evaluate(() => window.__cls.total);
    const total = await pg.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += Math.round(h * 0.6)) { await pg.evaluate((y) => scrollTo(0, y), y); await pg.waitForTimeout(60); }
    await pg.waitForTimeout(500);
    const r = await pg.evaluate(() => window.__cls);
    console.log(`${w}×${h}: on load ${onLoad.toFixed(4)}, after the scroll ${r.total.toFixed(4)}`, JSON.stringify(r.entries.slice(0, 6)));
    await ctx.close();
  }
}
await b.close();
