// The tree rows alone, so that code that runs in the browser (the circle) doesn't pull the whole demo module (the file's text, pi's page, the SVGs) into its bundle.
import tree from './pi/tree.json';

export type Kind = 'file' | 'class' | 'function';
export type Row = { depth: number; kind: Kind; name: string; location: string; lines: [number, number] | null; docs: number };

export const rows = (tree.rows as Row[]).slice(1);
export const counts = tree.rows[0].counts as { classes: number; functions: number };

// Calls, as `vnoc calls --json` gives them. Call sites are 0-based LSP positions: +1 for a line number.
import callsRunLoop from './pi/calls-runLoop.json';
import callsExecute from './pi/calls-executeToolCalls.json';

type CallNode = { name: string; kind: string; call_sites: { start: { line: number } }[]; children?: CallNode[] };
export const callsOf = (root: CallNode) => (root.children ?? []).map((c) => ({ name: c.name, line: (c.call_sites[0]?.start.line ?? -1) + 1 }));
export const runLoopCalls = callsOf((callsRunLoop as any).root);
export const executeCalls = callsOf((callsExecute as any).root);

export const topLevel = rows.filter((r) => r.depth === 1);
export const functions = topLevel.filter((r) => r.kind === 'function');

/** Lines in agent-loop.ts. A constant, so that browser code doesn't carry the file's text for a number: pi.test.ts checks it against the file. */
export const LINE_COUNT = 954;
