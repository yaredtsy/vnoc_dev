// Where everything is, as a function of p (02 §4–§6, §10): the column's heights, the camera, the cards' paths through the grid, the open
// card and the call tree. Pure: no DOM. `createModel` computes the tables once; the renderer (fold.ts) calls it every frame.
import {
  B4_ZOOM, CARD_W, CLEAR, COL2_DX, COL2_PITCH, COL2_TOP, COL3_DX, COL3_PITCH, COL3_UP, EXEC_I, FOCUS_ZOOM, FOLD_LINE, FOLD_LINE_END, GRID_DUR, GRID_H, GRID_PITCH_X,
  GRID_PITCH_Y, GRID_STAGGER, GRID_W, HERO, OH, OW, P0, P1, SIDE_W, T, ZOOM_END,
} from './constants';
import { type Seg, at, clamp, easeInOut, lerp, smooth, smoothstep } from './math';
import { type Spec, buildFront, buildSchedule, foldAt, foldedH, fullH } from './schedule';

/** Height of a group at fold amount f. Heights interpolate geometrically: a 159-line function is 2600 px tall, and a linear fold would
 *  keep its bottom edge below the window for most of the fold. */
export const hAt = (s: Spec, f: number) => {
  const H = fullH(s);
  return H * Math.pow(foldedH(s) / H, f);
};

/** The side bar: in over T.sideIn, out again over T.sideOut. 0 … 1. */
const SIDE: Seg[] = [
  { from: T.sideIn[0], to: T.sideIn[1], a: 0, b: 1, ease: smoothstep },
  { from: T.sideOut[0], to: T.sideOut[1], a: 1, b: 0, ease: smoothstep },
];
export const sideAt = (p: number) => at(SIDE, p);

export type Cam = { cx: number; cy: number; s: number };
/** Per function card: its constants. */
export type CardInfo = {
  k: number; // index among the functions, in file order
  g: number; // index among all groups
  name: string;
  hero: boolean;
  col: number; // 0: not a callee; 2: called by runLoop; 3: called by executeToolCalls
  ci: number;
  start4: number; // p at which a callee starts travelling to the call tree
  tx4: number; // its place in the call tree
  ty4: number;
  xmin: number; // it is invisible until its left edge passes this x (its caller's right edge + CLEAR)
};
/** A card at p. */
export type CardState = { x: number; y: number; o: number; sc: number; arr: number };

