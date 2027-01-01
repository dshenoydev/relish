// "Unlearn it" shelf on /articles: the myth checks, picked by rule from catalog-lite.json (which has no tags, so
// the rule reads slug, kind and title). A myth check is a non-sensitive card that is either named `myth-…`, or a
// "mind" article whose title is a yes/no claim question ("Does coffee stunt a child's growth?").
// scripts/articles/test-unlearn.mjs checks this rule against the full catalog's `myths` tag, so a new article that
// fits the shape but is not a myth check (or a myth check the rule misses) fails the test.
const CLAIM_QUESTION = /^(Does|Do|Is|Are|Must|Will|Can)\b.*\?\s*$/;

export function isMythCheck(a) {
  if (!a || a.sensitive) return false;
  if (typeof a.slug === "string" && a.slug.startsWith("myth-")) return true;
  return a.kind === "mind" && CLAIM_QUESTION.test(a.title || "");
}

// the same myth told twice: the shelf keeps the first and drops the echo
const ECHO = new Set(["raw-honey-cures-cough"]); // repeats myth-honey-cough-children

// `myth-` cards lead (neutral everyday myths), then the yes/no question cards, each group in catalog order
export function unlearnShelf(catalog) {
  const all = (catalog || []).filter((a) => isMythCheck(a) && !ECHO.has(a.slug));
  return [...all.filter((a) => a.slug.startsWith("myth-")), ...all.filter((a) => !a.slug.startsWith("myth-"))];
}
