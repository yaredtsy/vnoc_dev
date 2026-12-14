// A flight (04 §3): one element that is a side bar row at one end and a card at the other, travelling on an arc. Pure: boxes in, a pose out.
import { clamp, easeInOut, lerp, smooth } from '../fold/math';

export type Pt = { x: number; y: number };
/** A box in window space: top-left and width (height follows from the face's aspect). */
export type Box = Pt & { w: number };
export const ROW_FACE = { w: 220, h: 22 }; // the side bar's full width: a row face is the row itself

/** A point on a quadratic Bézier from a to b whose control point is above the midpoint by `bulge` of the distance. */
export function arc(a: Pt, b: Pt, e: number, bulge = 0.15): Pt {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 - bulge * d;
  const u = 1 - e;
  return { x: u * u * a.x + 2 * u * e * cx + e * e * b.x, y: u * u * a.y + 2 * u * e * cy + e * e * b.y };
}

/** A smooth path through `pts` (Catmull-Rom), walked by arc length: `at(e)` is the point a fraction e of the way along it. */
export function spline(pts: Pt[], per = 24) {
  const n = pts.length;
  const get = (i: number) => pts[Math.max(0, Math.min(n - 1, i))];
  const samples: Pt[] = [pts[0]];
  for (let i = 0; i < n - 1; i++) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    for (let k = 1; k <= per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      samples.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  const cum = [0];
  for (let i = 1; i < samples.length; i++) cum.push(cum[i - 1] + Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y));
  const total = cum[cum.length - 1] || 1;
  return (e: number): Pt => {
    const d = clamp(e) * total;
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
    const u = cum[hi] === cum[lo] ? 0 : (d - cum[lo]) / (cum[hi] - cum[lo]);
    return { x: lerp(samples[lo].x, samples[hi].x, u), y: lerp(samples[lo].y, samples[hi].y, u) };
  };
}

export type Pose = {
  x: number; y: number;
  w: number; // the box's width: 180 at the row, 240·zoom at the card
  card: number; // opacity of the card face
  row: number; // opacity of the row face
  lift: number; // 0 … 1, the lift (scale 1.04 and a 1-px border) at the start of the flight
};

/** The pose of a flight at t ∈ [0, 1], from the row's box to the card's box. t = 0 is exactly the row, t = 1 exactly the card. */
export function pose(t: number, row: Box, card: Box, path?: (e: number) => Pt): Pose {
  t = clamp(t);
  const e = easeInOut(clamp((t - 0.15) / 0.85)); // it lifts first (15%), then travels
  const { x, y } = path ? path(e) : arc(row, card, e);
  const m = smooth(0.15, 0.45, t); // the morph to the card face is whole by 0.45: what crosses the canvas is a card, not a half-faded row
  return { x, y, w: lerp(row.w, card.w, m), card: m, row: 1 - m, lift: smooth(0, 0.15, t) * (1 - smooth(0.85, 1, t)) };
}

/** The same flight run backwards (C9: a card lands in its row). `t` runs 0 → 1 as the card leaves. */
export const poseHome = (t: number, row: Box, card: Box, path?: (e: number) => Pt): Pose => pose(1 - clamp(t), row, card, path);
