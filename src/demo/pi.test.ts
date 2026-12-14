import { describe, expect, it } from 'vitest';
import { callsFor, diagram, diagramIds, docExecute, lineCount, slice, tour, tourStops } from './pi';
import { LINE_COUNT } from './pi-tree';

describe('tourStops', () => {
  it('has the six stops of the plan, in order, all in agent-loop.ts', () => {
    expect(tourStops.map((s) => s.id)).toEqual(['s3', 's4', 's5', 's6', 's7', 's8']);
    expect(tourStops.map((s) => s.node)).toEqual([
      'runAgentLoop', 'runLoop', 'streamAssistantResponse', 'executeToolCalls', 'executeToolCallsSequential', 'executePreparedToolCall',
    ]);
  });

  it('shifts lines for the two ID lines V-NOC adds (171 and 517 in pi\'s numbering)', () => {
    expect(tourStops.map((s) => s.lines)).toEqual([[111, 135], [173, 331], [391, 480], [520, 535], [542, 592], [826, 862]]);
    // each stop's first line is the declaration of its node in this copy
    const decl = (n: number) => slice(n, n);
    expect(decl(tourStops[3].lines[0])).toMatch(/async function executeToolCalls\(/);
    expect(decl(tourStops[4].lines[0])).toMatch(/executeToolCallsSequential\(/);
    expect(decl(tourStops[5].lines[0])).toMatch(/executePreparedToolCall\(/);
  });

  it("each from-line is a call site of the stop's node in the previous stop's node (vnoc calls)", () => {
    expect(tourStops.map((s) => s.from)).toEqual([null, 133, 252, 280, 532, 570]);
    const site = (parent: 'runAgentLoop' | 'runLoop' | 'executeToolCalls' | 'executeToolCallsSequential', child: string) =>
      callsFor(parent).find((c) => c.name === child)?.line;
    expect(tourStops[1].from).toBe(site('runAgentLoop', 'runLoop'));
    expect(tourStops[2].from).toBe(site('runLoop', 'streamAssistantResponse'));
    expect(tourStops[3].from).toBe(site('runLoop', 'executeToolCalls'));
    expect(tourStops[4].from).toBe(site('executeToolCalls', 'executeToolCallsSequential'));
    expect(tourStops[5].from).toBe(site('executeToolCallsSequential', 'executePreparedToolCall'));
  });

  it('has the step text without its Mermaid block', () => {
    for (const s of tourStops) {
      expect(s.text.length).toBeGreaterThan(20);
      expect(s.text).not.toMatch(/```|flowchart|graph (TD|LR)/);
    }
    expect(tour.steps.find((s) => s.id === 's4.b1')!.mermaid).toMatch(/^(flowchart|graph)/);
  });

  it('names a diagram for the stops that have one, and every id has a file', () => {
    expect(tourStops.map((s) => s.diagram)).toEqual([null, 's4.b1', null, 's6.b1', 's7.b1', 's8.b1']);
    expect([...diagramIds].sort()).toEqual(['s4.b1', 's6.b1', 's7.b1', 's8.b1']);
    for (const s of tourStops) if (s.diagram) expect(diagram(s.diagram)).toMatch(/^<svg[\s\S]*<\/svg>$/);
    expect(() => diagram('s5.b2')).toThrow();
  });
});

describe('docExecute', () => {
  it("is pi's page, without V-NOC's frontmatter", () => {
    expect(docExecute.title).toBe('Sequential or parallel');
    expect(docExecute.html).toMatch(/^<!doctype html>/i);
    expect(docExecute.html).not.toMatch(/^---/);
    expect(docExecute.file).toMatch(/\.vnoc\/nodes\/.+sequential-or-parallel\.html$/);
  });
});

describe('call lists', () => {
  it('has the callees of the two new nodes', () => {
    expect(callsFor('runAgentLoop').map((c) => c.name)).toContain('runLoop');
    expect(callsFor('executeToolCallsSequential').map((c) => c.name)).toContain('executePreparedToolCall');
    expect(callsFor('executeToolCalls').map((c) => c.name)).toEqual(['executeToolCallsSequential', 'executeToolCallsParallel']);
  });
});

describe('pi-tree', () => {
  it('LINE_COUNT is the length of agent-loop.ts', () => expect(LINE_COUNT).toBe(lineCount));
});
