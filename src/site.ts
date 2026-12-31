// Single source for facts that appear in more than one place. Check against the V-NOC README before release.
export const VERSION = '0.7.0';
export const GITHUB = 'https://github.com/yaredtsy/vnoc';
export const MARKETPLACE = 'https://marketplace.visualstudio.com/items?itemName=vnoc.vnoc';
export const OPEN_VSX = 'https://open-vsx.org/extension/vnoc/vnoc';
export const DISCORD = 'https://discord.gg/J5nfPHqyBr';
export const INSTALL_SCRIPT =
  'curl -fsSL https://github.com/yaredtsy/vnoc/releases/latest/download/install.sh | sh';
export const SITE = 'https://www.vnoc.dev';
export const YOUTUBE = 'https://www.youtube.com/@talesbyAlgorithm';
export const VIDEO = { id: 'mfzPQroiAvY', title: 'V-NOC (Virtual Node Code) – A Graph-Based Coding Environment', length: '53s' };

// The README's "What's coming" table.
export const RELEASES: { v: string; what: string; planned?: boolean }[] = [
  { v: '0.1', what: 'Docs attached to code' },
  { v: '0.2', what: 'Calls' },
  { v: '0.3', what: 'Editing on the canvas, search, the vnoc command for agents' },
  { v: '0.3.1', what: 'Bend' },
  { v: '0.4', what: 'Tours: an agent walks you through the code on the canvas' },
  { v: '0.5', what: 'TypeScript and JavaScript' },
  { v: '0.5.1', what: 'HTML docs: a doc can be a page with diagrams' },
  { v: '0.5.2', what: 'HTML docs in tours, and as Markdown for agents' },
  { v: '0.6', what: 'TypeScript: wrapped functions, deeper call trees. Tours planned from your question' },
  { v: '0.7', what: 'Rust' },
  { v: 'Next', what: 'Planning and task management: plans tied to your code, for you and your agents', planned: true },
  { v: 'Later', what: 'Docs that survive without markers, doc freshness', planned: true },
  { v: '1.0', what: 'Big repositories, remote machines, a frozen driver protocol', planned: true },
];
