// Finds the tailored variant blocks for one article. Each file in this folder is named by article slug
// and holds { blocks: { "<json path>": { default, variants } } }. A page with no file gets no tailoring.
const modules = import.meta.glob("./*.json", { eager: true, import: "default" });

export function getVariantBlock(slug, path) {
  const file = modules[`./${slug}.json`];
  return file?.blocks?.[path] ?? null;
}

/** The situation ids an article has any variant for (across all its blocks). Used to order related doors. */
export function situationsFor(slug) {
  const f = modules[`./${slug}.json`];
  const out = new Set();
  for (const b of Object.values(f?.blocks || {})) for (const k of Object.keys(b.variants || {})) out.add(k);
  return out;
}
