// "How much is a serving?" on /plate/build (ask C210). What one serving looks like, in each guide's own words.
// Every `text` is copied exactly from the page at `url`, read on `read` (method FULL = the whole page or table was read).
// No daily targets: guides that tie their amounts to body weight or calories are quoted only for their serving sizes,
// never for how many to eat. Checked by scripts/plate/test-servings.mjs.
//
// Left out, and why (read 2027-01-01):
//  - USDA MyPlate food group pages (myplate.gov): the site did not answer (its name no longer resolves), so not quoted.
//  - ICMR-NIN Dietary Guidelines for Indians 2024 (nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf, read in full):
//    it gives grams per day for set body weights and meal plans, not what one serving of a food group looks like.
//  - Australian Guide to Healthy Eating serve sizes (eatforhealth.gov.au): the site did not answer.

const READ = "2027-01-01";
const US = {
  guide: "Dietary Guidelines for Americans, 2025–2030: Daily Servings by Calorie Level (serving size examples column)",
  country: "United States",
  url: "https://www.realfood.gov/documents/Daily%20Serving%20Sizes.pdf",
  read: READ,
  method: "FULL",
};
const NHS5 = {
  guide: "NHS: 5 A Day portion sizes (page last reviewed 19 July 2022)",
  country: "United Kingdom",
  url: "https://www.nhs.uk/live-well/eat-well/5-a-day/portion-sizes/",
  read: READ,
  method: "FULL",
};
const NHSW = {
  guide: "NHS: Water, drinks and hydration (quoting the Eatwell Guide)",
  country: "United Kingdom",
  url: "https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/",
  read: READ,
  method: "FULL",
};

/** The plate's sections, in the order the panel shows them. Keys match PLATE_ZONES / PLATE_SIDES in build/lib.js. */
export const SERVING_SECTIONS = [
  { section: "veg", label: "Vegetables" },
  { section: "fruit", label: "Fruits" },
  { section: "grains", label: "Whole grains" },
  { section: "protein", label: "Protein" },
  { section: "dairy", label: "Dairy" },
  { section: "drink", label: "Water" },
  { section: "oil", label: "Oils" },
];

export const SERVINGS = [
  // vegetables
  { section: "veg", ...US, text: "1 cup raw or cooked; 2 cups leafy greens" },
  { section: "veg", ...NHS5, text: "An adult portion of fruit or vegetables is 80g." },
  { section: "veg", ...NHS5, kind: "Green vegetables", text: "A portion is 2 broccoli spears, 2 heaped tablespoons of cooked spinach or 4 heaped tablespoons of cooked kale, spring greens or green beans." },
  { section: "veg", ...NHS5, kind: "Cooked vegetables", text: "For example, a portion is 3 heaped tablespoons of cooked vegetables, such as carrots, peas or sweetcorn, or 8 cauliflower florets." },
  { section: "veg", ...NHS5, kind: "Salad vegetables", text: "A portion is 3 celery sticks, a 5cm piece of cucumber, 1 medium tomato or 7 cherry tomatoes." },
  { section: "veg", ...NHS5, kind: "Potatoes", text: "Potatoes don't count towards your 5 A Day. This is the same for yams, cassava and plantain, too." },
  { section: "veg", ...NHS5, kind: "Children", text: "As a rough guide, 1 portion is the amount they can fit in the palm of their hand." },
  // fruit
  { section: "fruit", ...US, text: "1 cup raw; ½ cup dried" },
  { section: "fruit", ...NHS5, text: "An adult portion of fruit or vegetables is 80g." },
  { section: "fruit", ...NHS5, kind: "Medium fresh fruit", text: "A portion is 1 piece of fruit, such as 1 apple, banana, pear, orange or nectarine." },
  { section: "fruit", ...NHS5, kind: "Small fresh fruit", text: "A portion is 2 or more small fruit – for example, 2 plums, 2 satsumas, 2 kiwi fruit, 3 apricots, 6 lychees, 7 strawberries or 14 cherries." },
  { section: "fruit", ...NHS5, kind: "Large fresh fruit", text: "A portion is half a grapefruit, 1 slice of papaya, 1 slice of melon (5cm slice), 1 large slice of pineapple or 2 slices of mango (5cm slices)." },
  { section: "fruit", ...NHS5, kind: "Dried fruit", text: "A portion of dried fruit is around 30g. This is about 1 heaped tablespoon of raisins, currants or sultanas, 1 tablespoon of mixed fruit, 2 figs, 3 prunes or 1 handful of dried banana chips." },
  { section: "fruit", ...NHS5, kind: "Juices and smoothies", text: "Unsweetened 100% fruit juice, vegetable juice and smoothies can only ever count as a maximum of 1 portion of your 5 A Day." },
  // whole grains
  { section: "grains", ...US, text: "½ cup cooked oats, brown rice, barley, quinoa, or buckwheat; 1 slice bread; 1 tortilla" },
  // protein
  { section: "protein", ...US, text: "3 oz cooked meat, poultry, or seafood; 1 egg; ½ cup beans, peas, or lentils; 1 oz nuts or seeds; 2 tbsp nut or seed butter; 3 oz soy" },
  { section: "protein", ...NHS5, kind: "Pulses and beans (counted as a vegetable portion in this guide)", text: "A portion is 3 heaped tablespoons of baked beans, haricot beans, kidney beans, cannellini beans, butter beans or chickpeas." },
  // dairy
  { section: "dairy", ...US, text: "1 cup milk; ¾ cup yogurt; 1 oz cheese" },
  // water
  { section: "drink", ...NHSW, text: "In the Eatwell Guide, the government recommends that people should aim to drink 6 to 8 cups or glasses of fluid a day." },
  { section: "drink", ...NHSW, text: "Water, lower-fat milk and lower-sugar drinks, including tea and coffee, all count as part of your daily intake." },
  // oils
  { section: "oil", ...US, text: "1 tsp olive oil or butter" },
];

/** Entries for one section, grouped by country in first-seen order: [{ country, guide, url, read, method, lines: [...] }]. */
export function servingsFor(section) {
  const groups = [];
  for (const e of SERVINGS) {
    if (e.section !== section) continue;
    let g = groups.find((x) => x.guide === e.guide);
    if (!g) { g = { country: e.country, guide: e.guide, url: e.url, read: e.read, method: e.method, lines: [] }; groups.push(g); }
    g.lines.push({ kind: e.kind || "", text: e.text });
  }
  return groups;
}

/** "1 January 2027" from "2027-01-01", without time-zone drift. */
export function readDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${y}`;
}
