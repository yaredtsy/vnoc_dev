// Numbers of scroll story 2's chapters C3, C4 and the C9 test strip (plan/scroll-story-2/03 §1, §2, §7), in each chapter's local time t.
// Everything of scroll story 1 stays in ../fold/constants.ts and is imported, not copied.
import { COL3_DX, CARD_W } from '../fold/constants';
import { at } from './timeline';

// ---- the side bar -------------------------------------------------------------------------------------------------------------
export const ROW_H = 22;
export const HEAD_H = 30;
/** Where the focused / calls roles start: the three file rows, then runLoop (slot 3). */
export const FOCUS_SLOT = 3;

// ---- the cameras. C3 ends zoomed in (04 §11): runLoop open at the left of the canvas frame, code ≥ 10.5 px on screen. C4 then pulls
// back to the fit with the side bar in (the whole tree, 960 design px × 0.85, in the 840 px canvas) before any flight starts, so the
// flights land on a still camera; C4's end fits the tree to the full canvas (K4, the fold's).
export const K3_ZOOM = 1.15;
export const K3_LEFT = 16; // the open card's left edge, from the side bar's right edge, design px
export const KFIT_ZOOM = 0.85;
export const TREE_W = COL3_DX + CARD_W;

// ---- C3: focus ----------------------------------------------------------------------------------------------------------------
export const C3 = {
  ring: [0, 0.08],
  select: [0.02, 0.06], // the blue fill grows from the left (a click)
  rowsAbove: [0.06, 0.2], // the rows between agent-loop.ts and runLoop leave before runLoop passes them
  rowsBelow: [0.06, 0.3], // the rows below leave while they close up
  cards: [0.06, 0.3], // the other cards fade and step back
  rise: [0.2, 0.42], // runLoop's row slides up
  head: [0.1, 0.5], // STRUCTURE → STRUCTURE · FOCUSED
  grow: [0.1, 0.5], // the card grows (header only) and the camera follows
  crumb: 0.1,
  open: [0.6, 0.85], // the beat is 0.50 – 0.60
  chips: [0.8, 0.88],
} as const;

// ---- C4: show calls -----------------------------------------------------------------------------------------------------------
/** The six callees in flight order: runLoop's four in call order, then executeToolCalls' two. */
export const OUT_ORDER = [
  'declareToolChanges',
  'streamAssistantResponse',
  'failToolCallsFromTruncatedMessage',
  'executeToolCalls',
  'executeToolCallsSequential',
  'executeToolCallsParallel',
] as const;
export type Callee = (typeof OUT_ORDER)[number];
/** Start of each flight in C4. The column-3 pair lands bottom card first, so that each one comes down onto an empty column (see route.ts). */
const OUT_START: Record<Callee, number> = {
  declareToolChanges: 0.14, streamAssistantResponse: 0.24, failToolCallsFromTruncatedMessage: 0.34, executeToolCalls: 0.44,
  executeToolCallsParallel: 0.64, executeToolCallsSequential: 0.72,
};
export const FLIGHT_LEN = 0.18;
export const C4 = {
  chip: [0, 0.06], // runLoop's ▸ 4 calls → ▾
  zoomOut: [0, 0.14], // the camera pulls back from C3's zoom to the fit with the side bar, while the child rows appear
  childRows: [0.04, 0.16],
  execChip: [0.6, 0.66], // executeToolCalls' ▸ 2 calls → ▾, and its two rows
  execRows: [0.6, 0.66],
  codeScroll: [0.1, 0.4],
  edge: 0.06, // an edge draws over this long, from the landing
  side: [0.8, 0.92], // the side bar slides out and the camera fits the tree
  camera: [0.8, 0.92],
} as const;
/** Local t of C4 at which a callee's flight starts and ends. */
export const flightOut = (name: Callee): [number, number] => [OUT_START[name], OUT_START[name] + FLIGHT_LEN];

// ---- the nine cards that fly (C4: six callees; C7: the two tour cards that were not on the canvas; C9: all nine, home) --------------------
export const TOUR_NEW = ['runAgentLoop', 'executePreparedToolCall'] as const;
export type TourNew = (typeof TOUR_NEW)[number];
export type FlyName = Callee | TourNew | 'runLoop';
export const FLY_NAMES: readonly FlyName[] = [...OUT_ORDER, ...TOUR_NEW, 'runLoop'];

// ---- C7: the tour opens (03 §5) ----------------------------------------------------------------------------------------------
export const STAGE_H = 230;
export const C7 = {
  panelOut: [0, 0.18], // the docs panel leaves, executeToolCalls closes (as C9's reset), the ring goes
  camera: [0.1, 0.45], // pulls back to the six-stop layout
  stage: [0.2, 0.45], // the stage pushes up from the bottom edge
  cover: [0.3, 0.5],
  side: [0.3, 0.5], // the side bar returns as the route
  undim: [0, 0.2], // the cards of the tour light up again
  dim: [0.55, 0.8], // the three cards that are not stops dim
  edgeDim: [0.55, 0.85],
  seg: [[0.63, 0.7], [0.58, 0.66], [0.62, 0.7], [0.66, 0.74], [0.81, 0.87]], // the route's five green segments draw
} as const;
/** Flights of C7 (local t): runAgentLoop first, then executePreparedToolCall. */
export const C7_FLIGHT: Record<TourNew, [number, number]> = { runAgentLoop: [0.45, 0.63], executePreparedToolCall: [0.63, 0.81] };

