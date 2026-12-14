// The selection ring that travels from one card to another along the edge between them (03 §3, 04 §8). One element. It shrinks to a dot on
// the first card's edge point, follows the edge's own curve, and grows into the second card's box, so it never moves over a card: the edge
// leaves runLoop's right edge and arrives at executeToolCalls' left edge through free space. Pure.
import { clamp, easeInOut, lerp } from '../fold/math';

export type Pt = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };
export const DOT = 12;

/** The edge's curve (the fold's `curve`: horizontal tangents at both ends) at u ∈ [0, 1]. */
export function edgePoint(a: Pt, b: Pt, u: number): Pt {
  const m = (a.x + b.x) / 2;
  const v = 1 - u;
  const bez = (p0: number, p1: number, p2: number, p3: number) => v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
  return { x: bez(a.x, m, m, b.x), y: bez(a.y, a.y, b.y, b.y) };
}

/**
 * The ring's box. `from` and `to` are the two cards' boxes, `a` and `b` the two ends of the edge between them, and `s`, `r`, `g` the local
 * times (0 … 1) of the shrink, the travel and the grow.
 */
export function ringBox(from: Box, to: Box, a: Pt, b: Pt, s: number, r: number, g: number, path?: (u: number) => Pt): Box {
  const c0 = { x: from.x + from.w / 2, y: from.y + from.h / 2 };
  const c1 = { x: to.x + to.w / 2, y: to.y + to.h / 2 };
  let c: Pt, w: number, h: number;
  if (s < 1 || (r <= 0 && g <= 0)) {
    const e = easeInOut(clamp(s));
    c = { x: lerp(c0.x, a.x, e), y: lerp(c0.y, a.y, e) };
    w = lerp(from.w, DOT, e); h = lerp(from.h, DOT, e);
  } else if (r < 1) {
    c = path ? path(easeInOut(clamp(r))) : edgePoint(a, b, easeInOut(clamp(r)));
    w = h = DOT;
  } else {
    const e = easeInOut(clamp(g));
    c = { x: lerp(b.x, c1.x, e), y: lerp(b.y, c1.y, e) };
    w = lerp(DOT, to.w, e); h = lerp(DOT, to.h, e);
  }
  return { x: c.x - w / 2, y: c.y - h / 2, w, h };
}

/** The edges of a route walked one after the other (a, b) …: the point a fraction u of the way along the whole, by length. */
export function chainPath(segs: readonly (readonly [Pt, Pt])[], per = 24): (u: number) => Pt {
  const pts: Pt[] = [];
  segs.forEach(([a, b], k) => { for (let i = k ? 1 : 0; i <= per; i++) pts.push(edgePoint(a, b, i / per)); });
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = cum[cum.length - 1] || 1;
  return (u: number) => {
    const d = clamp(u) * total;
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
    const f = cum[hi] === cum[lo] ? 0 : (d - cum[lo]) / (cum[hi] - cum[lo]);
    return { x: lerp(pts[lo].x, pts[hi].x, f), y: lerp(pts[lo].y, pts[hi].y, f) };
  };
}
