// The one term matcher. Built from [{ id, forms, kind }] (public/terms/index.json) plus quiet.json (phrases that
// never open). Longest form first; space/hyphen variants; plurals; Greek letters = their names; all-caps and one- or
// two-letter symbols match only as written. No DOM here, so node scripts can import it.
const GREEK = { α: "alpha", β: "beta", γ: "gamma", δ: "delta", ε: "epsilon", κ: "kappa", λ: "lambda", μ: "mu", ω: "omega" };
const WORD = /[\p{L}\p{N}]+/gu;
const LOOSE = /^[\s\u00a0\-\u2010-\u2015]{1,3}$/; // any space or dash run counts as the same separator
const NEGATES = /(?:^|[^\p{L}\p{N}])(?:non|anti|un)[\-\u2010\u2011]$/iu; // "non-haem" is not "haem"
const EVERYDAY = new Set(["as", "at", "be", "he", "in", "is", "it", "no", "so", "am", "i", "a"]); // capitalised, never a symbol

const norm = (w) => w.normalize("NFKC").toLowerCase().replace(/[αβγδεκλμω]/g, (c) => GREEK[c]);
const tokens = (s) => {
  const out = [];
  WORD.lastIndex = 0;
  for (let m; (m = WORD.exec(s));) out.push({ raw: m[0], at: m.index, end: m.index + m[0].length });
  return out;
};
// a single word with two or more capitals (SAMe, ApoB, CoA) is a symbol too: "same" must not open SAMe
const caseBound = (f) => (!/\s/.test(f) && (f.match(/\p{Lu}/gu) || []).length >= 2) || (/^[^\p{Ll}\d]+$/u.test(f) && (f.match(/\p{Lu}/gu) || []).length >= 2) || (f.length <= 2 && /\p{Lu}/u.test(f));

export function buildMatcher(entries, quiet = { phrases: [], words: [] }) {
  const forms = new Map(); // normalised words -> [candidate]
  const longest = new Map(); // first normalised word -> most words any form starting with it has
  const off = new Set(quiet.words.map((w) => w.toLowerCase()));
  const add = (form, id) => {
    const t = tokens(String(form));
    if (!t.length || String(form).length < 2 || (id && off.has(String(form).toLowerCase()))) return;
    const keys = t.map((x) => norm(x.raw)), key = keys.join(" ");
    const c = {
      id, raw: t.map((x) => x.raw).join(" "), exact: id ? caseBound(String(form)) : false,
      seps: t.slice(1).map((x, i) => form.slice(t[i].end, x.at)),
      pre: form.slice(0, t[0].at), post: form.slice(t[t.length - 1].end),
    };
    const list = forms.get(key);
    if (!list) forms.set(key, [c]); else list.push(c);
    longest.set(keys[0], Math.max(longest.get(keys[0]) || 0, t.length));
  };
  for (const p of quiet.phrases) add(p, null);
  for (const e of entries) for (const f of e.forms) add(f, e.id);

  const pick = (text, run, key, plural) => {
    for (const c of forms.get(key) || []) {
      const n = run.length;
      if (c.seps.some((s, i) => { const gap = text.slice(run[i].end, run[i + 1].at); return gap !== s && !(LOOSE.test(gap) && LOOSE.test(s)); })) continue;
      if (c.pre && text.slice(run[0].at - c.pre.length, run[0].at) !== c.pre) continue;
      if (c.post && text.slice(run[n - 1].end, run[n - 1].end + c.post.length) !== c.post) continue;
      if (c.exact) {
        const said = run.map((t) => t.raw).join(" ");
        if (said !== c.raw && !(plural && said === `${c.raw}s`)) continue;
        if (EVERYDAY.has(said.toLowerCase())) continue;
      }
      return c;
    }
    return null;
  };

  const singulars = (w) => (w.length < 3 || !w.endsWith("s") ? []
    : [w.slice(0, -1), ...(w.endsWith("es") ? [w.slice(0, -2)] : []), ...(w.endsWith("ies") ? [`${w.slice(0, -3)}y`] : [])]);

  /** [{ start, end, id }] in text order, never overlapping. */
  return function find(text) {
    const t = tokens(text), out = [];
    for (let i = 0; i < t.length;) {
      const max = Math.min(longest.get(norm(t[i].raw)) || 1, t.length - i);
      let hit = null, used = 1;
      for (let n = max; n >= 1 && !hit; n--) {
        const run = t.slice(i, i + n), keys = run.map((x) => norm(x.raw));
        hit = pick(text, run, keys.join(" "), false);
        for (const s of hit ? [] : singulars(keys[n - 1])) {
          hit = pick(text, run, [...keys.slice(0, -1), s].join(" "), true);
          if (hit) break;
        }
        if (hit) used = n;
      }
      if (hit?.id) {
        const start = t[i].at - hit.pre.length, end = t[i + used - 1].end + hit.post.length;
        if (!NEGATES.test(text.slice(Math.max(0, start - 6), start)) && (!out.length || start >= out[out.length - 1].end)) out.push({ start, end, id: hit.id });
      }
      i += used;
    }
    return out;
  };
}
