// Every tuned number of the scroll story (plan/scroll-story/02-mechanics.md §4–§7, §10). Design space: the window is drawn 1100 × 700.
// p is the scroll progress of the section, 0 … 1.

// ---- page ----------------------------------------------------------------------------------------------------------------------
export const WIN_W = 1100;
export const WIN_H = 700;
/** The animation runs above this width (px); phones get the static scenes (E3). */
export const PHONE_MAX = 767;
export const SECTION_VH = 600; // the section is this tall, in viewport heights
/** p at which each anchor of the story lands: a settled frame (F1, F5, F6, and F8 inside the final hold; at 1.0 the stage is about to un-pin). */
export const ANCHORS: Record<string, number> = { file: 0.05, structure: 0.56, focus: 0.7, calls: 0.985 };

// ---- B0 / B1: the file, then the rolling fold ----------------------------------------------------------------------------------
export const LINE_H = 16.5; // code line height
export const CARD_H = 46; // a folded function: the card header (30) + its signature line
export const CARD_W = 240;
export const GAP_H = 8; // a folded gap
export const P0 = 0.12; // B0 → B1
export const P1 = 0.45; // B1 → B2
export const FOLD_LINE = 0.4; // where the fold front sits in the window, from the top
export const ZOOM_END = 0.85;
export const FOLD_LINE_END = 0.8; // the fold front drifts down the window over the last 40% of B1
export const HERO = 'runLoop';
export const HERO_DUR = 0.06; // the hero fold's own length in p (overrides MAX)
export const READ_LINE = 168; // the camera has read this far when B0 ends: the groups before it fold in a catch-up cascade
export const SMOOTH = 0.03; // half-width of the moving average of the camera's fold front, in p

// the schedule, in progress units before scaling into [P0, SCHEDULE_END]
export const K = 0.00008; // duration per line
export const MIN = 0.005;
export const MAX = 0.012;
export const GAP_MIN = 0.004;
export const OVERLAP = 0.6; // the next group starts when the previous is 60% done
export const CU_STAGGER = 0.002; // the catch-up cascade (groups above the camera at P0)
export const CU_DUR = 0.014;
export const SCHEDULE_END = 0.43; // every fold is finished here; the column then holds until P1

// ---- B2: the column becomes a 3 × 8 grid ---------------------------------------------------------------------------------------
export const GRID_STAGGER = 0.002; // between cards, in file order
export const GRID_DUR = 0.06;
export const GRID_GAP = 12;
export const GRID_PITCH_X = CARD_W + GRID_GAP;
export const GRID_PITCH_Y = CARD_H + GRID_GAP;
export const GRID_W = 3 * CARD_W + 2 * GRID_GAP;
export const GRID_H = 8 * CARD_H + 7 * GRID_GAP;
export const SIDE_W = 220; // the side bar slides over the canvas

// ---- B3: focus on runLoop; its open face ---------------------------------------------------------------------------------------
export const OW = 400;
export const OH = 480;
export const FOCUS_ZOOM = 1.15;

// ---- B4: runLoop at left, its callees in column 2, executeToolCalls' callees in column 3 ---------------------------------------
export const BODY_TOP = 31; // card head (30) + its border
export const CODE_PAD = 6;
export const CODE_LINE = 16; // the open card's code line height
export const CODE_FROM = 173; // first line of the open card
export const SCROLL_TO = 259; // first line shown at the end of B4, flush with the top of the card's body
export const COL_GAP = 40; // between the open card and column 2, and between columns 2 and 3
export const COL2_DX = OW + COL_GAP;
export const COL3_DX = COL2_DX + CARD_W + COL_GAP;
export const COL2_TOP = 10; // first callee's offset below the open card's top
export const COL2_PITCH = 84;
export const COL3_UP = 24; // column 3 starts this far above executeToolCalls
export const COL3_PITCH = 74;
export const B4_ZOOM = 1.075; // the final tree fits the canvas; runLoop's code is ≥ 10 px on screen at 1440 × 900
export const CLEAR = 8; // a callee is invisible until its left edge is this far right of its caller's right edge
export const EXEC_I = 3; // executeToolCalls' index among runLoop's callees

// ---- timings (p) ---------------------------------------------------------------------------------------------------------------
/** Beat boundaries: B0, B1, B2, B3, B4 (the last is past 1 so the final caption never fades out). */
export const BEATS = [0, P0, P1, 0.58, 0.72, 1.01];
export const T = {
  // camera
  cxPan: [0.55, 1] as const, // in B1, u = (p − P0)/(P1 − P0): the pan from the code's centre to the card column
  foldLineDrift: [0.6, 1] as const, // … and the fold line's drift from FOLD_LINE to FOLD_LINE_END
  camGrid: [P1, 0.56] as const, // K1 → K2
  camFocus: [0.6, 0.7] as const, // → K3
  camTree: [0.72, 0.95] as const, // → K4
  // chrome
  sideIn: [0.46, 0.53] as const,
  sideOut: [0.72, 0.78] as const,
  tabsOut: [0.46, 0.5] as const,
  rulerOut: [0.45, 0.49] as const,
  linesOut: [0.45, 0.49] as const, // the status bar's line count
  dotsIn: [0.48, 0.54] as const,
  sbFullOut: [0.6, 0.64] as const,
  sbOneIn: [0.62, 0.66] as const,
  crumbOn: 0.6,
  // cards
  gridFade: [0.6, 0.66] as const, // grid cards other than the callees fade (B3)
  cardIn: [0.66, 0.9] as const, // …
  ring: [0.58, 0.6] as const, // the focus ring on runLoop
  open: [0.6, 0.08] as const, // the open face: start, length
  smallOut: [0.62, 0.67] as const,
  codeScroll: [0.72, 0.08] as const, // start, length
  chipsOpen: [0.72, 0.78] as const, // runLoop's "▸ 4 calls" → "▾ 4 calls"
  execChip: [0.88, 0.91] as const, // executeToolCalls' chip
  edgesFrom: 0.78,
  col2Start: 0.78, // callee k starts travelling at colStart + k·COL_STAGGER
  col3Start: 0.89,
  colStagger: 0.02,
  travel: 0.06, // length of a callee's travel
  subSwap: [0.01, 0.05] as const, // after its start: "first line of code" → "lines a–b, called at N"
  // the fold of one group (f = 0 … 1)
  codeWidth: [0, 0.6] as const,
  stripeIn: [0, 0.1] as const,
  stripeOut: [0.7, 0.95] as const,
  codeOut: [0.45, 0.7] as const, // the code is gone before the card's header is half there: the name is never printed twice
  // captions
  capIn: [0.003, 0.02] as const, // after the beat's start
  capOut: [0.012, 0.002] as const, // before the beat's end
};
