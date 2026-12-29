// Two worlds (docs/v2-plan.md "Two worlds"): every entity has a Grounded version (professional, photographic,
// precise charts, editorial type) and an Approachable version (warm, illustrated, rounded type, friendly charts).
//
// A world is a CSS scope: any element with data-world="real|cozy" re-defines the --rl-* tokens for everything inside
// it, and the NEAREST one wins. <html> carries the reader's world; the UV lens (Lens.jsx) lays a clone of the page
// inside data-world="<other>" under a draggable circle. So both versions of every entity must be in the DOM and
// chosen by CSS, never by JavaScript state:
//   <W real="Vitamin D" cozy="The sunshine vitamin" />          words (renders both; CSS shows one)
//   <WorldImage real={{ src, alt }} cozy={{ src, alt }} caption={{ real, cozy }} />
//   <WorldIcon name="leaf" />                                     line icon ↔ pixel sprite
//   CSS: style differences go through tokens (var(--rl-…)) set in [data-world] blocks, never `[data-world=x] .thing`
//        (that would match the outer world inside the lens). See src/ui/ui.css "World tokens".
// useWorld() is for the toggle and for things CSS can't reach (canvas games, chart libraries); useWords() for
// attribute strings (alt, title, aria-label), which do not flip inside the lens.
import { useEffect, useState } from "react";
import Icon, { ICON_NAMES } from "./Icon.jsx";
import PixelIcon, { PIXEL_NAMES } from "./PixelIcon.jsx";

export const WORLDS = ["real", "cozy"];
export const WORLD_LABEL = { real: "Grounded", cozy: "Approachable" };
const KEY = "relish.world";
const read = () => {
  if (typeof document === "undefined") return "real";
  const w = document.documentElement.dataset.world;
  return WORLDS.includes(w) ? w : "real";
};
const subs = new Set();
export const other = (w) => (w === "real" ? "cozy" : "real");

export function setWorld(w) {
  if (!WORLDS.includes(w)) return;
  const root = document.documentElement;
  root.classList.add("rl-world-anim");
  root.dataset.world = w;
  setTimeout(() => root.classList.remove("rl-world-anim"), 450);
  try { localStorage.setItem(KEY, w); } catch {}
  subs.forEach((f) => f(w));
}

export function useWorld() {
  const [w, set] = useState(read);
  useEffect(() => { subs.add(set); set(read()); return () => subs.delete(set); }, []);
  return [w, setWorld];
}

const isPair = (v) => v && typeof v === "object" && !Array.isArray(v) && !v.$$typeof && ("real" in v || "cozy" in v);
// pick a value per world; a plain value is used in both
export const pick = (v, w) => (isPair(v) ? (v[w] ?? v.real ?? v.cozy) : v);
export function useWords() {
  const [w] = useWorld();
  return (v) => pick(v, w);
}

// both versions in the DOM; CSS (.rl-w-real / .rl-w-cozy) shows the one for the nearest world
export function W({ real, cozy, children }) {
  if (real === undefined && cozy === undefined) return children ?? null;
  if (cozy === undefined || cozy === real) return <>{real}</>;
  if (real === undefined) return <>{cozy}</>;
  return <><span className="rl-w-real">{real}</span><span className="rl-w-cozy">{cozy}</span></>;
}
// render a string-or-pair as <W>
export const w = (v) => (isPair(v) ? <W real={v.real} cozy={v.cozy} /> : v);

// line icon (real) ↔ pixel sprite (cozy)
const TO_PIXEL = { book: "book", leaf: "sprout", bowl: "bowl", user: "people", people: "people", map: "map", play: "joystick",
  run: "runner", moon: "moon", heart: "heart", spark: "star", info: "bubble", chat: "bubble", calendar: "star", clock: "moon", search: "star" };
export function WorldIcon({ name, size = 20, pixel }) {
  const px = pixel || TO_PIXEL[name] || (PIXEL_NAMES.includes(name) ? name : null);
  if (!px || !PIXEL_NAMES.includes(px)) return <Icon name={name} size={size} />;
  if (!ICON_NAMES.includes(name)) return <PixelIcon name={px} size={size + 2} />;   // sprite-only names (carrot, egg…)
  return <W real={<Icon name={name} size={size} />} cozy={<PixelIcon name={px} size={size + 2} />} />;
}

// an image with a version per world. `real` should be photographic or a precise diagram; `cozy` an illustration.
// If one is missing the other is shown in both (scripts/ui/check-worlds.mjs lists the gaps).
export function WorldImage({ real, cozy, caption, className = "", loading = "lazy" }) {
  const r = real || cozy, c = cozy || real;
  if (!r) return null;
  const im = (x) => <img src={x.src} alt={x.alt || ""} loading={loading} width={x.w} height={x.h} />;
  // the credit is not drawn on the picture: tapping the picture (or the "Photo credit" line) drops it down under it
  const cap = (x, words) => (words || x.credit) ? <figcaption>{words}{x.credit ? <details className="rl-credit-more"><summary>Photo credit</summary><span className="rl-credit">{x.credit}</span></details> : null}</figcaption> : null;
  const tapPic = (e) => { if (e.target.tagName !== "IMG") return; const d = e.currentTarget.querySelector("details.rl-credit-more"); if (d) d.open = !d.open; };
  const capR = isPair(caption) ? caption.real : caption, capC = isPair(caption) ? (caption.cozy ?? caption.real) : caption;
  return (
    <figure className={"rl-figure rl-wimg " + className} onClick={tapPic}>
      <W real={<>{im(r)}{cap(r, capR)}</>} cozy={r === c && capR === capC ? undefined : <>{im(c)}{cap(c, capC)}</>} />
    </figure>
  );
}

// the switch: lives in the top bar (part of the nav group, so it never adds an entity)
export function WorldToggle() {
  const [wd, set] = useWorld();
  return (
    <button type="button" className="rl-key rl-world" onClick={() => set(other(wd))} aria-pressed={wd === "cozy"}
      title={wd === "real" ? "Switch to the approachable look" : "Switch to the grounded look"}>
      <span className="rl-world-track" aria-hidden="true"><span className="rl-world-knob" /></span>
      <span>{WORLD_LABEL[wd]}</span>
    </button>
  );
}
