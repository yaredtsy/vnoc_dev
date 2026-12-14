// The path of a flight between a side bar row and its card (03 §8, 04 §11): over the top of the open card, never through another card.
// The callees stack in column 2 at an 84 px pitch with 46 px cards, so a flight cannot come down through a column onto a card that has
// cards above it. Column 2 is entered from the right (the region right of column 2 is empty while column 2 fills; column 3 lands
// after it); column 3 is entered from above, bottom card first. Pure: boxes (window space) in, points out.
import { type Box, type Pt, spline } from './flight';

export type Rect = { x: number; y: number; w: number; h: number };
export const ABOVE = 40; // the flying box clears the open card's top by this much (window px = design px)
export const CARD_AR = 46 / 240;

/**
 * The waypoints of a flight from `row` to `card` (top-left corners, the card at its on-screen width), around `open` (the open card's
 * box on screen). `scale` is the camera's zoom: the margins are design px, so they are multiplied by it.
 */
export function routePoints(row: Box, card: Box, open: Rect, side: 'right' | 'above', scale: number): Pt[] {
  const h = card.w * CARD_AR; // the flying box is card-sized over the canvas
  const topY = open.y - ABOVE - h; // window space is design px: the margin is not scaled by the camera
  // the climb is done before the box's right edge reaches the open card's left edge
  const p0 = { x: Math.max(row.x + 10, open.x - card.w - 16 * scale), y: topY };
  const p1 = { x: open.x + open.w / 2 - card.w / 2, y: topY };
  if (side === 'right') {
    const q = { x: card.x + card.w + 30 * scale, y: topY };
    // a waypoint close to the card, level with it, so the curve arrives (and leaves) horizontally instead of dipping toward a neighbour
    return [row, p0, p1, q, { x: q.x, y: card.y }, { x: card.x + card.w + 12 * scale, y: card.y }, card];
  }
  return [row, p0, p1, { x: card.x, y: topY }, card];
}

/** The path as a function of e ∈ [0, 1]. */
export const route = (row: Box, card: Box, open: Rect, side: 'right' | 'above', scale: number) => spline(routePoints(row, card, open, side, scale));

/** The gap between two boxes: 0 when they touch, negative (minus the smaller overlap) when they intersect. */
export function gap(a: Rect, b: Rect): number {
  const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w));
  const dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));
  return dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy);
}
