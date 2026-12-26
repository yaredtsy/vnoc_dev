// The hero's behaviour. Click a card: it is selected, the note, the line to it and the light follow, and the drawn cursor fades out for good.
// Move over the grid: its squares light up. Everything else is CSS.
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
}
