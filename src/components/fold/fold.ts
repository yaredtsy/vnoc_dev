// The scroll story (plan/scroll-story): B0 the file scrolls by, B1 its functions fold into cards, B2 the grid, B3 focus, B4 the call tree.
//
// render(p) is a pure function of the scroll progress p: every number is computed from p and from the tables built once in init() (the
// model, layout.ts). No timers, no tweens, no state carried between frames (the Slot/Attr/Cls classes only skip writes of an unchanged
// value). This file is the DOM side; the maths is in schedule.ts and layout.ts, the numbers in constants.ts.
import {
  ANCHORS, BEATS, BODY_TOP, CARD_H, CARD_W, CODE_FROM, CODE_LINE, CODE_PAD, COL3_DX, EXEC_I, LINE_H, OH, OW, P0, P1, SCROLL_TO, SIDE_W, T,
} from './constants';
import { clamp, easeInOut, lerp, r2, smooth } from './math';
import { type Cam, type CardState, createModel, hAt, sideAt } from './layout';
import type { Spec } from './schedule';


/** Writes an attribute only when its value changed. */
class AttrSlot {
  private v = '';
  constructor(private el: Element, private name: string) {}
  set(v: string) {
    if (v !== this.v) {
      this.v = v;
      this.el.setAttribute(this.name, v);
    }
  }
}

/** Writes a class only when it changed. */
class Cls {
  private v: boolean | null = null;
  constructor(private el: Element, private name: string) {}
  set(on: boolean) {
    if (on !== this.v) {
      this.v = on;
      this.el.classList.toggle(this.name, on);
    }
  }
}

/** Writes a style property only when its string changed. */
class Slot {
  private v = '';
  constructor(private el: HTMLElement, private prop: 'transform' | 'opacity' | 'clipPath' | 'visibility' | 'strokeDashoffset') {}
  set(v: string) {
    if (v !== this.v) {
      this.v = v;
      this.el.style[this.prop] = v;
    }
  }
}

type G = {
  fn: boolean;
  lines: number;
  H: number; // full height
  W: number; // code width
  start: number;
  dur: number;
  el: HTMLElement;
  clip: HTMLElement;
  card: HTMLElement | null;
  tint: HTMLElement | null;
  ln: HTMLElement[]; // top, left, right, bottom
  s: Record<string, Slot>;
};

