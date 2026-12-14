// The pure parts of pi's page ("Sequential or parallel", ../../demo/pi/doc-executeToolCalls.html), ported from its own script, which does not
// run on the landing page (04 §7). The page draws a picture that is a function of a clock `at` ∈ [0, 16]; the scroll drives the clock.
import { clamp } from '../fold/math';
import { CLOCK_END } from './constants';

export type PBar = { lane: string; call: number; kind: string; a: number; b: number };
export type PChip = { lane: string; call: number; a: number };

/** How much of a bar is drawn at clock `at` (its length as a fraction of its final length). The page sets `width` to this × the final width. */
export const barFrac = (at: number, b: PBar) => clamp((at - b.a) / (b.b - b.a));
/** Whether a bar's letter shows: when the bar is whole. */
export const barLabel = (at: number, b: PBar) => barFrac(at, b) >= 1;
/** Whether a result chip (and its number) shows: when its result is emitted. */
export const chipOn = (at: number, c: PChip) => at >= c.a;

const NAMES: Record<string, string> = { p: 'prepareToolCall', r: 'executePreparedToolCall', f: 'finalizeExecutedToolCall' };
const LANES: Record<string, string> = { seq: 'Sequential', par: 'Parallel' };

/** What each lane is doing in the unit before the clock reads k, in the code's words (the page's own `words`, verbatim). */
export function words(k: number, bars: PBar[], chips: PChip[]): string {
  if (k <= 0) return 'Press Play to watch the order, or step with Back and Next.';
  if (k >= CLOCK_END) return 'Done. Both lanes returned results 1, 2, 3, in the order of the calls.';
  return Object.keys(LANES).map((lane) => {
    const doing: Record<string, number[]> = {};
    bars.forEach((b) => { if (b.lane === lane && b.a < k && b.b > k - 1) (doing[b.kind] = doing[b.kind] || []).push(b.call); });
    const parts = ['p', 'r', 'f'].filter((x) => doing[x]).map((x) => NAMES[x] + ' for call' + (doing[x].length > 1 ? 's ' : ' ') + doing[x].join(', '));
    chips.forEach((c) => { if (c.lane === lane && c.a > k - 1 && c.a <= k) parts.push('result message ' + c.call); });
    return LANES[lane] + ': ' + (parts.length ? parts.join('; ') : 'finished') + '.';
  }).join(' ');
}

/** The tick the status line shows at clock `at` (the page: `Math.ceil(at - 1e-9)`). */
export const tickOf = (at: number) => Math.ceil(at - 1e-9) + 0; // (+ 0: no -0)

/** The clock for a local time u of the diagram's segment (0 → 1): linear. */
export const clockAt = (u: number) => CLOCK_END * clamp(u);

/** What the panel's status line shows at tick k: nothing at clock 0 (the page's own "Press Play…" is wrong without its buttons), then the page's words. */
export const statusText = (k: number, bars: PBar[], chips: PChip[]): string => (k <= 0 ? '' : words(k, bars, chips));
