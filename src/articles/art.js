// Art for the mini-articles. New pieces live in public/articles/ (keys "a-*" and "v-*"); any other key falls back to
// the story's manifest (public/story/). Same contract as src/story/art.js: nothing renders until `ready: true`.
// Images: Google Gemini (white ground keyed to alpha WebP); videos: Google Flow (Veo), 960 px mp4 + poster.
import { STORY_ART } from "../story/art";
import REAL from "./art-real-lite.json";
import SCENES from "./scenes.json";        // slug → alt text; written by scripts/articles/art3d/compose.py
import RETIRED from "./art-retired.json";  // photos that did not fit their title (people, dark, off-topic): delete a slug to bring its photo back

export const ARTICLE_ART = {
  "a-winter-window":   { kind: "img", aspect: "737 / 572",   ready: true, alt: "", style: "watercolour: dal and chai on a brownstone windowsill, snow at dusk" },
  "a-new-year":        { kind: "img", aspect: "855 / 487",   ready: true, alt: "", style: "risograph: notebook with a sprout, khichdi, confetti" },
  "a-long-grey":       { kind: "img", aspect: "916 / 572",   ready: true, alt: "", style: "linocut: commuter in slush with a glowing thermos" },
  "a-blizzard-pantry": { kind: "img", aspect: "891 / 537",   ready: true, alt: "", style: "papercut: snowstorm pantry shelf" },
  "a-marathon":        { kind: "img", aspect: "833 / 572",   ready: true, alt: "", style: "voxel: carrot runner at a finish arch" },
  "a-finals":          { kind: "img", aspect: "654 / 520",   ready: true, alt: "", style: "gouache: late-night study desk" },
  "a-farmers-market":  { kind: "img", aspect: "1024 / 684",  ready: true, alt: "", style: "gouache: New England market stall" },
  "a-cookout":         { kind: "img", aspect: "1024 / 700",  ready: true, alt: "", style: "risograph: riverbank picnic with nimbu pani" },
  "a-move-in":         { kind: "img", aspect: "1024 / 1042", ready: true, alt: "", style: "papercut: first-apartment kitchen on moving day" },
  "a-tiffin":          { kind: "img", aspect: "1024 / 769",  ready: true, alt: "", style: "watercolour: steel tiffin and backpack" },
  "a-rasam":           { kind: "img", aspect: "1024 / 773",  ready: true, alt: "", style: "linocut: sick-day tray of rasam and khichdi" },
  "a-diwali":          { kind: "img", aspect: "1024 / 641",  ready: true, alt: "", style: "gouache: diyas, mithai, marigolds" },
  "a-thanksgiving":    { kind: "img", aspect: "1024 / 606",  ready: true, alt: "", style: "watercolour: Thanksgiving table with dal and paneer" },
  "a-office-party":    { kind: "img", aspect: "1024 / 796",  ready: true, alt: "", style: "risograph: office party snack table" },
  "a-wedding":         { kind: "img", aspect: "1024 / 772",  ready: true, alt: "", style: "gouache: banana-leaf wedding feast, mehndi hands" },
  "a-vrat":            { kind: "img", aspect: "1024 / 857",  ready: true, alt: "", style: "papercut: vrat thali" },
  "a-ramadan":         { kind: "img", aspect: "1024 / 707",  ready: true, alt: "", style: "watercolour: iftar table under a crescent moon" },
  "a-holi":            { kind: "img", aspect: "1024 / 631",  ready: true, alt: "", style: "risograph: gulal, thandai, gujiya" },
  "a-sankranti":       { kind: "img", aspect: "1024 / 1103", ready: true, alt: "", style: "linocut: kites, pongal pot, til laddoos" },
  "a-sadya":           { kind: "img", aspect: "1024 / 555",  ready: true, alt: "", style: "gouache: Onam sadya and pookalam from above" },
  "a-vacation":        { kind: "img", aspect: "1024 / 666",  ready: true, alt: "", style: "watercolour: beach cottage porch" },
  "a-india-trip":      { kind: "img", aspect: "1024 / 1004", ready: true, alt: "", style: "papercut: suitcase, chai, plane window" },
  "a-night-shift":     { kind: "img", aspect: "1024 / 1063", ready: true, alt: "", style: "linocut: night-shift lunch box under the moon" },
  // round 2 (gap sweep)
  "a-glow":        { kind: "img", aspect: "1024 / 836",  ready: true, alt: "", style: "watercolour: morning mirror, fruit, water, sneakers, sleep mask" },
  "a-lift":        { kind: "img", aspect: "1024 / 705",  ready: true, alt: "", style: "risograph: dumbbells, kettlebell, dal-rice, eggs, chana" },
  "a-skin":        { kind: "img", aspect: "1024 / 782",  ready: true, alt: "", style: "gouache: papaya, carrots, tomatoes, spinach, amla, curd" },
  "a-sunday-pot":  { kind: "img", aspect: "1024 / 544",  ready: true, alt: "", style: "papercut: batch-cooked dal, sabzi, rice into containers" },
  "a-desi-menu":   { kind: "img", aspect: "1024 / 684",  ready: true, alt: "", style: "linocut: restaurant table, tikka, dal, shared naan, raita" },
  "a-chai":        { kind: "img", aspect: "1024 / 807",  ready: true, alt: "", style: "watercolour: masala chai and coffee on a tray" },
  "a-low-spoon":   { kind: "img", aspect: "1024 / 1090", ready: true, alt: "", style: "watercolour: kitchen stool, frozen veg, curd rice, blanket" },
  "a-new-country": { kind: "img", aspect: "1024 / 1199", ready: true, alt: "", style: "papercut: student room abroad, atta, dal, rice cooker" },
  // round 3, off the rails (Gemini, 2026-10-27)
  "r-fridge":         { kind: "img", aspect: "1024 / 717", ready: true, alt: "", style: "gouache: open fridge at night, a steel dal pot, a suspicious sniff" },
  "r-outage":         { kind: "img", aspect: "1024 / 819", ready: true, alt: "", style: "linocut: candlelit kitchen in a storm, closed freezer, cooler of ice" },
  "r-rescue-pot":     { kind: "img", aspect: "1024 / 817", ready: true, alt: "", style: "watercolour: kadhi pot mid-rescue, ladle of dahi, lemon, potato" },
  "r-feast-morning":  { kind: "img", aspect: "1024 / 724", ready: true, alt: "", style: "risograph: morning after a feast, chai, poha, leftover marigolds" },
  "r-buffet":         { kind: "img", aspect: "1024 / 640", ready: true, alt: "", style: "papercut: buffet line with one calm plate" },
  "r-gate":           { kind: "img", aspect: "1024 / 686", ready: true, alt: "", style: "gouache: empty airport gate at night, newsstand cooler, yogurt and fruit" },
  "r-gas-station":    { kind: "img", aspect: "1024 / 768", ready: true, alt: "", style: "risograph: roadside gas station at dusk, milk, bananas, nuts" },
  "r-slip":           { kind: "img", aspect: "1024 / 655", ready: true, alt: "", style: "watercolour: office desk, half-eaten mithai box, a blank sticky note" },
  "r-back-on-track":  { kind: "img", aspect: "1024 / 561", ready: true, alt: "", style: "linocut: toy train back on its track through a kitchen" },
  // Flow (Omni 1.1 Flash) clips, 6 s, voxel dioramas; posters are the frame at 3 s
  "v-winter":  { kind: "video", aspect: "960 / 540", ready: true, alt: "", style: "voxel brownstone stoop in falling snow, chai on the step" },
  "v-spring":  { kind: "video", aspect: "960 / 540", ready: true, alt: "", style: "voxel cherry blossom by a river, petals drifting, sailboat" },
  "v-summer":  { kind: "video", aspect: "960 / 540", ready: true, alt: "", style: "voxel beach, waves, watermelon, seagull" },
  "v-fall":    { kind: "video", aspect: "960 / 540", ready: true, alt: "", style: "voxel maple dropping leaves around a pot of chai" },
  "v-diwali":  { kind: "video", aspect: "960 / 540", ready: true, alt: "", style: "voxel diyas lighting one by one, marigolds, laddoos" },
  "v-ramadan": { kind: "video", aspect: "960 / 540", ready: true, alt: "", style: "voxel iftar table, lantern glowing, crescent moon rising" },
};

