// Named PostHog events (plan/analytics.md). PostHog itself is started by components/PostHog.astro, and only on the real site. Every call here is a
// no-op when it is not there (localhost, an ad blocker), and nothing here throws. No personal data, no identify.
import { GITHUB, MARKETPLACE, OPEN_VSX, DISCORD, VIDEO } from '../site';

type Props = Record<string, string | number | boolean>;
type Ph = { capture?: (name: string, props?: Props, opts?: { transport: string }) => void };

function track(name: string, props: Props, beacon = false) {
  try {
    const ph = (window as unknown as { posthog?: Ph }).posthog;
    if (ph && typeof ph.capture === 'function') ph.capture(name, props, beacon ? { transport: 'sendBeacon' } : undefined);
  } catch {}
}

const place = (el: Element) => el.closest<HTMLElement>('[data-place]')?.dataset.place ?? 'other';

// ---- cta_click ----
export function ctaTarget(href: string): string {
  if (href.startsWith(MARKETPLACE)) return 'marketplace';
  if (href.startsWith(OPEN_VSX)) return 'open_vsx';
  if (href.startsWith(DISCORD)) return 'discord';
  try { const h = new URL(href).hostname; if (h === 'youtu.be' || h === 'youtube.com' || h.endsWith('.youtube.com')) return 'youtube'; } catch {}
  if (href.startsWith(`${GITHUB}/releases`)) return 'releases';
  if (href.includes('#readme')) return 'docs';
  if (href.startsWith(GITHUB)) return 'github';
  try { if (new URL(href).pathname.replace(/\/$/, '') === '/install') return 'install_page'; } catch {}
  return 'other';
}

function onClick(e: MouseEvent) {
  const t = e.target as Element | null;
  if (!t || !t.closest) return;
  const a = t.closest<HTMLAnchorElement>('a[href]');
  if (a) {
    let u: URL | null = null;
    try { u = new URL(a.href, location.href); } catch {}
    if (u && /^https?:$/.test(u.protocol)) {
      const outbound = u.origin !== location.origin;
      const install = !outbound && u.pathname.replace(/\/$/, '') === '/install';
      if (outbound || install) {
        track('cta_click', { target: ctaTarget(u.href), place: place(a), label: (a.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 80), href: u.href }, true);
      }
    }
  }
  const copy = t.closest<HTMLElement>('.term [data-copy-from], .term [data-copy], [data-install] [data-copy]');
  if (copy) track('install_command_copied', { place: place(copy) });
  const sw = t.closest<HTMLButtonElement>('#accent-sw button[data-a]');
  if (sw?.dataset.a) track('accent_changed', { accent: sw.dataset.a, via: e.detail === 0 ? 'key' : 'click' });
}

// ---- the story ----
const CHAPTER_NAMES = ['agent-loop.ts', 'Structure', 'Focus', 'Show Calls', 'Open', 'Docs', 'Tours', 'Tours', 'Tours', 'Terminal', 'Search', 'Back']; // C1 … C12, as the phone strip names them
const story = document.getElementById('story');
if (story) {
  const anim = document.documentElement.classList.contains('anim');
  const mode = anim ? 'anim' : 'static';
  let viewed = false, inView = false, since = 0, acc = 0, done = false, completed = false, maxIdx = 0;
  const seen = new Set<number>();
  let latest: { i: number; t: number } | null = null;
  const secs = () => Math.round((acc + (inView ? performance.now() - since : 0)) / 1000);

  const measure = () => {
    const r = story.getBoundingClientRect();
    const overlap = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    const now = overlap / Math.min(innerHeight, r.height || 1) >= 0.3 && !document.hidden;
    if (now === inView) return;
    if (now) since = performance.now(); else acc += performance.now() - since;
    inView = now;
    if (now && !viewed) {
      viewed = true;
      track('story_view', { mode, layout: innerWidth < 768 ? 'phone' : innerWidth < 1024 ? 'tablet' : 'desktop' });
      if (latest) chapter(latest.i, latest.t);
    }
  };

  function chapter(i: number, t: number) {
    if (!anim || !viewed) return;
    if (i > maxIdx) maxIdx = i;
    if (!seen.has(i)) {
      seen.add(i);
      track('story_chapter', { chapter: `C${i + 1}`, index: i + 1, name: CHAPTER_NAMES[i] ?? '', seconds_in_story: secs() });
    }
    if (i === 11 && t >= 0.9 && !completed) { completed = true; track('story_complete', { seconds_in_story: secs() }); }
  }

  document.addEventListener('vnoc:chapter', (e) => {
    try {
      const d = (e as CustomEvent<{ i: number; t: number }>).detail;
      latest = { i: d.i, t: d.t };
      measure();
      chapter(d.i, d.t);
    } catch {}
  });

  const end = () => {
    if (done || !viewed) return;
    done = true;
    measure();
    if (inView) { acc += performance.now() - since; since = performance.now(); }
    track('story_engagement', { seconds_in_story: Math.round(acc / 1000), max_chapter_index: maxIdx + 1, max_chapter_name: CHAPTER_NAMES[maxIdx] ?? '', completed, mode }, true);
  };
  let pend = false;
  const sched = () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; try { measure(); } catch {} }); } };
  addEventListener('scroll', sched, { passive: true });
  addEventListener('resize', sched);
  document.addEventListener('visibilitychange', () => { if (document.hidden) end(); else sched(); });
  addEventListener('pagehide', end);
  sched();
}

document.addEventListener('click', (e) => { try { onClick(e); } catch {} });

// ---- the video ----
// The player runs on youtube-nocookie.com. With enablejsapi=1 it answers postMessage, so we listen without loading YouTube's API script.
// Real view and retention numbers are in YouTube Studio; these two events only show what happened on this page.
try {
  const frame = document.querySelector<HTMLIFrameElement>('#video iframe');
  if (frame) {
    let played = false, ended = false;
    const state = (s: unknown) => {
      if (s === 1 && !played) { played = true; track('video_play', { video: VIDEO.id, place: 'video' }); }
      else if (s === 0 && !ended) { ended = true; track('video_complete', { video: VIDEO.id, place: 'video' }); }
    };
    frame.addEventListener('load', () => {
      try { frame.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'vnoc', channel: 'widget' }), 'https://www.youtube-nocookie.com'); } catch {}
    });
    addEventListener('message', (e) => {
      try {
        if (e.source !== frame.contentWindow || e.origin !== 'https://www.youtube-nocookie.com') return;
        const d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (d?.event === 'onStateChange') state(d.info);
        else if (d?.event === 'infoDelivery' && d.info && typeof d.info === 'object') state(d.info.playerState);
      } catch {}
    });
  }
} catch {}

// ?accent=… in the URL (applied before first paint by layouts/Base.astro)
try {
  const a = new URLSearchParams(location.search).get('accent');
  if (a && /^(fern|sage|phosphor|current)$/.test(a)) track('accent_changed', { accent: a, via: 'url' });
} catch {}
