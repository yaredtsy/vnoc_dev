// Hero responsiveness: screenshots + metrics at many viewports.  BASE=http://localhost:4321 PFX=before node scripts/lab/resp.mjs [WxH ...]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4321';
const pfx = process.env.PFX ?? 'hero';
const all = [[390,844],[768,1024],[1024,768],[1280,720],[1366,768],[1440,900],[1470,740],[1600,800],[1920,1080],[2560,1440],[2560,2000],[4000,2400]];
const only = process.argv.slice(2).map((s) => s.split('x').map(Number));
const b = await chromium.launch({ channel: 'chrome' });
const f = (x) => +x.toFixed(1);
const getFont = (m) => m.h1fs;
for (const [w, h] of only.length ? only : all) {
  const pg = await b.newPage({ viewport: { width: w, height: h } });
  await pg.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await pg.goto(`${base}/`, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(500);
  const m = await pg.evaluate(() => {
    const r = (el) => { const q = el.getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom, w: q.width, h: q.height }; };
    const q = (s) => document.querySelector(s);
    const win = r(q('.hero-win .r-frame')), h1 = r(q('.hero h1')), lede = r(q('.hero .lede')), inst = r(q('.hero .btn.primary')), pre = r(q('.hero .pre'));
    const text = r(q('.hero-text')), next = r(q('.story-top')), logo = q('.logo') ? r(q('.logo')) : null, bar = r(q('.bar'));
    const rw = q('.hero-win .r-win');
    const textBottom = Math.max(...[...document.querySelectorAll('.hero-text > *, .hero-text .fine')].map((e) => e.getBoundingClientRect().bottom));
    return { win, h1, lede, inst, pre, text, next, logo, bar, textBottom, vh: innerHeight, vw: innerWidth, sw: document.documentElement.scrollWidth,
      h1fs: getComputedStyle(q('.hero h1')).fontSize, s: getComputedStyle(q('.hero-win .r-frame')).getPropertyValue('--s'), rwH: rw.offsetHeight, rwW: rw.offsetWidth, cls: window.__cls };
  });
  await pg.screenshot({ path: `out/resp/${pfx}-${w}x${h}.png` });
  const first = m.vh - 57, boxTop = 57;
  const kids = await pg.evaluate(() => { const t = document.querySelector('.hero-text').getBoundingClientRect(); const ks = [...document.querySelectorAll('.hero-text .pre, .hero-text h1, .hero-text .lede, .hero-text .actions, .hero-text .fine')].map((e) => e.getBoundingClientRect()); return { top: t.top, bottom: t.bottom, h: t.height, ct: Math.min(...ks.map((k) => k.top)), cb: Math.max(...ks.map((k) => k.bottom)) }; });
  const above = kids.ct - kids.top, below = kids.bottom - kids.cb;
  console.log(`${w}x${h} | box ${f(kids.h)} = ${(100 * kids.h / first).toFixed(1)}% | above ${f(above)} below ${f(below)} d ${f(Math.abs(above - below))} | editor top ${f(m.win.t)} (${(100 * m.win.t / m.vh).toFixed(1)}% vh, ${(100 * (m.win.t - 57) / first).toFixed(1)}% of first) | visible ${f(Math.max(0, m.vh - m.win.t))} | win ${f(m.win.l)}..${f(m.win.r)} w ${f(m.win.w)} col ${f(Math.min(m.pre.l, m.h1.l))}..${f(Math.max(m.inst.r, m.lede.r))} | h1 ${getFont(m)} | sw ${m.sw}/${m.vw} cls ${m.cls.toFixed(4)}`);
  await pg.close();
}
await b.close();
