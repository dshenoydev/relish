// Words for active mode's slots and kinds (both worlds use the same labels; titles flip through <W>).
export const BAND_WORDS = { hs: "High school", college: "College, in a dorm", young: "Young adult", adult: "Adult" };
export const KITCHEN_WORDS = { none: "No kitchen", micro: "Microwave or kettle", shared: "Shared kitchen", full: "Full kitchen" };
export const MINUTE_WORDS = { 5: "5 min", 15: "15 min", 30: "30 min", 60: "An hour" };
export const BUDGET_WORDS = { tight: "Tight", some: "Some", ok: "Not a worry" };
export const MOVE_WORDS = { walk: "Walking", dance: "Dancing", stretch: "Stretching", yoga: "Yoga", sport: "Sport", gym: "Gym", bike: "Biking", swim: "Swimming", run: "Running", climb: "Climbing", strength: "Strength" };
export const MOBILITY_WORDS = { full: "On my feet", limited: "Some limits", seated: "Mostly seated" };
export const FOCUS_WORDS = { move: "Moving", cook: "Cooking", setup: "Getting set up", sleep: "Sleep", kind: "Kindness" };
export const EQUIP_WORDS = { microwave: "Microwave", kettle: "Kettle", "mini-fridge": "Mini fridge", fridge: "Fridge", stove: "Stove", oven: "Oven", "rice-cooker": "Rice cooker", "air-fryer": "Air fryer", blender: "Blender", toaster: "Toaster", pan: "Pan", knife: "Knife", bike: "Bike", mat: "Mat", weights: "Weights", ball: "Ball" };
export const KIND_WORDS = { move: "Move", cook: "Cook", setup: "Set up", sleep: "Rest", kind: "Kindness" };
export const KIND_ICON = { move: "run", cook: "bowl", setup: "list", sleep: "moon", kind: "heart" };
export const SLOT_TITLE = { band: "Where you are in life", kitchen: "Your kitchen", minutes: "Time on a normal day", budget: "Budget", likes: "Moves you like", avoid: "Moves to skip", mobility: "Getting around", focus: "What you want more of", equipment: "Kit you have", edSafe: "No food or exercise goals" };

/** "Sun 16 Nov" from YYYY-MM-DD (local). */
export function niceDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return "";
  return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}
