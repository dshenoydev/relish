// Finds the tailored variant blocks for one article. Each file in this folder is named by article slug
// and holds { blocks: { "<json path>": { default, variants } } }. A page with no file gets no tailoring.
const modules = import.meta.glob("./*.json", { eager: true, import: "default" });

export function getVariantBlock(slug, path) {
  const file = modules[`./${slug}.json`];
  return file?.blocks?.[path] ?? null;
}
