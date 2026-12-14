// The places of scroll story 2, in world coordinates, and its cameras. One source: circle.ts (the animation) and replica/Scene.astro (the static
// scenes for reduced motion, no JS and phones) both take their positions from here, which takes them from the fold's model.
import { CARD_H, CARD_W, OH, OW, SIDE_W, B4_ZOOM, COL2_DX, COL3_DX } from '../fold/constants';
import { type Cam, type Model, createModel } from '../fold/layout';
import { realSpecs } from '../fold/testdata';
import { DOCS_W, EXEC_OH, K3_LEFT, K3_ZOOM, K5_ZOOM, KFIT_ZOOM, STAGE_H, STOP_NODE, TREE_W, type FlyName } from './constants';
import { EXEC_I } from '../fold/constants';

/** The canvas the animation draws in (design px): the window's editor area without its tab bar and status bar. */
export const VW = 1060;
export const VH = 612;

export const modelOf = (VWi = VW, VHi = VH): Model => createModel(realSpecs(), VWi, VHi);

/** Where each of the nine cards is when it is on the canvas (world coordinates): the call tree's slots, and the two tour stops that were not in it. */
export function positions(model: Model): Record<FlyName, { x: number; y: number }> {
  const { TX, TY } = model;
  const cdOf = (nm: string) => model.cards.find((cd) => cd.name === nm)!;
  const at = (nm: string) => ({ x: cdOf(nm).tx4, y: cdOf(nm).ty4 });
  return {
    runLoop: { x: TX, y: TY },
    declareToolChanges: at('declareToolChanges'),
    streamAssistantResponse: at('streamAssistantResponse'),
    failToolCallsFromTruncatedMessage: at('failToolCallsFromTruncatedMessage'),
    executeToolCalls: at('executeToolCalls'),
    executeToolCallsSequential: at('executeToolCallsSequential'),
    executeToolCallsParallel: at('executeToolCallsParallel'),
    runAgentLoop: { x: TX - (CARD_W + 40), y: TY },
    executePreparedToolCall: { x: cdOf('executeToolCallsSequential').tx4 + CARD_W + 40, y: cdOf('executeToolCallsSequential').ty4 },
  };
}

/** The cameras of C3 – C7 that are not the fold's: C3's end, the fit with the side bar, C5's end (executeToolCalls open), and the tour's overview. */
export function cameras(model: Model, POS: Record<FlyName, { x: number; y: number }>, VWv = VW) {
  const { TX, TY } = model;
  const exCd = model.cards[model.cards.findIndex((cd) => cd.name === 'executeToolCalls')];
  const STOPS = STOP_NODE.map((nm) => POS[nm]);
  const layoutL = Math.min(...STOPS.map((q) => q.x)), layoutR = Math.max(...STOPS.map((q) => q.x)) + CARD_W;
  const frameW = VWv - SIDE_W;
  const K3: Cam = { cx: TX - (SIDE_W + K3_LEFT - (VWv / 2 + SIDE_W / 2)) / K3_ZOOM, cy: TY + OH / 2, s: K3_ZOOM };
  const KFIT: Cam = { cx: TX + TREE_W / 2, cy: TY + OH / 2, s: KFIT_ZOOM };
  const K5: Cam = { cx: exCd.tx4 + CARD_W - OW / 2, cy: exCd.ty4 + EXEC_OH / 2, s: K5_ZOOM };
  const KOV: Cam = { cx: (layoutL + layoutR) / 2, cy: TY + 175, s: Math.min(0.7, (frameW - 48) / (layoutR - layoutL)) };
  return { K3, KFIT, K5, KOV, STOPS, layoutL, layoutR, frameW };
}
/** Where the world's origin sits on screen for a camera: the middle of the canvas frame is where the camera's centre goes (02 §5). */
export function view(cam: Cam, frame: { w: number; h: number; side?: number; docs?: number; stage?: number }) {
  const sx = (frame.w + SIDE_W * (frame.side ?? 0) - DOCS_W * (frame.docs ?? 0)) / 2;
  const sy = (frame.h - STAGE_H * (frame.stage ?? 0)) / 2;
  return { x: sx - cam.cx * cam.s, y: sy - cam.cy * cam.s, s: cam.s };
}
export { CARD_H, CARD_W, COL2_DX, COL3_DX, EXEC_I, B4_ZOOM };
