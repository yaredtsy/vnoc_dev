// Data for the hero graph (plan/hero-graph.md): three functions of pi's agent loop. Code and note text are placeholder bars.

export type NodeId = 'runLoop' | 'stream' | 'exec';

/** A block of placeholder text in the note. Widths and indents are percentages of the note's content width. */
export type Block =
  | { k: 'bars'; w: number[] }
  | { k: 'table' }
  | { k: 'code'; lines: [number, number][] }; // [indent, width]

export interface HeroNode { id: NodeId; name: string; lines: [number, number, number]; note: string; blocks: Block[] }

export const NODES: HeroNode[] = [
  { id: 'runLoop', name: 'runLoop', lines: [76, 54, 65], note: 'Route the response', blocks: [{ k: 'bars', w: [92, 70] }, { k: 'table' }] },
  {
    id: 'stream', name: 'streamAssistantResponse', lines: [62, 84, 55], note: 'Prepare the request',
    blocks: [{ k: 'bars', w: [88, 72] }, { k: 'code', lines: [[0, 48], [8, 70], [8, 60], [8, 38], [16, 56], [8, 44], [0, 24]] }],
  },
  { id: 'exec', name: 'executeToolCalls', lines: [80, 58, 70], note: 'Sequential or parallel', blocks: [{ k: 'bars', w: [92, 80, 86] }, { k: 'table' }] },
];
/** The card that is selected when the page opens. */
export const FIRST: NodeId = 'exec';

/** The bars in the cells of a note's table (percent of the cell). */
export const TABLE_BARS = [[46, 58, 40], [56, 44, 52], [38, 60, 46]];

/** x, y, width in a layout's own units; d = depth (the load sequence staggers by depth). runLoop calls the other two. */
export interface Place { x: number; y: number; w: number; d: number }
export interface Layout { W: number; H: number; at: Record<NodeId, Place> }
export const LAYOUTS: Record<'wide' | 'narrow', Layout> = {
  wide: { W: 1280, H: 640, at: { runLoop: { x: 500, y: 281, w: 138, d: 1 }, stream: { x: 712, y: 181, w: 212, d: 2 }, exec: { x: 712, y: 381, w: 184, d: 2 } } },
  narrow: { W: 350, H: 206, at: { runLoop: { x: 0, y: 63, w: 116, d: 0 }, stream: { x: 150, y: 2, w: 200, d: 1 }, exec: { x: 150, y: 124, w: 180, d: 1 } } },
};
export const CARD_H = 78;

/** Wide layout: the right edge of the headline card and the left edge of the note (their boxes are in hero.css). */
export const ROOT_X = 432;
export const NOTE_X = 980;

/** A wire: right angles with small round corners. */
export const wire = (x1: number, y1: number, x2: number, y2: number) => {
  if (y1 === y2) return `M${x1} ${y1}H${x2}`;
  const xm = (x1 + x2) / 2; const r = 10; const s = y2 > y1 ? 1 : -1;
  return `M${x1} ${y1}H${xm - r}Q${xm} ${y1} ${xm} ${y1 + s * r}V${y2 - s * r}Q${xm} ${y2} ${xm + r} ${y2}H${x2}`;
};

/** How far a light's tail reaches behind it. Every path a light takes goes on for this long after its last visible point, so the tail gets there too. */
export const TAIL = 120;
/** Light that runs along the grid: [path, cycle s, first start s]. 100 units are one cell; the hero is 13 cells wide. */
export const GRID_RUNS: [string, number, number][] = [
  ['M-10 100H700V-130', 9, 4],
  ['M1310 600H900V1000', 11, 7.5],
  ['M1200 -10V100H-130', 13, 11],
];
