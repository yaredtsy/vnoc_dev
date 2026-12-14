// Fails when banned words (plan 02 §3) appear in src/. Run: node scripts/check-words.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const banned = ['unlock', 'unleash', 'supercharge', 'elevate', 'empower', 'leverage', 'harness', 'revolutioniz', 'streamline',
  'delve', 'seamless', 'effortless', 'powerful', 'robust', 'cutting-edge', 'next-gen', 'game-changing', 'game-changer', 'intuitive',
  'comprehensive', 'blazing', 'magical', 'world-class', 'journey', 'tapestry', 'synergy', 'paradigm', 'say goodbye', 'get started', 'learn more'];

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
let bad = 0;
for (const f of walk('src').filter((f) => /\.(astro|md|mdx|tsx?)$/.test(f))) {
  const text = readFileSync(f, 'utf8').toLowerCase();
  for (const w of banned) if (text.includes(w)) { console.error(`${f}: "${w}"`); bad++; }
}
process.exit(bad ? 1 : 0);
