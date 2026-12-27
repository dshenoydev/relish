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

// Senses (entries[].senses, from scripts/glossary-terms/senses/*.tsv): a single-word form can be limited to
// "written" (only in the card's own capitals: US, HIS, PUT), ["rep", "reps"] (only when one of these words is in the
// same paragraph) or "never". A form with no sense always opens.
const singulars = (w) => (w.length < 3 || !w.endsWith("s") ? []
  : [w.slice(0, -1), ...(w.endsWith("es") ? [w.slice(0, -2)] : []), ...(w.endsWith("ies") ? [`${w.slice(0, -3)}y`] : [])]);
export const senseOf = (senses, word) => {
  if (!senses) return undefined;
  for (const w of [word, ...singulars(word)]) if (Object.hasOwn(senses, w)) return senses[w];
  return undefined;
};

export function buildMatcher(entries, quiet = { phrases: [], words: [] }) {
  const sensesById = new Map(entries.filter((e) => e.senses).map((e) => [e.id, Object.fromEntries(Object.entries(e.senses).map(([w, r]) => [norm(w), r]))]));
  const forms = new Map(); // normalised words -> [candidate]
  const longest = new Map(); // first normalised word -> most words any form starting with it has
  const off = new Set(quiet.words.map((w) => w.toLowerCase()));
  const add = (form, id) => {
    const t = tokens(String(form));
    if (!t.length || String(form).length < 2 || (id && off.has(String(form).toLowerCase()))) return;
    const keys = t.map((x) => norm(x.raw)), key = keys.join(" ");
    const c = {
      id, form: String(form), raw: t.map((x) => x.raw).join(" "), exact: id ? caseBound(String(form)) : false,
      seps: t.slice(1).map((x, i) => form.slice(t[i].end, x.at)),
      pre: form.slice(0, t[0].at), post: form.slice(t[t.length - 1].end),
    };
    const list = forms.get(key);
    if (!list) forms.set(key, [c]); else list.push(c);
    longest.set(keys[0], Math.max(longest.get(keys[0]) || 0, t.length));
  };
  for (const p of quiet.phrases) add(p, null);
  for (const e of entries) for (const f of e.forms) add(f, e.id);

  const nearRe = new Map(); // "a|b" -> RegExp
  const escape = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const near = (words, context) => {
    const k = words.join("|");
    let re = nearRe.get(k);
    if (!re) nearRe.set(k, (re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${words.map(escape).join("|")})(?![\\p{L}\\p{N}])`, "iu")));
    return re.test(context);
  };
  const capitals = (w) => (w.match(/\p{Lu}/gu) || []).length;
  const acronyms = new Set(entries.flatMap((e) => e.forms.filter((f) => capitals(f) >= 2).map((f) => `${e.id} ${norm(f)}`)));
  // a "single word" is anything written without a space: "n-3", "low-energy" and "µmol" included
  const allowed = (c, text, run, context) => {
    if (!c.id) return true;
    const said = text.slice(run[0].at - c.pre.length, run[run.length - 1].end + c.post.length);
    if (/\s/.test(said)) return true;
    const rule = senseOf(sensesById.get(c.id), norm(said));
    if (!rule) return true;
    if (rule === "never") return false;
    // as written: the card's own capitals. Where the card has an acronym (PUT, SHE), "Put" and "she" do not count.
    if (rule === "written") return (said === c.form || said === `${c.form}s`) && /\p{Lu}/u.test(c.form) && (capitals(said) >= 2 || !acronyms.has(`${c.id} ${norm(said)}`));
    // the word itself never counts as its own context
    return near(rule, context.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escape(said)}(?![\\p{L}\\p{N}])`, "giu"), " "));
  };

  const pick = (text, run, key, plural, context) => {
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
      if (!allowed(c, text, run, context)) continue;
      return c;
    }
    return null;
  };

  /** [{ start, end, id }] in text order, never overlapping. context = the paragraph the text sits in. */
  return function find(text, context = text) {
    const t = tokens(text), out = [];
    for (let i = 0; i < t.length;) {
      const max = Math.min(longest.get(norm(t[i].raw)) || 1, t.length - i);
      let hit = null, used = 1;
      for (let n = max; n >= 1 && !hit; n--) {
        const run = t.slice(i, i + n), keys = run.map((x) => norm(x.raw));
        hit = pick(text, run, keys.join(" "), false, context);
        for (const s of hit ? [] : singulars(keys[n - 1])) {
          hit = pick(text, run, [...keys.slice(0, -1), s].join(" "), true, context);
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
