// splitLong: splits a card text over 80 words into parts for reading, keeping every word in order
// (parts.join(" ") === text). Shared by the deep card (DeepCard.jsx) and the nutrient page (NutrientPage.jsx), and tested by
// scripts/nutrients/test-split-long.mjs. Pure: no imports, no React.
// READ = the limits used on the page: 72, not 80, because the page gate also counts citation numbers and labels.
export const READ = { keep: 60, max: 72 };

// Splits a text over `max` words into parts for reading: a first part of at most `keep` words (or one whole first
// sentence, if that alone is longer, up to `max`), then parts of at most `max` words. Cuts only at a single space, so
// parts.join(" ") === text: no word is changed, dropped or moved. Cut order: sentence ends (., ? or ! then a space and a
// capital, digit, quote or bracket; never after "e.g.", "i.e.", "U.S.", "et al." and the like; decimals have no space so
// are never cut); inside a sentence over the limit, the " -> " (or " → ") nearest its middle, then "; ", then ", ",
// then the space nearest the middle. Never inside a [[term|card]] link.
export function splitLong(text, { keep = 60, max = 80 } = {}) {
  if (typeof text !== "string") return [text];
  const wc = (s) => (s.match(/\S+/g) || []).length;
  if (wc(text) <= max) return [text];
  const inLink = (s, i) => s.lastIndexOf("[[", i) > s.lastIndexOf("]]", i);
  const ABBR = /^\(?(?:e\.g|i\.e|cf|vs|al|approx|etc|ca|Fig|fig|figs|No|Dr|St|Ref|refs?|viz|resp)\.$/;
  const cut = (s, at) => { const out = []; let from = 0; for (const i of at) { out.push(s.slice(from, i)); from = i + 1; } out.push(s.slice(from)); return out; };
  // 1. sentences
  const ends = [];
  for (const m of text.matchAll(/[.?!]["'”’)\]]* (?=[A-Z0-9"'“‘(\[])/g)) {
    const sp = m.index + m[0].length - 1;
    const tok = text.slice(text.lastIndexOf(" ", m.index) + 1, m.index + 1);
    if (ABBR.test(tok) || /^\(?(?:[A-Za-z]\.){2,}$/.test(tok) || inLink(text, sp)) continue;
    ends.push(sp);
  }
  // 2. a sentence over the limit: halve it at the best cut nearest its middle, again until it fits
  const halve = (s, limit) => {
    if (wc(s) <= limit) return [s];
    const mid = wc(s) / 2;
    for (const re of [/ (?:->|→) /g, /; /g, /, /g, / /g]) {
      const at = [...s.matchAll(re)].map((m) => m.index + m[0].length - 1).filter((i) => i > 0 && i < s.length - 1 && !inLink(s, i));
      if (!at.length) continue;
      const i = at.reduce((b, x) => (Math.abs(wc(s.slice(0, x)) - mid) < Math.abs(wc(s.slice(0, b)) - mid) ? x : b));
      if (!wc(s.slice(0, i)) || !wc(s.slice(i + 1))) continue;
      return [...halve(s.slice(0, i), limit), ...halve(s.slice(i + 1), limit)];
    }
    return [s];
  };
  const units = cut(text, ends).flatMap((s) => halve(s, max));
  // 3. pack whole units into parts
  const parts = [];
  let cur = [], n = 0, limit = keep;
  for (const u of units) {
    const k = wc(u);
    if (cur.length && n + k > limit) { parts.push(cur.join(" ")); cur = []; n = 0; limit = max; }
    cur.push(u); n += k;
  }
  if (cur.length) parts.push(cur.join(" "));
  return parts;
}
