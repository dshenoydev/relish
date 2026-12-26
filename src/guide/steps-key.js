// Which steps file a route uses. Pure (no imports), so scripts/guide/check-routes.mjs can run the same rule over every
// route in App.jsx. One list serves every game, every festival, every audience and every certified route, because the
// guide finds each stop's block by its heading text at run time (a stop whose block is not on the page is skipped).
export function stepsKey(pathname) {
  const p = (pathname || "/").replace(/\/+$/, "") || "/";
  let m;
  if ((m = p.match(/^\/articles\/([^/]+)$/))) return ["articles", m[1]];
  if ((m = p.match(/^\/nutrients\/([^/]+)$/))) return ["nutrients", m[1]];
  if (p === "/") return ["pages", "home"];
  if ((m = p.match(/^\/play\/[^/]+$/))) return ["pages", "play-game"];
  if ((m = p.match(/^\/foods\/[^/]+$/))) return ["pages", "food"];
  if ((m = p.match(/^\/deep\/[^/]+$/))) return ["pages", "deep"];
  if ((m = p.match(/^\/for\/[^/]+$/))) return ["pages", "for"];
  if ((m = p.match(/^\/festivities\/[^/]+$/))) return ["pages", "festivities"];
  if ((m = p.match(/^\/certified\/track\/[^/]+$/))) return ["pages", "certified-track"];
  if ((m = p.match(/^\/certified\/(?!compare$)[^/]+$/))) return ["pages", "certified-route"];
  return ["pages", p.slice(1).replace(/\//g, "-")];
}
