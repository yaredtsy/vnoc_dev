// The demo's data: pi v1.8.0 (MIT, © Earendil Inc.), packages/agent/src/agent-loop.ts, after V-NOC attached one note to runLoop.
// Every file in ./pi/ was produced by the real `vnoc` CLI (see scripts/demo-data/capture.sh), except tour.jsonl, which pi wrote
// with V-NOC in the pi film (vnoc-pi-film/tools/media/demo/tours-pi/). Nothing here is typed by hand.
import source from './pi/agent-loop.ts.txt?raw';
import tree from './pi/tree.json';
import callsRunLoop from './pi/calls-runLoop.json';
import callsExecute from './pi/calls-executeToolCalls.json';
import callsRunAgentLoop from './pi/calls-runAgentLoop.json';
import callsSequential from './pi/calls-executeToolCallsSequential.json';
import docFiles from './pi/doc-files.json';
import docExecuteRaw from './pi/doc-executeToolCalls.html?raw';
import tourRaw from './pi/tour.jsonl?raw';
import docRaw from './pi/doc-runLoop.md?raw';
import terminalRaw from './pi/terminal.txt?raw';

export const FILE = 'packages/agent/src/agent-loop.ts';
export const PI = { version: '1.8.0', license: 'MIT', copyright: 'Earendil Inc.', repo: 'https://github.com/earendil-works/pi' };

const lines = source.replace(/\n$/, '').split('\n');
export const lineCount = lines.length;

/** Lines a..b (1-based, inclusive) of agent-loop.ts. */
export const slice = (a: number, b: number) => lines.slice(a - 1, b).join('\n');

export type Kind = 'file' | 'class' | 'function';
export type Row = { depth: number; kind: Kind; name: string; location: string; lines: [number, number] | null; docs: number };

export const rows = (tree.rows as Row[]).slice(1);
export const topLevel = rows.filter((r) => r.depth === 1);
export const functions = topLevel.filter((r) => r.kind === 'function');
export const counts = tree.rows[0].counts as { classes: number; functions: number };

export function node(name: string): Row & { lines: [number, number] } {
  const r = topLevel.find((x) => x.name === name);
  if (!r || !r.lines) throw new Error(`demo data: no node ${name}`);
  return r as Row & { lines: [number, number] };
}

// Calls, as `vnoc calls --json` gives them. Call sites are 0-based LSP positions: +1 for a line number.
type CallNode = { name: string; kind: string; call_sites: { start: { line: number } }[]; children?: CallNode[] };
const callsOf = (root: CallNode) =>
  (root.children ?? []).map((c) => ({ name: c.name, line: (c.call_sites[0]?.start.line ?? -1) + 1 }));
export const runLoopCalls = callsOf((callsRunLoop as any).root);
export const executeCalls = callsOf((callsExecute as any).root);
export const runAgentLoopCalls = callsOf((callsRunAgentLoop as any).root);
export const executeSequentialCalls = callsOf((callsSequential as any).root);
const callLists = {
  runLoop: runLoopCalls,
  executeToolCalls: executeCalls,
  runAgentLoop: runAgentLoopCalls,
  executeToolCallsSequential: executeSequentialCalls,
};
/** Calls of one of the four captured nodes: name and call-site line (1-based). */
export const callsFor = (name: keyof typeof callLists) => callLists[name];

// The tour. pi wrote it against the tree before V-NOC added the two ID lines (runLoop's note, at 171; executeToolCalls' note,
// at 517 of pi's numbering), so its lines in agent-loop.ts are one lower from 171 on and two lower from 517 on.
const shiftLine = (path: string, n: number) => (path.endsWith('agent-loop.ts') ? n + (n >= 171 ? 1 : 0) + (n >= 517 ? 1 : 0) : n);
type TourHead = { id: string; title: string; question: string; author: string; at: string; detail: string };
type TourStop = { id: string; path: string; qualname: string; kind: string; lines: number[]; hash: string; text: string; from?: string; line?: number };
type TourStep = { id: string; stop: string; lines: number[]; hash: string; title: string; text: string };
const records: { type: string }[] = tourRaw.trim().split('\n').map((l) => JSON.parse(l));
const head = records.find((r) => r.type === 'tour') as unknown as TourHead;
const stops = records.filter((r) => r.type === 'stop') as unknown as TourStop[];
export const tour = {
  ...head,
  stops: stops.map((s) => ({ ...s, lines: s.lines.map((n) => shiftLine(s.path, n)) })),
  steps: (records.filter((r) => r.type === 'step') as unknown as TourStep[]).map((s) => {
    const stop = stops.find((x) => x.id === s.stop)!;
    const [text, mermaid] = s.text.split(/```mermaid\n?/);
    return {
      ...s,
      path: stop.path,
      lines: s.lines.map((n) => shiftLine(stop.path, n)),
      text: text.trim(),
      mermaid: mermaid?.replace(/```\s*$/, '').trim(),
    };
  }),
};

// The six stops the page plays (plan/scroll-story-2/01 §3): s3–s8, all in agent-loop.ts, one step each (the first).
// `from` is the line, in this copy, of the call that reaches the stop from the previous one (null on the first).
const diagramFiles = import.meta.glob('./pi/diagrams/*.svg', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
const diagrams = Object.fromEntries(Object.entries(diagramFiles).map(([k, v]) => [k.match(/([^/]+)\.svg$/)![1], v.trim()]));
/** The SVG (built at build time from the tour's Mermaid block) of a diagram id such as 's4.b1'. */
export function diagram(id: string): string {
  const svg = diagrams[id];
  if (!svg) throw new Error(`demo data: no diagram ${id}`);
  return svg;
}
export const diagramIds = Object.keys(diagrams);

export const TOUR_STOP_IDS = ['s3', 's4', 's5', 's6', 's7', 's8'] as const;
export const tourStops = TOUR_STOP_IDS.map((id, i) => {
  const stop = stops.find((x) => x.id === id)!;
  const step = tour.steps.find((x) => x.stop === id)!;
  return {
    id,
    node: stop.qualname,
    lines: stop.lines.map((n) => shiftLine(stop.path, n)) as [number, number],
    from: i === 0 ? null : shiftLine(stop.path, stop.line!),
    stepId: step.id,
    title: step.title,
    text: step.text,
    diagram: step.mermaid ? step.id : null,
  };
});

// The note on runLoop: frontmatter + Markdown.
const [, front, body] = docRaw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
export const doc = {
  id: front.match(/node: (\S+)/)![1],
  file: docFiles.runLoop,
  raw: docRaw.trim(),
  title: body.match(/^# (.*)$/m)![1],
  html: body
    .replace(/^# .*\n+/m, '')
    .trim()
    .split(/\n{2,}/)
    .map((p) => `<p>${inline(p)}</p>`)
    .join(''),
};

// pi's own page on executeToolCalls (an HTML doc: `vnoc doc new --html`). `html` is the page under V-NOC's frontmatter, as written.
const [, frontX, pageX] = docExecuteRaw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
export const docExecute = {
  id: frontX.match(/node: (\S+)/)![1],
  file: docFiles.executeToolCalls,
  title: pageX.match(/<title>(.*?)<\/title>/)![1],
  html: pageX.trim(),
};

function inline(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

/** The terminal session of the agents scene: commands and their output, verbatim. */
export const terminal = terminalRaw.trimEnd();
