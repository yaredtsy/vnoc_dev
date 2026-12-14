// The side bar as an actor (04 §4): every row is positioned by p. Roles: tree (C2, C9), focused (C3), calls (C4). Pure.
import { clamp, easeInOut, smooth } from '../fold/math';
import { C3, C4, C9, FLY_NAMES, FOCUS_SLOT, OUT_ORDER, ROW_H, flightHome, flightOut, type Callee, type FlyName } from './constants';
import { at, chapterAt, span } from './timeline';

export type RowKind = 'folder' | 'file' | 'class' | 'function';
export type RowSpec = {
  key: string;
  name: string;
  kind: RowKind;
  d: number; // indentation level (as Tree.astro: depth + 2)
  docs: number;
  role: 'fixed' | 'tree' | 'child';
  slot: number; // in the tree role, the row's index; for a child row, its slot in the calls role
  hero: boolean;
  below: boolean; // a tree row below runLoop
  callee: FlyName | null; // a function that flies (a tree row and its child row both carry it)
};
type Src = { depth: number; kind: string; name: string; docs: number };

/** The rows of the side bar: the three file rows, `tree` (as Tree.astro shows them, 40 at most), and six child rows for C4. */
export function buildRows(tree: Src[], hero: string, max = 40): RowSpec[] {
  const out: RowSpec[] = [];
  const fixed: [string, RowKind][] = [['agent', 'folder'], ['src', 'folder'], ['agent-loop.ts', 'file']];
  fixed.forEach(([name, kind], i) => out.push({ key: `f${i}`, name, kind, d: i, docs: 0, role: 'fixed', slot: i, hero: false, below: false, callee: null }));
  const shown = tree.slice(0, max);
  const heroAt = shown.findIndex((r) => r.depth === 1 && r.name === hero);
  shown.forEach((r, i) => out.push({
    key: `t${i}`, name: r.name, kind: r.kind as RowKind, d: r.depth + 2, docs: r.docs, role: 'tree', slot: 3 + i,
    hero: i === heroAt, below: i > heroAt, callee: r.depth === 1 && r.name !== hero && (FLY_NAMES as readonly string[]).includes(r.name) ? (r.name as FlyName) : null,
  }));
  OUT_ORDER.forEach((name, k) => out.push({
    key: `c${k}`, name, kind: 'function', d: k < 4 ? 4 : 5, docs: 0, role: 'child', slot: FOCUS_SLOT + 1 + k, hero: false, below: false, callee: name,
  }));
  return out;
}

export type RowState = {
  y: number; // top, relative to the first row's slot (the header is above)
  o: number; // opacity
  sel: number; // the selection fill, 0 … 1
  badge: number; // "on the canvas" mark
  hl: number; // the highlight of a landing (C9)
};

const L = (id: 'C3' | 'C4' | 'C9', r: readonly [number, number], p: number) => smooth(at(id, r[0]), at(id, r[1]), p);
const lin = (id: 'C3' | 'C4' | 'C9', r: readonly [number, number], p: number) => clamp((p - at(id, r[0])) / (at(id, r[1]) - at(id, r[0])));
const easeIn = (t: number) => t * t * t;
const [C9_START] = span('C9');

/** How far runLoop's row has risen, 0 (tree slot) … 1 (focused slot): up in C3, back down at the start of C9. */
export const rise = (p: number) => (p < C9_START ? easeInOut(lin('C3', C3.rise, p)) : 1 - easeInOut(lin('C9', C9.side, p)));

/** `onCanvas`: the nodes that are cards at the start of C9 (the six callees and runLoop). */
export function rowAt(r: RowSpec, p: number, heroSlot: number): RowState {
  const D = (heroSlot - FOCUS_SLOT) * ROW_H;
  const e = rise(p);
  const c = chapterAt(p);
  const inC9 = c.i >= 8;
  const s: RowState = { y: r.slot * ROW_H, o: 1, sel: 0, badge: 0, hl: 0 };

  if (r.role === 'child') {
    const k = OUT_ORDER.indexOf(r.callee as Callee);
    const [a, b] = flightOut(r.callee as Callee);
    const appear = k < 4 ? L('C4', C4.childRows, p) : L('C4', C4.execRows, p);
    const away = smooth(at('C4', a), at('C4', a + 0.05), p); // after take-off the row stays, dimmer, marked
    const out = inC9 ? 1 - L('C9', C9.side, p) : 1;
    s.o = (0.6 - 0.25 * away) * appear * out;
    s.badge = smooth(at('C4', b - 0.03), at('C4', b), p) * out;
    return s;
  }

  const tierY = r.slot * ROW_H;
  if (r.role === 'fixed') return { ...s, y: tierY };

  // tree rows
  s.y = r.hero || r.below ? tierY - D * e : tierY;
  if (r.hero) {
    s.sel = p < C9_START ? L('C3', C3.select, p) : 1 - L('C9', C9.sel, p);
    return s; // runLoop's row stays lit: its card is still open
  }
  if (!inC9) {
    s.o = 1 - easeIn(L('C3', r.below ? C3.rowsBelow : C3.rowsAbove, p));
    return s;
  }
  // C9: the tree comes back; the rows of nodes still on the canvas are dim until their card lands
  const back = L('C9', C9.side, p);
  if (r.callee) {
    const [, land] = flightHome(r.callee);
    const landed = smooth(at('C9', land - 0.03), at('C9', land), p);
    s.o = back * (0.4 + 0.6 * landed);
    s.hl = smooth(at('C9', land - 0.02), at('C9', land), p) * (1 - smooth(at('C9', land), at('C9', land + 0.1), p)); // lights up, then fades
  } else s.o = back;
  return s;
}

/** The header: 0 = STRUCTURE, 1 = STRUCTURE · FOCUSED. */
export const headFocus = (p: number) => (p < C9_START ? L('C3', C3.head, p) : 1 - L('C9', C9.side, p));

