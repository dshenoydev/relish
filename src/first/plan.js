// What the first visit shows first, what it suggests, and which 3D objects fly in. Checked by
// scripts/start/check-first.mjs: a suggestion may never sit on a health, body, diet or consent question.
export const HEALTHY = ["weight", "food-feelings", "health", "life", "family"];   // never pre-select inside these
export const SHOW = { reasons: ["everyday", "health", "family"], hard: 3 };
export const SUGGEST = { why: "everyday", everyday: "d-busy" };
export const MORE_LABEL = { why: "More: weight, food feelings, life changes" };   // names what it hides
// shorter words for the buttons; the full label stays in flow.json
export const SHORT = {
  everyday: "I want to eat well day to day",
  health: "A health number is worrying me",
  family: "I'm feeding other people",
  weight: "I'd like to lose some weight",
  "food-feelings": "My relationship with food feels off",
  life: "My body or my life is changing",
  "d-busy": "No time, so I order in",
  "d-cook": "I don't really know how to cook",
};
// the 3D object inside the ring of fruit pieces, per screen (public/tour/)
export const CENTRE = { why: "thali", everyday: "tomato", family: "mango", health: "greens", weight: "greens", "food-feelings": "chai", life: "chai", curious: "lens" };
// the older pairs (kept for the /start page and the check script)
export const OBJECTS = {
  why: ["mango", "thali"], everyday: ["tomato", "chai"], family: ["thali", "greens"], health: ["greens", "lens"],
  weight: ["greens", "tomato"], "food-feelings": ["chai", "mango"], life: ["chai", "greens"], answer: ["book", "mango"],
};
