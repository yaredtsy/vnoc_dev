// Scroll story 2, experiment E4 (plan/scroll-story-2): the fold's story (C1–C2 on its tuned B0–B2), then C3 focus, C4 show calls, and a
// test strip of C9's flights home. render(p) is pure, as in ../fold/fold.ts (whose DOM side this extends); the maths is in ../fold's pure
// modules and in timeline.ts, side.ts and flight.ts. Nothing here is animated by a timer.
import { BODY_TOP, CARD_H, CARD_W, CODE_FROM, CODE_LINE, CODE_PAD, COL3_DX, EXEC_I, LINE_H, OH, OW, P0, P1, SCROLL_TO, SIDE_W, T } from '../fold/constants';
import { clamp, easeInOut, easeSine, lerp, r2, smooth } from '../fold/math';
import { type Cam, type CardState, createModel, hAt, sideAt } from '../fold/layout';
import type { Spec } from '../fold/schedule';
import {
  C3, C4, C5, C6, C7, C7_FLIGHT, C9, C9_DIM, HOME_ORDER, HOME_START, DOCS_W, EXEC_OH, FLY_NAMES, FOCUS_SLOT, HEAD_H, OUT_ORDER, ROUTE_SEGS, ROW_H, STAGE_H, STOP, STOP_NODE, STOP_ZOOM,
  TOUR_NEW, flightHome, flightOut, type Callee, type FlyName,
} from './constants';
import { DIM_TO, fitView, lerpView, naturalSize, smallView, transformOf } from '../diagrams/flight';
import { diagramLenP, diagramStartP, stopAt, stopOwnP, stopStartP } from './tour';
import { type Box, ROW_FACE, pose, poseHome } from './flight';
import { route } from './route';
import { cameras, positions } from './scenes';
import { chainPath, ringBox } from './ring';
import { type PBar, type PChip, barFrac, barLabel, chipOn, clockAt, statusText, tickOf } from './docpage';
import { buildRows, headFocus, rowAt } from './side';
import { AttrSlot, Cls, Slot } from './slots';
import { type ChapterId, at, chapterAt, oldP, span } from './timeline';
import { rows as treeRows } from '../../demo/pi-tree';

const easeOutC = (t: number) => 1 - Math.pow(1 - t, 3);

type G = {
  fn: boolean; lines: number; H: number; W: number; el: HTMLElement; clip: HTMLElement; card: HTMLElement | null;
  s: Record<string, Slot>; ln: HTMLElement[];
};

const C2_END = span('C2')[1]; // the end of C2 (= the start of C3): from here the camera and the cards are C3's
const L = (id: ChapterId, r: readonly [number, number], p: number) => smooth(at(id, r[0]), at(id, r[1]), p);
const lin = (id: ChapterId, r: readonly [number, number], p: number) => clamp((p - at(id, r[0])) / (at(id, r[1]) - at(id, r[0])));
const [C3_START] = span('C3');
const [C4_START] = span('C4');
const [C9_START] = span('C9');
const [C5_START] = span('C5');
const [C7_START] = span('C7');
const [C8_START] = span('C8');
const RAIL_OF = [0, 0, 1, 2, 3, 4, 5, 5, 6]; // the chapter rail's label that is lit in C1 … C9: Structure, Focus, Show Calls, Open, Docs, Tours, Back
// Where an anchor lands: a chapter's settled frame, inside its hold, with its own caption at full opacity (04 §19). A chapter's caption starts to fade
// out 0.005 of p (T.capOut × 600/1450) before its end, so the anchors of C2 – C6 sit 0.0058 before the end of their chapter; the others are in the
// last chapters' holds. The rail has seven of them; `file` (the page's "See it work") and `read` (the static scene's id) are anchors too, so that every
// id of the static fallback works with the animation on.
const BEFORE_FADE = 0.0058;
const RAIL_ANCHOR: Record<string, number> = {
  file: (0.05 * 600) / 1450 /* the fold's #file anchor (old p 0.05), in this p */,
  structure: at('C2', 1) - BEFORE_FADE, focus: at('C3', 1) - BEFORE_FADE, calls: at('C4', 1) - BEFORE_FADE, read: at('C5', 1) - BEFORE_FADE, docs: at('C6', 1) - BEFORE_FADE,
  tours: at('C8', 0.1), back: at('C9', 0.985),
};

