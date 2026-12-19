// The lab's extended story (plan/lab-webclaw-story-ext.md): everything of scroll story 2 is ../circle/constants.ts, re-exported; this file adds what
// C9' (the grid again), C10 (terminal) and C11 (search) need. A name defined here wins over the star export.
export * from '../circle/constants';
import { C9 as C9_BASE } from '../circle/constants';

/** C9' (170vh): today's flights home (local t 0.25 – 0.8, as in ../circle), then the grid comes back. The editor's return (C9.editor …) is not used. */
export const C9 = {
  ...C9_BASE,
  grid: [0.8, 0.9], // the camera settles on the grid (B2's end) and the cards come back to their grid slots (opacity ramp + the card's own settle)
  crumb: 0.85, // the breadcrumb is the file's again
} as const;

// ---- C10: terminal (220vh) ---------------------------------------------------------------------------------------------------------
/** The panel's height as a part of the canvas height (the tour stage is 230 of 612). */
export const TERM_FRAC = 0.62;
export const C10 = {
  up: [0, 0.2], // the panel pushes up from the bottom; the camera pulls the grid back into the room that is left
  type: [0.22, 0.46], // the command is typed, one character per slice of scroll
  out: [0.5, 0.8], // the output reveals line by line
  down: [0.9, 1], // hold from 0.8, then the panel slides back down
} as const;
/** The anchor of C10 (local t): the settled frame, the whole output in, before the panel leaves. */
export const C10_SETTLED = 0.85;

// ---- C11: search (180vh) -----------------------------------------------------------------------------------------------------------
export const SEARCH_QUERY = 'emit kind:fn';
export const SEARCH_HITS = ['emitToolExecutionEnd', 'emitToolResultMessage', 'emitToolExecutionUpdate'] as const;
export const C11 = {
  field: [0, 0.1], // the search icon goes active and the field appears at the top of the canvas
  type: [0.12, 0.55], // the query is typed (SEARCH_QUERY.length characters), the cards that do not match dim
} as const;
/** C12 (local t): the field leaves after its query has been deleted, in step with the dims lifting. */
export const C12_CLEAR = [0, 0.12] as const;
export const C12_FIELD_OUT = [0.1, 0.16] as const;
/** Dim of a card that is not a hit (0.32 left: the replica's is-dim). */
export const SEARCH_DIM = 0.68;
