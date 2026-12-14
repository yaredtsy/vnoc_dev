import { describe, expect, it } from 'vitest';
import { CHAPTERS, TOTAL_VH, at, chapterAt, newP, oldP, span } from './timeline';

describe('timeline', () => {
  it('is 1450vh, chapters 270 80 110 160 110 170 90 330 130', () => {
    expect(TOTAL_VH).toBe(1450);
    expect(CHAPTERS.map((c) => c.vh)).toEqual([270, 80, 110, 160, 110, 170, 90, 330, 130]);
  });
  it('has the p ranges of 02 §2', () => {
    const r = (id: any) => span(id).map((x) => +x.toFixed(3));
    expect(r('C1')).toEqual([0, 0.186]);
    expect(r('C3')).toEqual([0.241, 0.317]);
    expect(r('C4')).toEqual([0.317, 0.428]);
    expect(r('C9')).toEqual([0.91, 1]);
  });
  it('chapterAt gives the chapter and its local t', () => {
    expect(chapterAt(0)).toMatchObject({ id: 'C1', t: 0 });
    expect(chapterAt(1)).toMatchObject({ id: 'C9', t: 1 });
    const c = chapterAt(at('C4', 0.25));
    expect(c.id).toBe('C4');
    expect(c.t).toBeCloseTo(0.25, 9);
  });
  it('maps C1 – C2 onto the old B0 – B2 at the same speed per vh', () => {
    expect(oldP(0)).toBe(0);
    expect(oldP(0.45 * 600 / 1450)).toBeCloseTo(0.45, 12); // C1's end is the old B1's end
    expect(oldP(newP(0.16))).toBeCloseTo(0.16, 12);
    expect(oldP(newP(0.44))).toBeCloseTo(0.44, 12);
    expect(oldP(newP(0.56))).toBeCloseTo(0.56, 12);
    expect(oldP(span('C2')[1])).toBe(0.56); // C2's last 14vh hold the grid
    expect(oldP(1)).toBe(0.56);
  });
  it('is monotonic', () => {
    let last = -1;
    for (let i = 0; i <= 1000; i++) { const v = oldP(i / 1000); expect(v).toBeGreaterThanOrEqual(last); last = v; }
  });
});
