// Painted illustrations, printed onto the page. Files live at public/atlas/garden/<name>.webp.
// An entry renders only once `ready: true`, so a missing file never leaves a hole or a 404. Leave alt "" for pure
// decoration (the figure is then aria-hidden); write one only if the picture carries something a reader should hear.
// aspect is the file's own width / height (it reserves the space before the image arrives; keep it exact).
// variant: "torn" (rough paper edge, the default), "cut" (papercut with a lifted shadow), "bleed" (soft fade into the
// page, for the cover), "plain" (no edge treatment; use for voxel or anything with hard pixel edges).
// The style notes are suggestions for the set, not requirements.

export const ART = {
  "cover-hero":       { slot: "cover",           aspect: "1500 / 989", variant: "bleed", style: "gouache: a kitchen garden growing out of a steel thali",       alt: "", ready: true },
  "start-garden":     { slot: "start",           aspect: "1100 / 774", variant: "torn", style: "linocut: hands planting a seedling beside sprouting moong", alt: "", ready: true },
  "plate-plan":       { slot: "plate:plan",      aspect: "1200 / 730", variant: "torn", style: "risograph: a batch-cooking shelf",  alt: "", ready: true },
  "plate-minimum":    { slot: "plate:minimum",   aspect: "1200 / 887", variant: "cut", style: "papercut: three plates growing as flowers",               alt: "", ready: true },
  "plate-regions":    { slot: "plate:regions",   aspect: "1200 / 805", variant: "torn", style: "watercolour: terraces, millet, coconut coast, a hill village",    alt: "", ready: true },
  "plate-timing":     { slot: "plate:timing",    aspect: "1200 / 754", variant: "torn", style: "linocut: sunrise chai to moonlit garden", alt: "", ready: true },
  "plate-appetite":   { slot: "plate:appetite",  aspect: "1200 / 827", variant: "torn", style: "gouache: resting under a neem tree with a half-finished tiffin",   alt: "", ready: true },
  "plate-treats":     { slot: "plate:treats",    aspect: "1100 / 1023", variant: "torn", style: "risograph: a plant that fruits kulfi, jalebi and mango",  alt: "", ready: true },
  "plate-groceries":  { slot: "plate:groceries", aspect: "1200 / 893", variant: "plain", style: "voxel: a sabzi cart and grocer's shelf",  alt: "", ready: true },
  "plate-india":      { slot: "plate:india",     aspect: "1200 / 805", variant: "plain", style: "hand block print: Indian crops in indigo and madder",             alt: "", ready: true },
  "plate-living":     { slot: "plate:living",    aspect: "1200 / 805", variant: "torn", style: "hand-coloured engraving: fish, seaweed, lentil, moringa, hen, mushrooms",     alt: "", ready: true },
  "plate-body":       { slot: "plate:body",      aspect: "1200 / 805", variant: "torn", style: "pencil and watercolour: a seated body rooting into soil",       alt: "", ready: true },
  "plate-cells":      { slot: "plate:cells",     aspect: "1200 / 805", variant: "torn", style: "ink and watercolour: a seed pod drawn as a cell",       alt: "", ready: true },
  "plate-frontier":   { slot: "plate:frontier",  aspect: "4 / 3", variant: "cut",   style: "papercut: seedlings under glass",     alt: "", ready: false },
};

const BASE = `${import.meta.env.BASE_URL || "/"}atlas/garden/`;
export const artSrc = (name) => `${BASE}${name}.webp`;
export const artReady = (name) => {
  const a = name && ART[name];
  return !!(a && a.ready);
};
/** The art name a plate shows by default, or null. */
export const plateArt = (id) => {
  const name = `plate-${id}`;
  return artReady(name) ? name : null;
};
