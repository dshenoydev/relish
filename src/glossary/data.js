// The hand-written glossary lists (src/content/glossary.json, science.json) for /glossary, search and reference pages.
// Loaded lazily by those pages. Matching lives in match.js; cards come from store.js (public/terms).
import data from "../content/glossary.json";
import science from "./science.json"; // built by scripts/glossary/build-science.mjs

export const ENTRIES = [...data.entries.map((e) => (science.extra[e.id] ? { ...e, aliases: [...(e.aliases || []), ...science.extra[e.id]] } : e)), ...science.entries];
export const BY_ID = new Map(ENTRIES.map((e) => [e.id, e]));

export const KINDS = [
  { id: "nutrient", label: "Nutrient", icon: "leaf" },
  { id: "body", label: "Body", icon: "heart" },
  { id: "food", label: "Food", icon: "bowl" },
  { id: "evidence", label: "Evidence", icon: "search" },
  { id: "habit", label: "Habit", icon: "clock" },
  { id: "culture", label: "Culture", icon: "globe" },
];
export const KIND = Object.fromEntries(KINDS.map((k) => [k.id, k]));
