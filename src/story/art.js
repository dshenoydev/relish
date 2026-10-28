// Art for "The Short Version". Files live in public/story/:
//   kind "img"   -> <key>.webp            (white ground; printed onto the cream page with mix-blend-mode: multiply)
//   kind "video" -> <key>.mp4 + poster <key>.webp (muted, inline, looping, loaded only near the viewport)
// An entry renders nothing until `ready: true`, so a missing file never leaves a hole or a 404.
// `aspect` is the file's own width / height (reserves space before the file arrives).
// `alt` stays "" for pure decoration. `framed: true` = a painting with its own dark ground: shown as a framed print,
// not multiplied. Images: Google Gemini; videos: Google Flow (Veo); see the footer credit.
export const STORY_ART = {
  "title-fruit":  { kind: "img",   aspect: "1600 / 909", ready: true, alt: "Eat like you mean it, spelled in fruit and vegetables" },
  "char-mango":   { kind: "img",   aspect: "436 / 517",  ready: true, alt: "", style: "voxel mango" },
  "char-lemon":   { kind: "img",   aspect: "455 / 507",  ready: true, alt: "", style: "voxel lemon" },
  "char-dal":     { kind: "img",   aspect: "428 / 420",  ready: true, alt: "", style: "voxel katori of dal" },
  "char-carrot":  { kind: "img",   aspect: "365 / 538",  ready: true, alt: "", style: "voxel carrot" },
  "scene-hunger": { kind: "img",   aspect: "487 / 490",  ready: true, alt: "" },
  "scene-gaps":   { kind: "img",   aspect: "848 / 541",  ready: true, alt: "" },
  "scene-pairing":{ kind: "img",   aspect: "640 / 492",  ready: true, alt: "" },
  "scene-meals":  { kind: "img",   aspect: "978 / 485",  ready: true, alt: "" },
  "scene-timing": { kind: "img",   aspect: "541 / 531",  ready: true, alt: "" },
  "scene-myths":  { kind: "img",   aspect: "601 / 499",  ready: true, alt: "", style: "risograph: mango and lemon roasting a blank newspaper over a campfire" },
  "scene-treats": { kind: "img",   aspect: "763 / 502",  ready: true, alt: "" },
  "scene-shop":   { kind: "img",   aspect: "545 / 532",  ready: true, alt: "" },
  "scene-coach":  { kind: "img",   aspect: "749 / 553",  ready: true, alt: "" },
  "scene-finale": { kind: "img",   aspect: "710 / 569",  ready: true, alt: "", framed: true, style: "watercolour balcony garden at dusk (dark sky)" },
  "vid-hero":     { kind: "video", aspect: "960 / 540",  ready: true, alt: "", style: "voxel soil bed sprouting tomato, chilli, marigold and curry-leaf plants" },
  "vid-mango":    { kind: "video", aspect: "960 / 540",  ready: true, alt: "", style: "the voxel mango waving" },
  "vid-pairing":  { kind: "video", aspect: "960 / 540",  ready: true, alt: "", style: "the voxel lemon squeezing juice into a palak dal bowl, with hearts" },
  "vid-coach":    { kind: "video", aspect: "960 / 540",  ready: true, alt: "", style: "the voxel carrot coach doing jumping jacks, then a flex" },
};

const BASE = `${import.meta.env.BASE_URL || "/"}story/`;
export const storyArtReady = (key) => !!(key && STORY_ART[key]?.ready);
export const storyArtSrc = (key) => `${BASE}${key}.${STORY_ART[key]?.kind === "video" ? "mp4" : "webp"}`;
export const storyPoster = (key) => STORY_ART[key]?.poster || `${BASE}${key}.webp`;

/** Which art a chapter's sticky scene shows on its opening step and on its landing step (the SVG diagram runs between). */
export const SCENE_ART = {
  cover:   { open: "vid-mango", end: "vid-mango" },
  hunger:  { open: "scene-hunger" },
  gaps:    { open: "scene-gaps" },
  pairing: { open: "scene-pairing", end: "vid-pairing" },
  meals:   { open: "scene-meals" },
  timing:  { open: "scene-timing" },
  myths:   { open: "scene-myths" },
  treats:  { open: "scene-treats" },
  shop:    { open: "scene-shop" },
  coach:   { open: "scene-coach", end: "vid-coach" },
  finale:  { open: "scene-finale", end: "scene-finale" },
};

/** Voxel character art for a cameo friend, when it exists. */
export const VOXEL = { mango: "char-mango", lemon: "char-lemon", carrot: "char-carrot", dal: "char-dal" };
