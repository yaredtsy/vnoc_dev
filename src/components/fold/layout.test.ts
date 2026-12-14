import { describe, expect, it } from 'vitest';
import { ANCHORS, CARD_H, CARD_W, COL2_DX, COL3_DX, GAP_H, GRID_H, GRID_W, LINE_H, OH, OW, P0, P1, T, ZOOM_END, B4_ZOOM } from './constants';
import { type Cam, type CardState, createModel, hAt, sideAt } from './layout';
import { fullH, foldedH } from './schedule';
import { FN_COUNT, LINES, realSpecs } from './testdata';

const VW = 1060;
const VH = 612;
const specs = realSpecs();
const m = createModel(specs, VW, VH);
const n = specs.length;
const fs = new Float64Array(n);
const tops = new Float64Array(n + 1);
const cam: Cam = { cx: 0, cy: 0, s: 1 };
const ev = (p: number) => {
  m.evaluate(p, fs, tops, cam);
  return { ...cam };
};

describe('y_g(p): the column', () => {
  it('tops are non-decreasing down the file at every p', () => {
    for (let k = 0; k <= 200; k++) {
      ev(k / 200);
      for (let i = 1; i <= n; i++) expect(tops[i]).toBeGreaterThanOrEqual(tops[i - 1]);
    }
  });
  it('the column only gets shorter as p grows (B0: the whole file; B1: folding; after P1: constant)', () => {
    let prev = Infinity;
    for (let k = 0; k <= 1000; k++) {
      ev(k / 1000);
      expect(tops[n]).toBeLessThanOrEqual(prev + 1e-6);
      prev = tops[n];
    }
  });
  it('is the whole file before P0 and 24 cards + the gaps at P1', () => {
    ev(0);
    expect(tops[n]).toBeCloseTo(LINES * LINE_H, 6);
    ev(P0);
    expect(tops[n]).toBeCloseTo(LINES * LINE_H, 6);
    ev(P1);
    const gaps = specs.filter((g) => !g.fn).length;
    expect(FN_COUNT).toBe(24);
    expect(tops[n]).toBeCloseTo(24 * CARD_H + gaps * GAP_H, 6);
  });
  it('hAt goes from the full height to the folded height', () => {
    for (const g of specs) {
      expect(hAt(g, 0)).toBeCloseTo(fullH(g), 9);
      expect(hAt(g, 1)).toBeCloseTo(foldedH(g), 9);
    }
  });
});

describe('the camera', () => {
  const near = (a: Cam, b: Cam) => Math.max(Math.abs(a.cx - b.cx), Math.abs(a.cy - b.cy), Math.abs(a.s - b.s) * 1000);
  it('is continuous at every beat boundary and keyframe join (no jump larger than 0.05 px / 0.00005 zoom)', () => {
    const joins = [P1, T.camGrid[1], T.camFocus[0], T.camFocus[1], T.camTree[0], T.camTree[1], 0.58, 0.72];
    for (const b of joins) {
      const lo = ev(b - 1e-7);
      const hi = ev(b + 1e-7);
      expect(near(lo, hi), `at p = ${b}`).toBeLessThan(0.05);
    }
  });
  it('B0 → B1 (p = P0) has one small step: the fold front is a centred moving average, so it is already a few px ahead (known, < 3 px)', () => {
    const lo = ev(P0 - 1e-7);
    const hi = ev(P0 + 1e-7);
    expect(Math.abs(hi.cy - lo.cy)).toBeLessThan(3);
    expect(hi.cx).toBeCloseTo(lo.cx, 6);
    expect(hi.s).toBeCloseTo(lo.s, 6);
  });
  it('moves smoothly everywhere: no step between samples 1e-4 apart larger than 40 px (zoom 0.01)', () => {
    let prev = ev(0);
    for (let k = 1; k <= 10000; k++) {
      const c = ev(k / 10000);
      expect(Math.abs(c.cx - prev.cx), `cx at ${k / 10000}`).toBeLessThan(40);
      expect(Math.abs(c.cy - prev.cy), `cy at ${k / 10000}`).toBeLessThan(40);
      expect(Math.abs(c.s - prev.s)).toBeLessThan(0.01);
      prev = c;
    }
  });
  it('ends the beats where the layout says: the grid, runLoop, the call tree', () => {
    expect(ev(P1)).toMatchObject({ cx: m.K1.cx, s: ZOOM_END });
    expect(ev(P1).cy).toBeCloseTo(m.K1.cy, 6);
    const grid = ev(T.camGrid[1]);
    expect(grid.cx).toBeCloseTo(m.K2.cx, 6);
    expect(grid.cy).toBeCloseTo(m.K2.cy, 6);
    const focus = ev(T.camFocus[1]);
    expect(focus.cx).toBeCloseTo(m.K3.cx, 6);
    expect(focus.cy).toBeCloseTo(m.K3.cy, 6);
    const tree = ev(1);
    expect(tree.cx).toBeCloseTo(m.K4.cx, 6);
    expect(tree.cy).toBeCloseTo(m.K4.cy, 6);
    expect(tree.s).toBeCloseTo(B4_ZOOM, 9);
  });
});

