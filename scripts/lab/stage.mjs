// The stage on the home page: alignment with the page grid, the sticky position below the top bar, the code size on screen at F6 / F8, and
// the three gaps of the story's rhythm (intro → window, window → next scene, between two static scenes).
//   node scripts/lab/stage.mjs [--w 1440 --h 900]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const W = Number(a.w ?? 1440), H = Number(a.h ?? 900);
const require = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'));
const { chromium } = require('playwright-core');
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: W, height: H }, colorScheme: 'dark' });
await pg.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await pg.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
await pg.waitForTimeout(300);
const r = await pg.evaluate(async () => {
  const F = window.__fold, o = {};
  const sec = document.getElementById('fold'), stage = sec.querySelector('.stage'), win = sec.querySelector('.fold-win');
  const rect = (e) => { const q = e.getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top + scrollY, b: q.bottom + scrollY, w: q.width, h: q.height }; };
  const bar = document.querySelector('.bar').getBoundingClientRect();
  o.topbar = { h: bar.height };
  // alignment: caption column, docs heading, intro text
  const cap = rect(sec.querySelector('.captions'));
  const docsH = rect(document.querySelector('#docs h3')), docsLabel = rect(document.querySelector('#docs .action'));
  const intro = rect(document.querySelector('.story-intro'));
  o.leftEdges = { captions: +cap.l.toFixed(1), docsHeading: +docsH.l.toFixed(1), docsLabel: +docsLabel.l.toFixed(1), introText: +intro.l.toFixed(1) };
  // window: size, right gutter, code size at F6/F8
  scrollTo(0, 0); await new Promise((r) => setTimeout(r, 100));
  const w = rect(win);
  o.window = { w: +w.w.toFixed(1), h: +w.h.toFixed(1), left: +w.l.toFixed(1), rightGutter: +(innerWidth - w.r).toFixed(1), scale: +(w.w / 1100).toFixed(4) };
  for (const [name, p] of [['F6', 0.7], ['F8', 1]]) {
    F.render(p);
    const line = sec.querySelector('.cardslot[data-card="runLoop"] .open .line');
    o['code' + name + 'Px'] = +(line.getBoundingClientRect().height / 16 * 11.5).toFixed(2);
  }
  // sticky: scroll into the section, stage rect
  scrollTo(0, sec.offsetTop + 300); await new Promise((r) => setTimeout(r, 150));
  const s = stage.getBoundingClientRect(), ww = win.getBoundingClientRect();
  o.stage = { top: +s.top.toFixed(1), height: +s.height.toFixed(1), expectedHeight: innerHeight - bar.height, windowCentreY: +((ww.top + ww.bottom) / 2).toFixed(1), stageCentreY: +((s.top + s.bottom) / 2).toFixed(1), barBottom: +bar.bottom.toFixed(1) };
  // joins, in page coordinates, with the stage in its natural (unpinned) position at the start and at the end
  scrollTo(0, 0); await new Promise((r) => setTimeout(r, 150));
  const wTop = rect(win).t, introB = rect(document.querySelector('.story-intro')).b;
  scrollTo(0, sec.offsetTop + sec.offsetHeight); await new Promise((r) => setTimeout(r, 150));
  const wBot = rect(win).b, docsWin = rect(document.querySelector('#docs .r-frame')), toursWin = rect(document.querySelector('#tours .r-frame'));
  const docsScene = rect(document.querySelector('#docs')), toursScene = rect(document.querySelector('#tours'));
  o.gaps = { introToWindow: +(wTop - introB).toFixed(1), windowToDocs: +(docsWin.t - wBot).toFixed(1), windowToDocsSceneTop: +(docsScene.t - wBot).toFixed(1), docsWindowToToursWindow: +(toursWin.t - docsWin.b).toFixed(1), sceneBoxGap: +(toursScene.t - docsScene.b).toFixed(1) };
  o.margins = { top: sec.style.marginTop, bottom: sec.style.marginBottom };
  return o;
});
console.log(`${W} × ${H}`, JSON.stringify(r, null, 1));
await b.close();
