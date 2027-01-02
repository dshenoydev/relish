// Dish names in article text -> the recipe in src/articles/go/data/recipes.json that they name. Pure: no imports, so the
// article page and node tests (scripts/articles/test-dishes.mjs) share it.
// Where the names come from (nothing is typed here): each recipe's own `name`, every `aka`, and the name's head, the
// words before " with ", ": " or " (" ("Palak paneer with rotis" -> "palak paneer"). A head is dropped when it is one of
// that recipe's own ingredients ("Brown rice with miso soup…" -> "brown rice" is an ingredient, not the dish), when it
// is shorter than four letters, or when two recipes share it (no guessing which one was meant). A name that is also a
// glossary word (`exclude`: the glossary's forms) is left to the glossary, whose underline already opens those words.
// Matching: case-insensitive, whole words, longest phrase first, the first mention of a recipe per section only, never
// inside a [link](…), a [[term|…]] marker or a range the caller blocks (a name the private recipe bank already links).

const lower = (s) => String(s || "").normalize("NFKC").toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const headOf = (name) => String(name).split(/ with |: | \(/)[0];

const loose = (s) => lower(s).replace(/[\s\-\u2010-\u2015]+/g, " ");
// "Two boiled eggs" -> "boiled eggs": a leading count word is not part of the dish's name ("A bowl of dahi" stays whole)
const bare = (name) => String(name).replace(/^(?:a|an|one|two|three|four|five|\d+)\s+/i, "");
/** recipes.json's `recipes` (+ glossary forms to leave alone) -> { keys: [{ phrase, id }] longest first, byId, re, idOf } */
export function buildDishIndex(recipes = [], { exclude = [] } = {}) {
  const gloss = new Set([...exclude].map(loose));
  const owners = new Map(); // phrase -> Set of recipe ids
  const add = (phrase, id) => {
    const p = lower(phrase);
    if (p.replace(/[^\p{L}]/gu, "").length < 4) return;
    if (!owners.has(p)) owners.set(p, new Set());
    owners.get(p).add(id);
  };
  const byId = new Map();
  for (const r of recipes) {
    if (!r?.id || !r.name || !r.ing?.length || !r.steps?.length) continue; // a card needs something to cook from
    byId.set(r.id, r);
    add(r.name, r.id);
    if (bare(r.name) !== r.name) add(bare(r.name), r.id);
    for (const a of r.aka || []) add(a, r.id);
    const head = lower(headOf(r.name));
    const isIngredient = (r.ing || []).some(([n]) => lower(n) === head || lower(n).startsWith(`${head},`) || lower(n).startsWith(`${head} (`));
    if (head !== lower(r.name) && !isIngredient) add(head, r.id);
  }
  const keys = [...owners].filter(([p, ids]) => ids.size === 1 && !gloss.has(loose(p))).map(([phrase, ids]) => ({ phrase, id: [...ids][0] }))
    .sort((a, b) => b.phrase.length - a.phrase.length);
  const re = keys.length ? new RegExp(`(?<![\\p{L}\\p{N}'’-])(?:${keys.map((k) => esc(k.phrase).replace(/'/g, "['’]").replace(/ /g, "\\s+")).join("|")})(?![\\p{L}\\p{N}-])`, "giu") : null;
  const idOf = new Map(keys.map((k) => [k.phrase, k.id]));
  return { keys, byId, re, idOf };
}

// ranges a dish name must not start inside: markdown links and [[term|shown]] markers
const MARKERS = /\[\[[^\]]*\]\]|\[[^\]]*\]\([^)]*\)|<[^>]*>/g;
const inside = (ranges, s, e) => ranges.some(([a, b]) => s < b && e > a);

/**
 * findDishes("Rajma chawal tonight", index, { first, where, blocked }) -> [{ start, end, text, id }]
 *   first: Map recipe id -> the place of its first mention in this section (filled as text is read; pass the same Map for
 *          every piece of one section). A later mention of the same recipe is skipped; the same place read again (a
 *          re-render) still links.
 *   where: a name for this piece of text (stable across renders), used with the offset as the place.
 *   blocked: [[start, end]] the caller already links (the recipe bank, a glossary term with the same words).
 */
export function findDishes(text, index, { first = new Map(), where = "", blocked = [] } = {}) {
  if (typeof text !== "string" || !text || !index?.re) return [];
  const no = [...blocked];
  for (const m of text.matchAll(MARKERS)) no.push([m.index, m.index + m[0].length]);
  const out = [];
  index.re.lastIndex = 0;
  for (const m of text.matchAll(index.re)) {
    const start = m.index, end = start + m[0].length;
    if (inside(no, start, end)) continue;
    const id = index.idOf.get(lower(m[0]));
    if (!id) continue;
    const place = `${where}@${start}`;
    if (!first.has(id)) first.set(id, place);
    if (first.get(id) !== place) continue;
    out.push({ start, end, text: m[0], id });
  }
  return out;
}

/** Split text into plain strings and dish hits, in order: ["a ", { id, text }, " b"]. */
export function splitDishes(text, hits) {
  if (!hits.length) return [text];
  const out = [];
  let at = 0;
  for (const h of hits) {
    if (h.start > at) out.push(text.slice(at, h.start));
    out.push({ id: h.id, text: h.text });
    at = h.end;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

export const DISH_PREFIX = "dish-";
export const dishWinId = (id) => `${DISH_PREFIX}${id}`;
export const isDishWin = (w) => typeof w === "string" && w.startsWith(DISH_PREFIX) && /^[a-z0-9-]+$/.test(w);
export const dishOfWin = (w) => (isDishWin(w) ? w.slice(DISH_PREFIX.length) : null);
