// The chapter timeline of the lab's extended scroll story (plan/lab-webclaw-story-ext.md): scroll story 2's nine chapters, C9 ending on the structure
// grid, then C10 terminal, C11 search and C12 back (the grid folds into the code). chapters in vh, chapterAt(p), and the mapping onto the tuned
// B0–B2 of scroll story 1: forwards in C1–C2, backwards in C12. Pure.
import { clamp, easeSine } from '../fold/math';

export const CHAPTERS = [
  { id: 'C1', vh: 270 },
  { id: 'C2', vh: 80 },
  { id: 'C3', vh: 110 },
  { id: 'C4', vh: 160 },
  { id: 'C5', vh: 110 },
  { id: 'C6', vh: 170 },
  { id: 'C7', vh: 90 },
  { id: 'C8', vh: 330 },
  { id: 'C9', vh: 170 },
  { id: 'C10', vh: 220 },
  { id: 'C11', vh: 180 },
  { id: 'C12', vh: 150 },
] as const;
export type ChapterId = (typeof CHAPTERS)[number]['id'];

export const TOTAL_VH = CHAPTERS.reduce((s, c) => s + c.vh, 0);
/** Phones (≤ 767px) scroll the whole story at this fraction of the vh (every chapter by the same factor: p and every chapter's share of it are unchanged). */
export const PHONE_K = 0.75;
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
/** C12 (local t): the search clears (its query is deleted, the dims lift), then the grid folds into the code, then the file holds. */
export const C12_FOLD = [0.16, 0.9] as const;
const [C12_A, C12_B] = [starts[starts.length - 1], starts[starts.length - 1] + CHAPTERS[CHAPTERS.length - 1].vh].map((v) => v / TOTAL_VH);
/** The old story's p for the new p: C1–C2 are the tuned B0–B2 at the same speed per vh; C3 – C11 hold the grid (B2's end); C12 plays B2 – B0 in reverse (eased). */
export function oldP(p: number): number {
  const q = clamp(p);
  if (q < C12_A) return Math.min((q * TOTAL_VH) / OLD_VH, OLD_B2_END);
  const u = clamp((q - C12_A) / (C12_B - C12_A));
  return OLD_B2_END * (1 - easeSine(clamp((u - C12_FOLD[0]) / (C12_FOLD[1] - C12_FOLD[0]))));
}
/** The new p that shows the old story's p `po` while it plays forwards (po ≤ 0.56). */
export const newP = (po: number) => (po * OLD_VH) / TOTAL_VH;
