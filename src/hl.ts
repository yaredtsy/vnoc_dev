// Headline with the word-by-word reveal. Parts: [text, accent?]. Plain strings; no user input.
export const hl = (parts: [string, boolean?][], extra = '') => {
  let i = 0;
  return parts
    .map(([t, a]) => {
      const words = t.split(' ').map((w) => `<span class="w"><i style="--i:${i++}">${w}</i></span>`).join(' ');
      return a ? `<span class="ac ${extra}">${words}</span>` : words;
    })
    .join(' ');
};
