import { describe, expect, it } from 'vitest';
import { arc, pose, poseHome } from './flight';

const row = { x: 20, y: 300, w: 180 };
const card = { x: 700, y: 200, w: 258 };

describe('flight', () => {
  it('is exactly the row at t = 0 and exactly the card at t = 1', () => {
    expect(pose(0, row, card)).toMatchObject({ x: 20, y: 300, w: 180, row: 1, card: 0, lift: 0 });
    expect(pose(1, row, card)).toMatchObject({ x: 700, y: 200, w: 258, row: 0, card: 1, lift: 0 });
  });
  it('shows one object mid-flight: the two faces never both at full opacity', () => {
    for (let i = 0; i <= 100; i++) {
      const q = pose(i / 100, row, card);
      expect(q.row + q.card).toBeCloseTo(1, 9); // a cross-fade, not two objects
      expect(Math.max(q.row, q.card)).toBeGreaterThanOrEqual(0.5);
      if (i / 100 > 0.15 && i / 100 < 0.45) expect(Math.min(q.row, q.card)).toBeGreaterThan(0);
      if (i / 100 >= 0.45) expect(q.card).toBe(1); // the morph is whole by 0.45
    }
    for (let i = 45; i <= 100; i++) {
      const q = pose(i / 100, row, card);
      expect(q.w).toBe(card.w);
    }
  });
  it('travels on an arc: above the straight line', () => {
    const mid = pose(0.57, row, card); // the middle of the travel (0.15 + 0.85 / 2)
    const line = row.y + (card.y - row.y) * 0.5;
    expect(mid.y).toBeLessThan(line - 20);
    expect(arc({ x: 0, y: 0 }, { x: 100, y: 0 }, 0.5, 0.15).y).toBeCloseTo(-7.5, 9);
  });
  it('lifts before it travels', () => {
    const q = pose(0.15, row, card);
    expect(q.lift).toBeCloseTo(1, 9);
    expect(q.x).toBeCloseTo(20, 9);
  });
  it('home is the reverse', () => {
    expect(poseHome(0, row, card)).toEqual(pose(1, row, card));
    expect(poseHome(1, row, card)).toEqual(pose(0, row, card));
  });
});
