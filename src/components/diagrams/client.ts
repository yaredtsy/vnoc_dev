// Client script of /lab/diagrams (E6). ?p= freezes the flight of the diagram ?d= (default s4.b1) at p; without ?p the page is at rest
// (p = 0) and a click on a small diagram plays it. Nothing here draws a diagram: the SVGs are inline strings from build time.
import { DIM_TO, type Rect, type Size, type View, fitView, lerpView, moving, naturalSize, openness, smallView, transformOf } from './flight';

const rectOf = (el: Element): Rect => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
const flies = [...document.querySelectorAll<HTMLElement>('.dg-fly')];
const panel = document.querySelector<HTMLElement>('.dg-panel')!;
const dim = document.querySelector<HTMLElement>('.dg-dim')!;
const params = new URLSearchParams(location.search);
let target = params.get('d') ?? 's4.b1';
let t = Number(params.get('p') ?? 0) || 0;

const natural = new Map<string, Size>(flies.map((f) => [f.dataset.id!, naturalSize(f.innerHTML) ?? { width: 600, height: 400 }]));
for (const f of flies) { const n = natural.get(f.dataset.id!)!; f.style.width = `${n.width}px`; f.style.height = `${n.height}px`; }

/** The overlay's fit room: V-NOC's `.tour-overlay` (inset 0, padding 32) and its body (1 px border, so the room is the client box). */
function room(): Rect { return { left: 32 + 1, top: 32 + 1, width: innerWidth - 64 - 2, height: innerHeight - 64 - 2 }; }

export function render(p: number, id = target) {
  t = p;
  const f = openness(p);
  for (const fly of flies) {
    const key = fly.dataset.id!;
    const n = natural.get(key)!;
    const slot = document.querySelector(`.dg-box[data-id="${key}"] .dg-slot`)!;
    const small = smallView(n, rectOf(slot));
    const view: View = key === id ? lerpView(small, fitView(n, room()), f) : small;
    fly.style.transform = transformOf(view);
    fly.style.willChange = key === id && moving(p) ? 'transform' : '';
    fly.classList.toggle('is-up', key === id && f > 0);
  }
  panel.style.opacity = String(f);
  dim.style.opacity = String((1 - DIM_TO) * f);
  document.documentElement.dataset.p = p.toFixed(4);
}
(window as unknown as { __dg: unknown }).__dg = { render, flies, natural };

if (params.has('p')) document.querySelector(`.dg-stage[data-id="${target}"]`)?.scrollIntoView({ block: 'center' });
render(t);
let pending = 0;
const again = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(() => render(t)); };
addEventListener('resize', again);
addEventListener('scroll', again, { passive: true });
document.fonts?.ready.then(again);

// A click on a small diagram plays its flight (open, hold, close over 3.2 s), unless the page is frozen by ?p=.
if (!params.has('p')) {
  document.querySelectorAll<HTMLElement>('.dg-box').forEach((box) => box.addEventListener('click', () => {
    target = box.dataset.id!;
    const start = performance.now();
    const step = (now: number) => {
      const x = Math.min(1, (now - start) / 3200);
      render(x, target);
      if (x < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }));
}
