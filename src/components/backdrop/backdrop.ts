// The backdrop's client side (plan/scroll-story-2/08-backdrop.md): L2 signals and L3's glow in the circle. L1 is CSS only (Backdrop.astro).
// Signals: CSS keyframes on transform; this file only starts a run (a class) every 7 – 11 s from a fixed seed. At most 4 in the DOM (two on the
// rails, two on joins), none while the circle is on screen, the tab is hidden or reduced motion is on; a run off screen is paused.
import { glowAt } from './glow';

const root = document.documentElement;
const layer = document.querySelector<HTMLElement>('.bd');
const level = root.dataset.bd ?? 'a';
if (/[?&]debug\b/.test(location.search)) import('./debug'); // a separate chunk: nothing loads without ?debug
if (layer && level !== 'a') init(layer, level);

function init(layer: HTMLElement, level: string) {
  const glow = level === 'c' || level === 'd';
  const circle = document.getElementById('circle');
  if (glow && circle) initGlow(circle);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let seed = 0x5eed; // mulberry32: the same sequence every load, so a screenshot repeats
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const phone = matchMedia('(max-width: 767px)');
  let pinned = false; // the circle is on screen: its own motion is the point
  const blocked = () => document.hidden || pinned;

  // level d: the neon lights (a separate chunk, only d loads it) replace the rail signals
  if (level === 'd') import('./neon').then((m) => m.initNeon(layer.querySelector<HTMLElement>('.gr')!, circle));

  // rails: one signal each (not in d)
  const tracks = (level === 'd' ? [] : (['l', 'r'] as const)).map((side) => {
    const el = document.createElement('i');
    el.className = `bd-trk ${side}`;
    layer.append(el);
    return el;
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.target as HTMLElement).style.setProperty('--ps', e.isIntersecting && !document.hidden ? 'running' : 'paused')));
  tracks.forEach((t) => io.observe(t));
  const fire = (t: HTMLElement) => {
    if (!blocked() && !phone.matches) {
      const vh = innerHeight;
      t.classList.remove('run', 'grn');
      t.style.top = `${Math.round(57 + vh * rnd() * 0.25 - layer.getBoundingClientRect().top)}px`; // starts under the top bar, in the upper quarter of the view
      void t.offsetWidth;
      t.classList.toggle('grn', rnd() < 0.25);
      t.classList.add('run');
    }
    setTimeout(() => fire(t), (parseFloat(getComputedStyle(root).getPropertyValue('--bd-int')) || 9) * 1000 * (0.78 + rnd() * 0.44));
  };
  tracks.forEach((t) => setTimeout(() => fire(t), 800 + rnd() * 3000));

  // joins: one signal when the join comes into view
  const hosts = [...document.querySelectorAll<HTMLElement>('main > :is(.story-top, .story, .block)')];
  const want: HTMLElement[] = [];
  let live = 0;
  const pump = () => {
    while (live < 2 && !blocked() && want.length) {
      const host = want.shift()!;
      if (host.getBoundingClientRect().top + 56 < 0) continue; // already scrolled past
      const j = document.createElement('i');
      j.className = 'bd-j' + (rnd() < 0.25 ? ' grn' : '');
      host.append(j);
      live++;
      j.addEventListener('animationend', () => { j.remove(); live--; pump(); });
    }
  };
  const jio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { jio.unobserve(e.target); want.push(e.target as HTMLElement); pump(); } }), { rootMargin: '0px 0px -15% 0px' });
  hosts.forEach((h) => jio.observe(h));

  // pause: the tab is hidden, or the circle is pinned (the signals on screen go; they do not freeze)
  const live$ = () => document.querySelectorAll<HTMLElement>('.bd-trk, .bd-j');
  const stop = () => { tracks.forEach((t) => t.classList.remove('run')); document.querySelectorAll('.bd-j').forEach((j) => { j.remove(); live--; }); };
  document.addEventListener('visibilitychange', () => {
    live$().forEach((e) => e.style.setProperty('--ps', document.hidden ? 'paused' : 'running'));
    if (!document.hidden) pump();
  });
  if (circle) new IntersectionObserver((es) => { pinned = es[es.length - 1].isIntersecting; if (pinned) stop(); else pump(); }).observe(circle);
}

/** L3 in the circle: a sheet under the stage with the blue glow (C3 – C6) and the green one (C7 – C8); render(p) calls `__bd(p)`. */
function initGlow(circle: HTMLElement) {
  const sheet = document.createElement('div');
  sheet.className = 'bd-gs';
  sheet.innerHTML = '<i class="bd-gl blu"></i><i class="bd-gl grn"></i>';
  circle.prepend(sheet);
  const [b, g] = [...sheet.children] as HTMLElement[];
  const stage = circle.querySelector<HTMLElement>('.stage')!;
  const win = circle.querySelector<HTMLElement>('.circle-win')!;
  const measure = () => {
    const s = stage.getBoundingClientRect(), w = win.getBoundingClientRect();
    const st = sheet.style;
    st.setProperty('--gx', `${Math.round(w.left - s.left)}px`);
    st.setProperty('--gy', `${Math.round(w.top - s.top)}px`);
    st.setProperty('--gw', `${Math.round(w.width)}px`);
    st.setProperty('--gh', `${Math.round(w.height)}px`);
    // how far the light may leave the window on each side: up to 28 / 24 / 64 px, and never into the caption or the chapter rail
    const bl = { l: 28, r: 24, t: 64, b: 64 };
    for (const el of stage.querySelectorAll<HTMLElement>('.cap > *, .rail')) { // the text itself (a caption can run past its box), not the box
      const q = el.getBoundingClientRect();
      if (!q.width) continue;
      const vy = q.bottom > w.top - bl.t && q.top < w.bottom + bl.b, hx = q.right > w.left - bl.l && q.left < w.right + bl.r;
      if (vy && q.right <= w.left) bl.l = Math.min(bl.l, Math.max(0, w.left - q.right - 8));
      if (vy && q.left >= w.right) bl.r = Math.min(bl.r, Math.max(0, q.left - w.right - 8));
      if (hx && q.bottom <= w.top) bl.t = Math.min(bl.t, Math.max(0, w.top - q.bottom - 8));
      if (hx && q.top >= w.bottom) bl.b = Math.min(bl.b, Math.max(0, q.top - w.bottom - 8));
    }
    st.setProperty('--bl', `${bl.l}px`); st.setProperty('--br', `${bl.r}px`); st.setProperty('--bt', `${bl.t}px`); st.setProperty('--bb', `${bl.b}px`);
  };
  measure();
  new ResizeObserver(measure).observe(win);
  document.fonts?.ready.then(measure);
  let lb = '', lg = '';
  const set = (p: number) => {
    const [vb, vg] = glowAt(p), ob = vb.toFixed(3), og = vg.toFixed(3);
    if (ob !== lb) { b.style.opacity = lb = ob; }
    if (og !== lg) { g.style.opacity = lg = og; }
  };
  (window as any).__bd = set;
  set((window as any).__circle?.p?.() ?? 0);
}
