// E9: what the backdrop adds, gzipped (08 §4 rule 3: ≤ 3 KB): the lab page (home content + backdrop) against the home page, from dist/ (same build):
// HTML, the JS and CSS each links. Run `astro build` first.
//   node scripts/lab/e9weight.mjs
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const gz = (b) => gzipSync(b, { level: 9 }).length;
const kb = (n) => (n / 1024).toFixed(2);
const files = (html) => ({
  js: [...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map((m) => m[1]),
  css: [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]),
});
function jsClosure(entries) {
  const seen = new Set(); const q = [...entries];
  while (q.length) { const f = q.pop(); if (seen.has(f)) continue; seen.add(f); const src = readFileSync('dist' + f, 'utf8'); for (const m of src.matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g)) q.push('/_astro/' + m[1]); for (const m of src.matchAll(/import\("\.\/([^"]+\.js)"\)/g)) q.push('/_astro/' + m[1]); }
  return [...seen];
}
const page = (p) => {
  const html = readFileSync(p); const f = files(html.toString());
  const js = jsClosure(f.js), inlineJs = [...html.toString().matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('');
  return { html: gz(html), htmlRaw: html.length, js: js.map((x) => [x, gz(readFileSync('dist' + x)), readFileSync('dist' + x).length]), css: f.css.map((x) => [x, gz(readFileSync('dist' + x)), readFileSync('dist' + x).length]), inlineJs };
};
const L = page('dist/lab/backdrop/index.html'), H = page('dist/index.html');
const sum = (a, i = 1) => a.reduce((s, x) => s + x[i], 0);
console.log('home  html', kb(H.html), 'js', kb(sum(H.js)), 'css', kb(sum(H.css)), 'total', kb(H.html + sum(H.js) + sum(H.css)));
console.log('lab   html', kb(L.html), 'js', kb(sum(L.js)), 'css', kb(sum(L.css)), 'total', kb(L.html + sum(L.js) + sum(L.css)));
console.log('added html', kb(L.html - H.html), 'js', kb(sum(L.js) - sum(H.js)), 'css', kb(sum(L.css) - sum(H.css)), 'TOTAL', kb(L.html + sum(L.js) + sum(L.css) - H.html - sum(H.js) - sum(H.css)), 'KB gzipped');
const bd = [...L.js, ...L.css].filter(([f]) => /backdrop/i.test(f));
console.log('backdrop files', bd.map(([f, g, r]) => `${f.split('/').pop()} gz ${kb(g)} raw ${kb(r)}`).join(' | '));

// level d's own chunk (the neon lights, loaded only when data-bd is d): not in the page's static closure above
import { readdirSync } from 'node:fs';
const neon = readdirSync('dist/_astro').filter((f) => /^neon\..*\.js$/.test(f)).map((f) => [f, gz(readFileSync('dist/_astro/' + f)), readFileSync('dist/_astro/' + f).length]);
const dTotal = L.html + sum(L.js) + sum(L.css) - H.html - sum(H.js) - sum(H.css) + sum(neon);
console.log('neon chunk', neon.map(([f, g, r]) => `${f} gz ${kb(g)} raw ${kb(r)}`).join(' | '));
console.log('LEVEL D TOTAL added over the home page', kb(dTotal), 'KB gzipped (budget 6)');
