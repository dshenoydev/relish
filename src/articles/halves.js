// A long paragraph (over `most` words) is shown as two, cut at the sentence end nearest its middle. No word is added or dropped.
export function halves(text, most = 70) {
  const s = String(text || "");
  const count = (t) => t.split(/\s+/).filter(Boolean).length;
  if (count(s) <= most) return [s];
  const ends = [...s.matchAll(/[.!?]['")\u2019\u201d]?\s+(?=[A-Z0-9"'\u2018\u201c])/g)].map((m) => m.index + m[0].length);
  if (!ends.length) return [s];
  const cut = ends.reduce((a, b) => (Math.abs(b - s.length / 2) < Math.abs(a - s.length / 2) ? b : a));
  return [s.slice(0, cut).trim(), s.slice(cut).trim()];
}