function init() {
  const section = document.getElementById('fold')!;
  const vp = section.querySelector<HTMLElement>('.vp')!;
  const world = section.querySelector<HTMLElement>('.world')!;
  const thumb = section.querySelector<HTMLElement>('.thumb')!;
  const caps = [...section.querySelectorAll<HTMLElement>('.cap')];
  const VW = vp.clientWidth;
  const VH = vp.clientHeight;
  const q = new URLSearchParams(location.search);
  const frozen = q.has('p') ? clamp(parseFloat(q.get('p')!) || 0) : null; // ?p=0.42 freezes progress (review, screenshots)
  const debug = q.has('debug'); // ?debug shows a slider and the current p

  // ---- groups --------------------------------------------------------------------------------------------------------------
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
      const size = (e: HTMLElement, w: number, h: number) => {
        e.style.width = w + 'px';
        e.style.height = h + 'px';
      };
      size(ln[0], W, 1);
      size(ln[1], 3, H);
      size(ln[2], 1, H);
      size(ln[3], W, 1);
    }
    return {
      fn, lines, H, W, start: 0, dur: 1, el, clip, card,
      tint: fn ? el.querySelector<HTMLElement>('.tint') : null, ln,
      s: {
        tr: new Slot(el, 'transform'), vis: new Slot(el, 'visibility'), clip: new Slot(clip, 'clipPath'),
        op: new Slot(clip, 'opacity'),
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
  groups.forEach((g, i) => { g.start = sched.start[i]; g.dur = sched.dur[i]; });
  const from = specs.map((s) => s.from);
  const rootS = { world: new Slot(world, 'transform'), thumb: new Slot(thumb, 'transform') };
  const capS = caps.map((e) => new Slot(e, 'opacity'));

  // ---- per function card: its elements -------------------------------------------------------------------------------------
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
  const hero = fnCards[heroK];
  const heroEl = fnGroups[heroK].card!;
  const hq = <T extends HTMLElement>(sel: string) => heroEl.querySelector<T>(sel)!;
  const H = {
    small: new Slot(hq('.small'), 'opacity'),
    openClip: new Slot(hq('.open'), 'clipPath'), openVis: new Slot(hq('.open'), 'visibility'),
    scroll: new Slot(hq('.oscroll'), 'transform'),
    ca: new Slot(hq('.open .chipx .ca'), 'opacity'), cb: new Slot(hq('.open .chipx .cb'), 'opacity'),
    lt: new Slot(hq('.ot'), 'transform'), lr: new Slot(hq('.or'), 'transform'), lb: new Slot(hq('.ob2'), 'transform'),
    vt: new Slot(hq('.ot'), 'visibility'), vr: new Slot(hq('.or'), 'visibility'), vb: new Slot(hq('.ob2'), 'visibility'),
    ot: new Slot(hq('.ot'), 'opacity'), or: new Slot(hq('.or'), 'opacity'), ob: new Slot(hq('.ob2'), 'opacity'),
  };
  // edges: 0–3 from runLoop to its callees (col 2, in call order), 4–5 from executeToolCalls to its callees (col 3)
  const edgeEls = [...section.querySelectorAll<SVGPathElement>('.edge')];
  const drawEls = [...section.querySelectorAll<SVGPathElement>('.draw')];
  const edgeD = edgeEls.map((e) => new AttrSlot(e, 'd'));
  const drawD = drawEls.map((e) => new AttrSlot(e, 'd'));
  const drawO = drawEls.map((e) => new Slot(e as unknown as HTMLElement, 'strokeDashoffset'));
  // The masks only need to cover the call tree (a 3000 × 3000 mask is re-rasterised every frame while the edges move).
  section.querySelectorAll<SVGMaskElement>('mask').forEach((m) => {
    m.setAttribute('x', String(TX - 20)); m.setAttribute('y', String(TY - 20));
    m.setAttribute('width', String(COL3_DX + CARD_W + 40)); m.setAttribute('height', String(OH + 40));
  });
  const kOf = (col: number, ci: number) => model.cards.findIndex((cd) => cd.col === col && cd.ci === ci);
  const callee2 = [0, 1, 2, 3].map((i) => kOf(2, i));
  const callee3 = [0, 1].map((j) => kOf(3, j));
  // the call-site lines of runLoop, in call order (the callee cards' second sub-line says "called at N")
  const callLines = callee2.map((k) => Number(fnGroups[k].card!.querySelector('.s2 .t')!.textContent!.split('called at ')[1]));
  const curve = (x1: number, y1: number, x2: number, y2: number) => {
    const m = (x1 + x2) / 2;
    return `M${r2(x1)} ${r2(y1)}C${r2(m)} ${r2(y1)} ${r2(m)} ${r2(y2)} ${r2(x2)} ${r2(y2)}`;
  };

  // chrome that changes with the beats
  const sbS = new Slot(section.querySelector<HTMLElement>('.sb')!, 'transform');
  const sbV = new Slot(section.querySelector<HTMLElement>('.sb')!, 'visibility');
  const sbFull = new Slot(section.querySelector<HTMLElement>('.sb-full')!, 'opacity');
  const sbOne = new Slot(section.querySelector<HTMLElement>('.sb-one')!, 'opacity');
  const tabsS = new Slot(section.querySelector<HTMLElement>('.r-tabs')!, 'opacity');
  const rulerS = new Slot(section.querySelector<HTMLElement>('.r-ruler')!, 'opacity');
  const linesS = new Slot(section.querySelector<HTMLElement>('.st-lines')!, 'opacity'); // the editor's line count: gone from B2 on
  const dotsO = new Slot(section.querySelector<HTMLElement>('.dots')!, 'opacity');
  const dotsT = new Slot(section.querySelector<HTMLElement>('.dots')!, 'transform');
  const crumbs = [...section.querySelectorAll<HTMLElement>('.r-crumbs span')];
  const crumbHide = new Cls(crumbs[3], 'hide');
  const crumb3Last = new Cls(crumbs[2], 'last');
  const crumb4Last = new Cls(crumbs[3], 'last');
  crumbs[3].classList.add('last');

  // ---- render(p) -----------------------------------------------------------------------------------------------------------------
  const cam: Cam & { anchor: number } = { cx: 0, cy: 0, s: 1, anchor: 0 }; // the last camera, for scripts/lab/camera.mjs
  const camArr = [0, 0, 1, 0];
  const tops = new Float64Array(n + 1);
  const fs = new Float64Array(n);

  function render(p: number) {
    model.evaluate(p, fs, tops, cam);
    const { cx, cy, s } = cam;
    const side = sideAt(p);
    const sx = VW / 2 + (SIDE_W / 2) * side; // where the world point (cx, cy) sits on screen: the middle of the canvas
    camArr[0] = cx; camArr[1] = cy; camArr[2] = s; camArr[3] = tops[c];
    const tx = sx - cx * s;
    const ty = VH / 2 - cy * s;
    rootS.world.set(`translate(${r2(tx)}px,${r2(ty)}px) scale(${s.toFixed(4)})`);
    const vTop = cy - VH / (2 * s);
    const vBot = cy + VH / (2 * s);
    const M = VH / s;

    // ---- the cards' paths (B2–B4): file order, FLIP by hand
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
      model.cardAt(p, cd, yy, f, st);
      const cardOn = f > 0 && st.o > 0.001 && (p >= P1 || inView);
      ce.s.vis.set(cardOn ? 'visible' : 'hidden');
      if (!cardOn) ce.s.op.set('0');
      if (cardOn) {
        ce.s.tr.set(st.sc === 1 ? `translate(${r2(st.x)}px,${r2(st.y)}px)` : `translate(${r2(st.x)}px,${r2(st.y)}px) scale(${st.sc.toFixed(3)})`);
        ce.s.op.set(r2(st.o));
        if (cd.col) {
          const sw = smooth(cd.start4 + T.subSwap[0], cd.start4 + T.subSwap[1], p); // the code's first line → "lines a–b, called at line N"
          ce.s.s1.set(r2(1 - sw));
          ce.s.s2.set(r2(sw));
          if (ce.s.cb) {
            const open = smooth(T.execChip[0], T.execChip[1], p);
            ce.s.ca.set(r2(1 - open));
            ce.s.cb.set(r2(open));
          }
        }
      }
      // the code group: folding (gone once folded)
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

    // ---- B3: runLoop's two faces. The small card fades while the open face is revealed by a clip (no height animation)
    {
      const ring = smooth(T.ring[0], T.ring[1], p);
      const eo = easeInOut(clamp((p - T.open[0]) / T.open[1]));
      const w = lerp(CARD_W, OW, eo);
      const hh = lerp(CARD_H, OH, eo);
      H.small.set(r2(1 - smooth(T.smallOut[0], T.smallOut[1], p)));
      H.openVis.set(p > T.open[0] ? 'visible' : 'hidden');
      H.openClip.set(eo >= 1 ? 'none' : `inset(0 ${r2(OW - w)}px ${r2(OH - hh)}px 0)`);
      const vis = ring > 0 ? 'visible' : 'hidden';
      H.vt.set(vis); H.vr.set(vis); H.vb.set(vis);
      const lo = r2(ring);
      H.ot.set(lo); H.or.set(lo); H.ob.set(lo);
      H.lt.set(`scaleX(${(w / OW).toFixed(4)})`);
      H.lr.set(`translateX(${r2(w - 1)}px) scaleY(${(hh / OH).toFixed(4)})`);
      H.lb.set(`translateY(${r2(hh - 1)}px) scaleX(${(w / OW).toFixed(4)})`);
      // B4 step 1: the code scrolls to the call sites, ending with SCROLL_TO's top at the body's top
      const sc = ((SCROLL_TO - CODE_FROM) * CODE_LINE + CODE_PAD) * easeInOut(clamp((p - T.codeScroll[0]) / T.codeScroll[1]));
      H.scroll.set(`translateY(${r2(-sc)}px)`);
      const open = smooth(T.chipsOpen[0], T.chipsOpen[1], p);
      H.ca.set(r2(1 - open));
      H.cb.set(r2(open));

      // ---- B4: edges, from the call-site lines to the callees' left edges, recomputed from the cards' current positions
      const rx = hero.st.x + OW;
      const ry = hero.st.y;
      const cbEdge = (i: number, x1: number, y1: number, st: CardState) => {
        const d = curve(x1, y1, st.x + (CARD_W / 2) * (1 - st.sc), st.y + CARD_H / 2); // the card's left edge, whatever its scale
        edgeD[i].set(d);
        drawD[i].set(d);
        drawO[i].set(r2(1 - st.arr)); // the edge is drawn as far as its card has cleared the caller
      };
      if (p >= T.edgesFrom) {
        callee2.forEach((k, i) => {
          const yLine = ry + BODY_TOP + CODE_PAD + (callLines[i] - CODE_FROM) * CODE_LINE + CODE_LINE / 2 - sc;
          const inBody = yLine >= ry + BODY_TOP && yLine <= ry + BODY_TOP + OH - BODY_TOP - 28;
          cbEdge(i, rx, inBody ? yLine : ry + 15, fnCards[k].st);
        });
        const ex = fnCards[callee2[EXEC_I]].st;
        callee3.forEach((k, j) => cbEdge(4 + j, ex.x + CARD_W - (CARD_W / 2) * (1 - ex.sc), ex.y + CARD_H / 2, fnCards[k].st));
      } else {
        drawO.forEach((d) => d.set('1'));
      }
    }

    // ---- chrome: tabs fade, dot grid in, side bar slides in (and out in B4), ruler out, crumbs
    tabsS.set(r2(1 - smooth(T.tabsOut[0], T.tabsOut[1], p)));
    rulerS.set(r2(1 - smooth(T.rulerOut[0], T.rulerOut[1], p)));
    linesS.set(r2(1 - smooth(T.linesOut[0], T.linesOut[1], p)));
    const dp = smooth(T.dotsIn[0], T.dotsIn[1], p);
    dotsO.set(r2(dp));
    if (dp > 0) {
      const period = 20 * s;
      const ox = tx - Math.ceil(tx / period) * period;
      const oy = ty - Math.ceil(ty / period) * period;
      dotsT.set(`translate(${r2(ox)}px,${r2(oy)}px) scale(${s.toFixed(4)})`);
    }
    sbV.set(side > 0 ? 'visible' : 'hidden');
    sbS.set(`translateX(${r2(-100 * (1 - side))}%)`);
    sbFull.set(r2(1 - smooth(T.sbFullOut[0], T.sbFullOut[1], p)));
    sbOne.set(r2(smooth(T.sbOneIn[0], T.sbOneIn[1], p)));
    const crumbOn = p >= T.crumbOn;
    crumbHide.set(!crumbOn);
    crumb3Last.set(!crumbOn);
    crumb4Last.set(crumbOn);

    // the ruler thumb: the visible slice of the (shrinking) file
    const total = tops[n];
    const th = Math.min(VH, Math.max(8, ((vBot - vTop) / total) * VH));
    const tt = clamp((vTop / total) * VH, 0, VH - th);
    rootS.thumb.set(`translateY(${r2(tt)}px) scaleY(${(th / 100).toFixed(4)})`);

    // captions: each fades in after the previous one has faded out, so two never overlap
    for (let k = 0; k < capS.length; k++) {
      const a = BEATS[k];
      const b = BEATS[k + 1];
      const fin = k === 0 ? 1 : smooth(a + T.capIn[0], a + T.capIn[1], p);
      const fout = k === capS.length - 1 ? 0 : smooth(b - T.capOut[0], b - T.capOut[1], p);
      capS[k].set(r2(fin * (1 - fout)));
    }
  }

  // ---- progress (02 §1) ----------------------------------------------------------------------------------------------------------
  // The stage is sticky below the top bar (`top` = the bar's height), so p = 0 is when the section's top reaches that line and p = 1
  // when its bottom reaches the viewport's bottom: scrollY0 = offsetTop − stickyTop, total = offsetHeight − innerHeight + stickyTop.
  const stage = section.querySelector<HTMLElement>('.stage')!;
  let total = 1;
  let stickyTop = 0;
  const scrollOf = (p: number) => section.offsetTop - stickyTop + p * total;
  const measure = () => {
    stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    total = Math.max(1, section.offsetHeight - innerHeight + stickyTop);
  };
  const readP = () => (frozen !== null ? frozen : clamp((scrollY - (section.offsetTop - stickyTop)) / total));
  const beat = (p: number) => (p < P0 ? 'B0 · the file' : p < P1 ? 'B1 · functions fold' : p < BEATS[3] ? 'B2 · grid' : p < BEATS[4] ? 'B3 · focus' : 'B4 · call tree');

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
      slider.value = String(p);
      out.textContent = `p = ${p.toFixed(3)} · ${beat(p)} · ${lastMs.toFixed(1)} ms (worst ${worstMs.toFixed(1)})`;
    }
  }
  const schedule = () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(frame);
    }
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
    // The section is 600vh tall, so a new window height changes the scroll range: keep p, move the scroll position.
    const keep = lastP;
    measure();
    if (frozen === null && manual === null) scrollTo(0, scrollOf(keep));
    schedule();
  });

  // ---- anchors: #file, #structure, #focus, #calls scroll to the p of their beat (the static scenes have the same ids) ---------------
  const goAnchor = (id: string) => {
    if (!(id in ANCHORS)) return false;
    if (frozen !== null) manual = ANCHORS[id];
    else scrollTo(0, scrollOf(ANCHORS[id]));
    schedule();
    return true;
  };
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href')!.slice(1);
    if (goAnchor(id)) {
      e.preventDefault();
      history.pushState(null, '', '#' + id);
    }
  });
  addEventListener('hashchange', () => goAnchor(location.hash.slice(1)));

  measure();
  frame();
  document.documentElement.dataset.ready = '1';
  if (location.hash) requestAnimationFrame(() => goAnchor(location.hash.slice(1)));
  (window as any).__fold = {
    render, groups, c, scale: sched.scale, cam: camArr, P0, P1,
    cards: () => fnCards.map((ce, k) => ({ name: model.cards[k].name, x: ce.st.x, y: ce.st.y })),
    callLines,
    p: () => lastP,
    stats: () => ({ lastMs, worstMs }),
    resetStats: () => { worstMs = 0; },
    schedule: groups.map((g, i) => ({ i, from: from[i], lines: g.lines, fn: g.fn, name: g.el.dataset.name, start: +g.start.toFixed(4), dur: +g.dur.toFixed(4) })),
  };
}

// The code is measured once (widths of the groups), so wait for the web fonts.
(document.fonts?.ready ?? Promise.resolve()).then(() => {
  if (document.documentElement.classList.contains('anim')) init(); // otherwise the static scenes are shown (reduced motion, phones, no JS)
});
