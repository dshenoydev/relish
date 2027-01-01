// Share card for one insight in the basket (Amit, 22 Dec 2026, C164). Text only: the insight exactly as stored, its
// source if the insight carries one, where it came from (page title + full link) and "From Relish". Nothing is added
// that the insight does not hold: no numbers, no praise. Pure functions, no imports, so node can test them
// (scripts/insights/test-share.mjs).

// The production origin, the same default the pre-renderer writes into canonical links (scripts/seo/prerender.mjs).
// Not location.origin: a link copied on a preview or localhost would break for whoever receives it.
export const SITE = "https://relish.org.uk";

/** Site path of the page an insight came from (same routes as the basket's "Read it again" link). */
export function insightPath(x) {
  if (x.kind === "term") return `/glossary#${x.ref}`;
  const [slug, hash] = String(x.ref).split("#");
  return `/articles/${slug}${hash ? `#${hash}` : ""}`;
}

/** The article slug an insight belongs to, or null for glossary words. */
export const insightSlug = (x) => (x.kind === "term" ? null : String(x.ref).split("#")[0]);

/** A source or citation the insight carries, as one line; "" when it has none. */
export function insightSource(x) {
  const s = x.source ?? x.citation ?? x.cite;
  if (!s) return "";
  if (typeof s === "string") return s;
  return [s.title || s.label, s.url || (s.doi ? `https://doi.org/${s.doi}` : "")].filter(Boolean).join(" ");
}

/**
 * pageTitle: the article or page title (the basket looks it up). Returns
 *   { title, text, url, full }  text = for navigator.share next to url; full = text + url, for copying.
 */
export function shareParts(x, pageTitle) {
  const insight = x.text || x.title;
  const src = insightSource(x);
  const url = SITE + insightPath(x);
  const from = pageTitle && pageTitle !== insight ? `From Relish: ${pageTitle}` : "From Relish";
  const text = [insight, "", ...(src ? [`Source: ${src}`] : []), from].join("\n");
  return { title: pageTitle || insight, text, url, full: `${text}\n${url}` };
}
