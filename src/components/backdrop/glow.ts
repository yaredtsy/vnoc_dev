// L3's colour as a function of scroll progress (plan/scroll-story-2/08 §2): the blue glow in C3 – C6 (focus, calls, read, docs: the blue of selection),
// the green one in C7 – C8 (the tour's green), none in C1 – C2 and C9 (the editor). Cross-faded over RAMP of p at the chapter joins. Pure.
import { span } from '../circle/timeline';

export const RAMP = 0.014;
const up = (p: number, x: number) => { const t = Math.min(1, Math.max(0, (p - x + RAMP / 2) / RAMP)); return t * t * (3 - 2 * t); };
const C3 = span('C3')[0], C7 = span('C7')[0], C9 = span('C9')[0];

/** The opacities [blue, green] at p, each 0 … 1. */
export function glowAt(p: number): [number, number] {
  return [up(p, C3) * (1 - up(p, C7)), up(p, C7) * (1 - up(p, C9))];
}
