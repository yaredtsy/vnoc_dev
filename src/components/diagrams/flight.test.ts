import { describe, expect, it } from 'vitest';
import { diagram, diagramIds } from '../../demo/pi';
import { fitScale, fitView, lerpView, moving, naturalSize, openness, smallView } from './flight';

describe('diagram flight (E6)', () => {
  it('reads the natural size of every diagram from its viewBox', () => {
    for (const id of diagramIds) expect(naturalSize(diagram(id))).not.toBeNull();
    expect(naturalSize(diagram('s4.b1'))).toEqual({ width: 487, height: 844 });
  });
  it('fits like V-NOC: scale at most 2, centred', () => {
    expect(fitScale({ width: 100, height: 50 }, { width: 1000, height: 800 })).toBe(2);
    expect(fitScale({ width: 487, height: 844 }, { width: 1374, height: 834 })).toBeCloseTo(834 / 844, 6);
    const v = fitView({ width: 100, height: 50 }, { left: 32, top: 32, width: 1000, height: 800 });
    expect(v).toEqual({ scale: 2, x: 32 + (1000 - 200) / 2, y: 32 + (800 - 100) / 2 });
  });
  it('small view is centred in its slot and never above natural size', () => {
    const v = smallView({ width: 487, height: 844 }, { left: 10, top: 20, width: 200, height: 100 });
    expect(v.scale).toBeCloseTo(100 / 844, 9);
    expect(v.y).toBe(20);
    expect(smallView({ width: 10, height: 10 }, { left: 0, top: 0, width: 200, height: 100 }).scale).toBe(1);
  });
  it('opens 0 – 0.25, holds, closes 0.75 – 1', () => {
    expect(openness(0)).toBe(0);
    expect(openness(0.25)).toBe(1);
    expect(openness(0.5)).toBe(1);
    expect(openness(0.75)).toBe(1);
    expect(openness(1)).toBe(0);
    expect(openness(0.125)).toBeCloseTo(0.5, 9);
    expect(openness(0.875)).toBeCloseTo(0.5, 9);
    expect(moving(0)).toBe(false);
    expect(moving(0.1)).toBe(true);
    expect(moving(0.25)).toBe(false);
    expect(moving(0.5)).toBe(false);
    expect(moving(0.9)).toBe(true);
    expect(moving(1)).toBe(false);
  });
  it('lerps the view', () => {
    expect(lerpView({ scale: 1, x: 0, y: 0 }, { scale: 3, x: 10, y: 20 }, 0.5)).toEqual({ scale: 2, x: 5, y: 10 });
  });
});
