// ?debug: a small fixed panel that sets the backdrop's CSS variables live (08 §6). Loaded only with ?debug.
const root = document.documentElement;
const KNOBS: [label: string, v: string, min: number, max: number, step: number, def: number][] = [
  ['rail opacity', '--bd-rail', 0, 1, 0.05, 1],
  ['dot opacity', '--bd-dot', 0, 0.3, 0.01, 0.07],
  ['glow strength', '--bd-glow', 0, 0.4, 0.01, 0.12],
  ['signal interval (s)', '--bd-int', 2, 20, 0.5, 9],
];
if (root.dataset.bd === 'd') KNOBS.push( // level d (08 §8): the grid and the neon lights
  ['grid opacity', '--bd-grid', 0, 0.12, 0.005, 0.025],
  ['cell size (px)', '--bd-cell', 24, 96, 4, 48],
  ['lights (max 5)', '--bd-lights', 0, 5, 1, 5],
  ['light speed (px/s)', '--bd-speed', 80, 800, 20, 220],
);
const panel = document.createElement('div');
panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', 'Backdrop tuning');
panel.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:200;display:grid;gap:6px;padding:10px 12px;background:rgb(0 0 0/.85);color:#fff;font:12px ui-monospace,monospace;border-radius:6px';
const out: Record<string, HTMLElement> = {};
for (const [label, v, min, max, step, def] of KNOBS) {
  const row = document.createElement('label');
  row.style.cssText = 'display:grid;grid-template-columns:140px 160px 44px;gap:8px;align-items:center';
  const name = document.createElement('span'); name.textContent = label;
  const input = document.createElement('input'); input.type = 'range'; input.min = String(min); input.max = String(max); input.step = String(step);
  const cur = parseFloat(getComputedStyle(root).getPropertyValue(v)) || def;
  input.value = String(cur);
  const val = document.createElement('output'); val.textContent = String(cur); out[v] = val;
  input.addEventListener('input', () => { root.style.setProperty(v, input.value); val.textContent = input.value; document.querySelectorAll('.bd-r').forEach((e) => e.remove()); /* level d: the lights restart with the new setting */ });
  row.append(name, input, val); panel.append(row);
}
document.body.append(panel);
export {};