function init() {
  const section = document.getElementById('circle')!;
  const vp = section.querySelector<HTMLElement>('.vp')!;
  const world = section.querySelector<HTMLElement>('.world')!;
  const thumb = section.querySelector<HTMLElement>('.thumb')!;
  const caps = [...section.querySelectorAll<HTMLElement>('.cap')];
  const VW = vp.clientWidth;
  const VH = vp.clientHeight;
  const q = new URLSearchParams(location.search);
  const frozen = q.has('p') ? clamp(parseFloat(q.get('p')!) || 0) : null;
  const debug = q.has('debug');
  const prof = q.has('prof'); // ?prof: render(p) times its sections (window.__circle.prof())
  let marks: [string, number][] = [];
  const mark = (name: string) => { if (prof) marks.push([name, performance.now()]); };

  // ---- groups (as the fold) --------------------------------------------------------------------------------------------------
  const cards = new Map<string, HTMLElement>();
  world.querySelectorAll<HTMLElement>('.cardslot').forEach((c) => cards.set(c.dataset.card!, c));
  const specs: Spec[] = [];
  const groups: G[] = [...world.querySelectorAll<HTMLElement>('.g')].map((el) => {
    const fn = el.dataset.kind === 'fn';
    const lines = Number(el.dataset.to) - Number(el.dataset.from) + 1;
    const clip = el.querySelector<HTMLElement>('.clip')!;
    const card = fn ? cards.get(el.dataset.name!)! : null;
    const ln = [...el.querySelectorAll<HTMLElement>('.ln')];
    const W = el.offsetWidth;
    const H = lines * LINE_H;
    specs.push({ fn, lines, from: Number(el.dataset.from), name: el.dataset.name ?? '', col: Number(card?.dataset.col || 0), ci: Number(card?.dataset.ci || 0) });
    if (fn) {
      const size = (e: HTMLElement, w: number, h: number) => { e.style.width = w + 'px'; e.style.height = h + 'px'; };
      size(ln[0], W, 1); size(ln[1], 3, H); size(ln[2], 1, H); size(ln[3], W, 1);
    }
    return {
      fn, lines, H, W, el, clip, card, ln,
      s: {
        tr: new Slot(el, 'transform'), vis: new Slot(el, 'visibility'), clip: new Slot(clip, 'clipPath'), op: new Slot(clip, 'opacity'),
        ...(fn ? {
          tint: new Slot(el.querySelector<HTMLElement>('.tint')!, 'opacity'),
          l0: new Slot(ln[0], 'transform'), l1: new Slot(ln[1], 'transform'), l2: new Slot(ln[2], 'transform'), l3: new Slot(ln[3], 'transform'),
          lo0: new Slot(ln[0], 'opacity'), lo1: new Slot(ln[1], 'opacity'), lo2: new Slot(ln[2], 'opacity'), lo3: new Slot(ln[3], 'opacity'),
        } : {}),
      },
    };
  });
  const n = groups.length;
  const model = createModel(specs, VW, VH);
  const { sched, TX, TY } = model;
  const c = sched.c;
  const rootS = { world: new Slot(world, 'transform'), thumb: new Slot(thumb, 'transform') };
  const capS = caps.map((e) => new Slot(e, 'opacity'));
  const capLive: boolean[] = caps.map(() => true);

  // ---- cards ------------------------------------------------------------------------------------------------------------------
  type CardEls = { st: CardState; s: Record<string, Slot> };
  const fnGroups = groups.filter((g) => g.fn);
  const fnCards: CardEls[] = fnGroups.map((g, k) => {
    const slot = g.card!;
    const cd = model.cards[k];
    return {
      st: { x: 0, y: 0, o: 0, sc: 1, arr: 0 },
      s: {
        tr: new Slot(slot, 'transform'), op: new Slot(slot, 'opacity'), vis: new Slot(slot, 'visibility'),
        s1: new Slot(slot.querySelector<HTMLElement>('.s1')!, 'opacity'),
        ...(cd.col ? { s2: new Slot(slot.querySelector<HTMLElement>('.s2')!, 'opacity') } : {}),
        ...(slot.querySelector('.chipx .cb') ? { cb: new Slot(slot.querySelector<HTMLElement>('.chipx .cb')!, 'opacity'), ca: new Slot(slot.querySelector<HTMLElement>('.chipx .ca')!, 'opacity') } : {}),
      },
    };
  });
  const cardByGroup = new Map<number, number>(model.cards.map((cd) => [cd.g, cd.k]));
  const heroK = model.heroK;
  const heroEl = fnGroups[heroK].card!;
  const hq = <T extends HTMLElement>(sel: string) => heroEl.querySelector<T>(sel)!;
  const H = {
    small: new Slot(hq('.small'), 'opacity'), smallT: new Slot(hq('.small'), 'transform'),
    openClip: new Slot(hq('.open'), 'clipPath'), openVis: new Slot(hq('.open'), 'visibility'),
    scroll: new Slot(hq('.oscroll'), 'transform'), foot: new Slot(hq('.open .r-card-foot'), 'opacity'),
    ca: new Slot(hq('.open .chipx .ca'), 'opacity'), cb: new Slot(hq('.open .chipx .cb'), 'opacity'),
    lt: new Slot(hq('.ot'), 'transform'), lr: new Slot(hq('.or'), 'transform'), lb: new Slot(hq('.ob2'), 'transform'),
    vt: new Slot(hq('.ot'), 'visibility'), vr: new Slot(hq('.or'), 'visibility'), vb: new Slot(hq('.ob2'), 'visibility'),
    ot: new Slot(hq('.ot'), 'opacity'), or: new Slot(hq('.or'), 'opacity'), ob: new Slot(hq('.ob2'), 'opacity'),
  };
  let heroWc = ''; // will-change on the hero's small face only while it grows and shrinks (C3 – C5): a layer of its own changes the text's anti-aliasing, and C1 – C2 must equal the fold's

  // callees by name, in flight order
  const kOfName = (name: string) => model.cards.findIndex((cd) => cd.name === name);
  const calleeK = OUT_ORDER.map((nm) => kOfName(nm));
  const cd2 = (name: string) => model.cards[kOfName(name)].col; // 2: in column 2 of the call tree, 3: in column 3, 0: neither
  const ease3 = (x: number) => { const t = clamp(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const callee2 = calleeK.slice(0, 4);
  const callLines = callee2.map((k) => Number(fnGroups[k].card!.querySelector('.s2 .t')!.textContent!.split('called at ')[1]));

  // executeToolCalls' open face (C5), the travelling ring, the docs panel and pi's page (C6)
  const exEl = fnGroups[calleeK[EXEC_I]].card!;
  const exq = <T extends HTMLElement>(sel: string) => exEl.querySelector<T>(sel)!;
  const EX = {
    small: new Slot(exq('.small'), 'opacity'), openClip: new Slot(exq('.open.ex'), 'clipPath'), openVis: new Slot(exq('.open.ex'), 'visibility'),
    foot: new Slot(exq('.open.ex .r-card-foot'), 'opacity'), hot: new Slot(exq('.open.ex .dc .hot'), 'opacity'),
  };
  const exCd = model.cards[calleeK[EXEC_I]];
  // where each of the nine cards is when it is on the canvas (world coordinates): the call tree's slots, and the two stops that were not in it
  const POS = positions(model);
  const landP = (nm: FlyName) => (nm === 'runLoop' ? 0 : (TOUR_NEW as readonly string[]).includes(nm) ? at('C7', C7_FLIGHT[nm as (typeof TOUR_NEW)[number]][1]) : at('C4', flightOut(nm as Callee)[1]));
  const homeP = (nm: FlyName) => at('C9', flightHome(nm)[0]);
  const STOPS = STOP_NODE.map((nm) => POS[nm]);
  const ringEls = ['rt', 'rb', 'rl', 'rr'].map((c) => section.querySelector<HTMLElement>(`.rg.${c}`)!);
  const ringS = ringEls.map((e) => ({ tr: new Slot(e, 'transform'), op: new Slot(e, 'opacity'), vis: new Slot(e, 'visibility') }));
  const docsEl = section.querySelector<HTMLElement>('.docs')!;
  const docsS = { tr: new Slot(docsEl, 'transform'), vis: new Slot(docsEl, 'visibility'), op: new Slot(docsEl, 'opacity') };
  const dbody = docsEl.querySelector<HTMLElement>('.dbody')!;
  const dpage = docsEl.querySelector<HTMLElement>('.dpage')!;
  const dpageS = new Slot(dpage, 'transform');
  const dfootS = new Slot(docsEl.querySelector<HTMLElement>('.dfoot')!, 'opacity');
  const host = docsEl.querySelector<HTMLElement>('.doc-host')!;
  const sr = host.shadowRoot!;
  type DBar = PBar & { el: SVGElement; label: SVGElement; w: Slot; lv: Slot; v: Slot; last: string };
  const dbars: DBar[] = [...sr.querySelectorAll<SVGElement>('.bar[data-lane]')].map((el) => {
    const label = sr.querySelector<SVGElement>(`[data-for="${el.dataset.lane}${el.dataset.call}${el.dataset.kind}"]`)!;
    return { lane: el.dataset.lane!, call: +el.dataset.call!, kind: el.dataset.kind!, a: +el.dataset.a!, b: +el.dataset.b!, el, label, last: '',
      w: new Slot(el as unknown as HTMLElement, 'transform'), v: new Slot(el as unknown as HTMLElement, 'visibility'), lv: new Slot(label as unknown as HTMLElement, 'visibility') };
  });
  type DChip = PChip & { el: SVGElement; label: SVGElement; v: Slot; lv: Slot };
  const dchips: DChip[] = [...sr.querySelectorAll<SVGElement>('.chip[data-lane]')].map((el) => {
    const label = sr.querySelector<SVGElement>(`[data-for="${el.dataset.lane}${el.dataset.call}c"]`)!;
    return { lane: el.dataset.lane!, call: +el.dataset.call!, a: +el.dataset.a!, el, label, v: new Slot(el as unknown as HTMLElement, 'visibility'), lv: new Slot(label as unknown as HTMLElement, 'visibility') };
  });
  const firstDetails = sr.querySelector<HTMLElement>('details.first-open')!;
  const detailsBody = firstDetails.querySelector<HTMLElement>(':scope > :not(summary)')!;
  const detailsS = { clip: new Slot(detailsBody, 'clipPath') };
  let warm = 0; // frames left of the diagram warm-up
  let lastTick = -2;
  let docMax = 0, docFig = 0, docDetail = 0;
  const measureDoc = () => {
    const sc = section.querySelector<HTMLElement>('.r-win')!.getBoundingClientRect().width / 1100;
    const top = host.getBoundingClientRect().top;
    const rel = (el: Element) => (el.getBoundingClientRect().top - top) / sc;
    docFig = rel(sr.querySelector('figure.diagram')!) - 76; // 68 px of status line, 8 of room
    docDetail = rel(sr.querySelector('h2')!) - 14;
    docMax = Math.max(0, host.getBoundingClientRect().height / sc - dbody.clientHeight);
  };

  // the route in the side bar, the tour stage, the diagrams (C7 – C8)
  const routeEl = section.querySelector<HTMLElement>('.sb-route')!;
  const routeS = new Slot(routeEl, 'opacity');
  const routeLis = [...routeEl.querySelectorAll<HTMLElement>('li[data-rstop]')];
  const routeCur = routeLis.map((li) => new Cls(li, 'cur'));
  const routeDone = routeLis.map((li) => new Cls(li, 'done'));
  const tstage = section.querySelector<HTMLElement>('.tstage')!;
  const tstageS = { tr: new Slot(tstage, 'transform'), vis: new Slot(tstage, 'visibility') };
  const coverS = new Slot(tstage.querySelector<HTMLElement>('.tcover')!, 'opacity');
  const tstopS = [...tstage.querySelectorAll<HTMLElement>('.tstop')].map((e) => new Slot(e, 'opacity'));
  const dstatusEl = docsEl.querySelector<HTMLElement>('.dstatus')!;
  const dstatusS = new Slot(dstatusEl, 'opacity');
  const dimv = new Slot(section.querySelector<HTMLElement>('.dimv')!, 'opacity');
  const dgp = new Slot(section.querySelector<HTMLElement>('.dgp')!, 'opacity');
  const edgesSvg = section.querySelector<SVGElement>('.edges')!;
  const edgesS = new Slot(edgesSvg as unknown as HTMLElement, 'opacity');
  const rsegEls = [...section.querySelectorAll<SVGPathElement>('.rseg')];
  const rdrawEls = [...section.querySelectorAll<SVGPathElement>('.rdraw')];
  const rsegD = rsegEls.map((e) => new AttrSlot(e, 'd'));
  const rdrawD = rdrawEls.map((e) => new AttrSlot(e, 'd'));
  const rdrawO = rdrawEls.map((e) => new Slot(e as unknown as HTMLElement, 'strokeDashoffset'));
  const capCount = section.querySelector<HTMLElement>('.cap .count')!;
  const railEls = [...section.querySelectorAll<HTMLAnchorElement>('.rail a')];
  const railOn = railEls.map((a) => new Cls(a, 'on'));
  let lastCount = '';
  // the diagrams: one SVG element each, in the canvas's coordinates; their natural sizes and their boxes in the stage (measured once)
  type Dg = { el: HTMLElement; stop: number; nat: { width: number; height: number }; slot: { left: number; top: number; width: number; height: number }; s: { tr: Slot; op: Slot; vis: Slot }; up: Cls; wc: string };
  const dgs: Dg[] = [...section.querySelectorAll<HTMLElement>('.dgf')].map((el) => ({
    el, stop: Number(el.dataset.stop), nat: naturalSize(el.innerHTML) ?? { width: 600, height: 400 }, slot: { left: 0, top: 0, width: 1, height: 1 },
    s: { tr: new Slot(el, 'transform'), op: new Slot(el, 'opacity'), vis: new Slot(el, 'visibility') }, up: new Cls(el, 'up'), wc: '',
  }));
  dgs.forEach((d) => { d.el.style.width = `${d.nat.width}px`; d.el.style.height = `${d.nat.height}px`; });
  const roomOf = () => ({ left: 25, top: 25, width: VW - 50, height: VH - 50 }); // the overlay's body: inset 24, 1 px border
  const routeLiY: number[] = [];
  const measureStage = () => {
    const winScale = section.querySelector<HTMLElement>('.r-win')!.getBoundingClientRect().width / 1100;
    const prevT = tstage.style.transform, prevV = tstage.style.visibility;
    tstage.style.transform = 'none'; tstage.style.visibility = 'visible';
    const v = vp.getBoundingClientRect();
    dgs.forEach((d) => {
      const r = tstage.querySelector<HTMLElement>(`.tslot[data-for="${d.el.dataset.dg}"]`)!.getBoundingClientRect();
      d.slot = { left: (r.left - v.left) / winScale, top: (r.top - v.top) / winScale, width: r.width / winScale, height: r.height / winScale };
    });
    tstage.style.transform = prevT; tstage.style.visibility = prevV;
    routeLis.forEach((li, i) => { routeLiY[i] = li.offsetTop; });
  };

  // edges 0–3 runLoop → callees, 4–5 executeToolCalls → its callees
  const edgeEls = [...section.querySelectorAll<SVGPathElement>('.edge')];
  const drawEls = [...section.querySelectorAll<SVGPathElement>('.draw')];
  const edgeD = edgeEls.map((e) => new AttrSlot(e, 'd'));
  const drawD = drawEls.map((e) => new AttrSlot(e, 'd'));
  const drawO = drawEls.map((e) => new Slot(e as unknown as HTMLElement, 'strokeDashoffset'));
  section.querySelectorAll<SVGMaskElement>('mask').forEach((m) => {
    m.setAttribute('x', String(TX - 20)); m.setAttribute('y', String(TY - 20));
    m.setAttribute('width', String(COL3_DX + CARD_W + 40)); m.setAttribute('height', String(OH + 40));
  });
  const curve = (x1: number, y1: number, x2: number, y2: number) => {
    const m = (x1 + x2) / 2;
    return `M${r2(x1)} ${r2(y1)}C${r2(m)} ${r2(y1)} ${r2(m)} ${r2(y2)} ${r2(x2)} ${r2(y2)}`;
  };

  // ---- chrome ----------------------------------------------------------------------------------------------------------------
  const sb = section.querySelector<HTMLElement>('.sb')!;
  const sbS = new Slot(sb, 'transform');
  const sbV = new Slot(sb, 'visibility');
  const tabsS = new Slot(section.querySelector<HTMLElement>('.r-tabs')!, 'opacity');
  const rulerS = new Slot(section.querySelector<HTMLElement>('.r-ruler')!, 'opacity');
  const linesS = new Slot(section.querySelector<HTMLElement>('.st-lines')!, 'opacity');
  const dotsO = new Slot(section.querySelector<HTMLElement>('.dots')!, 'opacity');
  const dotsT = new Slot(section.querySelector<HTMLElement>('.dots')!, 'transform');
  const crumbs = [...section.querySelectorAll<HTMLElement>('.r-crumbs span')];
  // The breadcrumb names the selected node (04 §19): the file in C1 – C2, runLoop in C3 – C4, executeToolCalls once the ring has reached it (C5 – C6), the
  // tour once its stage is up (C7 – C8), the file again when the editor returns (C9). A text swap at those moments, never mid-flight.
  const tourTitle = section.querySelector<HTMLElement>('.tcover h3')!.textContent!;
  const CRUMBS: string[][] = [['agent', 'src', 'agent-loop.ts'], ['agent', 'src', 'agent-loop.ts', 'runLoop'], ['agent', 'src', 'agent-loop.ts', 'executeToolCalls'], ['Tour', tourTitle]];
  let crumbState = -1;
  const setCrumb = (k: number) => {
    if (k === crumbState) return;
    crumbState = k;
    const t = CRUMBS[k];
    crumbs.forEach((c, i) => { c.hidden = i >= t.length; if (i < t.length) c.textContent = t[i]; c.classList.toggle('last', i === t.length - 1); });
  };
  const crumbAt = (p: number, ed: number) =>
    ed >= 0.5 || p < at('C3', C3.crumb) ? 0 : p >= at('C7', C7.stage[1]) ? 3 : p >= at('C5', C5.ringTravel[1]) ? 2 : 1;
  const edShiftS = [section.querySelector<HTMLElement>('.r-tabs')!, section.querySelector<HTMLElement>('.st-lines')!].map((e) => new Slot(e, 'transform'));
  const head0 = new Slot(sb.querySelector<HTMLElement>('.h0')!, 'opacity');
  const head1 = new Slot(sb.querySelector<HTMLElement>('.h1')!, 'opacity');

  // ---- side bar rows -----------------------------------------------------------------------------------------------------------
  const specsRows = buildRows(treeRows, 'runLoop');
  const heroRow = specsRows.find((r) => r.hero)!;
  const heroSlot = heroRow.slot;
  type RowEls = { spec: (typeof specsRows)[number]; el: HTMLElement; s: { tr: Slot; op: Slot; fill: Slot; hl: Slot; badge: Slot | null; on: Cls } };
  const rowEls: RowEls[] = specsRows.map((spec) => {
    const el = section.querySelector<HTMLElement>(`[data-row="${spec.key}"]`)!;
    const badge = el.querySelector<HTMLElement>('.badge.cv');
    return {
      spec, el,
      s: {
        tr: new Slot(el, 'transform'), op: new Slot(el, 'opacity'),
        fill: new Slot(el.querySelector<HTMLElement>('.selfill')!, 'transform'), hl: new Slot(el.querySelector<HTMLElement>('.hl')!, 'opacity'),
        badge: badge ? new Slot(badge, 'opacity') : null, on: new Cls(el, 'on'),
      },
    };
  });
  const fullTotal = specs.reduce((a, sp) => a + sp.lines * LINE_H, 0);
  const rowY0 = HEAD_H; // the first row's top inside the side bar
  const tsMax = Math.max(0, (specsRows.find((r) => r.callee === 'executePreparedToolCall')!.slot + 1) * ROW_H - (sb.clientHeight - HEAD_H) + 4);
  const rowState = rowEls.map(() => ({ y: 0, o: 0 }));
  const sbTop = sb.offsetTop - vp.offsetTop; // the side bar's top in the canvas's coordinates (it starts at the tab strip)
  const treeRowOf = (name: string) => rowEls.findIndex((r) => r.spec.role === 'tree' && r.spec.callee === name);
  const childRowOf = (name: string) => rowEls.findIndex((r) => r.spec.role === 'child' && r.spec.callee === name);

  // ---- the fly layer -------------------------------------------------------------------------------------------------------------
  type Fl = { name: FlyName; el: HTMLElement; row: HTMLElement; card: HTMLElement; s: Record<string, Slot>; home: Cls; cb: Slot | null; ca: Slot | null };
  const fl: Fl[] = FLY_NAMES.map((name) => {
    const el = section.querySelector<HTMLElement>(`.fl[data-fly="${name}"]`)!;
    const row = el.querySelector<HTMLElement>('.fl-row')!;
    const card = el.querySelector<HTMLElement>('.fl-card')!;
    return {
      name, el, row, card,
      s: {
        vis: new Slot(el, 'visibility'), rt: new Slot(row, 'transform'), ro: new Slot(row, 'opacity'), ct: new Slot(card, 'transform'), co: new Slot(card, 'opacity'),
        lift: new Slot(row.querySelector<HTMLElement>('.lift')!, 'opacity'), pos: new Slot(el, 'transform'),
      },
      home: new Cls(el, 'home'),
      ca: card.querySelector('.chipx .ca') ? new Slot(card.querySelector<HTMLElement>('.chipx .ca')!, 'opacity') : null,
      cb: card.querySelector('.chipx .cb') ? new Slot(card.querySelector<HTMLElement>('.chipx .cb')!, 'opacity') : null,
    };
  });

  // C3's end (runLoop's open card at the left of the canvas frame, zoomed in), the fit with the side bar in (the whole call tree in the canvas, where
  // the flights start and where C9's flights start), C5's end (executeToolCalls' open card, anchored by its right edge, centred, zoomed in) and the
  // tour's overview: ./scenes.ts, which the static scenes use too
  const { K3, KFIT, K5, KOV } = cameras(model, POS, VW);
  const K4 = model.K4;
  const last = { cx: 0, cy: 0, s: 1, sx: 0, sy: 0, side: 0 };

  // the tour's cameras (03 §6): the overview of the six-stop layout (C7), each stop's card centred in the canvas frame (C8), and the
  // fit of all nine cards for C9's flights; then the editor's own, under the fade
  const cardC = (q: { x: number; y: number }) => ({ x: q.x + CARD_W / 2, y: q.y + CARD_H / 2 });
  const layoutL = Math.min(...STOPS.map((q) => q.x)), layoutR = Math.max(...STOPS.map((q) => q.x)) + CARD_W;
  const frameW = VW - SIDE_W; // the canvas frame with the side bar in (the route) and no docs panel
  const KSTOP: Cam[] = STOPS.map((q) => ({ cx: cardC(q).x, cy: cardC(q).y, s: STOP_ZOOM }));
  const KALL: Cam = { cx: KOV.cx, cy: TY + 175, s: Math.min(0.7, (frameW - 48) / (layoutR - layoutL)) };
  const KED: Cam = { cx: (VW - SIDE_W) / 2, cy: VH / 2, s: 1 }; // the editor right of the side bar: x = SIDE_W, line 1 at the top

  /** The side bar's slide (0 … 1): the tuned entry in C2, in through C3 – C4, out at C4's end, back as the route in C7 and there to the end. */
  const sideOf = (p: number) => (p < C3_START ? sideAt(oldP(p)) : p < C4_START + 1e-9 ? 1 : p < C5_START ? 1 - L('C4', C4.side, p) : p < C7_START ? 0 : L('C7', C7.side, p));
  /** The docs panel's slide (0 … 1): in over C6's first part, out in C7's first part. */
  const docsOf = (p: number) => (p < C7_START ? easeOutC(lin('C6', C6.panel, p)) : 1 - easeOutC(lin('C7', C7.panelOut, p)));
  /** The tour stage's rise (0 … 1): up in C7, down and away at the start of C9. */
  const stageOf = (p: number) => (p < C9_START ? easeOutC(lin('C7', C7.stage, p)) : 1 - easeInOut(lin('C9', C9.stage, p)));

  /** The camera of C3 onward: K2 → K3 (C3) → KFIT (C4's first part) → K4 (C4's end) → K5 (C5) → the overview (C7) → each stop (C8) → all nine (C9) → the editor's. */
  function cameraLate(p: number, out: Cam) {
    const go = (k: Cam, e: number) => { out.cx = lerp(out.cx, k.cx, e); out.cy = lerp(out.cy, k.cy, e); out.s = lerp(out.s, k.s, e); };
    out.cx = model.K2.cx; out.cy = model.K2.cy; out.s = model.K2.s;
    go(K3, easeSine(lin('C3', C3.grow, p)));
    go(KFIT, easeSine(lin('C4', C4.zoomOut, p)));
    go(K4, easeSine(lin('C4', C4.camera, p)));
    go(K5, easeSine(lin('C5', C5.camera, p)));
    go(KOV, easeSine(lin('C7', C7.camera, p)));
    for (let i = 0; i < 6; i++) go(KSTOP[i], easeSine(clamp((p - stopStartP(i)) / (STOP.move[1] * stopOwnP(i)))));
    go(KALL, easeSine(lin('C9', C9.camera, p)));
    go(KED, easeSine(lin('C9', C9.editorCamera, p)));
  }

  const cam: Cam = { cx: 0, cy: 0, s: 1 };
  const tops = new Float64Array(n + 1);
  const fs = new Float64Array(n);
  const camArr = [0, 0, 1, 0];
  type Pt2 = { x: number; y: number };
  // the walk between stop i − 1 and stop i along the route's edges (a segment is walked backwards when the tour goes back up it: 3 → 4 passes runLoop)
  const rs = (a: number, b: number): [Pt2, Pt2] => [{ x: STOPS[a].x + CARD_W, y: STOPS[a].y + CARD_H / 2 }, { x: STOPS[b].x, y: STOPS[b].y + CARD_H / 2 }];
  const rsBack = (a: number, b: number): [Pt2, Pt2] => { const [p0, p1] = rs(a, b); return [p1, p0]; };
  const stopPath: [Pt2, Pt2][][] = [[rs(0, 1)], [rs(1, 2)], [rsBack(1, 2), rs(1, 3)], [rs(3, 4)], [rs(4, 5)]];
  let heroW = CARD_W, heroH = CARD_H, lastClock = -1;
  const lastEx = { w: CARD_W, h: CARD_H };
  const flightLog: { name: string; t: number; x: number; y: number; w: number; row: number; card: number }[] = [];

  function render(p: number) {
    if (prof) { marks = []; mark('start'); }
    const po = oldP(p);
    model.evaluate(po, fs, tops, cam);
    const late = p > C2_END;
    if (late) cameraLate(p, cam);
    const { cx, cy, s } = cam;
    const side = sideOf(p);
    const docs = docsOf(p);
    const stage = stageOf(p);
    const sx = (VW + SIDE_W * side - DOCS_W * docs) / 2; // the middle of the camera's frame: the canvas minus the panels that are in
    const sy = (VH - STAGE_H * stage) / 2; // … and the stage, at the bottom
    camArr[0] = cx; camArr[1] = cy; camArr[2] = s; camArr[3] = tops[c];
    const tx = sx - cx * s;
    const ty = sy - cy * s;
    rootS.world.set(`translate(${r2(tx)}px,${r2(ty)}px) scale(${s.toFixed(4)})`);
    last.cx = cx; last.cy = cy; last.s = s; last.sx = sx; last.sy = sy; last.side = side;
    const vTop = cy - VH / (2 * s);
    const vBot = cy + VH / (2 * s);
    const M = VH / s;

    const fadeC3 = L('C3', C3.cards, p);
    const scrollC4 = ((SCROLL_TO - CODE_FROM) * CODE_LINE + CODE_PAD) * easeInOut(lin('C4', C4.codeScroll, p));
    const inC9 = p >= C9_START;
    const inTour = p >= C7_START;
    const isStop = (nm: string) => (STOP_NODE as readonly string[]).includes(nm);
    /** How far a card is dimmed (0 … 0.7): C5 dims all but the one read; C7 lights the tour's stops again and dims the three that are not; C9 lights all. */
    const dimOf = (nm: string, q: number) => {
      const d5 = 0.5 * L('C5', C5.dim, q);
      if (q < C7_START) return d5;
      const base = isStop(nm) ? 0.5 * (1 - L('C7', C7.undim, q)) : lerp(0.5, 0.7, L('C7', C7.dim, q));
      return base * (1 - L('C9', C9_DIM, q));
    };

    mark('camera');
    // ---- cards and groups: the fold's paths for C1–C2, then the callees' flights decide where a callee is
    for (let i = 0; i < n; i++) {
      const g = groups[i];
      const f = fs[i];
      const h = hAt(specs[i], f);
      const yy = Math.round(tops[i]);
      const inView = yy + h >= vTop - M && yy <= vBot + M;
      if (!g.fn) {
        g.s.vis.set(inView && f < 1 ? 'visible' : 'hidden');
        if (!inView || f >= 1) continue;
        g.s.tr.set(`translateY(${yy}px)`);
        g.s.clip.set(f <= 0 ? 'none' : `inset(0 0 ${r2((1 - h / g.H) * 100)}% 0)`);
        g.s.op.set(r2(lerp(1, 0.2, f)));
        continue;
      }
      const k = cardByGroup.get(i)!;
      const cd = model.cards[k];
      const ce = fnCards[k];
      const st = ce.st;
      model.cardAt(po, cd, yy, f, st);
      if (late && !cd.hero) {
        st.o *= 1 - fadeC3;
        st.sc = 1 - 0.04 * fadeC3;
        const fn = cd.name as FlyName;
        if ((FLY_NAMES as readonly string[]).includes(fn)) {
          const landed = p >= landP(fn);
          const gone = inC9 && p >= homeP(fn);
          if (landed && !gone) { st.x = POS[fn].x; st.y = POS[fn].y; st.o = 1; st.sc = 1; } else if (p >= at('C3', 0.3)) st.o = 0;
        }
      }
      if (late && cd.hero && inC9 && p >= homeP('runLoop')) st.o = 0; // runLoop leaves last
      if (late && cd.name !== 'executeToolCalls') st.o *= 1 - dimOf(cd.name, p); // the cards other than the one being read step back; in the tour, the ones that are not stops
      const cardOn = f > 0 && st.o > 0.001 && (po >= P1 || inView);
      ce.s.vis.set(cardOn ? 'visible' : 'hidden');
      if (!cardOn) ce.s.op.set('0');
      if (cardOn) {
        ce.s.tr.set(st.sc === 1 ? `translate(${r2(st.x)}px,${r2(st.y)}px)` : `translate(${r2(st.x)}px,${r2(st.y)}px) scale(${st.sc.toFixed(3)})`);
        ce.s.op.set(r2(st.o));
        if (cd.col) {
          const sw = late && p >= at('C3', 0.3) ? 1 : smooth(cd.start4 + T.subSwap[0], cd.start4 + T.subSwap[1], po);
          ce.s.s1.set(r2(1 - sw));
          ce.s.s2.set(r2(sw));
          if (ce.s.cb) {
            const open = L('C4', C4.execChip, p);
            ce.s.ca.set(r2(1 - open));
            ce.s.cb.set(r2(open));
          }
        }
      }
      const codeOn = inView && f < 1;
      g.s.vis.set(codeOn ? 'visible' : 'hidden');
      if (!codeOn) continue;
      const hr = h / g.H;
      const wr = lerp(1, Math.min(1, CARD_W / g.W), smooth(T.codeWidth[0], T.codeWidth[1], f));
      const stripe = smooth(T.stripeIn[0], T.stripeIn[1], f) * (1 - smooth(T.stripeOut[0], T.stripeOut[1], f));
      g.s.tr.set(`translateY(${yy}px)`);
      g.s.clip.set(f <= 0 ? 'none' : `inset(0 ${r2((1 - wr) * 100)}% ${r2((1 - hr) * 100)}% 0)`);
      g.s.op.set(r2(1 - smooth(T.codeOut[0], T.codeOut[1], f)));
      g.s.tint.set(r2(stripe));
      const so = r2(stripe);
      g.s.lo0.set(so); g.s.lo1.set(so); g.s.lo2.set(so); g.s.lo3.set(so);
      if (stripe > 0) {
        g.s.l0.set(`scaleX(${wr.toFixed(4)})`);
        g.s.l1.set(`scaleY(${hr.toFixed(4)})`);
        g.s.l2.set(`translateX(${r2(g.W * wr - 1)}px) scaleY(${hr.toFixed(4)})`);
        g.s.l3.set(`translateY(${r2(h - 1)}px) scaleX(${wr.toFixed(4)})`);
      }
    }

    mark('cards');
    // ---- runLoop: the outline, the card that grows (C3) and closes (C5), its open face, the call chip (C4)
    const exOpen = easeInOut(lin('C5', C5.open, p)) * (1 - easeInOut(lin('C7', C7.panelOut, p))); // C7 closes it again
    const exW = lerp(CARD_W, OW, exOpen);
    const exH = lerp(CARD_H, EXEC_OH, exOpen);
    lastEx.w = exW; lastEx.h = exH;
    {
      const ol = late ? L('C3', C3.ring, p) * (1 - L('C5', C5.olOut, p)) : 0;
      const shrink = easeInOut(lin('C5', C5.shrink, p));
      const grow = late ? easeInOut(lin('C3', C3.grow, p)) * (1 - shrink) : 0;
      const g = lerp(1, OW / CARD_W, grow);
      const eo = late ? easeInOut(lin('C3', C3.open, p)) * (1 - easeInOut(lin('C5', C5.close, p))) : 0;
      const w = lerp(CARD_W * g, OW, eo);
      const hh = lerp(CARD_H * g, OH, eo);
      heroW = w; heroH = hh;
      H.smallT.set(g === 1 ? 'none' : `scale(${g.toFixed(4)})`);
      const wc = p >= C3_START && p < at('C5', C5.shrink[1]) ? 'transform' : '';
      if (wc !== heroWc) { heroWc = wc; hq('.small').style.willChange = wc; }
      H.small.set(r2(Math.max(1 - smooth(at('C3', 0.6), at('C3', 0.67), p), L('C5', C5.small, p))));
      H.openVis.set(late && eo > 0.001 ? 'visible' : 'hidden');
      H.openClip.set(eo >= 1 ? 'none' : `inset(0 ${r2(OW - w)}px ${r2(OH - hh)}px 0)`);
      const vis = ol > 0 ? 'visible' : 'hidden';
      H.vt.set(vis); H.vr.set(vis); H.vb.set(vis);
      const lo = r2(ol);
      H.ot.set(lo); H.or.set(lo); H.ob.set(lo);
      H.lt.set(`scaleX(${(w / OW).toFixed(4)})`);
      H.lr.set(`translateX(${r2(w - 1)}px) scaleY(${(hh / OH).toFixed(4)})`);
      H.lb.set(`translateY(${r2(hh - 1)}px) scaleX(${(w / OW).toFixed(4)})`);
      H.scroll.set(`translateY(${r2(-scrollC4)}px)`);
      H.foot.set(r2(L('C3', C3.chips, p)));
      const open = L('C4', C4.chip, p);
      H.ca.set(r2(1 - open));
      H.cb.set(r2(open));

      // ---- edges: from runLoop's call-site lines (its header once it is closed), and from executeToolCalls, to each callee's left edge,
      // drawn as it lands / retracted as it leaves. executeToolCalls opens to the left, so the edge to it ends on its moving left edge.
      const rx = TX + w;
      const ry = TY;
      const edgeLen = at('C4', C4.edge) - at('C4', 0);
      const retractLen = at('C9', C9.retract) - at('C9', 0);
      OUT_ORDER.forEach((name, i) => {
        const cd = model.cards[calleeK[i]];
        const drawn = inC9 ? 1 - clamp((p - at('C9', flightHome(name)[0])) / retractLen) : clamp((p - at('C4', flightOut(name)[1])) / edgeLen);
        if (p < C4_START) { drawO[i].set('1'); return; }
        let x1: number, y1: number;
        if (i < 4) {
          const yLine = ry + BODY_TOP + CODE_PAD + (callLines[i] - CODE_FROM) * CODE_LINE + CODE_LINE / 2 - scrollC4;
          const inBody = yLine >= ry + BODY_TOP && yLine <= ry + BODY_TOP + OH - BODY_TOP - 28;
          x1 = rx; y1 = inBody ? lerp(ry + 15, yLine, eo) : ry + 15;
        } else {
          x1 = exCd.tx4 + CARD_W; y1 = exCd.ty4 + CARD_H / 2;
        }
        const x2 = i === EXEC_I ? exCd.tx4 + CARD_W - exW : cd.tx4;
        const d = curve(x1, y1, x2, cd.ty4 + CARD_H / 2);
        edgeD[i].set(d); drawD[i].set(d);
        drawO[i].set(r2(1 - drawn));
      });

      // ---- the ring: C5 moves it from runLoop along the edge to executeToolCalls; C7 lets it go; C8 walks it along the green route
      const hb = { x: TX, y: TY, w: CARD_W, h: CARD_H };
      const eb = { x: exCd.tx4, y: exCd.ty4, w: CARD_W, h: CARD_H };
      const boxOf = (q: { x: number; y: number }) => ({ x: q.x, y: q.y, w: CARD_W, h: CARD_H });
      const rightMid = (q: { x: number; y: number }) => ({ x: q.x + CARD_W, y: q.y + CARD_H / 2 });
      const leftMid = (q: { x: number; y: number }) => ({ x: q.x, y: q.y + CARD_H / 2 });
      let rb: { x: number; y: number; w: number; h: number } | null = null;
      let ringO = 1;
      if (p < C8_START) {
        if (p >= at('C5', C5.ringShrink[0])) {
          const rg = lin('C5', C5.ringGrow, p);
          rb = rg >= 1 ? { x: exCd.tx4 + CARD_W - exW, y: exCd.ty4, w: exW, h: exH }
            : ringBox(hb, eb, { x: TX + CARD_W, y: TY + 15 }, { x: exCd.tx4, y: exCd.ty4 + CARD_H / 2 }, lin('C5', C5.ringShrink, p), lin('C5', C5.ringTravel, p), rg);
        }
        if (p >= C7_START) ringO = 1 - L('C7', [0, 0.1], p);
      } else if (!inC9) {
        const sa = stopAt(p);
        if (sa.i === 0) { rb = boxOf(STOPS[0]); ringO = L('C8', [0, STOP.fade[1] * stopOwnP(0) / (at('C9', 0) - at('C8', 0))], p); } else {
          const prev = STOPS[sa.i - 1], here = STOPS[sa.i];
          const segs: [Pt2, Pt2][] = stopPath[sa.i - 1].map(([a, b]) => [a, b] as [Pt2, Pt2]);
          const f0 = chainPath(segs);
          const phase = (r: readonly [number, number]) => clamp((sa.t - r[0]) / (r[1] - r[0]));
          rb = ringBox(boxOf(prev), boxOf(here), segs[0][0], segs[segs.length - 1][1], phase([0, 0.08]), phase([0.08, 0.22]), phase([0.22, 0.3]), f0);
        }
      } else ringO = 0;
      const ro = rb ? r2(ringO) : '0';
      const rv = rb && ro !== '0' ? 'visible' : 'hidden';
      ringS.forEach((r) => { r.vis.set(rv); r.op.set(ro); });
      if (rb) {
        ringS[0].tr.set(`translate(${r2(rb.x)}px,${r2(rb.y)}px) scaleX(${(rb.w / CARD_W).toFixed(4)})`);
        ringS[1].tr.set(`translate(${r2(rb.x)}px,${r2(rb.y + rb.h - 1.5)}px) scaleX(${(rb.w / CARD_W).toFixed(4)})`);
        ringS[2].tr.set(`translate(${r2(rb.x)}px,${r2(rb.y)}px) scaleY(${(rb.h / CARD_H).toFixed(4)})`);
        ringS[3].tr.set(`translate(${r2(rb.x + rb.w - 1.5)}px,${r2(rb.y)}px) scaleY(${(rb.h / CARD_H).toFixed(4)})`);
      }
      // ---- the route's five green segments: drawn in C7, whole in C8, retracted as their cards leave in C9
      ROUTE_SEGS.forEach(([a, b], j) => {
        const A = STOPS[a], B = STOPS[b];
        const d = curve(A.x + CARD_W, A.y + CARD_H / 2, B.x, B.y + CARD_H / 2);
        const drawn = inC9 ? 1 - clamp((p - Math.min(homeP(STOP_NODE[a]), homeP(STOP_NODE[b]))) / retractLen) : L('C7', C7.seg[j], p);
        rsegD[j].set(d); rdrawD[j].set(d);
        rdrawO[j].set(r2(1 - drawn));
      });
      edgesS.set(r2(1 - 0.7 * L('C7', C7.edgeDim, p)));
      EX.openVis.set(exOpen > 0.001 ? 'visible' : 'hidden');
      EX.openClip.set(exOpen >= 1 ? 'none' : `inset(0 0 ${r2(EXEC_OH - exH)}px ${r2(OW - exW)}px)`);
      EX.small.set(r2(1 - smooth(0, 0.25, exOpen)));
      EX.foot.set(r2(L('C5', C5.chips, p) * (1 - L('C7', C7.panelOut, p))));
      EX.hot.set(r2(L('C6', C6.chip, p) * (1 - L('C7', C7.panelOut, p))));
    }

    mark('hero+ring+edges');
    // ---- C6: the docs panel, and pi's page in it (its clock is a function of p)
    {
      // the warm-up paints the panel once, in place, at opacity 0.001 (04 §13): its first real appearance does not pay the first paint of pi's page
      // … and again just before C6 (from the middle of C5 until the panel slides in): a parked layer is dropped, a warm one is there to slide
      const warmDocs = warm > 0 || (p >= at('C5', 0.5) && p < at('C6', C6.panel[0]));
      docsS.vis.set(docs > 0 || warmDocs ? 'visible' : 'hidden');
      docsS.tr.set(`translateX(${r2(warmDocs && docs === 0 ? 0 : 100 * (1 - docs))}%)`);
      docsS.op.set(warmDocs && docs === 0 ? '0.001' : '1');
      const sy = Math.min(docMax, lerp(lerp(0, docFig, easeInOut(lin('C6', C6.scrollFigure, p))), docDetail, easeInOut(lin('C6', C6.scrollDetail, p))));
      dpageS.set(`translateY(${r2(-sy)}px)`);
      dfootS.set(r2(L('C6', C6.fileChip, p)));
      dstatusS.set(r2(L('C6', C6.scrollFigure, p) * docs)); // the status line stays in view while the clock plays: above the figure, over the page
      const d = L('C6', C6.details, p);
      detailsS.clip.set(d >= 1 ? 'none' : `inset(0 0 ${r2((1 - d) * 100)}% 0)`);
      const clock = clockAt(lin('C6', C6.clock, p));
      if (clock !== lastClock) {
        lastClock = clock;
        dbars.forEach((b) => {
          const f = barFrac(clock, b);
          b.w.set(f >= 1 ? 'none' : `scaleX(${f.toFixed(4)})`);
          b.v.set(f > 0 ? 'visible' : 'hidden');
          b.lv.set(barLabel(clock, b) ? 'visible' : 'hidden');
        });
        dchips.forEach((c) => { const on = chipOn(clock, c) ? 'visible' : 'hidden'; c.v.set(on); c.lv.set(on); });
        const k = tickOf(clock);
        if (k !== lastTick) { lastTick = k; dstatusEl.textContent = statusText(k, dbars, dchips); } // only the overlay's text changes: it is contained, and the page below is not re-laid out
      }
    }

    mark('docs');
    // ---- the side bar: each row positioned by p
    sbV.set(side > 0 ? 'visible' : 'hidden');
    sbS.set(`translateX(${r2(-100 * (1 - side))}%)`);
    const hf = headFocus(p);
    head0.set(r2(1 - hf)); head1.set(r2(hf));
    routeS.set(r2(L('C7', C7.side, p) * (1 - L('C9', C9.side, p))));
    // the tree scrolls, in C9, to show the row of the first card home (executePreparedToolCall is the 31st): a tree longer than its pane
    const treeScroll = tsMax * (smooth(at('C9', C9.reveal[0]), at('C9', C9.reveal[1]), p) - smooth(at('C9', C9.unreveal[0]), at('C9', C9.unreveal[1]), p));
    rowEls.forEach((re, i) => {
      const st = rowAt(re.spec, p, heroSlot);
      if (re.spec.role !== 'child') st.y -= treeScroll;
      rowState[i].y = st.y; rowState[i].o = st.o;
      re.s.tr.set(`translateY(${r2(st.y)}px)`); // the list starts below the header: the transform is the row's y within it
      re.s.op.set(r2(st.o));
      re.s.fill.set(`scaleX(${st.sel.toFixed(3)})`);
      re.s.on.set(st.sel > 0.5);
      re.s.hl.set(r2(st.hl));
      re.s.badge?.set(r2(st.badge));
    });

    mark('sidebar');
    // ---- flights: a row becomes a card (C4 and C7), a card becomes a row (C9)
    const sbX = -SIDE_W * (1 - side);
    flightLog.length = 0;
    fl.forEach((f) => {
      const name = f.name;
      const six = (OUT_ORDER as readonly string[]).includes(name);
      const two = (TOUR_NEW as readonly string[]).includes(name);
      const [a0, a1] = six ? flightOut(name as Callee).map((t) => at('C4', t)) : two ? C7_FLIGHT[name as (typeof TOUR_NEW)[number]].map((t) => at('C7', t)) : [2, 3];
      const [h0, h1] = flightHome(name).map((t) => at('C9', t));
      const goingOut = p >= a0 && p < a1;
      const goingHome = p >= h0 && p < h1;
      if (!goingOut && !goingHome) { f.s.vis.set('hidden'); return; }
      const q = POS[name];
      const card: Box = { x: sx + (q.x - cx) * s, y: sy + (q.y - cy) * s, w: CARD_W * s };
      let rowBox: Box;
      if (goingOut && two) {
        const li = name === 'runAgentLoop' ? 2 : 7; // the stop's row in the route
        rowBox = { x: sbX, y: sbTop + routeLiY[li] + (27 - 22) / 2, w: ROW_FACE.w };
      } else {
        const rowIdx = goingOut ? childRowOf(name) : name === 'runLoop' ? rowEls.findIndex((r) => r.spec.hero) : treeRowOf(name);
        rowBox = { x: sbX, y: sbTop + rowY0 + rowState[rowIdx].y, w: ROW_FACE.w };
      }
      // the box to keep clear of: runLoop's card (open in C4, closed after C5)
      // … and, once runAgentLoop is on the canvas, the card to the left of it as well: the climb must clear both
      const rlOn = name !== 'runAgentLoop' && p >= landP('runAgentLoop') && !(inC9 && p >= homeP('runAgentLoop'));
      const ox0 = rlOn ? POS.runAgentLoop.x : TX;
      const open = { x: sx + (ox0 - cx) * s, y: sy + (TY - cy) * s, w: (TX + heroW - ox0) * s, h: heroH * s };
      const path = name === 'runLoop' ? undefined : route(rowBox, card, open, six && cd2(name) === 2 ? 'right' : 'above', s);
      const ps = goingOut ? pose((p - a0) / (a1 - a0), rowBox, card, path) : poseHome((p - h0) / (h1 - h0), rowBox, card, path);
      f.home.set(goingHome);
      f.s.vis.set('visible');
      f.s.pos.set(`translate(${r2(ps.x)}px,${r2(ps.y)}px)`);
      const lift = 1 + 0.04 * ps.lift;
      f.s.rt.set(`scale(${((ps.w / ROW_FACE.w) * lift).toFixed(4)})`);
      f.s.ct.set(`scale(${((ps.w / CARD_W) * lift).toFixed(4)})`);
      f.s.ro.set(r2(ps.row));
      f.s.co.set(r2(ps.card));
      f.s.lift.set(r2(ps.lift));
      if (f.cb) { const open = L('C4', C4.execChip, p); f.ca!.set(r2(1 - open)); f.cb.set(r2(open)); }
      flightLog.push({ name, t: goingOut ? (p - a0) / (a1 - a0) : (p - h0) / (h1 - h0), x: ps.x, y: ps.y, w: ps.w, row: ps.row, card: ps.card });
    });

    mark('flights');
    // ---- the tour stage: up in C7 (the cover), the six step views in C8, away in C9; the route's current row
    {
      tstageS.vis.set(stage > 0 ? 'visible' : 'hidden');
      tstageS.tr.set(`translateY(${r2(101 * (1 - stage))}%)`);
      const sa = stopAt(p);
      const fadeIn = (i: number) => (p < C8_START ? 0 : smooth(stopStartP(i) + STOP.fade[0] * stopOwnP(i), stopStartP(i) + STOP.fade[1] * stopOwnP(i), p));
      coverS.set(r2(p < C8_START ? L('C7', C7.cover, p) : 1 - fadeIn(0)));
      const so: number[] = [];
      for (let i = 0; i < 6; i++) { so[i] = fadeIn(i) * (1 - (i < 5 ? fadeIn(i + 1) : 0)); tstopS[i].set(r2(so[i])); }
      // the route: the current stop's row is lit once the ring has set off (0.15 of its time), the ones before it are done
      const cur = p < C8_START ? -1 : sa.t >= 0.15 || sa.i === 0 ? sa.i : sa.i - 1;
      routeLis.forEach((_, li) => { const i = li - 2; routeCur[li].set(cur >= 0 && i === cur && !inC9); routeDone[li].set(i >= 0 && i < cur || (inC9 && i >= 0)); });
      const count = `stop ${Math.min(6, Math.max(1, cur + 1))} of 6`;
      if (count !== lastCount) { lastCount = count; capCount.textContent = count; }

      // the diagrams: small over their box in the stage; stops 2 and 5 open large over the dim (03 §6)
      const room = roomOf();
      let open = 0;
      dgs.forEach((d) => {
        if (warm > 0) { // warm-up (04 §13): painted once at load at the open size, at opacity 0.001, so the first real open does not pay the first raster
          d.s.tr.set(transformOf(fitView(d.nat, room)));
          d.s.vis.set('visible'); d.s.op.set('0.001'); d.up.set(false);
          return;
        }
        const small = smallView(d.nat, d.slot);
        const own = so[d.stop] * stage;
        const f = sa.i === d.stop && sa.d !== null && !inC9 ? (sa.d < 0.5 ? ease3(sa.d / 0.25) : 1 - ease3((sa.d - 0.75) / 0.25)) : 0;
        const view = f > 0 ? lerpView(small, fitView(d.nat, room), f) : small;
        d.s.tr.set(transformOf(view).replace(/px/g, 'px'));
        d.s.vis.set(own > 0.001 || f > 0 ? 'visible' : 'hidden');
        d.s.op.set(f > 0 ? '1' : r2(own));
        d.up.set(f > 0);
        const moving = sa.d !== null && sa.i === d.stop && ((sa.d > 0 && sa.d < 0.25) || (sa.d > 0.75 && sa.d < 1));
        const wc = moving ? 'transform' : '';
        if (wc !== d.wc) { d.wc = wc; d.el.style.willChange = wc; }
        if (f > open) open = f;
      });
      dimv.set(r2((1 - DIM_TO) * open));
      dgp.set(r2(open));
    }

    mark('stage+diagrams');
    // ---- chrome: tabs fade, dot grid in, ruler out (all the fold's, in the old p); C9 brings the editor back (tabs, line 1, the ruler, the line count)
    const ed = L('C9', C9.editor, p);
    tabsS.set(r2(Math.max(1 - smooth(T.tabsOut[0], T.tabsOut[1], po), ed)));
    edShiftS.forEach((q) => q.set(ed > 0 ? `translateX(${r2(SIDE_W * side)}px)` : 'none')); // the editor is right of the side bar: its tab and its line count move over
    rulerS.set(r2(Math.max(1 - smooth(T.rulerOut[0], T.rulerOut[1], po), ed)));
    linesS.set(r2(Math.max(1 - smooth(T.linesOut[0], T.linesOut[1], po), ed)));
    const dp = smooth(T.dotsIn[0], T.dotsIn[1], po) * (1 - L('C9', C9.dots, p));
    dotsO.set(r2(dp));
    if (dp > 0) {
      const period = 20 * s;
      const ox = tx - Math.ceil(tx / period) * period;
      const oy = ty - Math.ceil(ty / period) * period;
      dotsT.set(`translate(${r2(ox)}px,${r2(oy)}px) scale(${s.toFixed(4)})`);
    }
    setCrumb(crumbAt(p, ed));
    if (ed > 0) { // the file at line 1: the first group (the lines before the first function), unfolded, where the editor has it
      const g0 = groups[0];
      g0.s.vis.set('visible'); g0.s.tr.set('translateY(0px)'); g0.s.clip.set('none'); g0.s.op.set(r2(ed));
    }

    const total = tops[n];
    const th = ed > 0 ? Math.min(VH, Math.max(8, (VH / fullTotal) * VH)) : Math.min(VH, Math.max(8, ((vBot - vTop) / total) * VH));
    const tt = ed > 0 ? 0 : clamp((vTop / total) * VH, 0, VH - th);
    rootS.thumb.set(`translateY(${r2(tt)}px) scaleY(${(th / 100).toFixed(4)})`);

    // captions: the fold's fades, scaled from its p (600vh) to this p (1450vh): a beat's last frame still shows its own caption.
    // The first three are the fold's own (in its p); Focus runs through C3, Show Calls from C4 to the end of the strip.
    const KS = 600 / 1450;
    const fadeIn = (start: number) => smooth(start + T.capIn[0] * KS, start + T.capIn[1] * KS, p);
    const fadeOut = (end: number) => smooth(end - T.capOut[0] * KS, end - T.capOut[1] * KS, p);
    const CH = ['C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9'] as const;
    const capAt = (k: number) => {
      if (k <= 1) {
        const a = [0, P0][k], b = [P0, P1][k];
        return (k === 0 ? 1 : smooth(a + T.capIn[0], a + T.capIn[1], po)) * (1 - smooth(b - T.capOut[0], b - T.capOut[1], po));
      }
      if (k === 2) return smooth(P1 + T.capIn[0], P1 + T.capIn[1], po) * (1 - fadeOut(C3_START));
      const [a, b] = span(CH[k - 3]);
      return fadeIn(a) * (k < 9 ? 1 - fadeOut(b) : 1);
    };
    for (let k = 0; k < capS.length; k++) {
      const v = capAt(k);
      capS[k].set(r2(v));
      // one heading set is exposed at a time: the live caption (the screen reader hears what the eye reads)
      const live = v >= 0.5;
      if (live !== capLive[k]) { capLive[k] = live; caps[k].setAttribute('aria-hidden', live ? 'false' : 'true'); }
    }
    mark('chrome+captions');
    const rail = RAIL_OF[chapterAt(p).i];
    railOn.forEach((r, i) => r.set(i === rail));
    (window as any).__bd?.(p); // the backdrop's glow (08 §2, L3): one opacity pair; absent on a page without it
  }

  // ---- progress ---------------------------------------------------------------------------------------------------------------
  const stage = section.querySelector<HTMLElement>('.stage')!;
  let total = 1;
  let stickyTop = 0;
  const scrollOf = (p: number) => section.offsetTop - stickyTop + p * total;
  const measure = () => {
    stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    total = Math.max(1, section.offsetHeight - innerHeight + stickyTop);
  };
  const readP = () => (frozen !== null ? frozen : clamp((scrollY - (section.offsetTop - stickyTop)) / total));

  const dbg = document.getElementById('debug')!;
  const slider = dbg.querySelector('input')!;
  const out = dbg.querySelector('output')!;
  let manual: number | null = null;
  let lastMs = 0;
  let worstMs = 0;
  let lastP = 0;
  let pending = false;
  function frame() {
    pending = false;
    const p = manual !== null ? manual : readP();
    lastP = p;
    const t0 = performance.now();
    render(p);
    lastMs = performance.now() - t0;
    worstMs = Math.max(worstMs, lastMs);
    if (debug) {
      const ch = chapterAt(p);
      slider.value = String(p);
      out.textContent = `p = ${p.toFixed(4)} · ${ch.id} t = ${ch.t.toFixed(3)} · ${lastMs.toFixed(1)} ms (worst ${worstMs.toFixed(1)})`;
    }
  }
  const schedule = () => {
    if (!pending) { pending = true; requestAnimationFrame(frame); }
  };
  if (debug) {
    dbg.hidden = false;
    slider.addEventListener('input', () => {
      const v = parseFloat(slider.value);
      if (frozen !== null) manual = v;
      else scrollTo(0, scrollOf(v));
      schedule();
    });
  }
  if (frozen === null) addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', () => {
    const keep = lastP;
    measure();
    measureDoc();
    measureStage();
    if (frozen === null && manual === null) scrollTo(0, scrollOf(keep));
    schedule();
  });
  measure();
  measureDoc();
  measureStage();
  frame();
  document.documentElement.dataset.ready = '1';
  // the chapter rail and the anchors (02 §1): a click scrolls to the chapter's settled frame
  const goTo = (p: number) => { if (frozen !== null) manual = p; else scrollTo(0, scrollOf(p)); schedule(); };
  railEls.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); goTo(RAIL_ANCHOR[a.dataset.rail!]); history.replaceState(null, '', '#' + a.dataset.rail); }));
  if (location.hash && RAIL_ANCHOR[location.hash.slice(1)] !== undefined) requestAnimationFrame(() => goTo(RAIL_ANCHOR[location.hash.slice(1)]));
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (RAIL_ANCHOR[id] !== undefined) goTo(RAIL_ANCHOR[id]); }); // a link to #docs, #tours, #file … on the page
  // the diagrams' warm-up: three frames at load (the first paints them at the open size, the others let the raster finish), then they park
  warm = 3;
  const warmUp = () => { if (warm > 0) { render(lastP); warm--; requestAnimationFrame(warmUp); if (warm === 0) render(lastP); } };
  requestAnimationFrame(warmUp);
  (window as any).__circle = {
    render, groups, cam: camArr, last, p: () => lastP,
    cards: () => fnCards.map((ce, k) => ({ name: model.cards[k].name, x: ce.st.x, y: ce.st.y, o: ce.st.o })),
    rows: () => rowEls.map((re, i) => ({ key: re.spec.key, name: re.spec.name, role: re.spec.role, y: rowState[i].y, o: rowState[i].o })),
    flights: () => flightLog.slice(),
    // the boxes of the cards that are showing, in window space (the check of 05 E4 3: a flying box never intersects one)
    cardBoxes: () => {
      const { cx, cy, s, sx, sy } = last;
      const out: { name: string; x: number; y: number; w: number; h: number }[] = [];
      fnCards.forEach((ce, k) => {
        const cd = model.cards[k];
        if (ce.st.o < 0.05) return;
        const sc = ce.st.sc * s;
        const isEx = cd.name === 'executeToolCalls';
        const ww = cd.hero ? heroW : isEx ? lastEx.w : CARD_W, hh = cd.hero ? heroH : isEx ? lastEx.h : CARD_H;
        out.push({ name: cd.name, x: sx + (ce.st.x + (isEx ? CARD_W - lastEx.w : 0) - cx) * s, y: sy + (ce.st.y - cy) * s, w: ww * sc, h: hh * sc });
      });
      return out;
    },
    stage: () => ({ amount: stageOf(lastP), stop: stopAt(lastP), cur: routeCur.findIndex((_, i) => routeLis[i].classList.contains('cur')), count: lastCount, frame: { left: sb.getBoundingClientRect().right, right: vp.getBoundingClientRect().right, top: vp.getBoundingClientRect().top, stageTop: tstage.getBoundingClientRect().top } }),
    RAIL_ANCHOR, C9, HOME: HOME_ORDER, HOME_START,
    prof: () => marks.slice(1).map((m, i) => [m[0], +(m[1] - marks[i][1]).toFixed(3)]),
    docs: () => ({ clock: lastClock, status: dstatusEl.textContent, max: docMax, fig: docFig, detail: docDetail }),
    stats: () => ({ lastMs, worstMs }),
    resetStats: () => { worstMs = 0; },
    ROW_H, FOCUS_SLOT,
  };
}

(document.fonts?.ready ?? Promise.resolve()).then(() => {
  if (document.documentElement.classList.contains('anim')) init();
});
