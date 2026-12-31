// Long record text, cut into short paragraphs at sentence ends. Every word is kept, in order; only the breaks are ours.
// A full stop inside a number ("5.80") or after "et al." is not a sentence end.
const END = /(?<=[.!?]["')\]]*)(?<!\b(?:al|vs|e\.g|i\.e|cf|Dr|St|No|Fig|approx|[A-Z])\.)\s+(?=["'(\[]?[A-Z0-9])/;
const count = (t) => t.split(/\s+/).filter(Boolean).length;

// One sentence longer than any paragraph should be: broken after the comma or bracket nearest its middle.
const halve = (s) => {
  if (count(s) <= 70) return [s];
  const at = [...s.matchAll(/[,)]\s+(?=\S)/g)].map((m) => m.index + 1), mid = s.length / 2;
  if (!at.length) return [s];
  const k = at.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a));
  return [...halve(s.slice(0, k)), ...halve(s.slice(k).trim())];
};

export function paragraphs(text, most = 45) {
  const out = [];
  let cur = "";
  for (const x of String(text || "").trim().split(END).flatMap((s) => (count(s) > 50 ? s.split(/(?<=;)\s+/).flatMap(halve) : [s]))) {
    if (cur && count(cur) + count(x) > most) { out.push(cur); cur = ""; }
    cur += (cur ? " " : "") + x;
  }
  if (cur) out.push(cur);
  return out;
}

// Paragraphs in helpings of about `size` words. A last helping too short to be worth a tap joins the one before it.
export function helpings(p, size = 110, least = 30) {
  const out = [[]];
  for (const t of p) {
    const cur = out[out.length - 1];
    if (cur.length && count(cur.join(" ")) + count(t) > size) out.push([t]); else cur.push(t);
  }
  if (out.length > 1 && count(out[out.length - 1].join(" ")) < least) { const last = out.pop(); out[out.length - 1].push(...last); }
  return out;
}

// Long text shows its first helping; each "Read on" opens the next. `whole` keeps all of it in view (cautions).
// Citations (children) stay with the first helping, so they are never folded away.
export default function Prose({ text, most, size, whole = false, children }) {
  const p = paragraphs(text, most), parts = whole ? [p] : helpings(p, size);
  const draw = (k) => (
    <>
      {parts[k].map((t, i) => <p key={i}>{t}{k === 0 && i === parts[k].length - 1 && children ? <> {children}</> : null}</p>)}
      {parts[k + 1] && <details className="my-on"><summary>Read on</summary>{draw(k + 1)}</details>}
    </>
  );
  return draw(0);
}

// A closed fold's preview: what fits beside its title in 18 words. The full text is always inside the fold.
export const peek = (title, text) => {
  const w = String(text || "").split(/\s+/), room = 17 - count(title);
  if (room < 3) return undefined; // the title fills the row; the text is inside
  return w.length > room ? w.slice(0, room).join(" ").replace(/[,;:(]$/, "") + "…" : text;
};
