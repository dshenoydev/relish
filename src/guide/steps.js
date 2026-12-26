// Which steps a route has. One guide, many lists: articles and nutrients are generated (scripts/guide/*), the other
// pages are written by hand in steps/pages/<key>.json. Every list is lazy, so a page loads only its own.
// A step: { id, chunk: selector of the block in focus, key: selector of the sentence's element, say?: the words (a string,
// or one per reading voice), open?: selector of a closed <details> to open, read?: fold read-key to turn green,
// safe?: never dimmed (helplines), tool?: a tool or game ("try it" ends the walk so the sprite steps aside) }.
// A list: { page, quiet?: no celebration, no jokes, no points, stops: [step...] }.
import { stepsKey } from "./steps-key.js";
export { stepsKey };

const ARTICLES = import.meta.glob("./steps/articles/*.json", { import: "default" });
const NUTRIENTS = import.meta.glob("./steps/nutrients/*.json", { import: "default" });
const PAGES = import.meta.glob("./steps/pages/*.json", { import: "default" });

export async function loadSteps(pathname) {
  const [dir, name] = stepsKey(pathname);
  const table = dir === "articles" ? ARTICLES : dir === "nutrients" ? NUTRIENTS : PAGES;
  const load = table[`./steps/${dir}/${name}.json`];
  if (!load) return null;
  try { return await load(); } catch { return null; }
}
