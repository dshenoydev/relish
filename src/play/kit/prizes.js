// The arcade's sticker book, kept in localStorage under "relish-play-v1" (a per-viewer convenience; every game works
// without it). Finishing a game earns its sticker; meeting the game's optional challenge makes it shiny. Your best
// score is kept on this device only: no accounts, no leaderboard, no daily streak.
import { useSyncExternalStore } from "react";
import { plant } from "../../story/gardenStore";
import { earn } from "../../insights/nourish.js";

const KEY = "relish-play-v1";
const EMPTY = { stickers: {}, best: {} };

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!v || typeof v !== "object") return EMPTY;
    return { stickers: v.stickers && typeof v.stickers === "object" ? v.stickers : {}, best: v.best && typeof v.best === "object" ? v.best : {} };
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

export const usePrizes = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state, () => EMPTY);

/** Award a game's sticker. Returns { isNew, nowShiny } so the shell can celebrate the right thing. */
export function award(gameId, { shiny = false, score, nourish } = {}) {
  const had = state.stickers[gameId];
  const nowShiny = shiny && !had?.shiny;
  const stickers = { ...state.stickers, [gameId]: { at: had?.at || Date.now(), shiny: !!(had?.shiny || shiny) } };
  const best = { ...state.best };
  if (typeof score === "number" && (best[gameId] == null || score > best[gameId])) best[gameId] = score;
  save({ stickers, best });
  plant(`play-${gameId}`, shiny ? "flower" : "sprout");
  // nourishment: once per game, for finishing a round. A game that scales its reward per run passes nourish:
  // { ref: "<run id>", points: n } and earns once per run at that amount (capped at the arcade amount).
  if (nourish?.ref) earn("arcade", `${gameId}:${nourish.ref}`, gameId, nourish.points);
  else earn("arcade", gameId);
  return { isNew: !had, nowShiny };
}
