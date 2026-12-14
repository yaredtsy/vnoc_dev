import { describe, expect, it } from 'vitest';
import { docExecute } from '../../demo/pi';
import { type PBar, type PChip, barFrac, barLabel, chipOn, clockAt, tickOf, words } from './docpage';

// the page's data, read the way its own script reads it
const bars: PBar[] = [...docExecute.html.matchAll(/<rect class="bar \w" data-lane="(\w+)" data-call="(\d)" data-kind="(\w)" data-a="(\d+)" data-b="(\d+)"/g)]
  .map((m) => ({ lane: m[1], call: +m[2], kind: m[3], a: +m[4], b: +m[5] }));
const chips: PChip[] = [...docExecute.html.matchAll(/<rect class="chip" data-lane="(\w+)" data-call="(\d)" data-a="(\d+)"/g)].map((m) => ({ lane: m[1], call: +m[2], a: +m[3] }));

describe('pi\'s page, ported', () => {
  it('has 18 bars and 6 chips', () => {
    expect(bars).toHaveLength(18);
    expect(chips).toHaveLength(6);
  });
  it('draws bars from their start to their end', () => {
    const b = bars[1]; // seq call 1, R: 1 → 4
    expect([barFrac(0, b), barFrac(1, b), barFrac(2.5, b), barFrac(4, b), barFrac(16, b)]).toEqual([0, 0, 0.5, 1, 1]);
    expect(barLabel(3.9, b)).toBe(false);
    expect(barLabel(4, b)).toBe(true);
    expect(chipOn(4.9, chips[0])).toBe(false);
    expect(chipOn(5, chips[0])).toBe(true);
  });
  it('has words at each of the 17 ticks, the page\'s own first and last, and many different ones', () => {
    const all = Array.from({ length: 17 }, (_, k) => words(k, bars, chips));
    expect(all.every((w) => w.length > 20)).toBe(true);
    expect(new Set(all).size).toBeGreaterThan(10);
    expect(all[0]).toMatch(/^Press Play/);
    expect(all[16]).toMatch(/^Done\./);
    expect(all[1]).toBe('Sequential: prepareToolCall for call 1. Parallel: prepareToolCall for call 1.');
  });
  it('the clock is linear 0 → 16 and the tick is the page\'s ceil', () => {
    expect(clockAt(0)).toBe(0); expect(clockAt(0.5)).toBe(8); expect(clockAt(1)).toBe(16);
    expect([tickOf(0), tickOf(0.001), tickOf(4), tickOf(4.0000001)]).toEqual([0, 1, 4, 5]);
  });
});
