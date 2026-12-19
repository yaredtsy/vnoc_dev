import { describe, expect, it } from 'vitest';
import { rows } from '../../demo/pi';
import { HEAD_H, ROW_H } from './constants';
import { buildRows, headFocus, rowAt } from './side';
import { at, span } from './timeline';

const specs = buildRows(rows, 'runLoop');
const hero = specs.find((r) => r.hero)!;

describe('side bar rows', () => {
  it('has the three file rows, the tree and six child rows', () => {
    expect(specs.filter((r) => r.role === 'fixed')).toHaveLength(3);
    expect(specs.filter((r) => r.role === 'child')).toHaveLength(6);
    expect(specs.filter((r) => r.role === 'tree').length).toBe(Math.min(40, rows.length));
    expect(specs.filter((r) => r.callee && r.role === 'tree')).toHaveLength(8); // the six callees and the two tour cards have their tree rows in the first 40
  });
  it('is the tree at C2 and the focused tree at the end of C3', () => {
    const p2 = span('C2')[1];
    for (const r of specs.filter((r) => r.role !== 'child')) expect(rowAt(r, p2, hero.slot).y).toBe(r.slot * ROW_H);
    const p3 = span('C3')[1];
    expect(rowAt(hero, p3, hero.slot)).toMatchObject({ y: 3 * ROW_H, o: 1, sel: 1 });
    for (const r of specs.filter((r) => r.role === 'tree' && !r.hero)) expect(rowAt(r, p3, hero.slot).o).toBe(0);
    expect(headFocus(p3)).toBe(1);
  });
  it('C3: the rows that are visible never overlap, in 40 frames', () => {
    const vis = specs.filter((r) => r.role !== 'child');
    for (let i = 0; i <= 40; i++) {
      const p = at('C3', i / 40);
      const st = vis.map((r) => ({ r, s: rowAt(r, p, hero.slot) })).filter((x) => x.s.o > 0.01);
      for (let a = 0; a < st.length; a++) for (let b = a + 1; b < st.length; b++) {
        expect(Math.abs(st[a].s.y - st[b].s.y), `t=${i / 40} ${st[a].r.name} / ${st[b].r.name}`).toBeGreaterThanOrEqual(ROW_H - 0.01);
      }
    }
    expect(HEAD_H).toBe(30);
  });
  it('C4: child rows appear after the focus and take off in call order', () => {
    const kids = specs.filter((r) => r.role === 'child');
    expect(rowAt(kids[0], at('C4', 0), hero.slot).o).toBe(0);
    expect(rowAt(kids[1], at('C4', 0.2), hero.slot).o).toBeCloseTo(0.6, 2); // appeared, not yet taken off
    expect(rowAt(kids[0], at('C4', 0.3), hero.slot).o).toBeCloseTo(0.35, 2); // left behind, dimmer
    expect(rowAt(kids[4], at('C4', 0.5), hero.slot).o).toBe(0);
    expect(rowAt(kids[4], at('C4', 0.63), hero.slot).o).toBeGreaterThan(0.2);
    expect(rowAt(kids[0], at('C4', 0.32), hero.slot).badge).toBeCloseTo(1, 2);
  });
  it('C9: the tree is back, the rows of landed cards are lit (and it stays to the end of C12)', () => {
    const pEnd = 1;
    const exec = specs.find((r) => r.role === 'tree' && r.name === 'executeToolCalls')!;
    expect(rowAt(exec, pEnd, hero.slot)).toMatchObject({ o: 1, y: exec.slot * ROW_H });
    expect(rowAt(hero, pEnd, hero.slot).y).toBe(hero.slot * ROW_H);
    expect(rowAt(exec, at('C9', 0.26), hero.slot).o).toBeCloseTo(0.4, 2); // still on the canvas
    expect(headFocus(1)).toBe(0);
  });
});
