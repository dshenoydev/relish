// The arcade's food deck: games/foods-lite.json (per 100 g, USDA FoodData Central + IFCT 2017) plus how each food is
// drawn. Numbers come ONLY from foods-lite; `group` and `plant` are plain classification, not claims. A food's voxel
// sprite renders when its key is in sprites.json (written by the slicing script); otherwise an emoji token stands in.
import DATA from "../../articles/games/foods-lite.json";
import SPRITES from "./sprites.json";

export const UNITS = DATA.units;
export const NUTRIENT_LABEL = { protein: "protein", fiber: "fibre", iron: "iron", calcium: "calcium", vitaminC: "vitamin C", potassium: "potassium" };
export const NUTRIENT_COLOR = { protein: "#c9452e", fiber: "#86a24c", iron: "#7a2e1a", calcium: "#3e4a6d", vitaminC: "#e3a33b", potassium: "#b27d2b" };

// id -> [emoji, group, plant?]
const META = {
  "ifct:B013": ["🥣", "legume", 1], "usda:172421": ["🥣", "legume", 1], "ifct:B010": ["🫛", "legume", 1], "ifct:B001": ["🫘", "legume", 1],
  "usda:173757": ["🧆", "legume", 1], "ifct:B020": ["🫘", "legume", 1], "ifct:B024": ["🫘", "legume", 1], "usda:172475": ["🧈", "legume", 1],
  "ifct:L003": ["🧀", "dairy", 0], "ifct:M004": ["🥚", "animal", 0], "usda:171077": ["🍗", "animal", 0], "usda:171955": ["🐟", "animal", 0],
  "usda:170894": ["🥛", "dairy", 0], "usda:171284": ["🥛", "dairy", 0], "ifct:L002": ["🥛", "dairy", 0], "usda:173414": ["🧀", "dairy", 0],
  "ifct:H012": ["🥜", "nut", 1], "ifct:H001": ["🌰", "nut", 1], "ifct:H011": ["🌾", "nut", 1], "usda:170187": ["🌰", "nut", 1],
  "ifct:A010": ["🌾", "grain", 1], "ifct:A015": ["🍚", "grain", 1], "ifct:A019": ["🫓", "grain", 1], "ifct:A011": ["🍚", "grain", 1],
  "ifct:C033": ["🥬", "greens", 1], "ifct:C019": ["🌿", "greens", 1], "ifct:C002": ["🥬", "greens", 1], "ifct:C020": ["🌿", "greens", 1],
  "usda:168421": ["🥬", "greens", 1], "usda:170379": ["🥦", "veg", 1], "ifct:D036": ["🥦", "veg", 1], "ifct:D061": ["🫛", "veg", 1],
  "usda:169260": ["🫑", "veg", 1], "ifct:E021": ["🟢", "fruit", 1], "ifct:E028": ["🍐", "fruit", 1], "usda:169097": ["🍊", "fruit", 1],
  "ifct:E009": ["🍌", "fruit", 1], "usda:169910": ["🥭", "fruit", 1], "usda:171688": ["🍎", "fruit", 1], "ifct:E018": ["🟤", "fruit", 1],
  "ifct:F006": ["🥔", "veg", 1], "ifct:F014": ["🍠", "veg", 1], "ifct:D076": ["🍅", "veg", 1], "ifct:H007": ["🥥", "fruit", 1],
};

export const spriteKey = (id) => id.replace(":", "-");
export const spriteUrl = (id) => (SPRITES.ready.includes(spriteKey(id)) ? `/play/sprites/${spriteKey(id)}.webp` : null);

export const FOODS = Object.entries(DATA.foods).map(([id, f]) => {
  const [emoji, group, plant] = META[id] || ["🍽️", "other", 1];
  return { id, ...f, emoji, group, plant: !!plant, sprite: spriteUrl(id) };
});
export const FOOD = Object.fromEntries(FOODS.map((f) => [f.id, f]));

/** Source line for any game built on this deck. */
export const DECK_SOURCE = {
  text: "Numbers per 100 g from USDA FoodData Central (SR Legacy) and the Indian Food Composition Tables 2017 (ICMR-NIN).",
  links: [
    { label: "USDA FoodData Central", url: "https://fdc.nal.usda.gov/" },
    { label: "IFCT 2017", url: "https://www.nin.res.in/ebooks/IFCT2017.pdf" },
  ],
};

export const value = (food, n) => food.per100g?.[n] ?? 0;
export const fmt = (food, n) => `${value(food, n)} ${UNITS[n]}`;
