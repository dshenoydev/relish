// Proof for the left-out-food rule: generate many months across every allergy and eating pattern, audit every cell.
// Run: node --experimental-json-modules scripts/meals/test-engine.mjs [months=1200]
import { generateMonth, auditMonth, reroll, reshuffle, poolFor } from "../../src/plate/meals/engine.js";
import { ALLERGENS, PATTERNS } from "../../src/plate/meals/rules.js";
import { DEFAULT_PREFS } from "../../src/plate/meals/store.js";
const N = +(process.argv[2] || 1200);
const ids = ALLERGENS.map((a) => a[0]);
let seed = 7; const r = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const combos = [];
for (const [pat] of PATTERNS) { combos.push({ pat, al: [] }); for (const a of ids) combos.push({ pat, al: [a] }); }
for (let i = 0; i < 160; i++) { const k = 2 + Math.floor(r() * 3), al = []; while (al.length < k) { const a = ids[Math.floor(r() * ids.length)]; if (!al.includes(a)) al.push(a); } combos.push({ pat: PATTERNS[Math.floor(r() * 5)][0], al }); }
let viol = 0, months = 0, empty = [], rerolls = 0, repeat = 0, cells = 0;
for (let m = 0; m < N; m++) {
  const c = combos[m % combos.length];
  const prefs = { ...DEFAULT_PREFS, out: { allergens: c.al, foods: [], noPork: m % 7 === 0, noBeef: m % 11 === 0 }, pattern: c.pat, snacks: true, drinks: true, batch: m % 3 === 0 ? 3 : 1, cuisines: m % 2 ? ["indian", "mexican"] : [] };
  let mo = generateMonth(prefs, { seed: m + 1, start: "2027-01-01", n: 28 });
  for (let k = 0; k < 4; k++) { const before = JSON.stringify(mo.days[k].meals.d?.dish); const n2 = reroll(mo, prefs, { day: k, slot: "d" }); if (mo.days[k].meals.d && n2.days[k].meals.d && mo.days[k].meals.d.dish === n2.days[k].meals.d.dish && mo.days[k].meals.d.state !== "kept" && mo.days[k].meals.d.cook !== "leftover") repeat++; mo = n2; rerolls++; }
  mo = reshuffle(mo, { ...prefs, drinks: !prefs.drinks }, "k").month;
  const bad = auditMonth(mo, prefs); viol += bad.length; months++;
  for (const d of mo.days) for (const s of ["b", "l", "d"]) { cells++; if (!d.meals[s]) empty.push(`${c.pat}/${c.al.join("+")}:${s}`); }
}
const tooFew = {};
for (const c of combos) { const prefs = { ...DEFAULT_PREFS, out: { allergens: c.al, foods: [], noPork: false, noBeef: false }, pattern: c.pat }; for (const s of ["b", "l", "d", "s", "k"]) { const n = poolFor(s, prefs).length; const need = s === "k" || s === "s" ? 3 : 6; if (n < need) (tooFew[`${c.pat}/${c.al.join("+") || "none"}`] ||= []).push(`${s}=${n}`); } }
console.log(`months ${months}, cells ${cells}, rerolls ${rerolls}, violations ${viol}, same-dish rerolls ${repeat}, empty main meals ${empty.length}`);
console.log(`combinations with a thin pool (<6 mains, <3 snack/drink): ${Object.keys(tooFew).length} of ${combos.length}`);
for (const [k, v] of Object.entries(tooFew).slice(0, 40)) console.log("  ", k, v.join(" "));
process.exit(viol ? 1 : 0);
