import { generateMonth, auditMonth } from "../../src/plate/meals/engine.js";
import { DEFAULT_PREFS } from "../../src/plate/meals/store.js";
import { dishById } from "../../src/plate/meals/dishes.js";
import { dishBand, BAND_COUNT } from "../../src/plate/meals/costs.js";
import { coverage, prepLine } from "../../src/plate/meals/coverage.js";
const base = { ...DEFAULT_PREFS, lean: "indian", openness: 0.5, budget: "lean", shops: ["sa", "supermarket"], gear: ["stove", "oven", "ip", "none"], pattern: "vegetarian", batch: 3, drinks: true, snacks: true };
for (const [name, p] of [["default-sa-lean", base], ["open", { ...base, openness: 1 }], ["no-lean", { ...base, lean: undefined, budget: undefined }], ["supermarket only", { ...base, shops: ["supermarket"] }]]) {
  const m = generateMonth(p, { seed: 7 }); const cells = m.days.flatMap((d) => Object.entries(d.meals).filter(([s, c]) => c && "bld".includes(s)).map(([, c]) => dishById[c.dish]));
  const ind = cells.filter((d) => d.cu.includes("indian")).length, bands = [0, 0, 0, 0]; cells.forEach((d) => bands[dishBand(d)]++);
  console.log(name, "indian share", (ind / cells.length).toFixed(2), "bands", bands.slice(1).join("/"), "violations", auditMonth(m, p).length);
  if (name === "default-sa-lean") { const c = coverage(m); console.log(Object.entries(c).map(([k, v]) => `${k}:${v.high}${v.level[0]}`).join(" ")); console.log(prepLine(m)); }
}
console.log("bank bands", JSON.stringify(BAND_COUNT));
