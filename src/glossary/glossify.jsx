// glossify(text, { seen, key, budget }) -> React nodes with glossary terms wrapped in <Term>.
//  - first occurrence of each term per page: `seen` is a Map(termId -> owner key) shared through <GlossaryScope>;
//    a term belongs to the first text (by `key`) that claimed it, so re-renders and StrictMode stay stable
//  - longest match first, Unicode word boundaries, all-caps forms (WHO, LDL) match only in capitals
//  - density cap: about one term per 25 words (`budget` = { left } can be shared across pieces of one block)
// Only plain strings go in, so links and <mark> highlights are never touched (callers glossify around them).
import { createContext, useCallback, useContext, useRef } from "react";
import { SOURCE, FLAGS, entryFor } from "./data.js";
import Term from "./Term.jsx";

const RE = new RegExp(SOURCE, FLAGS);
const words = (s) => (String(s).match(/\S+/g) || []).length;
/** How many terms a block of text may carry (~1 per 25 words, at least 1). */
export const capFor = (text) => Math.max(1, Math.round(words(text) / 25));

export function glossify(text, { seen, key = "", budget } = {}) {
  if (typeof text !== "string" || !text) return text;
  const b = budget || { left: capFor(text) };
  if (b.left <= 0) return text;
  const local = new Set();
  const out = [];
  let last = 0;
  RE.lastIndex = 0;
  for (let m; (m = RE.exec(text)) && b.left > 0;) {
    const e = entryFor(m[0]);
    if (!e || local.has(e.id)) continue;
    if (seen) {
      const owner = seen.get(e.id);
      if (owner !== undefined && owner !== key) continue;
      seen.set(e.id, key);
    }
    local.add(e.id);
    b.left -= 1;
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<Term key={`${e.id}-${m.index}`} id={e.id}>{m[0]}</Term>);
    last = m.index + m[0].length;
  }
  if (!out.length) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const Scope = createContext(null);

/** Wrap a page so "first occurrence" is counted across all its components. Change `resetKey` when the text changes. */
export function GlossaryScope({ resetKey = "", children }) {
  const ref = useRef(null);
  if (!ref.current || ref.current.key !== resetKey) ref.current = { key: resetKey, seen: new Map() };
  return <Scope.Provider value={ref.current.seen}>{children}</Scope.Provider>;
}

/** gloss(text, key, budget) bound to the nearest scope; returns the text untouched outside a scope. */
export function useGlossify() {
  const seen = useContext(Scope);
  return useCallback((text, key, budget) => (seen ? glossify(text, { seen, key, budget }) : text), [seen]);
}

/** <Glossed text="…" k="unique-key" /> for places that can't call the hook themselves. */
export function Glossed({ text, k }) {
  return useGlossify()(text, k);
}
