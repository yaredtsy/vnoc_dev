// The rolling fold's schedule (02 §4, §10): when each group of the file folds, and the camera's fold front. Pure: plain numbers in,
// plain numbers out, computed once at load.
import { CARD_H, LINE_H, CU_DUR, CU_STAGGER, GAP_H, GAP_MIN, HERO, HERO_DUR, K, MAX, MIN, OVERLAP, P0, P1, READ_LINE, SCHEDULE_END, SMOOTH } from './constants';
import { clamp, easeInOut, easeSine, lerp } from './math';

/** One group of the file: a top-level function, or the lines between two functions. */
export type Spec = { fn: boolean; lines: number; from: number; name: string; col?: number; ci?: number };

/** The groups of a file from its functions' line ranges (sorted): a gap before, between and after them. */
export function groupsFromFunctions(fns: { name: string; lines: [number, number] }[], lineCount: number): Spec[] {
  const out: Spec[] = [];
  let prev = 0;
  for (const f of fns) {
    const [a, b] = f.lines;
    if (a - 1 > prev) out.push({ fn: false, lines: a - 1 - prev, from: prev + 1, name: '' });
    out.push({ fn: true, lines: b - a + 1, from: a, name: f.name });
    prev = b;
  }
  if (prev < lineCount) out.push({ fn: false, lines: lineCount - prev, from: prev + 1, name: '' });
  return out;
}

export const fullH = (s: Spec) => s.lines * LINE_H;
export const foldedH = (s: Spec) => (s.fn ? CARD_H : GAP_H);

export type Sched = {
  n: number;
  c: number; // the first group the camera reads (the groups before it fold in the catch-up cascade)
  heroIdx: number;
  scale: number;
  start: number[];
  dur: number[];
  ease: ((t: number) => number)[];
};

export function buildSchedule(specs: Spec[]): Sched {
  const n = specs.length;
  const c = specs.findIndex((s) => s.from >= READ_LINE);
  const heroIdx = specs.findIndex((s) => s.name === HERO);
  const ease = specs.map((_, i) => (i === heroIdx ? easeSine : easeInOut));
  const start = new Array<number>(n).fill(0);
  const dur = new Array<number>(n).fill(1);
  // Lay the reading groups end to end (overlap 0.6), scale into [P0, SCHEDULE_END]; the hero's raw duration is solved so that after
  // scaling it is HERO_DUR (a few fixed-point steps).
  const lay = (heroRaw: number) => {
    let t = 0;
    let end = 0;
    for (let i = c; i < n; i++) {
      const s = specs[i];
      dur[i] = i === heroIdx ? heroRaw : s.fn ? clamp(K * s.lines, MIN, MAX) : clamp(K * s.lines, GAP_MIN, MAX / 2);
      start[i] = t;
      t += OVERLAP * dur[i];
      end = Math.max(end, start[i] + dur[i]);
    }
    return end;
  };
  let scale = 1;
  let heroRaw = HERO_DUR;
  for (let it = 0; it < 30; it++) {
    scale = (SCHEDULE_END - P0) / lay(heroRaw);
    heroRaw = HERO_DUR / scale;
  }
  for (let i = c; i < n; i++) {
    start[i] = P0 + start[i] * scale;
    dur[i] *= scale;
  }
  for (let i = 0; i < c; i++) {
    start[i] = P0 + i * CU_STAGGER;
    dur[i] = CU_DUR;
  }
  return { n, c, heroIdx, scale, start, dur, ease };
}

/** Fold amount of group i at p: 0 (open) … 1 (a card). */
export const foldAt = (s: Sched, i: number, p: number) => s.ease[i](clamp((p - s.start[i]) / s.dur[i]));

/**
 * The camera's fold front in B1 (02 §5): a step per finished group (the sum of finished folded heights from the camera's group down),
 * smoothed with a moving average so the camera does not jerk at each new function. Returns front(p).
 */
export function buildFront(specs: Spec[], s: Sched): (p: number) => number {
  const N = 600;
  const raw = new Float64Array(N + 1);
  for (let k = 0; k <= N; k++) {
    const p = lerp(P0, P1, k / N);
    let sum = 0;
    for (let i = s.c; i < s.n; i++) {
      if (foldAt(s, i, p) >= 1) sum += foldedH(specs[i]);
      else break;
    }
    raw[k] = sum;
  }
  const half = Math.round((SMOOTH / (P1 - P0)) * N);
  const pre = new Float64Array(N + 2 * half + 2);
  for (let k = -half; k <= N + half; k++) pre[k + half + 1] = pre[k + half] + raw[clamp(k, 0, N)];
  const front = new Float64Array(N + 1);
  for (let k = 0; k <= N; k++) front[k] = (pre[k + 2 * half + 1] - pre[k]) / (2 * half + 1);
  return (p: number) => {
    const x = clamp((p - P0) / (P1 - P0)) * N;
    const i = Math.min(N - 1, Math.floor(x));
    return lerp(front[i], front[i + 1], x - i);
  };
}
