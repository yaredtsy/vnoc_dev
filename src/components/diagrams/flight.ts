// The flight of a diagram between its small box in the stage and V-NOC's overlay (plan/scroll-story-2/03 §6, 04 §6, experiment E6).
// Pure maths; the page's client script applies it. V-NOC's own rules, copied from webview/src/tour/diagramView.ts:
//   fitScale = min(2, room.w / natural.w, room.h / natural.h), the diagram centred in the room.
// One SVG element flies, by transform only: the view is (scale, x, y) of its top left corner, in viewport pixels.

export interface Size { width: number; height: number }
export interface Rect { left: number; top: number; width: number; height: number }
export interface View { scale: number; x: number; y: number }

/** The natural size of an SVG Mermaid made: the third and fourth numbers of its viewBox (V-NOC's naturalSize). */
export function naturalSize(svg: string): Size | null {
  const box = /<svg\b[^>]*?\sviewBox="([^"]*)"/i.exec(svg)?.[1];
  const p = box?.trim().split(/[\s,]+/).map(Number);
  return p && p.length === 4 && p.every(Number.isFinite) && p[2] > 0 && p[3] > 0 ? { width: p[2], height: p[3] } : null;
}

/** V-NOC's fitScale: the whole diagram in the room, aspect kept; up to twice its size, never more. */
export const fitScale = (n: Size, room: Size): number => (room.width > 0 && room.height > 0 ? Math.min(2, room.width / n.width, room.height / n.height) : 1);

/** The diagram whole and centred in `room`, which sits at (left, top) of the viewport. */
export function fitView(n: Size, room: Rect): View {
  const scale = fitScale(n, room);
  return { scale, x: room.left + (room.width - n.width * scale) / 2, y: room.top + (room.height - n.height * scale) / 2 };
}

/** The small view: the whole diagram centred in its slot, shrunk to fit (it is never drawn larger than natural). */
export function smallView(n: Size, slot: Rect): View {
  const scale = Math.min(1, slot.width / n.width, slot.height / n.height);
  return { scale, x: slot.left + (slot.width - n.width * scale) / 2, y: slot.top + (slot.height - n.height * scale) / 2 };
}

export const OPEN = [0, 0.25] as const;
export const CLOSE = [0.75, 1] as const;
/** the window behind is dimmed to this (03 §6) */
export const DIM_TO = 0.4;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (x: number) => { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

/** How far open the diagram is at t (0 = in its small box, 1 = in the overlay): open 0 – 0.25, hold, close 0.75 – 1. */
export function openness(t: number): number {
  if (t < 0.5) return ease((t - OPEN[0]) / (OPEN[1] - OPEN[0]));
  return 1 - ease((t - CLOSE[0]) / (CLOSE[1] - CLOSE[0]));
}

/** True while the diagram is travelling (the only time it may have will-change: at rest the text must be rastered sharp). */
export const moving = (t: number): boolean => (t > OPEN[0] && t < OPEN[1]) || (t > CLOSE[0] && t < CLOSE[1]);

export const lerpView = (a: View, b: View, f: number): View => ({ scale: a.scale + (b.scale - a.scale) * f, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
export const transformOf = (v: View): string => `translate(${v.x}px, ${v.y}px) scale(${v.scale})`;

/** The inline Markdown of a step's text (code, bold), escaped: as the stage draws it. */
export function inline(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}
