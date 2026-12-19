import { describe, expect, it } from 'vitest';
import { CHAPTERS, OLD_B2_END, TOTAL_VH, at, chapterAt, newP, oldP, span } from './timeline';

describe('timeline of the extended story', () => {
  it('is twelve chapters, C1 – C8 as in scroll story 2, then C9 170, C10 220, C11 180, C12 150', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12']);
    expect(CHAPTERS.map((c) => c.vh)).toEqual([270, 80, 110, 160, 110, 170, 90, 330, 170, 220, 180, 150]);
    expect(TOTAL_VH).toBe(CHAPTERS.reduce((s, c) => s + c.vh, 0));
    expect(TOTAL_VH).toBe(2040);
  });
  it('the chapters tile 0 … 1 with no gap and no overlap', () => {
    expect(span('C1')[0]).toBe(0);
    for (let i = 1; i < CHAPTERS.length; i++) expect(span(CHAPTERS[i].id)[0]).toBeCloseTo(span(CHAPTERS[i - 1].id)[1], 12);
    expect(span('C12')[1]).toBeCloseTo(1, 12);
  });
  it('chapterAt gives the chapter and its local t, at every chapter boundary', () => {
    expect(chapterAt(0)).toMatchObject({ id: 'C1', t: 0 });
    expect(chapterAt(1)).toMatchObject({ id: 'C12', t: 1 });
    const c = chapterAt(at('C10', 0.25));
    expect(c.id).toBe('C10');
    expect(c.t).toBeCloseTo(0.25, 9);
    for (let i = 1; i < CHAPTERS.length; i++) {
      const b = span(CHAPTERS[i].id)[0];
      expect(chapterAt(b - 0.002).id).toBe(CHAPTERS[i - 1].id);
      expect(chapterAt(b + 0.002).id).toBe(CHAPTERS[i].id);
    }
  });
  it('maps C1 – C2 onto the old B0 – B2 at the same speed per vh', () => {
    expect(oldP(0)).toBe(0);
    expect(oldP(newP(0.45))).toBeCloseTo(0.45, 12); // C1's end is the old B1's end
    expect(oldP(newP(0.16))).toBeCloseTo(0.16, 12);
    expect(oldP(newP(0.56))).toBeCloseTo(0.56, 12);
    expect(oldP(span('C2')[1])).toBe(OLD_B2_END); // C2's last 14vh hold the grid
  });
  it('holds the grid from C3 to the start of C12, with no step at either end', () => {
    for (const id of ['C3', 'C5', 'C9', 'C10', 'C11'] as const) for (const t of [0, 0.5, 1]) expect(oldP(at(id, t))).toBe(OLD_B2_END);
    expect(oldP(span('C12')[0] - 1e-9)).toBe(OLD_B2_END);
    expect(oldP(span('C12')[0])).toBeCloseTo(OLD_B2_END, 12);
  });
  it('plays B2 back to the file in C12: monotonic, the file at its end, and the same frames as the forward story at p = 0', () => {
    let last = Infinity;
    for (let i = 0; i <= 2000; i++) {
      const v = oldP(at('C12', i / 2000));
      expect(v).toBeLessThanOrEqual(last + 1e-12);
      last = v;
    }
    expect(oldP(1)).toBe(0);
    expect(oldP(at('C12', 0.95))).toBe(0); // the file holds at the end
    expect(oldP(at('C12', 0.15))).toBe(OLD_B2_END); // the search clears first: the grid holds
  });
  it('is continuous at every chapter boundary (±0.002 of p moves the old p by a at most the forward speed)', () => {
    for (let i = 1; i < CHAPTERS.length; i++) {
      const b = span(CHAPTERS[i].id)[0];
      expect(Math.abs(oldP(b + 0.002) - oldP(b - 0.002))).toBeLessThanOrEqual((0.004 * TOTAL_VH) / 600 + 1e-9); // never faster than the forward story's own speed
    }
  });
  it('is a function of p alone: scrolling back lands on the same value', () => {
    for (const q of [0.1, 0.5, 0.83, 0.9, 0.95, 0.99]) { const a = oldP(q); oldP(q + 0.05); expect(oldP(q)).toBe(a); }
  });
});
