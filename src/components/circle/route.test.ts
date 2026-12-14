import { describe, expect, it } from 'vitest';
import { gap, route, routePoints } from './route';

// The call tree at zoom 0.85 with the side bar in, in window px: the open card, column 2's four slots, column 3's two.
const s = 0.85;
const open = { x: 236, y: 118, w: 400 * s, h: 480 * s };
const slot2 = (i: number) => ({ x: 236 + 440 * s, y: 118 + (10 + 84 * i) * s, w: 240 * s });
const slot3 = (j: number) => ({ x: 236 + 720 * s, y: 118 + (238 + 74 * j) * s, w: 240 * s });
const row = { x: 0, y: 140, w: 220 };
const box = (p: { x: number; y: number }, w: number) => ({ x: p.x, y: p.y, w, h: w * (46 / 240) });

describe('route', () => {
  it('passes the open card with a 40 px margin', () => {
    const pts = routePoints(row, slot2(2), open, 'right', s);
    const top = Math.min(...pts.slice(1, -1).map((p) => p.y + 240 * s * (46 / 240)));
    expect(open.y - top).toBeGreaterThanOrEqual(40);
  });
  it('never intersects a card that is already there, for every column-2 slot and the column-3 pair', () => {
    const cases: { to: any; side: 'right' | 'above'; cards: any[] }[] = [
      ...[0, 1, 2, 3].map((i) => ({ to: slot2(i), side: 'right' as const, cards: [0, 1, 2, 3].slice(0, i).map((k) => ({ ...slot2(k), h: 46 * s })) })),
      { to: slot3(1), side: 'above' as const, cards: [0, 1, 2, 3].map((k) => ({ ...slot2(k), h: 46 * s })) }, // bottom card first
      { to: slot3(0), side: 'above' as const, cards: [...[0, 1, 2, 3].map((k) => ({ ...slot2(k), h: 46 * s })), { ...slot3(1), h: 46 * s }] },
    ];
    for (const c of cases) {
      const path = route(row, c.to, open, c.side, s);
      for (let i = 1; i < 200; i++) {
        const e = i / 200;
        const b = box(path(e), 240 * s);
        for (const k of [{ ...open }, ...c.cards]) expect(gap(b, k), `${c.side} e=${e}`).toBeGreaterThan(0);
      }
    }
  });
});
