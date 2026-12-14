// Small pure helpers shared by the schedule, the layout and the renderer.

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (t: number) => t * t * (3 - 2 * t);
/** 0 before `a`, 1 after `b`, smoothstep between. */
export const smooth = (a: number, b: number, x: number) => smoothstep(clamp((x - a) / (b - a)));
export const easeSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const r2 = (n: number) => (Math.round(n * 100) / 100).toString();

/** One piece of a value(p): from p = `from` to `to` the value goes a → b (eased); outside it holds. */
export type Seg = { from: number; to: number; a: number; b: number; ease?: (t: number) => number };

/**
 * value(p) from segments sorted by `from`: before the first segment its `a`; inside a segment the eased lerp a → b; between two
 * segments the previous `b`; after the last its `b`.
 */
export function at(segs: readonly Seg[], p: number): number {
  if (p <= segs[0].from) return segs[0].a;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    if (p < s.from) return segs[i - 1].b;
    if (p <= s.to) return lerp(s.a, s.b, (s.ease ?? ((t) => t))(clamp((p - s.from) / (s.to - s.from))));
  }
  return segs[segs.length - 1].b;
}
