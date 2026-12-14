import { describe, expect, it } from 'vitest';
import { DOT, edgePoint, ringBox } from './ring';

const from = { x: 0, y: 0, w: 240, h: 46 };
const to = { x: 440, y: 262, w: 240, h: 46 };
const a = { x: 240, y: 15 }; // the edge leaves runLoop's right edge
const b = { x: 440, y: 285 }; // and arrives at executeToolCalls' left edge

describe('ring', () => {
  it('starts as runLoop\'s box and ends as executeToolCalls\'', () => {
    expect(ringBox(from, to, a, b, 0, 0, 0)).toEqual(from);
    const end = ringBox(from, to, a, b, 1, 1, 1);
    expect(end.x).toBeCloseTo(to.x, 9); expect(end.y).toBeCloseTo(to.y, 9); expect(end.w).toBeCloseTo(to.w, 9); expect(end.h).toBeCloseTo(to.h, 9);
  });
  it('is a dot while it travels, on the edge\'s curve', () => {
    for (let i = 0; i <= 20; i++) {
      const r = ringBox(from, to, a, b, 1, i / 20, 0);
      expect(r.w).toBe(DOT);
      const c = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
      const ed = edgePoint(a, b, 0); // the first point is the edge's start
      if (i === 0) expect(c).toEqual(ed);
      expect(c.x).toBeGreaterThanOrEqual(a.x - 1e-9);
      expect(c.x).toBeLessThanOrEqual(b.x + 1e-9);
    }
  });
  it('never covers a card while travelling: the dot stays between the two cards\' x ranges', () => {
    for (let i = 0; i <= 100; i++) {
      const r = ringBox(from, to, a, b, 1, i / 100, 0);
      expect(r.x).toBeGreaterThanOrEqual(from.x + from.w - DOT / 2 - 1e-9);
      expect(r.x + r.w).toBeLessThanOrEqual(to.x + DOT / 2 + 1e-9);
    }
  });
  it('edgePoint hits both ends', () => {
    expect(edgePoint(a, b, 0)).toEqual(a);
    expect(edgePoint(a, b, 1)).toEqual(b);
  });
});
