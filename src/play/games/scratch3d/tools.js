// The list of 3D pieces, with no three.js import, so the gallery, the fallback and the game can name them without
// pulling the 3D chunk. engine.js maps each id to a builder in kitchen.js / farm.js.
//
// Aliases: the game's tool ids (scratchEngine.js TOOLS / SOURCES) map onto a model here.
export const KITCHEN = [
  "pot", "pan", "oven", "airfryer", "popcorn", "blender", "toaster", "steamer", "grill", "pressure", "kettle",
  "fridge", "freezer", "dehydrator", "suntray", "smoker", "mortar", "grinder", "mill", "churn", "juicer", "jar",
  "proving", "bowl",
];
export const FARM = ["bed", "tree", "greenhouse", "beehive", "henhouse", "dairy", "boat", "mushroomlog", "sproutjar"];
export const ALL = [...KITCHEN, ...FARM];

export const ALIAS = {
  warm: "proving", hens: "henhouse", hive: "beehive", pail: "dairy", cow: "dairy", sprouts: "sproutjar",
  "fermenting-jar": "jar", ferment: "jar", "air-fryer": "airfryer", "pressure-cooker": "pressure", sun: "suntray",
  "sun-tray": "suntray", pestle: "mortar", press: "juicer", "mushroom-log": "mushroomlog", "sprout-jar": "sproutjar",
  garden: "bed", soil: "bed", "fruit-tree": "tree", "hen-house": "henhouse", fishing: "boat",
};
export const resolveTool = (t) => ALIAS[t] || t;

// emoji used by the fallback (no WebGL) when the caller gives no contents
export const ICON = {
  pot: "🍲", pan: "🍳", oven: "🔥", airfryer: "🌀", popcorn: "🍿", blender: "🌀", toaster: "🍞", steamer: "♨️",
  grill: "🔥", pressure: "♨️", kettle: "🫖", fridge: "🧊", freezer: "🧊", dehydrator: "🌬️", suntray: "☀️",
  smoker: "💨", mortar: "🥣", grinder: "⚙️", mill: "🪨", churn: "🧈", juicer: "🍋", jar: "🫙", proving: "🍞",
  bowl: "🥣", bed: "🌱", tree: "🌳", greenhouse: "🏡", beehive: "🐝", henhouse: "🐔", dairy: "🥛", boat: "⛵",
  mushroomlog: "🍄", sproutjar: "🌱",
};

// what each piece shows in the gallery (sample contents / heat), so every model is checked with something inside
export const SAMPLE = {
  pot: { contents: ["🍚", "💧"], heat: "med" }, pan: { contents: ["🥚", "🧅"], heat: "high" },
  oven: { contents: [], heat: "med" }, airfryer: { contents: ["🍠"] }, popcorn: { contents: ["🌽"] },
  blender: { contents: ["🍓", "🍌"] }, toaster: { contents: [] }, steamer: { contents: ["🥟"], heat: "med" },
  grill: { contents: ["🌽", "🍗"], heat: "high" }, pressure: { contents: ["🫘"], heat: "high" },
  kettle: { contents: ["💧"] }, fridge: { contents: ["🍗", "🧄"] }, freezer: { contents: ["🫐", "🥭"] },
  dehydrator: { contents: ["🍎"] }, suntray: { contents: ["🍅", "🍇"] }, smoker: { contents: ["🐟"] },
  mortar: { contents: ["🌿", "🧄"] }, grinder: { contents: ["☕"] }, mill: { contents: ["🌾"] },
  churn: { contents: ["🥛"] }, juicer: { contents: ["🍊"] }, jar: { contents: ["🥬", "🧂"] },
  proving: { contents: [] }, bowl: { contents: ["🥣", "🍓"] }, bed: { crop: "tomato" }, tree: { crop: "apple" },
  greenhouse: { crop: "pepper" }, beehive: {}, henhouse: {}, dairy: {}, boat: {}, mushroomlog: {}, sproutjar: {},
};
