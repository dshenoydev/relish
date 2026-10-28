// Light article metadata for pages that only show cards (article pages, audience pages): catalog-lite.json (written by
// scripts/articles/build-catalog.mjs) instead of the finder's catalog + lexicon, which stay in recommend.js.
import LITE from "./catalog-lite.json";

export const BY_SLUG = Object.fromEntries(LITE.map((a) => [a.slug, a]));
export const KIND_LABEL = { rescue: "Off the rails", science: "How it works", train: "Train", quest: "Side quest", sleep: "Sleep", cook: "Kitchen life", mind: "Mindset", season: "Season", festival: "Festival", vacation: "Getaway", stretch: "Stretch", work: "Work", life: "Life stage", goal: "Goal", home: "Home", start: "Start here" };
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
