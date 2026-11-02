// Grounded-world photographs for the arcade, taken ONLY from src/atlas/data/images.json (Wikimedia Commons thumbnails
// with a credit line, the same set the atlas uses). A food or a cabinet gets a photo only when the picture shows that
// food as people eat or buy it (checked by eye on 2026-11-02: plants in a field, live animals and botanical drawings were
// left out). Foods without a photo fall back to a muted, flat token in the Grounded world; the gaps are listed in
// docs/play.md "Image gaps" for the imagery pass.
import EXTRACT from "../data/atlas-images.json";
const IMAGES = EXTRACT.images;

// deck food id -> images.json key
const FOOD_PHOTO = {
  "ifct:B013": "Lentil",          // masoor dal: three dry lentils
  "usda:172421": "Lentil soup",   // cooked lentils
  "usda:173757": "Chana masala",  // cooked chickpeas
  "ifct:M004": "Boiled egg",
  "usda:171284": "Dahi (curd)",
  "ifct:H001": "Almond",
  "ifct:A010": "Finger millet",   // ragi ear heads
  "ifct:A011": "Flattened rice",  // poha
  "ifct:E028": "Guava",
  "usda:169910": "Mango",
  "ifct:F014": "Sweet potato",
  "ifct:D076": "Tomato",
};

const entry = (key) => {
  const im = key && IMAGES[key];
  return im?.thumb ? { src: im.thumb, credit: im.credit, page: im.page, key } : null;
};

export const foodPhoto = (id) => entry(FOOD_PHOTO[id]);
export const photo = (key) => entry(key);
export const FOOD_PHOTO_IDS = Object.keys(FOOD_PHOTO);
