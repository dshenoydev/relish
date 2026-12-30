// Long record text, cut into short paragraphs at sentence ends. Every word is kept, in order; only the breaks are ours.
// A full stop inside a number ("5.80") or after "et al." is not a sentence end.
const END = /(?<=[.!?]["')\]]*)(?<!\b(?:al|vs|e\.g|i\.e|cf|Dr|St|No|Fig|approx|[A-Z])\.)\s+(?=["'(\[]?[A-Z0-9])/;
const count = (t) => t.split(/\s+/).filter(Boolean).length;

export function paragraphs(text, most = 45) {
  const out = [];
  let cur = "";
  for (const x of String(text || "").trim().split(END).flatMap((s) => (count(s) > 50 ? s.split(/(?<=;)\s+/) : [s]))) {
    if (cur && count(cur) + count(x) > most) { out.push(cur); cur = ""; }
    cur += (cur ? " " : "") + x;
  }
  if (cur) out.push(cur);
  return out;
}

export default function Prose({ text, most, children }) {
  const p = paragraphs(text, most);
  return p.map((t, i) => <p key={i}>{t}{i === p.length - 1 && children ? <> {children}</> : null}</p>);
}

// A closed fold's preview: what fits beside its title in 18 words. The full text is always inside the fold.
export const peek = (title, text) => {
  const w = String(text || "").split(/\s+/), room = Math.max(5, 17 - count(title));
  return w.length > room ? w.slice(0, room).join(" ").replace(/[,;:(]$/, "") + "…" : text;
};
