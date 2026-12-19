// Site-wide behaviour: the accent switcher, copy buttons, headline and section reveals, the pixel fields.
const d = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };

// ---- Accent switcher (hidden: Shift+C, ?colors) ----
const sw = document.getElementById('accent-sw');
if (sw) {
  const btns = [...sw.querySelectorAll<HTMLButtonElement>('button[data-a]')];
  const mark = () => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.a === d.dataset.accent)));
  const open = (on: boolean) => { sw.hidden = !on; };
  btns.forEach((b) => b.addEventListener('click', () => { d.dataset.accent = b.dataset.a!; store('accent', b.dataset.a!); mark(); }));
  mark();
  const copy = document.getElementById('sw-copy') as HTMLButtonElement;
  copy.addEventListener('click', async () => {
    const url = `${location.origin}${location.pathname}?accent=${d.dataset.accent}&colors`;
    try { await navigator.clipboard.writeText(url); copy.textContent = 'Copied'; } catch { copy.textContent = 'Copy failed'; }
    setTimeout(() => (copy.textContent = 'Copy link'), 1500);
  });
  if (new URLSearchParams(location.search).has('colors')) open(true);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !sw.hidden) { open(false); return; }
    if (e.key !== 'C' || !e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    open(sw.hidden);
  });
}

// ---- Copy buttons: <button data-copy-from="#id"> copies that element's text ----
document.querySelectorAll<HTMLButtonElement>('[data-copy-from]').forEach((b) => {
  b.addEventListener('click', async () => {
    const text = document.querySelector(b.dataset.copyFrom!)?.textContent ?? '';
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { b.textContent = 'Press ⌘C'; }
    setTimeout(() => (b.textContent = 'Copy'), 1500);
  });
});

// ---- Reveals ----
const show = (el: Element) => el.classList.add('go');
requestAnimationFrame(() => {
  d.classList.add('ready');
  document.querySelectorAll('.hero .hd, .hd[data-now]').forEach(show);
});
const items = document.querySelectorAll('.hd, .rv');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.15 });
  items.forEach((el) => io.observe(el));
} else items.forEach(show);

// ---- Pixel fields: ~6px squares, 4px gaps, a subset pulses. Paused offscreen and in background tabs, DPR capped at 2. ----
type Field = { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; visible: boolean; cols: number; rows: number; dpr: number; base: Float32Array; dur: Float32Array; del: Float32Array };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const fields: Field[] = [];
function build(f: Field) {
  const box = f.canvas.parentElement!, w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  f.canvas.width = w * dpr; f.canvas.height = h * dpr; f.dpr = dpr;
  f.cols = Math.ceil(w / 10); f.rows = Math.ceil(h / 10);
  const n = f.cols * f.rows;
  f.base = new Float32Array(n); f.dur = new Float32Array(n); f.del = new Float32Array(n);
  for (let i = 0; i < n; i++) { f.base[i] = rnd(0.08, 0.3); f.dur[i] = Math.random() < 0.18 ? rnd(2, 6) : 0; f.del[i] = rnd(0, 6); }
}
function paint(f: Field, t: number) {
  if (!f.cols) return;
  const c = f.ctx, s = f.dpr;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, f.canvas.width, f.canvas.height);
  c.fillStyle = getComputedStyle(d).getPropertyValue('--accent').trim() || '#53c67d';
  c.setTransform(s, 0, 0, s, 0, 0);
  for (let i = 0; i < f.base.length; i++) {
    let o = f.base[i];
    if (f.dur[i] && !reduce) {
      const p = (((t - f.del[i]) / f.dur[i]) % 1 + 1) % 1;
      o = p < 0.45 ? 0.22 + (1 - 0.22) * (p / 0.45) : 1 - (1 - 0.22) * ((p - 0.45) / 0.55);
    }
    c.globalAlpha = o;
    c.fillRect((i % f.cols) * 10, Math.floor(i / f.cols) * 10, 6, 6);
  }
}
const draw = () => fields.forEach((f) => paint(f, performance.now() / 1000));
document.querySelectorAll<HTMLCanvasElement>('canvas[data-field]').forEach((canvas) => {
  const f = { canvas, ctx: canvas.getContext('2d')!, visible: true } as Field;
  fields.push(f); build(f);
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { f.visible = e[0].isIntersecting; }).observe(canvas);
  if ('ResizeObserver' in window) new ResizeObserver(() => { build(f); paint(f, performance.now() / 1000); }).observe(canvas.parentElement!);
});
draw();
if (fields.length) {
  // a change of accent or theme repaints (the static case, with reduced motion, too)
  new MutationObserver(draw).observe(d, { attributes: true, attributeFilter: ['data-accent', 'data-theme'] });
  if (!reduce) {
    let last = 0;
    const tick = (ts: number) => {
      if (!document.hidden && ts - last > 33) { last = ts; fields.forEach((f) => { if (f.visible) paint(f, ts / 1000); }); }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
