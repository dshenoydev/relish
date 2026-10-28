// The reader's garden and basket, kept in localStorage under "relish-story-v1" (a per-viewer convenience; the story
// works fully without it). planted: one plant per finished checkpoint. basket: the takeaways, re-exportable at the end.
import { useSyncExternalStore } from "react";

const KEY = "relish-story-v1";
const EMPTY = { planted: [], basket: {}, have: {} };

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!v || typeof v !== "object") return EMPTY;
    return {
      planted: Array.isArray(v.planted) ? v.planted.filter((p) => p && typeof p.id === "string") : [],
      basket: v.basket && typeof v.basket === "object" ? v.basket : {},
      have: v.have && typeof v.have === "object" ? v.have : {},
    };
  } catch {
    return EMPTY;
  }
}

let state = typeof window === "undefined" ? EMPTY : load();
const subs = new Set();
function save(next) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode or full */ }
  subs.forEach((f) => f());
}
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

export function useGarden() {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}

/** Plant once per checkpoint id. kind: "sprout" (quiz) | "flower" (plan) | "fruit" (export). */
export function plant(id, kind) {
  const have = state.planted.find((p) => p.id === id);
  if (have && (have.kind === kind || rank(have.kind) >= rank(kind))) return;
  const planted = have ? state.planted.map((p) => (p.id === id ? { ...p, kind } : p)) : [...state.planted, { id, kind, at: Date.now() }];
  save({ ...state, planted });
}
const rank = (k) => ({ sprout: 0, flower: 1, fruit: 2 }[k] ?? 0);

/** Put a takeaway in the basket: { title, text, markdown?, kind } keyed by name. */
export function stash(key, item) {
  save({ ...state, basket: { ...state.basket, [key]: { ...item, at: Date.now() } } });
}

export function toggleHave(id) {
  save({ ...state, have: { ...state.have, [id]: !state.have[id] } });
}

export const isPlanted = (g, id) => g.planted.some((p) => p.id === id);

/** Open the basket drawer from anywhere. */
const openers = new Set();
export const onOpenBasket = (f) => { openers.add(f); return () => openers.delete(f); };
export const openBasket = () => openers.forEach((f) => f());