// ---- C8: the tour (03 §6): six stops, 45vh each; stops 2 and 5 have 30vh more for their large diagram ------------------------------
export const STOP_VH = [45, 75, 45, 45, 75, 45] as const; // 330 in all
export const DIAGRAM_VH = 30;
/** the stops of the tour: their ids, nodes and the cards' names, in order */
export const STOP_NODE = ['runAgentLoop', 'runLoop', 'streamAssistantResponse', 'executeToolCalls', 'executeToolCallsSequential', 'executePreparedToolCall'] as const;
/** the route's segments (the tour's own `from` links): from stop index → to stop index */
export const ROUTE_SEGS: readonly (readonly [number, number])[] = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5]];
export const STOP_ZOOM = 1.1;
export const STOP = { move: [0, 0.35], ring: [0, 0.3], fade: [0.2, 0.4] } as const; // in the stop's own 45vh

// ---- C9: back (03 §7) ---------------------------------------------------------------------------------------------------------------
/** The last to land leaves first, but a card never leaves through one that is still there: the column-3 pair goes before executeToolCalls. */
export const HOME_ORDER: readonly FlyName[] = [
  'executePreparedToolCall', 'executeToolCallsSequential', 'executeToolCallsParallel', 'executeToolCalls', 'streamAssistantResponse',
  'failToolCallsFromTruncatedMessage', 'runAgentLoop', 'declareToolChanges', 'runLoop',
];
export const C9 = {
  stage: [0, 0.15], // the stage slides down and away
  side: [0.05, 0.25], // the route cross-fades into the structure tree (and everything that follows the tree's return)
  camera: [0.05, 0.25], // pulls back to fit the nine cards
  reveal: [0.2, 0.26], // the tree scrolls to show the row of the first card home (executePreparedToolCall is the 31st row)
  unreveal: [0.44, 0.56],
  sel: [0.1, 0.2], // nothing is selected at the end
  stagger: 0.05,
  len: 0.1,
  first: 0.25,
  retract: 0.06, // an edge retracts over this long, from its card's take-off
  dots: [0.76, 0.84], // the canvas's dot grid goes before the camera is reset
  editorCamera: [0.84, 0.91], // the camera is the editor's again, under the fade
  editor: [0.84, 0.97], // the editor returns: tabs, line 1, the ruler, the line count
} as const;
/** Start of each flight home, in HOME_ORDER (C9 local t): evenly spaced, with a gap before runAgentLoop, which leaves through the corridor the others use. */
export const HOME_START = [0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.58, 0.64, 0.7] as const;
export const flightHome = (name: FlyName): [number, number] => {
  const a = HOME_START[HOME_ORDER.indexOf(name)];
  return [a, a + C9.len];
};

// ---- C5: read the slice (03 §3) -----------------------------------------------------------------------------------------------
/** executeToolCalls' open card: 400 × 326 (head 31, 16 lines × 16 + 12 padding, foot), anchored by its right edge: it opens to the left, into
 *  the free space beside runLoop's closed card (opening to the right would cover column 3). */
export const EXEC_OH = 326;
export const K5_ZOOM = 1.15;
export const C5 = {
  close: [0, 0.16], // runLoop's code face closes bottom-up
  small: [0.06, 0.14], // … and its small face comes back
  shrink: [0.12, 0.22], // the header-only card returns to 240 × 46
  olOut: [0.16, 0.19], // runLoop's outline hands over to the travelling ring
  ringShrink: [0.18, 0.26], // the ring shrinks to a dot on runLoop's right edge,
  ringTravel: [0.26, 0.4], // travels along the edge to executeToolCalls (the edge passes through free space only),
  ringGrow: [0.4, 0.48], // and grows into its card's box
  camera: [0.38, 0.55], // pans down to centre executeToolCalls' open card (zooming to K5_ZOOM) once the ring is on its way, so runLoop and the whole edge are in view while it travels
  dim: [0.45, 0.52], // the other cards dim to 0.5
  open: [0.55, 0.85],
  smallOut: [0.55, 0.62],
  chips: [0.8, 0.88],
} as const;

// ---- C6: docs (03 §4) ---------------------------------------------------------------------------------------------------------
export const DOCS_W = 380;
export const C6 = {
  chip: [0, 0.06], // the 1 doc chip lights
  panel: [0.04, 0.2], // the panel slides in from the right; the camera frame shrinks with it
  scrollFigure: [0.2, 0.28], // the page scrolls until the figure is in view
  clock: [0.28, 0.7], // the diagram's clock 0 → 16, linear
  scrollDetail: [0.7, 0.8],
  details: [0.78, 0.86], // the first <details> opens
  fileChip: [0.8, 0.9],
} as const;
export const CLOCK_END = 16;


/** A chapter's local range to p. */
export const C9_DIM = [0, 0.12] as const; // the dimmed cards light up again when the canvas is about to empty
