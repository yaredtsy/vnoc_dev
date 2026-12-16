import { describe, expect, it } from 'vitest';
import { at, span } from '../circle/timeline';
import { glowAt, RAMP } from './glow';

describe('glowAt (08 §2, L3)', () => {
  it('has no glow in C1 and C2', () => {
    for (const t of [0, 0.5, 1]) expect(glowAt(at('C1', t))).toEqual([0, 0]);
    expect(glowAt(at('C2', 0.5))).toEqual([0, 0]);
  });
  it('is blue through C3 – C6 and green through C7 – C8', () => {
    for (const id of ['C3', 'C4', 'C5', 'C6'] as const) expect(glowAt(at(id, 0.5))).toEqual([1, 0]);
    for (const id of ['C7', 'C8'] as const) expect(glowAt(at(id, 0.5))).toEqual([0, 1]);
  });
  it('is gone in C9', () => expect(glowAt(at('C9', 0.5))).toEqual([0, 0]));
  it('cross-fades at the C6 / C7 join and never lights both above 1 together', () => {
    const j = span('C7')[0];
    const [b0, g0] = glowAt(j - RAMP), [bm, gm] = glowAt(j), [b1, g1] = glowAt(j + RAMP);
    expect([b0, g0]).toEqual([1, 0]);
    expect(bm).toBeCloseTo(0.5); expect(gm).toBeCloseTo(0.5);
    expect([b1, g1]).toEqual([0, 1]);
    for (let p = 0; p <= 1; p += 0.0005) { const [b, g] = glowAt(p); expect(b + g).toBeLessThanOrEqual(1 + 1e-9); }
  });
  it('is continuous (a smoothstep over RAMP: at most 1.5 / RAMP per unit of p)', () => {
    let last = glowAt(0);
    for (let p = 0.001; p <= 1; p += 0.001) { const c = glowAt(p); const max = (1.5 / RAMP) * 0.001 + 1e-6; expect(Math.abs(c[0] - last[0])).toBeLessThan(max); expect(Math.abs(c[1] - last[1])).toBeLessThan(max); last = c; }
  });
});
