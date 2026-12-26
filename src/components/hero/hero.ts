// The hero's behaviour. Click a card: it is selected, the note and the line to it follow, and the drawn cursor fades out for good.
// Move over the grid: its squares light up.
// A few squares also light up by themselves. Everything else is CSS.
const hero = document.querySelector<HTMLElement>('.hg');

if (hero) {
  const cards = [...hero.querySelectorAll<HTMLButtonElement>('[data-node]')];
  const bodies = [...hero.querySelectorAll<HTMLElement>('.hg-nb')];
  const routes = [...hero.querySelectorAll<SVGElement>('[data-route]')]; // the line to the note, one per card

  const select = (id: string) => {
    hero.removeAttribute('data-init');
    hero.classList.add('hg-touched');
    for (const c of cards) c.setAttribute('aria-pressed', String(c.dataset.node === id));
    for (const b of bodies) b.hidden = b.dataset.for !== id;
    for (const r of routes) r.toggleAttribute('data-on', r.dataset.route === id);
  };

  hero.addEventListener('click', (e) => {
    const card = (e.target as Element).closest<HTMLElement>('[data-node]');
    if (card?.dataset.node) select(card.dataset.node);
  });

  // ---- The grid ----
  const grid = hero.querySelector<HTMLElement>('.hg-grid')!;
  const size = () => grid.clientWidth / (matchMedia('(min-width: 1024px)').matches ? 13 : 4); // a square's side, as in hero.css
  const square = (x: number, y: number, name: string) => {
    const el = document.createElement('i');
    el.className = name;
    el.style.setProperty('--cx', String(x));
    el.style.setProperty('--cy', String(y));
    grid.append(el);
    return el;
  };

  // The square under the pointer. Squares are made the first time they are needed.
  if (matchMedia('(hover: hover)').matches) {
    const cells = new Map<string, HTMLElement>();
    let on: HTMLElement | undefined;
    let key = '';
    const light = (x?: number, y?: number) => {
      const next = x === undefined ? '' : `${x},${y}`;
      if (next === key) return;
      key = next;
      on?.classList.remove('on');
      on = undefined;
      if (x === undefined || y === undefined) return;
      let cell = cells.get(next);
      if (!cell) {
        cell = square(x, y, 'hg-cell');
        cells.set(next, cell);
        void cell.offsetWidth; // so that the first time fades in too
      }
      cell.classList.add('on');
      on = cell;
    };
    hero.addEventListener('pointermove', (e) => {
      if ((e.target as Element).closest('.hg-root, .hg-card, .hg-note')) return light();
      const box = grid.getBoundingClientRect();
      light(Math.floor((e.clientX - box.left) / size()), Math.floor((e.clientY - box.top) / size()));
    });
    hero.addEventListener('pointerleave', () => light());
  }

  // Squares that light up by themselves: a few at a time, never two side by side, never under a card. Off while the hero is off the screen,
  // and with reduced motion.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const live = new Set<string>();
    const wake = () => {
      if (document.hidden) return;
      const c = size(), box = grid.getBoundingClientRect();
      const cols = Math.round(box.width / c), rows = Math.ceil(box.height / c);
      const covers = [...hero.querySelectorAll('.hg-root, .hg-card, .hg-note')].map((el) => el.getBoundingClientRect()).filter((r) => r.width);
      const free: [number, number][] = [];
      for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) {
        const l = box.left + x * c, t = box.top + y * c;
        const covered = covers.some((r) => Math.max(0, Math.min(l + c, r.right) - Math.max(l, r.left)) * Math.max(0, Math.min(t + c, r.bottom) - Math.max(t, r.top)) > c * c * 0.4);
        const near = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => live.has(`${x + i},${y + j}`));
        if (!covered && !near) free.push([x, y]);
      }
      if (!free.length) return;
      const [x, y] = free[Math.floor(Math.random() * free.length)];
      const el = square(x, y, 'hg-cell hg-live');
      el.style.setProperty('--o', (0.05 + Math.random() * 0.07).toFixed(3));
      live.add(`${x},${y}`);
      el.addEventListener('animationend', () => { el.remove(); live.delete(`${x},${y}`); });
    };
    let timer = 0;
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(wake, grid.clientWidth < 1000 ? 1300 : 650);
    }).observe(hero);
  }
}
