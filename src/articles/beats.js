// A step's "beats" are the pieces of its text that appear one scroll at a time (docs/articles-reading.md).
// Writers may set `beats` explicitly (they must join back to `text`); otherwise we split at sentence ends,
// folding fragments under four words into the beat before so "Good." never stands alone.
const SENTENCE = /(?<=[.!?]["'’”)]?)\s+(?=["'‘“(]?[A-Z0-9])/;
const wc = (s) => s.trim().split(/\s+/).filter(Boolean).length;

export function beatsOf(step) {
  if (Array.isArray(step?.beats) && step.beats.length) return step.beats;
  const parts = String(step?.text || "").split(SENTENCE).filter(Boolean);
  const out = [];
  for (const p of parts) {
    if (out.length && (wc(p) < 4 || wc(out[out.length - 1]) < 4)) out[out.length - 1] += ` ${p}`;
    else out.push(p);
  }
  return out.length ? out : [String(step?.text || "")];
}

/** Split one beat around the step's `mark` (the skim phrase), if the beat contains it. */
export function markParts(beat, mark) {
  if (!mark) return null;
  const at = beat.indexOf(mark);
  return at < 0 ? null : [beat.slice(0, at), mark, beat.slice(at + mark.length)];
}
