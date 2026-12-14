// The chapter timeline of scroll story 2 (plan/scroll-story-2/04 §1): chapters in vh, chapterAt(p), and the mapping of C1–C2 onto the
// tuned B0–B2 of scroll story 1. Pure.
import { clamp } from '../fold/math';

export const CHAPTERS = [
  { id: 'C1', vh: 270 },
  { id: 'C2', vh: 80 },
  { id: 'C3', vh: 110 },
  { id: 'C4', vh: 160 },
  { id: 'C5', vh: 110 },
  { id: 'C6', vh: 170 },
  { id: 'C7', vh: 90 },
  { id: 'C8', vh: 330 },
  { id: 'C9', vh: 130 },
] as const;
export type ChapterId = (typeof CHAPTERS)[number]['id'];

export const TOTAL_VH = CHAPTERS.reduce((s, c) => s + c.vh, 0); // 1450
const starts: number[] = [];
CHAPTERS.reduce((s, c) => (starts.push(s), s + c.vh), 0);
/** Start of a chapter, in vh. */
export const startVh = (id: ChapterId) => starts[CHAPTERS.findIndex((c) => c.id === id)];
/** Start and end of a chapter, in p. */
export const span = (id: ChapterId): [number, number] => {
  const i = CHAPTERS.findIndex((c) => c.id === id);
  return [starts[i] / TOTAL_VH, (starts[i] + CHAPTERS[i].vh) / TOTAL_VH];
};
/** The p of local time t (0 … 1) in chapter `id`. */
export const at = (id: ChapterId, t: number) => {
  const i = CHAPTERS.findIndex((c) => c.id === id);
  return (starts[i] + t * CHAPTERS[i].vh) / TOTAL_VH;
};

/** The chapter at p, and its local time t ∈ [0, 1]. */
export function chapterAt(p: number): { i: number; id: ChapterId; t: number } {
  const vh = clamp(p) * TOTAL_VH;
  let i = CHAPTERS.length - 1;
  for (let k = 0; k < CHAPTERS.length; k++) if (vh < starts[k] + CHAPTERS[k].vh) { i = k; break; }
  return { i, id: CHAPTERS[i].id, t: clamp((vh - starts[i]) / CHAPTERS[i].vh) };
}

/** Scroll story 1's p at which the grid is settled (B2's end). */
export const OLD_B2_END = 0.56;
/** The old story was 600vh: one vh is 1/600 of its p. C1 is 270vh (old 0 – 0.45), C2 plays old 0.45 – 0.56 in 66vh and holds for 14vh. */
export const OLD_VH = 600;
/** The old story's p for the new p (C1–C2 are the tuned B0–B2, at the same speed per vh; later chapters hold the B2 end). */
export const oldP = (p: number) => Math.min(clamp(p) * TOTAL_VH / OLD_VH, OLD_B2_END);
/** The new p that shows the old story's p `po` (po ≤ 0.56). */
export const newP = (po: number) => (po * OLD_VH) / TOTAL_VH;
