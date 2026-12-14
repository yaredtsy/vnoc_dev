// pi's page for the docs panel (04 §7), as the shadow root's contents: its own <style> and <main>, without its <script> (the stepper never runs:
// in the animation the scroll is the player, in the static scene the page stays as it was written, which is the finished picture, at = 16).
// V-NOC's webview sets the theme variables on the page; here the shadow host does, with the replica's Dark Modern values. The page is written for a
// webview as wide as the panel (360 – 380 px), so its narrow-screen rule is applied as it is.
export function docShadow(html: string, animated: boolean): string {
  const pageCss = html.match(/<style>([\s\S]*?)<\/style>/)![1];
  const pageMain = html.match(/<main>[\s\S]*<\/main>/)![0].replace('<details>', '<details open>');
  const shadowCss = pageCss
    .slice(pageCss.indexOf('* { box-sizing'))
    .replace(/@media \(max-width: 480px\) \{ body \{([^}]*)\} h1 \{([^}]*)\} \}/, '.pg {$1} h1 {$2}')
    .replace(/(^|\n)body \{/, '$1.pg {');
  const hostCss = `:host { display: block; font-size: 16px;
  --vnoc-bg: #1f1f1f; --vnoc-fg: #cccccc; --vnoc-muted: #9d9d9d; --vnoc-border: #2b2b2b; --vnoc-accent: #4daafc; --vnoc-warn: #cca700;
  --vnoc-font: var(--r-ui); --vnoc-mono: var(--r-mono); --vnoc-pixel: var(--r-mono); color-scheme: dark; }
.diagram .bar { transform-box: fill-box; transform-origin: 0 50%; vector-effect: non-scaling-stroke; }`;
  const animCss = `
details.first-open > :not(summary) { clip-path: inset(0 0 100% 0); }
.stepper .status { visibility: hidden; } /* the panel's own status line (over the page, always in view) says it */`;
  const staticCss = `
figure.diagram { scroll-snap-align: start; scroll-margin-top: 8px; } /* the scroller starts below the panel's 68 px status line; 8 px of room (as the animation's scroll to the figure) */`;
  return `<style>${hostCss}${animated ? animCss : staticCss}${shadowCss}</style><div class="pg">${pageMain.replace('<details open>', animated ? '<details open class="first-open">' : '<details open>')}</div>`;
}
