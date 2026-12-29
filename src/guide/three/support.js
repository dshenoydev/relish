// What Sprite.jsx and Guide.jsx need to know without downloading three.js: does this body have a 3D model, can this
// phone draw it, and does the reader want the old block sprite ("classic") or stillness.
export const MODELS = ["cardamom", "staranise", "turmeric", "cinnamon", "cumin", "mustard", "chilli", "clove", "vanilla", "peppercorn", "laddoo", "jalebi", "mochi", "samosa", "popcorn", "pretzel"];
/** the colour of the bits each body throws off (seeds, bark) */
export const CRUMBS = {
  cardamom: "#9cc055", staranise: "#e59a2c", turmeric: "#f4900f", cinnamon: "#b8713e", cumin: "#c9a66b", mustard: "#8e4526", chilli: "#c4301f", clove: "#a0602f",
  vanilla: "#8a5a30", peppercorn: "#5a4433", laddoo: "#f7c038", jalebi: "#ffa630", mochi: "#f6a9bd", samosa: "#e9a843", popcorn: "#f6c64f", pretzel: "#c98038",
};
export const CLASSIC = "relish.guide.classic";
export const WEARS = ["none", "boxing", "climbing", "cricket", "running", "swimming", "dancing", "music", "gardening", "reading", "gaming", "football"];
export const POSES_OF = (body, costume = "none") => `/guide/three/${body}${costume === "none" ? "" : "-" + costume}-poses.webp`;

const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const isClassic = () => get(CLASSIC) === "1";
export const has3D = (body, costume = "none") => MODELS.includes(body) && WEARS.includes(costume) && !isClassic();

let gl;
/** A live model only where the phone copes; everyone else gets the pre-drawn poses of the same model. */
export function canLive() {
  if (typeof window === "undefined") return false;
  if (gl === undefined) {
    const n = navigator;
    gl = false;
    if (!n.connection?.saveData && (n.deviceMemory ?? 4) >= 2 && (n.hardwareConcurrency ?? 4) >= 4) {
      try {
        const c = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: !window.__gdAnyGL });
        gl = !!c; c?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch { /* no */ }
    }
  }
  return gl;
}
export const tooSlow = () => { gl = false; };

export const isStill = () => typeof window !== "undefined" && (!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  || Number(document.documentElement.dataset.calm || 0) >= 1 || document.documentElement.dataset.still !== undefined);

/** Run once the page has been painted and is idle: the model never delays the words. */
export function whenIdle(fn) {
  if (window.requestIdleCallback) { const id = requestIdleCallback(fn, { timeout: 1500 }); return () => cancelIdleCallback(id); }
  const id = setTimeout(fn, 350); return () => clearTimeout(id);
}

// ?guide=cardamom on a link shows that body (the time zone picks another in America); it counts as the reader's pick
if (typeof window !== "undefined") {
  const q = new URLSearchParams(window.location.search), want = q.get("guide"), wear = WEARS.includes(q.get("wear")) ? q.get("wear") : "none";
  if (MODELS.includes(want)) { try { localStorage.setItem("relish.guide.look", JSON.stringify({ body: want, costume: wear, picked: true })); } catch { /* private mode */ } }
}
