// Checks the "How many people" answer: the month records it, and the shopping list scales with it while
// the meal picks do not change. Run: scripts/meals/run.sh test-people.mjs
import { generateMonth, monthItems } from "../../src/plate/meals/engine.js";
import { DEFAULT_PREFS } from "../../src/plate/meals/store.js";
import { shoppingList } from "../../src/plate/build/lib.js";

const flat = (groups) => groups.flatMap((g) => g.lines).reduce((m, l) => m.set(l.key, l.g), new Map());
let fail = 0;
const check = (name, ok) => { console.log((ok ? "PASS " : "FAIL ") + name); if (!ok) fail++; };

for (const people of [1, 2, 4]) {
  const prefs = { ...DEFAULT_PREFS, people, drinks: true, snacks: true, drinkKinds: [], snackKinds: [] };
  const month = generateMonth(prefs, { seed: 7 });
  check(`month records ${people} people`, month.people === people);
  const items = monthItems(month);
  check(`month has food items (${people})`, items.length > 0);
  const one = flat(shoppingList(items, 1));
  const many = flat(shoppingList(items, people));
  let scaled = one.size === many.size && one.size > 0;
  for (const [k, g] of one) if (Math.abs((many.get(k) || 0) - g * people) > 0.5) scaled = false;
  check(`shopping list grams scale x${people}`, scaled);
}
const a = generateMonth({ ...DEFAULT_PREFS, people: 1 }, { seed: 9 });
const b = generateMonth({ ...DEFAULT_PREFS, people: 4 }, { seed: 9 });
const same = JSON.stringify(a.days.map((d) => d.meals)) === JSON.stringify(b.days.map((d) => d.meals));
check("people does not change the meal picks", same);
process.exit(fail ? 1 : 0);
