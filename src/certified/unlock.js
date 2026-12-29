// Get certified opens after NEED articles read to the end (Amit, 22 Dec 2026; 5 is the default). "Read" is the same
// tick the nourishment points use. Anyone who already has checklist progress here stays unlocked.
import { ledger } from "../insights/nourish.js";
import { load } from "./store.js";

export const NEED = 5;

export function unlockState() {
  const read = Object.keys(ledger()).filter((k) => k.startsWith("article:")).length;
  const s = load();
  const started = Object.keys(s.routes).length > 0 || Object.keys(s.last).length > 0;
  return { need: NEED, read: Math.min(read, NEED), locked: read < NEED && !started };
}