export function createModel(specs: Spec[], VW: number, VH: number) {
  const sched = buildSchedule(specs);
  const frontAt = buildFront(specs, sched);
  const { n, c } = sched;

  let fullY = 0; // world y of group c with nothing folded
  let foldedAbove = 0; // … and with everything above it folded
  for (let i = 0; i < c; i++) {
    fullY += fullH(specs[i]);
    foldedAbove += foldedH(specs[i]);
  }

  // B2–B4 layout, in world coordinates. K1: the camera at the end of B1 (the finished column, its lower part in view). Its x is the one at which
  // the column (world x = 0, which is grid column 1's x) stands where grid column 1 will stand when the side bar is in: the fold's tail carries the
  // column there (03 §0b), and B2 keeps it there (the camera follows the side bar's slide), so nothing slides sideways when the grid spreads.
  const GX = 0;
  const K1: Cam = { cx: GX + GRID_W / 2 - SIDE_W / 2 / ZOOM_END, s: ZOOM_END, cy: foldedAbove + frontAt(P1) + (0.5 - FOLD_LINE_END) * (VH / ZOOM_END) };
  const fnIdx = specs.map((s, i) => (s.fn ? i : -1)).filter((i) => i >= 0);
  const GY = Math.round(K1.cy - GRID_H / 2); // the grid is centred where the camera already is: the last cards hardly move
  const slotX = (k: number) => GX + (k % 3) * GRID_PITCH_X;
  const slotY = (k: number) => GY + Math.floor(k / 3) * GRID_PITCH_Y;
  const heroK = fnIdx.findIndex((i) => specs[i].name === HERO);
  const TX = slotX(heroK); // runLoop does not move: it opens where its grid slot is, and the tree grows around it
  const TY = slotY(heroK);
  const K2: Cam = { cx: GX + GRID_W / 2, cy: GY + GRID_H / 2, s: ZOOM_END };
  const K3: Cam = { cx: TX + OW / 2, cy: TY + OH / 2, s: FOCUS_ZOOM };
  const K4: Cam = { cx: TX + (COL3_DX + CARD_W) / 2, cy: TY + OH / 2, s: B4_ZOOM };
  const col2Y = (i: number) => TY + COL2_TOP + i * COL2_PITCH;
  const col3Y = (j: number) => col2Y(EXEC_I) - COL3_UP + j * COL3_PITCH;

  const cards: CardInfo[] = fnIdx.map((g, k) => {
    const s = specs[g];
    const col = s.col ?? 0;
    const ci = s.ci ?? 0;
    return {
      k, g, name: s.name, hero: k === heroK, col, ci,
      start4: col === 2 ? T.col2Start + ci * T.colStagger : col === 3 ? T.col3Start + ci * T.colStagger : 0,
      tx4: TX + (col === 2 ? COL2_DX : COL3_DX),
      ty4: col === 2 ? col2Y(ci) : col === 3 ? col3Y(ci) : 0,
      xmin: TX + (col === 2 ? OW : COL2_DX + CARD_W) + CLEAR,
    };
  });

  /** Fold amounts and tops of every group at p (y_g(p) is a running sum of heights), then the camera. */
  function evaluate(p: number, fs: Float64Array, tops: Float64Array, cam: Cam) {
    let y = 0;
    for (let i = 0; i < n; i++) {
      const f = foldAt(sched, i, p);
      fs[i] = f;
      tops[i] = y;
      y += hAt(specs[i], f);
    }
    tops[n] = y;
    camera(p, tops[c], cam);
  }

  /** The camera (02 §5): B0 reads line 1 → READ_LINE; B1 follows the fold front; then a chain of eased lerps between keyframes. */
  function camera(p: number, topC: number, cam: Cam) {
    const u = clamp((p - P0) / (P1 - P0));
    if (p < P0) {
      cam.s = 1;
      cam.cx = VW / 2;
      cam.cy = lerp(VH / 2, fullY + (0.5 - FOLD_LINE) * VH, easeInOut(p / P0)); // line 1 at the top → READ_LINE at the fold line
    } else if (p < P1) {
      const s = lerp(1, ZOOM_END, easeInOut(u));
      const fl = lerp(FOLD_LINE, FOLD_LINE_END, smooth(T.foldLineDrift[0], T.foldLineDrift[1], u));
      cam.s = s;
      cam.cy = topC + frontAt(p) + (0.5 - fl) * (VH / s);
      cam.cx = lerp(VW / 2, K1.cx, smooth(T.cxPan[0], T.cxPan[1], u));
    } else {
      cam.cx = K1.cx; cam.cy = K1.cy; cam.s = K1.s;
      const go = (K: Cam, a: number, b: number) => {
        const e = easeInOut(clamp((p - a) / (b - a)));
        cam.cx = lerp(cam.cx, K.cx, e); cam.cy = lerp(cam.cy, K.cy, e); cam.s = lerp(cam.s, K.s, e);
      };
      go(K2, T.camGrid[0], T.camGrid[1]);
      // B2 does not move the column: the side bar's slide shifts the canvas's middle by SIDE_W/2 × side, and cx follows, so world x = 0 keeps its screen x
      if (p < T.camGrid[1]) cam.cx = K1.cx + (SIDE_W / 2) * sideAt(p) / ZOOM_END;
      go(K3, T.camFocus[0], T.camFocus[1]);
      go(K4, T.camTree[0], T.camTree[1]);
    }
  }

  /** One function card at p, given its group's top `yy` (rounded) and fold amount `f`: position, opacity, scale, and (callees) how far
   *  it has cleared its caller (0 … 1: the opacity ramp and how much of its edge is drawn). */
  function cardAt(p: number, cd: CardInfo, yy: number, f: number, out: CardState) {
    const fade3 = smooth(T.gridFade[0], T.gridFade[1], p);
    const e2 = easeInOut(clamp((p - P1 - cd.k * GRID_STAGGER) / GRID_DUR));
    let x = lerp(0, slotX(cd.k), e2);
    let y = lerp(yy, slotY(cd.k), e2);
    let o = smooth(T.cardIn[0], T.cardIn[1], f);
    let sc = 1;
    let arr = 0;
    if (!cd.hero) {
      let in4 = 0;
      if (cd.col) {
        const e4 = easeInOut(clamp((p - cd.start4) / T.travel));
        x = lerp(x, cd.tx4, e4);
        y = lerp(y, cd.ty4, e4);
        in4 = arr = clamp((x - cd.xmin) / (cd.tx4 - cd.xmin));
      }
      o *= clamp(1 - fade3 + in4, 0, 1);
      sc = 1 - 0.04 * clamp(fade3 - in4, 0, 1);
    }
    out.x = x; out.y = y; out.o = o; out.sc = sc; out.arr = arr;
  }

  return { sched, frontAt, fullY, foldedAbove, K1, K2, K3, K4, GX, GY, slotX, slotY, heroK, TX, TY, col2Y, col3Y, cards, evaluate, camera, cardAt };
}
export type Model = ReturnType<typeof createModel>;