/** Articles whose hero plays a clip (the sticky scene keeps the still illustration). */
export const ARTICLE_CLIP = {
  "festival-season": "v-diwali", "ramadan-nights": "v-ramadan",
  "winter-dark-at-4": "v-winter", "snowed-in-pantry": "v-winter", "sankranti-season": "v-winter",
  "spring-new-years": "v-spring", "marathon-monday": "v-spring",
  "cookout-season": "v-summer", "vacation-mode": "v-summer", "farmers-market-season": "v-summer",
  "flu-season-kitchen": "v-fall", "thanksgiving-plate": "v-fall", "move-in-day": "v-fall",
};

const BASE = `${import.meta.env.BASE_URL || "/"}`;
export function artEntry(key) {
  if (ARTICLE_ART[key]) return { ...ARTICLE_ART[key], dir: "articles" };
  if (STORY_ART[key]) return { ...STORY_ART[key], dir: "story" };
  return null;
}
export const artReady = (key) => !!artEntry(key)?.ready;
export function artSrc(key) {
  const a = artEntry(key);
  return a ? `${BASE}${a.dir}/${key}.${a.kind === "video" ? "mp4" : "webp"}` : "";
}
export const artPoster = (key) => artSrc(key).replace(/\.mp4$/, ".webp");

/** The article's own still life: a few clay objects chosen from its title (scripts/articles/art3d/scenes.txt). Also
 *  "track-<id>", "for-<audience>" and "page-*" for pages that are not articles. */
export function artScene(slug) {
  return SCENES[slug] ? { src: `${BASE}articles/scene/${slug}.webp`, alt: SCENES[slug], w: 1024, h: 720 } : null;
}

/** Grounded twin: an openly licensed photograph per article slug (scripts/images/fetch-article-photos.mjs writes
 *  art-real.json with full licence data and this lite runtime slice). null when the article has none on purpose. */
export function artReal(slug) {
  const r = RETIRED.includes(slug) ? null : REAL[slug];
  return r ? { src: `${BASE}articles/real/${slug}.webp`, alt: r.alt, w: r.w, h: r.h, credit: r.credit, page: r.page } : null;
}

/** A clip per season (and two festivals) for the library's year ribbon and for articles with that motif. */
export const SEASON_CLIP = { winter: "v-winter", spring: "v-spring", summer: "v-summer", fall: "v-fall", diwali: "v-diwali", ramadan: "v-ramadan" };
