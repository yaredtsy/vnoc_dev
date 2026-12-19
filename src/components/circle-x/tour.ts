// C8's timeline (03 §6): six stops of 45vh, and 30vh more after stops 2 and 5 for their large diagram. Pure.
import { DIAGRAM_VH, STOP_VH } from './constants';
import { TOTAL_VH, startVh } from './timeline';
import { clamp } from '../fold/math';

/** The vh at which each stop starts, from the start of C8. */
export const STOP_START = STOP_VH.reduce<number[]>((a, v, i) => (a.push(i ? a[i - 1] + STOP_VH[i - 1] : 0), a), []);
export const HAS_DIAGRAM = [false, true, false, false, true, false] as const;

export type StopAt = {
  i: number; // the stop whose turn it is
  t: number; // 0 … 1 over the stop's first 45vh (the ring, the camera, the stage's text)
  d: number | null; // 0 … 1 over the diagram's 30vh, when it is on
};

/** The stop at p. Before C8 it is stop 0 at t = 0; after it, stop 5 at t = 1. */
export function stopAt(p: number): StopAt {
  const vh = p * TOTAL_VH - startVh('C8');
  if (vh <= 0) return { i: 0, t: 0, d: null };
  let i = STOP_VH.length - 1;
  for (let k = 0; k < STOP_VH.length; k++) if (vh < STOP_START[k] + STOP_VH[k]) { i = k; break; }
  const local = vh - STOP_START[i];
  const own = HAS_DIAGRAM[i] ? STOP_VH[i] - DIAGRAM_VH : STOP_VH[i];
  return { i, t: clamp(local / own), d: HAS_DIAGRAM[i] && local > own ? clamp((local - own) / DIAGRAM_VH) : null };
}

/** p at which stop i starts, and the p length of its first part (without the diagram). */
export const stopStartP = (i: number) => (startVh('C8') + STOP_START[i]) / TOTAL_VH;
export const stopOwnP = (i: number) => (HAS_DIAGRAM[i] ? STOP_VH[i] - DIAGRAM_VH : STOP_VH[i]) / TOTAL_VH;
/** p of the diagram phase of stop i (only stops 2 and 5 have one). */
export const diagramStartP = (i: number) => stopStartP(i) + stopOwnP(i);
export const diagramLenP = DIAGRAM_VH / TOTAL_VH;
