// What this device remembers about the tricks: which ones it has seen and where the sprite gets tapped.
// localStorage only. Nothing here is ever sent anywhere. Not a behaviour.

const SEEN = "relish.tricks.seen", TAPS = "relish.tricks.taps";
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: forget */ } };

/** { name: times seen } */
export const seenTricks = () => read(SEEN);
export function markSeen(name) {
  const s = read(SEEN), first = !s[name];
  s[name] = (s[name] || 0) + 1;
  write(SEEN, s);
  return { first, count: Object.keys(s).length };
}

/** Tap tally per spot on the sprite: { head, feet, left, right, middle } */
export const taps = () => read(TAPS);
export function markTap(zone) {
  const t = read(TAPS);
  t[zone] = (t[zone] || 0) + 1;
  write(TAPS, t);
  return t;
}
/** the spot tapped most, if any has 3 or more taps */
export function favourite() {
  const t = taps();
  const [zone, n] = Object.entries(t).sort((a, b) => b[1] - a[1])[0] || [];
  return n >= 3 ? zone : null;
}
