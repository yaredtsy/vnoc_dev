// The tour stage's six step views: the step's own lines, lit, a line of context above; its title and text verbatim (inline code and bold only).
import { tour, tourStops } from '../../demo/pi';

export function stepViews() {
  return tourStops.map((st, i) => {
    const step = tour.steps.find((x) => x.id === st.stepId)!;
    const from = Math.max(st.lines[0], step.lines[0] - 1);
    const to = Math.min(st.lines[1], from + 40, step.lines[1] + 1);
    return { ...st, n: i + 1, from, to, lit: [[step.lines[0], Math.min(step.lines[1], to)]] as [number, number][], where: `agent-loop.ts:${step.lines[0]}`,
      html: st.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>') };
  });
}
