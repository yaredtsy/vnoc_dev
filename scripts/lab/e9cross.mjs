// E9d: neon paths that cross a text box (08 §8), over a full scripted scroll of the built page at 1440 and 390. Every ~50 ms of the scroll: the unfinished runs of
// every live light (viewport coordinates, from ?probe) against the text boxes measured fresh in the page (exact, no padding). Also: lights alive while the circle is on screen.
//   BASE=http://localhost:4322 node scripts/lab/e9cross.mjs [--speed 7.5] [--v d]
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM ?? '../vnoc/tools/media', 'package.json'))('playwright-core');
const base = process.env.BASE ?? 'http://localhost:4322';
const b = await chromium.launch({ channel: 'chrome' });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, colorScheme: 'dark' });
  await pg.goto(`${base}/lab/backdrop?v=${a.v ?? 'd'}`, { waitUntil: 'networkidle' });
  if (w >= 768) await pg.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await pg.waitForTimeout(800);
  const res = await pg.evaluate(async (step) => {
    // the unfinished runs of every live light: each `.bd-r` whose dash animation has not finished (its box is the run's 2 px line, in the viewport)
    const runs = () => [...document.querySelectorAll('.bd-r:not(.x)')].filter((e) => e.firstElementChild.getAnimations().some((a) => a.playState !== 'finished')).map((e) => e.getBoundingClientRect());
    const boxes = () => {
      const out = [], wk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT), r = document.createRange();
      for (let n; (n = wk.nextNode());) {
        if (!n.textContent.trim() || n.parentElement.closest('.r-fit, video, svg, script, style, [hidden], .sr-only, .bd')) continue;
        r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 1 && q.height > 1) out.push([q.left, q.top, q.right, q.bottom, n.textContent.trim().slice(0, 24)]);
      }
      return out;
    };
    // control: the same predicate must flag a run laid through the middle of the first text box in view
    const hit = (r, bx) => bx.filter((q) => r.left < q[2] && r.right > q[0] && r.top < q[3] && r.bottom > q[1]).length;
    const q0 = boxes().find((q) => q[1] > 80 && q[3] < innerHeight), mid = q0 ? (q0[1] + q0[3]) / 2 : 0;
    const control = q0 ? hit({ left: q0[0] - 20, right: q0[2] + 20, top: mid, bottom: mid + 2 }, boxes()) : -1;
    const total = document.documentElement.scrollHeight - innerHeight;
    const circ = document.getElementById('circle'), vis = () => { if (!circ) return false; const q = circ.getBoundingClientRect(); return q.bottom > 0 && q.top < innerHeight && getComputedStyle(circ).display !== 'none'; };
    let samples = 0, withLights = 0, maxLive = 0, cross = [], circleSamples = 0, circleLights = 0, last = 0; const seen = new Set();
    let y = 0; scrollTo(0, 0);
    await new Promise((done) => {
      function tick(now) {
        if (now - last > 50) { // sampled before this frame's scroll: the previous scroll's event (and the lights' reaction to it) has run

          last = now; samples++;
          const live = runs();
          live.forEach((r) => seen.add(`${Math.round(r.left)},${Math.round(r.top)}`));
          if (live.length) withLights++; maxLive = Math.max(maxLive, live.length);
          if (vis()) { circleSamples++; if (live.length) circleLights++; }
          if (live.length) { const bx = boxes(); for (const r of live) for (const q of bx) if (r.left < q[2] && r.right > q[0] && r.top < q[3] && r.bottom > q[1]) cross.push({ y: Math.round(y), run: [r.left, r.top, r.right, r.bottom].map(Math.round), text: q[4] }); }
        }
        y += step; if (y > total) return done(); scrollTo(0, y);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    return { control, samples, samplesWithRuns: withLights, maxRunsAtOnce: maxLive, distinctRunsSeen: seen.size, crossings: cross.length, firstCrossings: cross.slice(0, 5), circleSamples, samplesWithRunsInCircle: circleLights, pageHeight: total + innerHeight };
  }, Number(a.speed ?? 7.5));
  console.log(w, JSON.stringify(res));
  await pg.close();
}
await b.close();
