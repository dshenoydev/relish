// Reference cards (docs/card-depth-schema.md): which terms have one, and a cached loader. The manifest is written by
// scripts/refcards/build.py, so pages that only show a word never download a card.
import manifest from "./manifest.json";

const FILES = import.meta.glob("./cards/*.json");
const cache = new Map();

/** card id for a glossary entry id, or undefined */
export const cardForTerm = (glossaryId) => manifest.glossary[glossaryId];
/** card id for a /nutrients/<id> page, or undefined */
export const cardForNutrient = (nutrientId) => manifest.nutrient[nutrientId];
export const CARD_IDS = Object.keys(manifest.cards);
export const cardMeta = (id) => manifest.cards[id];

export function loadCard(id) {
  if (!cache.has(id)) {
    const f = FILES[`./cards/${id}.json`];
    cache.set(id, f ? f().then((m) => m.default) : Promise.resolve(null));
  }
  return cache.get(id);
}
