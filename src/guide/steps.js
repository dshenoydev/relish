// Which steps a route has. One guide, many lists: articles and nutrients are generated (scripts/guide/*), the other
// pages are written by hand in steps/pages/<key>.json. Every list is lazy, so a page loads only its own.
// A step: { id, chunk: selector of the block in focus, key: selector of the sentence's element, say?: the words (a string,
// or one per reading voice), open?: selector of a closed <details> to open, read?: fold read-key to turn green,
// safe?: never dimmed (helplines), tool?: a tool or game ("try it" ends the walk so the sprite steps aside) }.
// A list: { page, quiet?: no celebration, no jokes, no points, stops: [step...] }.
const ARTICLES = import.meta.glob("./steps/articles/*.json", { import: "default" });
const NUTRIENTS = import.meta.glob("./steps/nutrients/*.json", { import: "default" });
const PAGES = import.meta.glob("./steps/pages/*.json", { import: "default" });

/** The steps file for a path, or null. Exported for the coverage check (scripts/guide/check-routes.mjs mirrors it). */
export function stepsKey(pathname) {
  const p = (pathname || "/").replace(/\/+$/, "") || "/";
  let m;
  if ((m = p.match(/^\/articles\/([^/]+)$/))) return ["articles", m[1]];
  if ((m = p.match(/^\/nutrients\/([^/]+)$/))) return ["nutrients", m[1]];
  if (p === "/") return ["pages", "home"];
  // /plate/build -> plate-build, /play/thali-match -> play-game (one list for every game), /foods/egg -> food
  if ((m = p.match(/^\/play\/[^/]+$/))) return ["pages", "play-game"];
  if ((m = p.match(/^\/foods\/[^/]+$/))) return ["pages", "food"];
  if ((m = p.match(/^\/deep\/[^/]+$/))) return ["pages", "deep"];
  if ((m = p.match(/^\/for\/[^/]+$/))) return ["pages", "for"];
  if ((m = p.match(/^\/certified\/track\/[^/]+$/))) return ["pages", "certified-track"];
  if ((m = p.match(/^\/certified\/(?!compare$)[^/]+$/))) return ["pages", "certified-route"];
  return ["pages", p.slice(1).replace(/\//g, "-")];
}

export async function loadSteps(pathname) {
  const [dir, name] = stepsKey(pathname);
  const table = dir === "articles" ? ARTICLES : dir === "nutrients" ? NUTRIENTS : PAGES;
  const load = table[`./steps/${dir}/${name}.json`];
  if (!load) return null;
  try { return await load(); } catch { return null; }
}
