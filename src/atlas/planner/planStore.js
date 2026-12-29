// One plan state shared by the quick start at the top of the atlas and the full builder in plate VI,
// so a change in either shows up in both. Persisted to localStorage (per-viewer convenience only).
import { useMemo, useSyncExternalStore } from "react";
// Light imports only (plannerData, engine): /plate uses this store without loading the atlas model.
import { planner, recipes, foodTable, annotations, pricePerGram, ayurFlavors, householdMultiplier } from "./plannerData";
import { computeTargets, buildPlan } from "./engine";

export const PRESETS = [
  { name: "The weightlifting thinker", on: { strength: { sessions: 3, minutes: 60, intensity: "moderate" }, thinker: { sessions: 5, minutes: 480, intensity: "light" } } },
  { name: "The night-shift runner", on: { "shift-worker": { sessions: 4, minutes: 600, intensity: "light" }, endurance: { sessions: 3, minutes: 45, intensity: "moderate" } } },
  { name: "Summer on the building site", on: { "heat-labour": { sessions: 6, minutes: 420, intensity: "moderate" } } },
  { name: "Walks everywhere, lifts a little", on: { walker: { sessions: 7, minutes: 50, intensity: "moderate" }, strength: { sessions: 2, minutes: 40, intensity: "light" } } },
];

export const DEFAULT = {
  sex: "female", age: 32, weightKg: 62, heightCm: 162, goal: "maintain", pattern: "vegetarian", excludes: [], people: 1, seed: 1,
  cookType: "prepper-3day", cadence: "twice", timeCost: 0.5, maxActive: 40, flavors: [], dosha: "", allergies: [], members: [],
  rails: "biweekly", couponDay: "", location: "", movedIn: false, have: {},
  on: PRESETS[0].on,
};

const KEY = "relish-plan-v2";
function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && typeof v === "object" ? { ...DEFAULT, ...v } : DEFAULT; } catch { return DEFAULT; }
}

let state = load();
const subs = new Set();
function setPlan(patch) {
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  subs.forEach((f) => f());
}
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

/** The answers kept on this device, as the file the person downloads (JSON text). */
export function exportPlan() {
  return JSON.stringify({ relish: "plate answers", kept: "this device only", plan: state }, null, 2);
}
/** Delete the answers on this device: the stored copy and the state (the page falls back to the defaults). */
export function deletePlan() {
  try { localStorage.removeItem(KEY); } catch { /* private mode */ }
  state = DEFAULT;
  subs.forEach((f) => f());
}

/** [state, set]: set merges a patch (or a function of the state) like a reducer. */
export function usePlanState() {
  const s = useSyncExternalStore(subscribe, () => state, () => DEFAULT);
  return [s, setPlan];
}

export const n0 = (x) => (Number.isFinite(x) ? x : 0);

/** Targets, the month of batches and the month's average day, all derived from the plan state. */
export function usePlanModel(s) {
  const ready = !!planner && recipes.length > 0 && Object.keys(foodTable).length > 0;
  const profile = useMemo(() => ({
    sex: s.sex, age: s.age, weightKg: s.weightKg, heightCm: s.heightCm, goal: s.goal, pattern: s.pattern, excludes: s.excludes,
    prototypes: Object.entries(s.on).map(([id, v]) => ({ id, ...v })),
  }), [s]);
  const t = useMemo(() => (ready ? computeTargets(planner, profile) : null), [ready, profile]);
  const people = t ? householdMultiplier(s.members, t.energy, s.sex) : 1;
  const flavors = useMemo(() => [...new Set([...s.flavors, ...ayurFlavors(s.dosha)])], [s.flavors, s.dosha]);
  const plan = useMemo(() => (ready && t ? buildPlan({
    recipes, foods: foodTable, targets: t, profile, seed: s.seed, people,
    options: { cadence: s.cadence, annotations, allergies: s.allergies, flavors, timeCost: s.timeCost, prices: pricePerGram, maxActive: s.maxActive },
  }) : null), [ready, t, profile, s.seed, people, s.cadence, s.allergies, flavors, s.timeCost, s.maxActive]);
  const monthAvg = useMemo(() => {
    if (!plan) return {};
    const acc = {}; let days = 0;
    for (const b of plan.batches) { days += b.days; for (const [k, v] of Object.entries(b.day)) acc[k] = n0(acc[k]) + n0(v) * b.days; }
    for (const k of Object.keys(acc)) acc[k] /= Math.max(1, days);
    return acc;
  }, [plan]);
  return { ready, profile, t, people, plan, monthAvg };
}

/** Planner nutrient keys -> nutrient ids in the index (protein has no single entry). */
export const KEY_TO_ID = {
  fiber: "fiber", iron: "iron", calcium: "calcium", folate: "folate", vitaminB12: "vitamin-b12", vitaminC: "vitamin-c",
  vitaminA: "vitamin-a", magnesium: "magnesium", potassium: "potassium", zinc: "zinc", vitaminD: "vitamin-d", omega3: "omega-3-ala", sodium: "sodium",
};
