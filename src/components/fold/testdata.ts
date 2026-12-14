// The real page's groups (agent-loop.ts from the demo data), with the callee tables, for the unit tests.
import { LINE_COUNT as lineCount, executeCalls, functions, runLoopCalls } from '../../demo/pi-tree';
import { type Spec, groupsFromFunctions } from './schedule';

export const FN_COUNT = functions.length;
export const LINES = lineCount;
export function realSpecs(): Spec[] {
  const specs = groupsFromFunctions(functions.map((f) => ({ name: f.name, lines: f.lines! })), lineCount);
  runLoopCalls.forEach((c, i) => Object.assign(specs.find((s) => s.name === c.name)!, { col: 2, ci: i }));
  executeCalls.forEach((c, i) => Object.assign(specs.find((s) => s.name === c.name)!, { col: 3, ci: i }));
  return specs;
}
