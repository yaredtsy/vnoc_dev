import { describe, expect, it } from 'vitest';
import { CARD_H, CU_DUR, GAP_H, GAP_MIN, HERO, HERO_DUR, MAX, MIN, P0, P1, READ_LINE, SCHEDULE_END } from './constants';
import { buildFront, buildSchedule, foldAt, groupsFromFunctions } from './schedule';
import { FN_COUNT, LINES, realSpecs } from './testdata';

const specs = realSpecs();
const s = buildSchedule(specs);

describe('groups', () => {
  it('cover the file exactly, in order, without overlap', () => {
    expect(specs.reduce((n, g) => n + g.lines, 0)).toBe(LINES);
    let next = 1;
    for (const g of specs) {
      expect(g.from).toBe(next);
      next += g.lines;
    }
  });
  it('have one function group per top-level function, and no two gaps in a row', () => {
    expect(specs.filter((g) => g.fn)).toHaveLength(FN_COUNT);
    for (let i = 1; i < specs.length; i++) expect(specs[i].fn || specs[i - 1].fn).toBe(true);
  });
  it('make a gap before, between and after functions', () => {
    const g = groupsFromFunctions([{ name: 'a', lines: [3, 5] }, { name: 'b', lines: [9, 9] }], 12);
    expect(g.map((x) => [x.fn, x.from, x.lines])).toEqual([[false, 1, 2], [true, 3, 3], [false, 6, 3], [true, 9, 1], [false, 10, 3]]);
  });
});

describe('schedule', () => {
  it('the camera reads from the first group at or after READ_LINE; the groups before it are the catch-up cascade', () => {
    expect(specs[s.c].from).toBeGreaterThanOrEqual(READ_LINE);
    expect(s.c).toBeGreaterThan(0);
    expect(specs[s.c - 1].from).toBeLessThan(READ_LINE);
    for (let i = 0; i < s.c; i++) expect(s.dur[i]).toBe(CU_DUR);
  });
  it('starts are ordered in file order within the catch-up cascade and within the reading groups', () => {
    for (let i = 1; i < s.c; i++) expect(s.start[i]).toBeGreaterThan(s.start[i - 1]);
    for (let i = s.c + 1; i < s.n; i++) expect(s.start[i]).toBeGreaterThanOrEqual(s.start[i - 1] - 1e-12);
    expect(s.start[s.c]).toBeCloseTo(P0, 12); // the camera's group is the first reading group and starts at P0
  });
  it('every fold starts after P0 and is finished by SCHEDULE_END, which is before P1 (a hold follows)', () => {
    for (let i = 0; i < s.n; i++) {
      expect(s.start[i]).toBeGreaterThanOrEqual(P0 - 1e-12);
      expect(s.start[i] + s.dur[i]).toBeLessThanOrEqual(SCHEDULE_END + 1e-9);
    }
    expect(SCHEDULE_END).toBeLessThan(P1);
    expect(Math.max(...s.start.map((x, i) => x + s.dur[i]))).toBeCloseTo(SCHEDULE_END, 6);
  });
  it('durations respect MIN / MAX (after scaling) for functions, GAP_MIN / MAX/2 for gaps; the hero has its own', () => {
    for (let i = s.c; i < s.n; i++) {
      const raw = s.dur[i] / s.scale;
      if (i === s.heroIdx) expect(s.dur[i]).toBeCloseTo(HERO_DUR, 6);
      else if (specs[i].fn) {
        expect(raw).toBeGreaterThanOrEqual(MIN - 1e-9);
        expect(raw).toBeLessThanOrEqual(MAX + 1e-9);
      } else {
        expect(raw).toBeGreaterThanOrEqual(GAP_MIN - 1e-9);
        expect(raw).toBeLessThanOrEqual(MAX / 2 + 1e-9);
      }
    }
    expect(specs[s.heroIdx].name).toBe(HERO);
  });
  it('a 3-line function (shouldTerminateToolBatch) is a visible fold for at least 1% of p; runLoop is the hero, HERO_DUR long', () => {
    const small = specs.findIndex((g) => g.fn && g.lines <= 3);
    expect(specs[small].name).toBe('shouldTerminateToolBatch');
    expect(s.dur[small]).toBeGreaterThanOrEqual(0.01);
    expect(s.dur[s.heroIdx]).toBeCloseTo(HERO_DUR, 6);
  });
  it('fold amounts go 0 → 1 monotonically, and every group is a card at P1', () => {
    for (let i = 0; i < s.n; i++) {
      let prev = -1;
      for (let k = 0; k <= 300; k++) {
        const f = foldAt(s, i, P0 + ((P1 - P0) * k) / 300);
        expect(f).toBeGreaterThanOrEqual(prev - 1e-12);
        prev = f;
      }
      expect(foldAt(s, i, P0 - 0.01)).toBeCloseTo(0, 12);
      expect(foldAt(s, i, P1)).toBe(1);
    }
  });
});

describe('the camera front', () => {
  const front = buildFront(specs, s);
  it('starts near 0 at P0 (the moving average looks ahead, so a few px), is non-decreasing, and at P1 is almost the height of everything folded from the camera group down', () => {
    expect(front(P0)).toBeLessThan(5);
    let prev = -1;
    for (let k = 0; k <= 1000; k++) {
      const v = front(P0 + ((P1 - P0) * k) / 1000);
      expect(v).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = v;
    }
    const folded = specs.slice(s.c).reduce((n, g) => n + (g.fn ? CARD_H : GAP_H), 0);
    expect(front(P1)).toBeLessThanOrEqual(folded + 1e-6);
    expect(front(P1)).toBeGreaterThan(0.9 * folded); // the moving average has caught up with all but the last steps
  });
});
