// Which action goes with the line a reader actually sees. Pure (node tests import it).
// A tailor variant file may give a block its own actions: blocks["arc.plan.N"].actions[situation] =
// { kind, items, recipe, avoid, remind }. That set replaces the article's own, whole.
// Without one, a reader who does not shop or cook for this (dining hall, someone else cooks) gets no shopping list
// or recipe: the article's list belongs to the sentence they are no longer reading.
const NO_KITCHEN = new Set(["dining_hall", "someone_else"]);

export function actionFor(base, block, situation) {
  if (!situation) return { act: base, own: true };
  const given = block?.actions?.[situation];
  if (given) return { act: given, own: false };
  if (NO_KITCHEN.has(situation)) return { act: base ? { kind: "do" } : null, own: false };
  return { act: base, own: true };
}
