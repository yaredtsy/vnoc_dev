// Renders G1 – G20 (scripts/lab/g.json) full size: node scripts/lab/gframes.mjs [--out out/e7b] [--only 15,17]
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, x, i, all) => (x.startsWith('--') ? [...acc, [x.slice(2), all[i + 1]]] : acc), []));
const { G } = JSON.parse(readFileSync(new URL('./g.json', import.meta.url), 'utf8'));
const pick = a.only ? a.only.split(',').map(Number) : G.map((_, i) => i + 1);
const ps = pick.map((n) => G[n - 1]).join(',');
const r = spawnSync('node', [new URL('./frames.mjs', import.meta.url).pathname, '--path', '/lab/circle', '--p', ps, '--out', a.out ?? 'out/e7b'], { stdio: 'inherit' });
process.exit(r.status ?? 0);