describe('the grid and the call tree', () => {
  it('24 cards in 24 distinct slots inside the 3 × 8 grid', () => {
    const slots = new Set<string>();
    for (const cd of m.cards) {
      const x = m.slotX(cd.k) - m.GX;
      const y = m.slotY(cd.k) - m.GY;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + CARD_W).toBeLessThanOrEqual(GRID_W);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y + CARD_H).toBeLessThanOrEqual(GRID_H);
      slots.add(`${x},${y}`);
    }
    expect(slots.size).toBe(24);
  });
  it('runLoop opens where its slot is; its four callees and executeToolCalls\' two are the cards that travel', () => {
    expect(m.cards[m.heroK].name).toBe('runLoop');
    expect(m.cards.filter((c) => c.col === 2)).toHaveLength(4);
    expect(m.cards.filter((c) => c.col === 3)).toHaveLength(2);
    expect(m.TX).toBe(m.slotX(m.heroK));
    // the final tree: open card, 40 px, column 2, 40 px, column 3
    expect(COL2_DX).toBe(OW + 40);
    expect(COL3_DX).toBe(COL2_DX + CARD_W + 40);
    for (const cd of m.cards.filter((c) => c.col)) {
      expect(cd.tx4).toBe(m.TX + (cd.col === 2 ? COL2_DX : COL3_DX));
      expect(cd.ty4).toBeGreaterThanOrEqual(m.TY);
      expect(cd.ty4 + CARD_H).toBeLessThanOrEqual(m.TY + OH);
    }
  });
  const st: CardState = { x: 0, y: 0, o: 0, sc: 1, arr: 0 };
  const card = (p: number, k: number) => {
    ev(p);
    const cd = m.cards[k];
    m.cardAt(p, cd, Math.round(tops[cd.g]), fs[cd.g], st);
    return { ...st };
  };
  it('cards that are not callees are exactly invisible from the end of the grid fade (p ≥ 0.66) to the end', () => {
    for (const cd of m.cards.filter((c) => !c.hero && !c.col)) {
      for (let p = T.gridFade[1]; p <= 1.0001; p += 0.01) expect(card(p, cd.k).o).toBe(0);
    }
  });
  it('a callee is invisible until its left edge clears its caller, then ramps to 1 by the end of its travel; its edge draws with it', () => {
    for (const cd of m.cards.filter((c) => c.col)) {
      let prevArr = 0;
      for (let k = 0; k <= 400; k++) {
        const p = T.gridFade[1] + ((1 - T.gridFade[1]) * k) / 400;
        const c = card(p, cd.k);
        if (c.x <= cd.xmin) {
          expect(c.o, `${cd.name} at ${p}`).toBe(0);
          expect(c.arr).toBe(0);
        }
        expect(c.arr).toBeGreaterThanOrEqual(prevArr - 1e-12);
        prevArr = c.arr;
      }
      const end = card(1, cd.k);
      expect(end.x).toBeCloseTo(cd.tx4, 6);
      expect(end.y).toBeCloseTo(cd.ty4, 6);
      expect(end.o).toBe(1);
      expect(end.sc).toBe(1);
      expect(end.arr).toBe(1);
    }
  });
  it('runLoop never moves in B3/B4 and the side bar is in for B2–B3 only', () => {
    const a = card(0.7, m.heroK);
    const b = card(1, m.heroK);
    expect([a.x, a.y]).toEqual([b.x, b.y]);
    expect([a.x, a.y]).toEqual([m.TX, m.TY]);
    expect(sideAt(0.4)).toBe(0);
    expect(sideAt(0.6)).toBe(1);
    expect(sideAt(0.9)).toBe(0);
  });
});

describe('the story anchors', () => {
  it('land on settled frames: F1, the finished grid, the focused card, the final tree (inside its hold)', () => {
    expect(ANCHORS).toEqual({ file: 0.05, structure: 0.56, focus: 0.7, calls: 0.985 });
    expect(ANCHORS.structure).toBeGreaterThanOrEqual(T.camGrid[1]); // the grid camera has arrived …
    expect(ANCHORS.structure).toBeLessThanOrEqual(T.camFocus[0]); // … and has not started towards runLoop
    expect(ANCHORS.focus).toBeGreaterThanOrEqual(T.camFocus[1]);
    expect(ANCHORS.focus).toBeLessThanOrEqual(T.camTree[0]);
    expect(ANCHORS.calls).toBeGreaterThanOrEqual(T.camTree[1]);
    expect(ANCHORS.calls).toBeLessThan(1);
    // every callee has arrived by the call-tree anchor
    for (const cd of m.cards.filter((c) => c.col)) {
      const st: CardState = { x: 0, y: 0, o: 0, sc: 1, arr: 0 };
      ev(ANCHORS.calls);
      m.cardAt(ANCHORS.calls, cd, Math.round(tops[cd.g]), fs[cd.g], st);
      expect(st.arr).toBe(1);
      expect(st.o).toBe(1);
    }
  });
});
