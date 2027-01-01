// Looks (asks A265 + A146): the reader's pick of loading screen and heading style, saved on this device only.
// Pure functions first (parse / serialize / effective) so scripts/looks/check-looks.mjs can test them in Node;
// the two small functions at the bottom touch localStorage and <html>.
//   localStorage "relish.looks.v1" = {"loading":"citrus|lettering|quiet","heads":"clean|scrapbook|pixel"}
// A missing field means "not picked": loading then follows the look (cozy -> citrus, real -> quiet), headings -> clean.
export const KEY = "relish.looks.v1";
export const LOADING = [["citrus", "Citrus"], ["lettering", "Lettering"], ["quiet", "Quiet"]];
export const HEADS = [["clean", "Clean"], ["scrapbook", "Scrapbook"], ["pixel", "Pixel"]];
const ok = (list, v) => list.some(([id]) => id === v);

// raw string (or null) from storage -> { loading?, heads? } with only known values kept
export function parse(raw) {
  let v;
  try { v = JSON.parse(raw || "{}"); } catch { return {}; }
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  const out = {};
  if (ok(LOADING, v.loading)) out.loading = v.loading;
  if (ok(HEADS, v.heads)) out.heads = v.heads;
  return out;
}
export const serialize = (picks) => JSON.stringify(parse(JSON.stringify(picks || {})));

// what is actually shown, given the picks and the current look ("real" | "cozy")
export function effective(picks, world) {
  return {
    loading: picks.loading || (world === "cozy" ? "citrus" : "quiet"),
    heads: picks.heads || "clean",
  };
}

// --- browser side ---
export function readPicks() {
  try { return parse(localStorage.getItem(KEY)); } catch { return {}; }
}
export function writePicks(picks) {
  try { localStorage.setItem(KEY, serialize(picks)); } catch { /* private mode: still applies for this visit */ }
  applyHeads(picks);
  if (typeof window !== "undefined") window.dispatchEvent(new Event("relish:looks"));
}
export function applyHeads(picks) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.heads = effective(picks, "real").heads;
}
