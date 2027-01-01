// Ask C108 (2027-01-01): the background of the first-visit questions shifts with each question.
// Each question gets a soft tint (a site colour token mixed into the page's paper colour) and, optionally, a faint
// picture the site already ships (the small thali pieces in public/tour/, each under 30 KB). A new question's backdrop
// fades in over the old one in 400 ms; with reduced motion or "Keep things still" it swaps at once (first.css).
// Checked by scripts/first/check-backdrop.mjs: every question has an entry, every tone is a --rl-* token defined in both
// looks, every picture exists and is small, and text over the backdrop keeps a contrast ratio of at least 4.5 to 1.
//
// MODE is the Master's default, "colour and picture". There is no settings row on the question screen, so there is no
// picker; to flip it, set MODE to "colour" (tint only) or "off" (the old plain background) and rebuild.
export const MODE = "colour-picture";   // "colour-picture" | "colour" | "off"
export const FADE_MS = 400;

// tone: the token mixed in; pct: how much of it goes into the paper colour; pic: a file name in public/tour/ or null.
// The safety screen ("check") gets a tint but no picture: nothing extra to look at while answering a safety question.
export const BACKDROP = {
  why: { tone: "--rl-accent", pct: 7, pic: "thali-plate" },
  check: { tone: "--rl-chart-3", pct: 12, pic: null },
  everyday: { tone: "--rl-warm", pct: 10, pic: "thali-veg" },
  health: { tone: "--rl-good", pct: 7, pic: "thali-dal" },
  family: { tone: "--rl-near", pct: 10, pic: "thali-rice" },
  weight: { tone: "--rl-chart-3", pct: 12, pic: "thali-veg" },
  "food-feelings": { tone: "--rl-chart-2", pct: 8, pic: "thali-roti" },
  life: { tone: "--rl-warm", pct: 7, pic: "thali-dal" },
};

/** Which backdrop a screen uses: the first question, the safety check, or the reason's "hard part" question. */
export const questionKey = (at, rid) => (at === "why" ? "why" : at === "check" ? "check" : rid || "why");
