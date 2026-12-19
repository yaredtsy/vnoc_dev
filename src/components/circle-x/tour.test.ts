import { describe, expect, it } from 'vitest';
import { STOP_VH } from './constants';
import { DIAGRAM_VH } from './constants';
import { chainPath } from '../circle/ring';
import { TOTAL_VH, at, span } from './timeline';
import { STOP_START, diagramLenP, diagramStartP, stopAt, stopOwnP, stopStartP } from './tour';

describe('C8 timeline', () => {
  it('is 330vh: six stops, 45vh each, plus 30vh for the two large diagrams', () => {
    expect(STOP_VH.reduce((a, b) => a + b, 0)).toBe(330);
    expect(STOP_START).toEqual([0, 45, 120, 165, 210, 285]);
    expect(DIAGRAM_VH).toBe(30);
  });
  it('finds the stop at p, its t, and the diagram phase', () => {
    const [c8a, c8b] = span('C8');
    expect(stopAt(c8a - 0.01)).toEqual({ i: 0, t: 0, d: null });
    expect(stopAt(c8a + 1e-9).i).toBe(0);
    expect(stopAt(stopStartP(1) + stopOwnP(1) / 2)).toMatchObject({ i: 1, t: expect.closeTo(0.5, 6), d: null });
    const d = stopAt(diagramStartP(1) + diagramLenP / 2);
    expect(d.i).toBe(1); expect(d.t).toBe(1); expect(d.d).toBeCloseTo(0.5, 6);
    expect(stopAt(stopStartP(4) + stopOwnP(4) + diagramLenP * 0.25).d).toBeCloseTo(0.25, 6);
    expect(stopAt(c8b - 1e-9).i).toBe(5);
    expect(stopAt(c8b + 0.01)).toMatchObject({ i: 5, t: 1 });
  });
  it('stops 2 and 5 are the ones with a diagram, and C8 ends where C9 starts', () => {
    expect(stopAt(stopStartP(0) + 0.001).d).toBeNull();
    expect(stopStartP(5) + 45 / TOTAL_VH).toBeCloseTo(span('C8')[1], 9);
    expect(at('C8', 1)).toBeCloseTo(span('C9')[0], 9);
  });
});

describe('chainPath', () => {
  const A = { x: 0, y: 0 }, B = { x: 100, y: 50 }, C = { x: 200, y: 0 };
  it('walks two edges as one path', () => {
    const f = chainPath([[A, B], [B, C]]);
    expect(f(0)).toEqual(A);
    const m = f(0.5);
    expect(m.x).toBeCloseTo(100, 0); expect(m.y).toBeCloseTo(50, 0);
    const e = f(1);
    expect(e.x).toBeCloseTo(200, 9); expect(e.y).toBeCloseTo(0, 9);
  });
});
