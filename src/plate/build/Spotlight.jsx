// On a phone the studio is a set of windows with one in the spotlight. Nothing is moved or remounted: CSS shows the
// window named in data-spot, so typing, scroll and food in flight survive a swap or a turn of the phone. A window grows
// out of its tile and shrinks back into it; the shrinking one is a throwaway copy, so it never catches a tap.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { food } from "./lib.js";

export const PHONE = "(max-width: 899px), (orientation: landscape) and (max-height: 500px)";
const WIN = { plate: ".bp-stage-rest", meals: ".bp-duo-studio", add: ".bp-compose", foods: ".bp-list, .bp-foods-none", numbers: ".bp-right", more: ".bp-spot-more" };
const NAMES = { plate: "Plate", meals: "Meals", add: "Add food", foods: "On plate", numbers: "Numbers", more: "More" };
const MS = 230, EASE = "cubic-bezier(.2,.8,.2,1)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || Number(document.documentElement.dataset.calm || 0) >= 1;

export function usePhone() {
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && window.matchMedia(PHONE).matches);
  useEffect(() => { const q = window.matchMedia(PHONE), f = () => setPhone(q.matches); q.addEventListener("change", f); f(); return () => q.removeEventListener("change", f); }, []);
  return phone;
}

export function useSpotlight() {
  const root = useRef(null), from = useRef(null), at = useRef("plate");
  const [spot, setSpot] = useState("plate");
  const phone = usePhone();

  const origin = (el, key) => {
    const tile = root.current?.querySelector(`[data-tile="${key}"]`)?.getBoundingClientRect(), r = el.getBoundingClientRect();
    return tile ? `${tile.left + tile.width / 2 - r.left}px ${tile.top + tile.height / 2 - r.top}px` : "50% 100%";
  };
  const shrink = (key) => {
    for (const el of root.current?.querySelectorAll(WIN[key]) || []) {
      const r = el.getBoundingClientRect();
      if (!r.width || key === "plate") continue;
      const copy = el.cloneNode(true);
      copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id")); copy.removeAttribute("id");
      copy.setAttribute("aria-hidden", "true"); copy.inert = true; copy.classList.add("bp-ghostwin");
      Object.assign(copy.style, { position: "fixed", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", margin: "0", transformOrigin: origin(el, key) });
      el.parentElement.appendChild(copy);
      const a = copy.animate(still() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "scale(1)", opacity: .9 }, { transform: "scale(.1)", opacity: 0 }], { duration: MS, easing: EASE, fill: "forwards" });
      a.onfinish = a.oncancel = () => copy.remove();
      setTimeout(() => copy.remove(), MS * 3);
    }
  };
  // tapping the open window's tile puts it away again (back to the plate)
  const go = useCallback((key) => {
    const was = at.current, next = key === was ? "plate" : key;
    if (next === was) return;
    shrink(was);
    from.current = next; at.current = next; setSpot(next);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const key = from.current; from.current = null;
    if (!key || !phone) return;
    const body = root.current?.querySelector(".bp-spot-body"); if (body) body.scrollTop = 0;
    for (const el of root.current?.querySelectorAll(WIN[key]) || []) {
      if (el.classList.contains("bp-ghostwin")) continue;
      el.animate(still() || key === "plate" ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ transformOrigin: origin(el, key), transform: "scale(.12)", opacity: 0 }, { transformOrigin: origin(el, key), transform: "scale(1)", opacity: 1 }], { duration: MS, easing: EASE });
    }
  }, [spot, phone]);

  // the shell starts under the top bar, and knows how tall the plate is at full size
  useLayoutEffect(() => {
    const el = root.current; if (!el || !phone) return undefined;
    const html = document.documentElement; html.classList.add("bp-spot-on"); window.scrollTo(0, 0);
    const measure = () => {
      el.style.setProperty("--bp-top", Math.round(document.querySelector(".rl-top")?.getBoundingClientRect().height || 0) + "px");
      const p = el.querySelector(".bp-plate"); if (p) { el.style.setProperty("--bp-pw", p.offsetWidth + "px"); el.style.setProperty("--bp-ph", p.offsetHeight + "px"); el.style.setProperty("--bp-ratio", (p.offsetHeight / Math.max(1, p.offsetWidth)).toFixed(3)); }
    };
    const ro = new ResizeObserver(measure); const p = el.querySelector(".bp-plate"); if (p) ro.observe(p); ro.observe(el);
    measure(); window.addEventListener("resize", measure);
    const month = () => go("more"); window.addEventListener("relish-showme", month);
    return () => { html.classList.remove("bp-spot-on"); ro.disconnect(); window.removeEventListener("resize", measure); window.removeEventListener("relish-showme", month); };
  }, [phone, go]);

  const show = useCallback((key) => { if (at.current !== key) go(key); else { const body = root.current?.querySelector(".bp-spot-body"); if (body) body.scrollTop = 0; } }, [go]);

  return { root, spot, go, show, phone };
}

// Each tile is its window in miniature, or the one thing you would open it to see.
export function Dock({ spot, go, items, totals, showEnergy, meal, full }) {
  const foods = items.map((i) => food(i.k)).filter(Boolean);
  const bars = [totals.carbs, totals.protein, totals.fat, totals.fiber].map((x) => Number(x) || 0), top = Math.max(1, ...bars);
  const tile = {
    plate: { mini: <><b>{full}</b><small>full</small></>, say: `${full} parts full` },
    meals: { mini: meal?.src ? <img src={meal.src} alt="" /> : <b>♨</b>, say: meal?.title || "meal ideas" },
    add: { mini: <b className="bp-tile-plus">+</b>, say: "type, speak or browse" },
    foods: { mini: foods.length ? <><span className="bp-tile-e">{foods.slice(-2).map((f) => f.e).join("")}</span><b>{foods.length}</b></> : <b>0</b>, say: `${foods.length} foods on the plate` },
    numbers: showEnergy
      ? { mini: <><b>{Math.round(totals.energy || 0)}</b><small>kcal</small></>, say: `${Math.round(totals.energy || 0)} kilocalories` }
      : { mini: <span className="bp-tile-bars">{bars.map((x, i) => <i key={i} style={{ height: 4 + 18 * (x / top) }} />)}</span>, say: `${Math.round(totals.protein || 0)} grams protein` },
    more: { mini: <b>⋯</b>, say: "recipe, shopping list, saved plates, sources" },
  };
  return (
    <nav className="bp-dock" aria-label="Windows">
      {Object.keys(NAMES).map((k) => (
        <button key={k} type="button" data-tile={k} className="bp-tile" aria-pressed={spot === k} aria-label={`${NAMES[k]}: ${tile[k].say}`} onClick={() => go(k)}>
          <span className="bp-tile-mini" aria-hidden="true">{tile[k].mini}</span>
          <span className="bp-tile-name" aria-hidden="true">{NAMES[k]}</span>
        </button>
      ))}
    </nav>
  );
}
