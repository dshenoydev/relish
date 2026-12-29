// What each food looks like on the 3D plate, and how big it is for its weight. Pure data and arithmetic (no three.js),
// so scripts/plate/test-plate3d.mjs can check it. Scale: the plate's radius is 1; x and y on a plate run 0 to 1.
// kinds: heap (many pieces on a mound), bowl, glass, mug, dish (a small saucer of sauce or fat), flat (stacked rounds),
// slice (stacked bread), whole (one object per piece; unit = grams of one), fillet.
const heap = (piece, color, size, o) => ({ kind: "heap", piece, color, size, ...o });
const bowl = (color, o) => ({ kind: "bowl", color, ...o });
const glass = (color, o) => ({ kind: "glass", color, ...o });
const dish = (color, o) => ({ kind: "dish", color, ...o });
const flat = (color, unit, o) => ({ kind: "flat", color, unit, ...o });
const whole = (color, unit, o) => ({ kind: "whole", color, unit, ...o });
const fillet = (color, o) => ({ kind: "fillet", color, unit: 110, ...o });

const L = {
  rice: heap("grain", "#fbf8ee", .034), "brown-rice": heap("grain", "#c9a26b", .034), oats: bowl("#e2cfa6"), quinoa: heap("ball", "#dcc48e", .02),
  pasta: heap("strand", "#efd28a", .05), noodles: heap("strand", "#ecd493", .05), "rice-noodles": heap("strand", "#f6f1e4", .05), soba: heap("strand", "#a98b6b", .05),
  couscous: heap("ball", "#ecd596", .018), bulgur: heap("ball", "#c99b5b", .02), millet: heap("ball", "#e8cf7a", .018),
  "wholewheat-bread": { kind: "slice", color: "#b98550", crust: "#7d4f28", unit: 32 }, "white-bread": { kind: "slice", color: "#f3e3c0", crust: "#b97a3c", unit: 28 },
  roti: flat("#e0b878", 40, { spots: "#a56a34" }), "wholewheat-roti": flat("#c99a5c", 40, { spots: "#8a5528" }), naan: flat("#eccb90", 90, { spots: "#b0743a", long: 1.35 }),
  "corn-tortilla": flat("#eec765", 26, { spots: "#c48a35" }), "flour-tortilla": flat("#f1ddb4", 45, { spots: "#bf8d55" }), pizza: flat("#e6b04c", 107, { spots: "#b8321f", thick: 2 }),
  potato: whole("#cfa766", 170, { sy: .72, sx: 1.25 }), fries: heap("stick", "#eab94e", .05), "sweet-potato": whole("#c2622d", 130, { sy: .6, sx: 1.6 }),
  corn: heap("ball", "#f5c83a", .032), popcorn: heap("puff", "#fdf4da", .05),
  "black-beans": heap("bean", "#2b2126", .038), "kidney-beans": heap("bean", "#7c2622", .044), chickpeas: heap("ball", "#dcb674", .038),
  lentils: bowl("#b9722f"), mung: heap("ball", "#7d8a3c", .024), tofu: heap("cube", "#f6efdc", .06), tempeh: heap("cube", "#b98d58", .06),
  edamame: heap("bean", "#86b945", .042), hummus: bowl("#dfc08a", { swirl: "#b9862f" }), "peanut-butter": dish("#b97a3a"),
  egg: whole("#f2dcc0", 50, { sy: .95, sx: 1.25, gloss: 1 }), "boiled-egg": { kind: "egg", color: "#ffffff", unit: 50 }, "scrambled-egg": heap("puff", "#f8d65a", .06),
  "chicken-breast": fillet("#d9a066"), "chicken-thigh": fillet("#b9733a"), salmon: fillet("#f08a5d", { lines: "#fbc3a4" }), cod: fillet("#f5eee2", { lines: "#e2d6c2" }),
  tilapia: fillet("#eadcc6", { lines: "#cfb894" }), tuna: fillet("#c98b7c"), sardines: { ...fillet("#9aa5ad"), unit: 24, slim: .5 }, bacon: heap("strip", "#a63d2c", .07),
  shrimp: heap("curl", "#f59a78", .06), "beef-mince": heap("puff", "#7a4630", .036), "lamb-mince": heap("puff", "#8a5138", .036),
  yogurt: bowl("#fdfbf4"), "greek-yogurt": bowl("#fffdf7", { swirl: "#eee6d4" }), milk: glass("#fbf9f2"), "milk-2": glass("#fbf9f2"), "soy-milk": glass("#f1e6cc"), kefir: glass("#fbf7ea"),
  "cottage-cheese": bowl("#fffaf0", { lumps: "#ffffff" }), cheddar: heap("cube", "#f2a63a", .05), mozzarella: heap("ball", "#fffbf0", .06), feta: heap("cube", "#fffdf6", .045),
  parmesan: heap("stick", "#f3dc9b", .03), ricotta: bowl("#fffaf0", { lumps: "#ffffff" }),
  spinach: heap("leaf", "#3f8d3a", .12), "spinach-cooked": heap("leaf", "#245c2a", .08, { low: 1 }), broccoli: heap("floret", "#3f8f3c", .1, { stem: "#9dc06b" }), carrot: heap("coin", "#f07e26", .065),
  tomato: whole("#dc3527", 120, { sy: .84, stalk: "#4b8a35", gloss: 1 }), cucumber: heap("coin", "#cfe6a8", .07, { edge: "#3f7d36" }), onion: heap("ring", "#d9a7c7", .07), "red-pepper": heap("strip", "#d62f24", .07),
  cauliflower: heap("floret", "#f7f0db", .1, { stem: "#dfe3bd" }), cabbage: heap("strip", "#bfdc9a", .07), peas: heap("ball", "#74b63a", .03), "green-beans": heap("stick", "#4f9a3c", .04),
  kale: heap("leaf", "#2f6b3a", .11), lettuce: heap("leaf", "#93c95a", .13), mushrooms: heap("cap", "#d8c2a3", .07), okra: heap("stick", "#5f9b42", .05),
  aubergine: heap("coin", "#efe2bd", .08, { edge: "#4b2a52" }), courgette: heap("coin", "#e6ecb6", .07, { edge: "#4d8a3a" }), beetroot: heap("coin", "#8e1f4d", .07),
  garlic: whole("#faf3e4", 5, { sy: .9, small: 1 }), ginger: whole("#d8b27a", 12, { sx: 1.5, sy: .7, small: 1 }), coriander: heap("leaf", "#4fa043", .06), seaweed: heap("leaf", "#1f3d2c", .07),
  apple: whole("#cf2f2a", 180, { sy: .9, stalk: "#6b4a2a", gloss: 1 }), banana: { kind: "banana", color: "#f6d23c", unit: 118 }, orange: whole("#f6921e", 140, { sy: .96, stalk: "#5f8f3a" }),
  mango: whole("#f3a528", 200, { sx: 1.35, sy: .8, gloss: 1 }), grapes: heap("ball", "#6f3f86", .05, { gloss: 1 }), strawberries: heap("berry", "#dc2c38", .065, { stem: "#4f9a3c" }), blueberries: heap("ball", "#3f4f94", .038),
  "brussels-sprouts": heap("ball", "#8fb84a", .062, { bits: 1 }), pomegranate: heap("ball", "#b51a37", .026, { gloss: 1 }), guava: whole("#a9c957", 100, { sy: .95 }), papaya: heap("cube", "#f5853a", .065), pineapple: heap("cube", "#f8d24a", .065),
  watermelon: heap("cube", "#ea4650", .075), kiwi: heap("coin", "#8fbf3c", .07, { edge: "#7a5a35" }), pear: whole("#c6cf56", 178, { sy: 1.25, taper: 1, stalk: "#6b4a2a" }), peach: whole("#f39b6d", 150, { sy: .92, stalk: "#5f8f3a" }),
  dates: heap("bean", "#6b3a1e", .055, { gloss: 1 }), raisins: heap("bean", "#4c2a35", .026), avocado: { kind: "avocado", color: "#d7e08a", unit: 100 },
  "lemon-juice": dish("#f7e27a"), "orange-juice": glass("#f9a52a"), almonds: heap("nut", "#a8683a", .038), walnuts: heap("puff", "#a97a4c", .05), cashews: heap("curl", "#ecd3a3", .042), peanuts: heap("bean", "#c48b50", .032),
  pistachios: heap("nut", "#a9b863", .034), chia: heap("ball", "#3c3a40", .014), flax: heap("nut", "#8a5328", .018), sesame: heap("nut", "#f3e6c8", .016), tahini: dish("#d9b881"), "sunflower-seeds": heap("nut", "#b3a78f", .024), "pumpkin-seeds": heap("nut", "#6f8a48", .03),
  "olive-oil": dish("#c4b12c", { clear: 1 }), "canola-oil": dish("#f2cf4c", { clear: 1 }), "coconut-oil": dish("#fdfcf6"), ghee: dish("#f2c23f", { clear: 1 }), butter: heap("cube", "#f8dc7a", .07), "coconut-milk": bowl("#fffdf8"),
  cream: dish("#fff9ec"), mayonnaise: dish("#fbf0c9"), ketchup: dish("#b7201a"), salsa: dish("#cc3a22"), "soy-sauce": dish("#2d1a14"), miso: dish("#a8662d"), honey: dish("#e3971c", { clear: 1 }), sugar: dish("#ffffff"), jam: dish("#9c1b36"),
  "dark-chocolate": heap("cube", "#3d2217", .06), granola: bowl("#c08a45", { lumps: "#8a5a2c" }), "ice-cream": { kind: "scoop", color: "#fbeecb", unit: 66 }, cola: glass("#3a1a12"),
  tea: { kind: "mug", color: "#b5652a" }, coffee: { kind: "mug", color: "#2e1a12" }, water: glass("#bfe3f2", { clear: 1 }), "tomato-soup": bowl("#d8472b"), minestrone: bowl("#c65a2c", { lumps: "#6fa244" }),
};
L.mozzarella.gloss = 1;

