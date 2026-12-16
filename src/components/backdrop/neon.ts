// Level d's neon lights (plan/scroll-story-2/08-backdrop.md §8): short lights that run along the fixed grid and turn at intersections, like a call routed
// through a circuit. A light is a path of 3 – 6 straight runs picked from a fixed seed; each run is a clip box with one dash sliding inside it (CSS animation on
// transform, started with delays so the head hands over at each corner). At most 5 at once (2 on a phone). They stop while the circle is on screen, with the tab
// hidden or with reduced motion (the caller). A path never crosses a text box: picked against the boxes in view, and checked again on every scroll.
const BOX_PAD = 12; // a text box grows by this much (the bloom reaches ~10 px)
const DASH = 120; // 80 px tail + 40 px head
const AVOID = '.r-fit, video, svg, script, style, [hidden], .sr-only, .bd'; // the replica windows are opaque: nothing shows through them

type Run = { x0: number; y0: number; x1: number; y1: number }; // layer coordinates (px), on grid lines
type Light = { runs: Run[]; els: HTMLElement[]; anims: Animation[]; dying: boolean; cell: number };

export function initNeon(grid: HTMLElement, circle: HTMLElement | null) {
  const root = document.documentElement;
  const phone = matchMedia('(max-width: 767px)');
  let seed = 0x4e30; // mulberry32, as backdrop.ts: the same picks every load
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const num = (v: string, d: number) => { const n = parseFloat(getComputedStyle(root).getPropertyValue(v)); return Number.isNaN(n) ? d : n; };
  const cellPx = () => Math.max(16, num('--bd-cell', 48));

  // text boxes in document coordinates [x0, y0, x1, y1], padded
  let boxes: number[][] = [];
  let stuck: Range[] = []; // text inside a sticky element (the story's step text): it moves over the page, so its boxes are read when needed
  let covers: number[][] = []; // the replica windows (opaque): a light behind one cannot be seen
  const measure = () => {
    const out: number[][] = [], sx = scrollX, sy = scrollY, st: Range[] = [];
    const sticky = [...document.querySelectorAll<HTMLElement>('main *')].filter((e) => getComputedStyle(e).position === 'sticky');
    const w = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
    const r = document.createRange();
    for (let n: Node | null; (n = w.nextNode());) {
      if (!n.textContent!.trim() || n.parentElement!.closest(AVOID)) continue;
      if (sticky.some((e) => e.contains(n))) { const k = document.createRange(); k.selectNodeContents(n); st.push(k); continue; }
      r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width > 1 && q.height > 1) out.push([q.left + sx - BOX_PAD, q.top + sy - BOX_PAD, q.right + sx + BOX_PAD, q.bottom + sy + BOX_PAD]);
    }
    boxes = out; stuck = st; top = grid.getBoundingClientRect().top;
    covers = [...document.querySelectorAll('main [data-fit]')].map((e) => { const q = e.getBoundingClientRect(); return [q.left + sx, q.top + sy, q.right + sx, q.bottom + sy]; });
  };
  let top = grid.getBoundingClientRect().top; // the layer's top in the viewport (the top bar's height)
  let mt = 0;
  const remeasure = () => { clearTimeout(mt); mt = window.setTimeout(measure, 150); };
  measure();
  document.fonts?.ready.then(measure);
  new ResizeObserver(remeasure).observe(document.querySelector('main')!);

  // does any run cross a text box now? (the grid is fixed: its viewport position is the layer's)
  const hits = (runs: Run[]) => {
    const sy = scrollY, sx = scrollX;
    for (const r of runs) {
      const ax = Math.min(r.x0, r.x1) - 1 + sx, bx = Math.max(r.x0, r.x1) + 3 + sx, ay = Math.min(r.y0, r.y1) - 1 + top + sy, by = Math.max(r.y0, r.y1) + 3 + top + sy;
      for (const b of boxes) if (ax < b[2] && bx > b[0] && ay < b[3] && by > b[1]) return true;
      for (const k of stuck) for (const q of k.getClientRects()) if (ax - sx < q.right + BOX_PAD && bx - sx > q.left - BOX_PAD && ay - sy < q.bottom + BOX_PAD && by - sy > q.top - BOX_PAD) return true;
    }
    return false;
  };

  // the share of the runs whose middle lies behind a window now
  const covered = (runs: Run[]) => runs.filter((r) => {
    const x = (r.x0 + r.x1) / 2 + scrollX, y = (r.y0 + r.y1) / 2 + top + scrollY;
    return covers.some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3]);
  }).length / runs.length;

  // plan a path on the grid: 3 – 6 runs of 3 – 6 cells (2 at a wall), turning left or right at each corner, kept inside the grid and out of the text
  const plan = (): Run[] | null => {
    const c = cellPx(), cols = Math.floor(grid.clientWidth / c), rows = Math.floor(grid.clientHeight / c);
    if (cols < 4 || rows < 4) return null;
    const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
    const x0 = Math.ceil(cols * 0.06), x1 = Math.floor(cols * 0.94), y0 = Math.ceil(rows * 0.16), y1 = Math.floor(rows * 0.78); // where the vignette leaves the grid bright
    for (let tries = 0; tries < 40; tries++) {
      let gx = x0 + Math.floor(rnd() * (x1 - x0 + 1)), gy = y0 + Math.floor(rnd() * (y1 - y0 + 1)), dir = Math.floor(rnd() * 4);
      const want = 3 + Math.floor(rnd() * 4), runs: Run[] = [];
      for (let i = 0; i < want; i++) {
        let len = 3 + Math.floor(rnd() * 4);
        while (len > 0 && (gx + DX[dir] * len < x0 || gx + DX[dir] * len > x1 || gy + DY[dir] * len < y0 || gy + DY[dir] * len > y1)) len--;
        if (len < 2) break;
        const run = { x0: gx * c, y0: gy * c, x1: (gx + DX[dir] * len) * c, y1: (gy + DY[dir] * len) * c };
        if (hits([run])) break;
        runs.push(run); gx += DX[dir] * len; gy += DY[dir] * len;
        dir = (dir + (rnd() < 0.5 ? 1 : 3)) % 4;
      }
      if (runs.length >= 3 && covered(runs) < 0.4) return runs;
    }
    return null;
  };

  const live: Light[] = [];
  let pinned = false, quiet = 0, lastY = scrollY, lastT = performance.now(), timer = 0;
  const blocked = () => document.hidden || pinned || performance.now() < quiet;
  const target = () => Math.max(0, Math.min(phone.matches ? 2 : 5, Math.round(num('--bd-lights', 5))));

  const kill = (l: Light, fade: boolean) => {
    if (l.dying) return;
    l.dying = true;
    live.splice(live.indexOf(l), 1);
    if (fade) { l.els.forEach((e) => e.classList.add('x')); setTimeout(() => l.els.forEach((e) => e.remove()), 280); } else l.els.forEach((e) => e.remove());
    schedule(500 + rnd() * 1500);
  };
  const killAll = (fade: boolean) => [...live].forEach((l) => kill(l, fade));

  const launch = (runs: Run[]) => {
    const v = Math.max(40, num('--bd-speed', 220)); // px per second
    const green = rnd() < 0.4;
    const light: Light = { runs, els: [], anims: [], dying: false, cell: cellPx() };
    let t = 0; // when the head reaches the start of this run, seconds
    for (const r of runs) {
      const horiz = r.y0 === r.y1, rev = horiz ? r.x1 < r.x0 : r.y1 < r.y0;
      const len = Math.abs(horiz ? r.x1 - r.x0 : r.y1 - r.y0) + 2; // +2: the corner square
      const box = document.createElement('i'), dash = document.createElement('b');
      box.className = `bd-r ${horiz ? 'h' : 'v'}${rev ? ' rv' : ''}${green ? ' g' : ''}`;
      dash.className = 'bd-d';
      box.style.left = `${Math.min(r.x0, r.x1)}px`; box.style.top = `${Math.min(r.y0, r.y1)}px`;
      box.style[horiz ? 'width' : 'height'] = `${len}px`;
      dash.style.setProperty('--a', `${-DASH}px`); dash.style.setProperty('--b', `${len}px`);
      dash.style.animationDuration = `${(len + DASH) / v}s`; dash.style.animationDelay = `${t}s`;
      t += (len - 2) / v;
      box.append(dash); grid.append(box); light.els.push(box);
    }
    light.anims = light.els.flatMap((e) => e.firstElementChild!.getAnimations());
    const end = () => kill(light, false); light.anims[light.anims.length - 1].finished.then(end, end);
    live.push(light);
  };

  function pump() {
    if (blocked()) return;
    const n = target();
    while (live.length > n) kill(live[live.length - 1], true);
    if (live.length < n) { const p = plan(); if (p) launch(p); schedule(p ? 300 + rnd() * 900 : 700); }
  }
  function schedule(ms: number) { if (!timer) timer = window.setTimeout(() => { timer = 0; pump(); }, ms); }

  // scroll: text moves over the still grid, so a light whose unfinished runs meet a text box fades out; on a phone, fast scrolling clears them all
  addEventListener('scroll', () => {
    if (!live.length) return;
    const now = performance.now(), y = scrollY;
    if (phone.matches && Math.abs(y - lastY) / Math.max(1, now - lastT) > 1.5) { quiet = now + 600; killAll(true); schedule(700); }
    lastY = y; lastT = now;
    if (circle) { const q = circle.getBoundingClientRect(); if (q.bottom > 0 && q.top < innerHeight) { pinned = true; killAll(false); return; } } // do not wait for the observer's callback
    for (const l of [...live]) {
      const left = l.runs.filter((_, i) => l.anims[i].playState !== 'finished');
      if (hits(left)) kill(l, true);
    }
  }, { passive: true });

  document.addEventListener('visibilitychange', () => { grid.style.setProperty('--ps', document.hidden ? 'paused' : 'running'); if (!document.hidden) schedule(200); });
  if (circle) new IntersectionObserver((es) => { pinned = es[es.length - 1].isIntersecting; if (pinned) killAll(false); else schedule(400); }).observe(circle);
  schedule(600 + rnd() * 600);
}
