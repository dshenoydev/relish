// Answers and the month live on this device only (localStorage), with export and delete. Shared month format:
// docs/month-store.md (agreed with relish-plan). No names, emails or accounts are ever stored here.
const PREFS = "relish-meals-prefs-v1";
export const DEFAULT_PREFS = {
  out: { allergens: [], foods: [], noPork: false, noBeef: false }, pattern: "any", cuisines: [], surprise: true,
  flavours: [], maxHeat: 3, minutes: 45, gear: ["stove", "oven", "none"], people: 1, meals: ["b", "l", "d"],
  snacks: false, drinks: false, drinkKinds: [], snackKinds: [], batch: 1, calendar: true,
};
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
export const loadPrefs = () => ({ ...DEFAULT_PREFS, ...(read(PREFS) || {}), out: { ...DEFAULT_PREFS.out, ...((read(PREFS) || {}).out || {}) } });
export const savePrefs = (p) => { try { localStorage.setItem(PREFS, JSON.stringify(p)); } catch { /* private mode */ } };
export const hasPrefs = () => !!read(PREFS);
export const clearAll = () => { try { localStorage.removeItem(PREFS); localStorage.removeItem("relish-month-v1"); } catch { /* ignore */ } };