// foods outside the core list (the world pantry, pasted recipes, combined dishes): read the name, then the food group
const BY_NAME = [
  [/brussels|sprouts?\b/i, heap("ball", "#8fb84a", .062)],
  [/\b(water|juice|soda|cola|lassi|smoothie|milkshake|beer|wine|drink|sharbat|chaas|buttermilk)\b/i, glass("#f0c27a")],
  [/\b(tea|chai|coffee|latte|cocoa)\b/i, { kind: "mug", color: "#a8682f" }],
  [/\b(dosa|roti|chapati|paratha|naan|puri|poori|tortilla|pancake|crepe|injera|pita|flatbread|uttapam|thepla|omelet|omelette|pizza|quesadilla)\b/i, flat("#dcae66", 60, { spots: "#9c6230" })],
  [/\b(idli|dhokla|dumpling|momo|bao|laddu|ladoo|falafel|vada|bonda|kofta|meatballs?)\b/i, heap("puff", "#f0e4c8", .085)],
  [/\b(bread|toast|sandwich|burger|bagel|bun|roll)\b/i, { kind: "slice", color: "#d9a862", crust: "#94602e", unit: 45 }],
  [/\b(rice|biryani|pulao|pilaf|pilau|paella|jollof|khichdi|risotto|poha|upma|couscous|quinoa)\b/i, heap("grain", "#e3b45f", .034)],
  [/\b(noodles?|pasta|spaghetti|macaroni|lasagna|chow mein|ramen|pad thai)\b/i, heap("strand", "#e6bb66", .05)],
  [/\b(salad|greens|leaves|saag|palak|spinach|kale|lettuce)\b/i, heap("leaf", "#5b9c44", .1)],
  [/\b(soup|stew|curry|dal|daal|sambar|rasam|chili|gumbo|kadhi|porridge|oatmeal|yogh?urt|raita|pudding|kheer|dip|chutney|sauce|gravy|masala)\b/i, bowl("#c9772c")],
  [/\b(fish|salmon|trout|mackerel|chicken|turkey|steak|pork|lamb|beef|duck|goat)\b/i, fillet("#b9763f")],
  [/\b(nuts?|seeds?|almond|cashew|peanut)\b/i, heap("nut", "#b07a45", .036)], [/\b(beans?|peas|chickpeas?|rajma|chana)\b/i, heap("bean", "#9a5b34", .04)],
  [/\b(cake|cookie|biscuit|chocolate|brownie|bar|barfi|burfi)\b/i, heap("cube", "#a66a3a", .08)], [/\b(oil|ghee|butter|syrup|honey)\b/i, dish("#edc14a")],
];
const BY_GROUP = { grain: heap("grain", "#e6cd95", .036), pulse: bowl("#b9722f"), veg: heap("cube", "#6fa244", .06), fruit: heap("cube", "#f08a4b", .065), protein: fillet("#b9763f"), nut: heap("nut", "#b07a45", .036), dairy: bowl("#fdfbf4"), fat: dish("#edc14a"), extra: bowl("#c9772c") };
export const CORE_LOOKS = L;
export function lookOf(f) {
  if (!f) return BY_GROUP.extra;
  const k = String(f.k).replace(/-dry$/, "");
  if (L[k] && !f.dish) return L[k];
  const hit = BY_NAME.find(([re]) => re.test(f.name || ""));
  return hit ? hit[1] : BY_GROUP[f.g] || BY_GROUP.extra;
}

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** Size for a weight: r = footprint radius, h = height, n = how many pieces. More grams is never smaller. */
export function sizeOf(look, grams) {
  const g = clamp(grams || 0, 0.5, 1500), c = Math.cbrt(g);
  switch (look.kind) {
    case "heap": { const r = clamp(.058 * c, .07, .46); return { r, h: r * (look.low ? .32 : .52), n: 1 }; }
    case "bowl": { const r = clamp(.05 * c, .13, .4); return { r, h: r * .72, n: 1 }; }
    case "glass": { const h = clamp(.07 * c, .12, .62); return { r: clamp(.026 * c, .085, .16), h, n: 1 }; }
    case "mug": { const h = clamp(.045 * c, .12, .34); return { r: clamp(.028 * c, .1, .17), h, n: 1 }; }
    case "dish": { const r = clamp(.055 * c, .075, .26); return { r, h: r * .34, n: 1 }; }
    default: {                                        // things you count: whole ones, then a smaller last one
      const unit = look.unit || 100, raw = g / unit, n = clamp(Math.ceil(raw - .12), 1, 6), part = n > 1 ? 1 : clamp(Math.cbrt(raw), .45, 1.5);
      const one = look.kind === "flat" ? clamp(.094 * Math.cbrt(unit), .24, .4) : look.kind === "slice" ? .2 : look.kind === "fillet" ? .056 * Math.cbrt(unit) : look.small ? .06 : .031 * Math.cbrt(unit);
      const stack = look.kind === "flat" || look.kind === "slice" || look.kind === "fillet", r1 = one * part;
      const extra = raw > 6 ? clamp(Math.cbrt(raw / 6), 1, 1.4) : 1;
      return { r: (stack ? r1 * (1 + .04 * (n - 1)) : n === 1 ? r1 : r1 * (1 + .5 * Math.sqrt(n))) * extra, one: r1 * extra, h: r1 * (stack ? .16 * n + .1 : 1.6), n };
    }
  }
}
/** A full plate shrinks everything a little, by the same amount, so portions still compare with each other. */
export const crowd = (radii) => { const a = radii.reduce((s, r) => s + r * r, 0); return a > .5 ? Math.max(.5, Math.sqrt(.5 / a)) : 1; };

/** Height of the plate's surface at distance r from its middle (0 on the table beside it). */
export const PROFILE = [[0, .035], [.66, .035], [.74, .05], [.8, .085], [.9, .115], [.985, .135]];
export function groundY(r) {
  if (r >= 1) return 0;
  for (let i = 1; i < PROFILE.length; i++) { const [r0, y0] = PROFILE[i - 1], [r1, y1] = PROFILE[i]; if (r <= r1) return y0 + ((y1 - y0) * (r - r0)) / (r1 - r0); }
  return PROFILE.at(-1)[1];
}
