// Glossary data + the one precompiled matcher used by glossify (src/content/glossary.json; checked by
// scripts/glossary/check-glossary.mjs). Plain JS, no JSX, so Term.jsx and glossify.jsx can both import it.
import data from "../content/glossary.json";
import science from "./science.json"; // built by scripts/glossary/build-science.mjs

export const ENTRIES = [...data.entries.map((e) => (science.extra[e.id] ? { ...e, aliases: [...(e.aliases || []), ...science.extra[e.id]] } : e)), ...science.entries];
export const BY_ID = new Map(ENTRIES.map((e) => [e.id, e]));

export const KINDS = [
  { id: "nutrient", label: "Nutrient", icon: "leaf" },
  { id: "body", label: "Body", icon: "heart" },
  { id: "food", label: "Food", icon: "bowl" },
  { id: "evidence", label: "Evidence", icon: "search" },
  { id: "habit", label: "Habit", icon: "clock" },
  { id: "culture", label: "Culture", icon: "globe" },
];
export const KIND = Object.fromEntries(KINDS.map((k) => [k.id, k]));

// An all-caps letters-only form (WHO, LDL, CBT-I) only matches in capitals, so "who" stays a plain word.
// Forms with digits (A1C, B12, GLP-1) can't collide with English words, so they match in any case.
const isAcronym = (s) => /^[A-Z-]+$/.test(s) && (s.match(/[A-Z]/g) || []).length >= 2;

/** lowercased form -> { id, exact: Set of allowed spellings, or null for any case } */
export const FORMS = new Map();
for (const e of ENTRIES) {
  for (const f of [e.term, ...(e.aliases || [])]) {
    const k = f.toLowerCase();
    const cur = FORMS.get(k);
    if (cur && cur.id !== e.id) continue; // first entry wins; the checker reports clashes
    const next = cur || { id: e.id, exact: new Set() };
    if (next.exact) { if (isAcronym(f)) next.exact.add(f); else next.exact = null; }
    FORMS.set(k, next);
  }
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const ALTS = [...FORMS.keys()].sort((a, b) => b.length - a.length).map(esc).join("|");
// Word boundaries that understand Unicode and hyphenated compounds: no letter/digit/hyphen just before,
// no letter/digit just after (so "iron-rich" still finds "iron", but "non-haem" doesn't find "haem").
export const SOURCE = `(?<![\\p{L}\\p{N}_-])(?:${ALTS})(?![\\p{L}\\p{N}_])`;
export const FLAGS = "giu";

/** The entry a matched string stands for, or null when the case rule rejects it. */
export function entryFor(match) {
  const f = FORMS.get(match.toLowerCase());
  if (!f || (f.exact && !f.exact.has(match))) return null;
  return BY_ID.get(f.id) || null;
}
