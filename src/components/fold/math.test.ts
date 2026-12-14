import { describe, expect, it } from 'vitest';
import { type Seg, at, clamp, easeInOut, easeOut, easeSine, lerp, smooth, smoothstep } from './math';

describe('easings', () => {
  it('start at 0, end at 1, are monotonic', () => {
    for (const e of [easeInOut, easeOut, easeSine, smoothstep]) {
      expect(e(0)).toBeCloseTo(0, 12);
      expect(e(1)).toBeCloseTo(1, 12);
      let prev = -1;
      for (let i = 0; i <= 200; i++) {
        const v = e(i / 200);
        expect(v).toBeGreaterThanOrEqual(prev - 1e-12);
        prev = v;
      }
    }
  });
  it('smooth() is 0 before, 1 after, 0.5 in the middle', () => {
    expect(smooth(0.2, 0.4, 0.1)).toBe(0);
    expect(smooth(0.2, 0.4, 0.5)).toBe(1);
    expect(smooth(0.2, 0.4, 0.3)).toBeCloseTo(0.5, 12);
  });
});

describe('at(): value(p) from segments', () => {
  const segs: Seg[] = [
    { from: 0.2, to: 0.4, a: 0, b: 10 },
    { from: 0.6, to: 0.8, a: 10, b: 4, ease: smoothstep },
  ];
  it('holds the first a before the first segment and the last b after the last', () => {
    expect(at(segs, 0)).toBe(0);
    expect(at(segs, 0.2)).toBe(0);
    expect(at(segs, 1)).toBe(4);
    expect(at(segs, 0.8)).toBe(4);
  });
  it('lerps inside a segment (linear by default, eased when asked)', () => {
    expect(at(segs, 0.3)).toBeCloseTo(5, 12);
    expect(at(segs, 0.7)).toBeCloseTo(lerp(10, 4, 0.5), 12);
    expect(at(segs, 0.65)).toBeCloseTo(lerp(10, 4, smoothstep(0.25)), 12);
  });
  it('holds the previous b between two segments', () => {
    expect(at(segs, 0.5)).toBe(10);
    expect(at(segs, 0.4)).toBe(10);
    expect(at(segs, 0.6)).toBe(10);
  });
  it('is continuous at every segment end when the next one starts at the same value', () => {
    for (const p of [0.2, 0.4, 0.6, 0.8]) {
      expect(Math.abs(at(segs, p + 1e-9) - at(segs, p - 1e-9))).toBeLessThan(1e-6);
    }
  });
  it('clamp', () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(2)).toBe(1);
    expect(clamp(0.3)).toBe(0.3);
  });
});
