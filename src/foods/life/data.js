// Loads a food's section files and merges cards, sources and terms. Every field is optional: a missing or half-filled
// file only removes what it would have drawn.
import { createContext, useContext, useEffect, useState } from "react";
import { LIFE_FILES } from "./index.js";

export const arr = (v) => (Array.isArray(v) ? v : []);
export const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
export const asset = (food, file) => `/foods/life/${food}/${file}`;
export const SECTIONS = ["anatomy", "zoom", "grow", "genes", "orchard", "after", "map"];

export const LifeCtx = createContext(null);
export const useLife = () => useContext(LifeCtx);

export function merge(sections) {
  const cards = {}, sources = {}, terms = {};
  for (const [key, s] of Object.entries(sections)) {
    for (const c of arr(s.cards)) if (c?.id) cards[c.id] = { ...c, section: key };
    Object.assign(sources, s.sources || {});
    Object.assign(terms, s.terms || {});
  }
  // a named orchard opens as a card like everything else
  arr(sections.map?.farms).forEach((f, i) => {
    const id = `m-farm-${i}`;
    cards[id] = { id, section: "map", title: f.name, line: [f.town, f.state].filter(Boolean).join(", "), more: f.note ? [f.note] : [], src: arr(f.src),
      after: "The dot sits at the town, unless a source gives the exact place." };
  });
  return { cards, sources, terms };
}

export function useSections(food) {
  const [state, setState] = useState(null);
  useEffect(() => {
    let dead = false;
    const wanted = SECTIONS.map((s) => [s, LIFE_FILES[`./${food}/${s}.json`]]).filter(([, f]) => f);
    Promise.allSettled(wanted.map(([, f]) => f())).then((res) => {
      if (dead) return;
      const out = {};
      res.forEach((r, i) => { if (r.status === "fulfilled" && r.value) out[wanted[i][0]] = r.value.default || r.value; });
      setState(out);
    });
    return () => { dead = true; };
  }, [food]);
  return state;
}

/** true once the element has come near the screen (stays true) */
export function useNear(ref, margin = "300px") {
  const [near, set] = useState(false);
  useEffect(() => {
    if (near || !ref.current) return undefined;
    if (typeof IntersectionObserver === "undefined") { set(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, near, margin]);
  return near;
}

export const reducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
