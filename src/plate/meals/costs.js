// Rough RELATIVE cost tiers and "where do I find it" tags for the dish bank. These are not prices: prices change by place and
// date (see the cost cards for sources and the year). A tier says "this ingredient is usually among the cheaper / middling /
// pricier things per serving where most readers shop". Dried pulses, grains, eggs, seasonal vegetables are tier 1.
// shop tags: "sa" = easiest at a South Asian grocery (often also in big supermarkets, but not everywhere); "spec" = specialty
// shelf (Asian grocery, health-food shop or the world-foods aisle). No tag = ordinary supermarket.
import { DISHES } from "./dishes.js";

const T1 = "rice lentils chickpeas kidney-beans black-beans mung peas onion garlic ginger carrot cabbage potato sweet-potato banana apple oats millet egg boiled-egg tomato spinach spinach-cooked cauliflower cucumber lettuce canola-oil wholewheat-bread wholewheat-roti pasta corn-tortilla popcorn water tea coffee milk orange cottage-cheese sunflower-seeds peanuts watermelon corn green-beans courgette aubergine okra mushrooms coriander lemon-juice bulgur couscous soy-milk yogurt peanut-butter hummus salsa".split(" ");
const T3 = "salmon cod shrimp sardines tuna lamb-mince beef-mince almonds walnuts pistachios cashews avocado blueberries strawberries mango pineapple kiwi parmesan feta mozzarella cheddar tahini quinoa chia flax pumpkin-seeds olive-oil kale seaweed miso soba rice-noodles dates raisins guava pear grapes orange-juice greek-yogurt kefir".split(" ");
const SA = new Set("lentils mung millet wholewheat-roti ghee okra coriander".split(" "));
const SPEC = new Set("seaweed miso soba rice-noodles tahini kefir guava dates".split(" "));

/** 1 = cheaper, 2 = middling, 3 = pricier (relative, per serving, not a price). */
export const costOfFood = (k) => (T1.includes(k) ? 1 : T3.includes(k) ? 3 : 2);
export const shopTag = (k) => (SA.has(k) ? "sa" : SPEC.has(k) ? "spec" : "");

/** Average tier of a dish weighted by grams, and the list of ingredients that need a special shop. */
export function dishCost(d) {
  const g = d.ing.reduce((a, [, w]) => a + w, 0) || 1;
  const tier = d.ing.reduce((a, [k, w]) => a + costOfFood(k) * w, 0) / g;
  // proteins and nuts are small by weight but decide the bill: count tier-3 ingredients too
  const dear = d.ing.filter(([k]) => costOfFood(k) === 3).length;
  return { tier: Math.round((tier + dear * 0.25) * 100) / 100, dear };
}
export const dishBand = (d) => { const c = dishCost(d).tier; return c <= 1.45 ? 1 : c <= 1.9 ? 2 : 3; };
export const needsOf = (d) => ({
  sa: d.ing.filter(([k]) => SA.has(k)).map(([k]) => k),
  spec: d.ing.filter(([k]) => SPEC.has(k)).map(([k]) => k),
});

export const BAND_NAME = { 1: "Lower cost", 2: "Middle cost", 3: "Higher cost" };
export const BAND_COUNT = DISHES.reduce((o, d) => { const b = dishBand(d); o[b] = (o[b] || 0) + 1; return o; }, {});
