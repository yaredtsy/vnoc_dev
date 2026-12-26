// The hero's behaviour. Click a card: it is selected, the note, the line to it and the light follow, and the drawn cursor fades out for good.
// Move over the grid: its squares light up.
// The lights run along their paths. Everything else is CSS.
import { TAIL } from './nodes';

const hero = document.querySelector<HTMLElement>('.hg');

if (hero) {
  const cards = [...hero.querySelectorAll<HTMLButtonElement>('[data-node]')];
  const bodies = [...hero.querySelectorAll<HTMLElement>('.hg-nb')];
  const routes = [...hero.querySelectorAll<SVGElement>('[data-route]')]; // the light's way and the line to the note, one per card

  const select = (id: string) => {
    hero.removeAttribute('data-init');
    hero.classList.add('hg-touched');
    for (const c of cards) c.setAttribute('aria-pressed', String(c.dataset.node === id));
    for (const b of bodies) b.hidden = b.dataset.for !== id;
    for (const r of routes) r.toggleAttribute('data-on', r.dataset.route === id);
    restart(); // the light sets out again, to the card that was picked
  };

  hero.addEventListener('click', (e) => {
    const card = (e.target as Element).closest<HTMLElement>('[data-node]');
    if (card?.dataset.node) select(card.dataset.node);
  });

  // The square under the pointer. Squares are made the first time they are needed.
  const grid = hero.querySelector<HTMLElement>('.hg-grid');
  if (grid && matchMedia('(hover: hover)').matches) {
    const cells = new Map<string, HTMLElement>();
    let on: HTMLElement | undefined;
    let key = '';
    const light = (next: string) => {
      if (next === key) return;
      key = next;
      on?.classList.remove('on');
      on = undefined;
      if (!next) return;
      let cell = cells.get(next);
      if (!cell) {
        const [x, y] = next.split(',');
        cell = document.createElement('i');
        cell.className = 'hg-cell';
        cell.style.setProperty('--cx', x);
        cell.style.setProperty('--cy', y);
        grid.append(cell);
        cells.set(next, cell);
        void cell.offsetWidth; // so that the first time fades in too
      }
      cell.classList.add('on');
      on = cell;
    };
    hero.addEventListener('pointermove', (e) => {
      if ((e.target as Element).closest('.hg-root, .hg-card, .hg-note')) return light('');
      const box = grid.getBoundingClientRect();
      const c = box.width / (matchMedia('(min-width: 1024px)').matches ? 13 : 4);
      light(`${Math.floor((e.clientX - box.left) / c)},${Math.floor((e.clientY - box.top) / c)}`);
    });
    hero.addEventListener('pointerleave', () => light(''));
  }

  // The lights. One takes the first 55% of its cycle to cross, then rests. They stop while the hero is off the screen, and never run with reduced motion.
  type Run = { path: SVGPathElement; glow: SVGRadialGradientElement; cycle: number; start: number; len: number };
  const now = performance.now();
  const runs: Run[] = [...hero.querySelectorAll<SVGPathElement>('.hg-light path')].map((path) => ({
    path, glow: path.previousElementSibling as SVGRadialGradientElement, cycle: Number(path.dataset.cycle) * 1000, start: now + Number(path.dataset.delay) * 1000, len: 0,
  }));
  function restart() {
    for (const r of runs) if (r.path.closest('[data-route]')) r.start = performance.now();
  }
  const move = (t: number) => {
    for (const r of runs) {
      if (t < r.start || !r.path.getClientRects().length) continue; // not yet, or hidden: the other layout, another card's way
      r.len ||= r.path.getTotalLength();
      const head = r.len * Math.min(1, ((t - r.start) % r.cycle) / (r.cycle * 0.55));
      const at = r.path.getPointAtLength(head);
      r.glow.setAttribute('cx', String(at.x));
      r.glow.setAttribute('cy', String(at.y));
      const tail = head < r.len ? Math.min(TAIL, head) : 0;
      r.path.style.strokeDasharray = `${tail} 9999`;
      r.path.style.strokeDashoffset = String(tail - head);
    }
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let frame = 0;
    const tick = (t: number) => { move(t); frame = requestAnimationFrame(tick); };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(tick);
    }).observe(hero);
  }
}
