// Deterministic exports for "Ask Relish": everything here is built from the plan data or the visible
// conversation. No model calls.
import { foodTable } from "../data";
import { checkLine, mergeChecks } from "../../lib/labelCheck.js";
import { NUTRIENTS, coverage } from "../planner/engine";
import { PRESETS } from "../planner/planStore";
import { PATTERNS, GOALS } from "../planner/PlanBuilder";
import { stripLinks } from "./sections";
import { heightText, weightText } from "../../ui/units.jsx";

const fmtG = (g) => (g >= 1000 ? `${(Math.round(g / 100) / 10).toLocaleString()} kg` : `${Math.max(1, Math.round(g))} g`);
const label = (pairs, k) => pairs.find(([x]) => x === k)?.[1] || k;

export const foodName = (s) => s.as || foodTable[s.food]?.name || s.food;
/** Name for a shopping list: drops per-serving notes like ", 300 ml" or ", 3 slices" (the list gives the total). */
export const listName = (s) => foodName(s).replace(/(,\s*\d[^,]*)+$/, "").trim();
/** A search term for a store: the part before the first comma, without notes in brackets ("tomato, ripe" -> "tomato"). */
export const shopName = (s) => listName(s).split(",")[0].replace(/\s*\([^)]*\)/g, "").trim() || listName(s);

export function daysLabel(s) {
  const p = PRESETS.find((x) => JSON.stringify(x.on) === JSON.stringify(s.on));
  return p ? p.name.replace(/^The /, "") : Object.keys(s.on || {}).join(", ").replace(/-/g, " ") || "";
}

export function batchTitle(b) {
  return b ? `Week ${b.week}, ${b.cookDay} (${b.days} days)` : "";
}

/** Coverage rows for the average day of the month, lowest first among targets. */
export function coverageRows(t, monthAvg) {
  if (!t) return [];
  const cov = coverage(monthAvg, t);
  return NUTRIENTS.filter(([k]) => cov[k]).map(([k, lab, , kind]) => ({ key: k, label: lab, kind, pct: Math.round(cov[k].ratio * 100) }));
}

export function lowestRows(rows, n = 4) {
  return rows.filter((r) => r.kind === "target" && r.pct < 100).sort((a, b) => a.pct - b.pct).slice(0, n);
}

/** The plan summary sent with each chat request. No weight or height: the server does not need them. */
export function chatContext(s, model, batchIdx = 0) {
  const { t, plan, monthAvg, people } = model;
  const rows = coverageRows(t, monthAvg);
  const b = plan?.batches?.[batchIdx] || plan?.batches?.[0];
  const later = (plan?.batches || []).filter((x) => x !== b).flatMap((x) => x.dishes.map((d) => d.name));
  return {
    profile: {
      age: s.age, sex: s.sex, pattern: label(PATTERNS, s.pattern).toLowerCase(), goal: label(GOALS, s.goal).toLowerCase(),
      days: daysLabel(s), people, excludes: s.excludes || [], allergies: s.allergies || [],
    },
    proteinG: t ? Math.round(t.protein) : null,
    coverage: rows.map(({ label: l, pct }) => ({ label: l, pct })),
    lowest: lowestRows(rows).map((r) => r.label),
    batch: b ? { cookDay: b.cookDay, days: b.days, dishes: b.dishes.map((d) => d.name), addons: b.addons.map((a) => a.name) } : null,
    monthDishes: [...new Set(later)].slice(0, 30),
    labelChecks: mergeChecks((plan?.batches || []).flatMap(dishesOf)),
  };
}

// ---------- shopping ----------
export function shoppingText(b) {
  if (!b) return "";
  const lines = [`Relish shopping list: ${batchTitle(b)}`, ""];
  for (const s of b.shop) lines.push(`- ${listName(s)}: ${fmtG(s.grams)}`);
  lines.push("", `For: ${b.dishes.map((d) => d.name).join("; ")}${b.addons.length ? `; add-ons: ${b.addons.map((a) => a.name).join(", ")}` : ""}`);
  const check = checkLine(mergeChecks(dishesOf(b)));
  if (check) lines.push("", check);
  return lines.join("\n");
}

export function instacartItems(b) {
  return (b?.shop || []).map((s) => ({ name: shopName(s), display: listName(s), grams: Math.round(s.grams) }));
}

// ---------- recipes ----------
const DIET = { vegan: "https://schema.org/VeganDiet", vegetarian: "https://schema.org/VegetarianDiet" };

function dishesOf(b) {
  return b ? [...b.dishes, ...b.addons] : [];
}

export function recipesJsonLd(b) {
  const out = dishesOf(b).map((d) => ({
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: d.name,
    ...(d.why || d.check?.length ? { description: [d.why, checkLine(d.check)].filter(Boolean).join(" ") } : {}),
    ...(d.cuisine ? { recipeCuisine: d.cuisine } : {}),
    ...(d.slot ? { recipeCategory: { morning: "Breakfast", midday: "Lunch", evening: "Dinner", addon: "Side" }[d.slot] || d.slot } : {}),
    ...(DIET[d.diet] ? { suitableForDiet: DIET[d.diet] } : {}),
    ...(d.prepMinutes ? { totalTime: `PT${Math.round(d.prepMinutes)}M` } : {}),
    recipeYield: "1 serving",
    recipeIngredient: (d.ingredients || []).map((i) => `${Math.max(1, Math.round(i.grams))} g ${i.as || foodTable[i.food]?.name || i.food}`),
    recipeInstructions: (d.steps || []).map((text) => ({ "@type": "HowToStep", text })),
    ...(d.servingsToCook ? { comment: { "@type": "Comment", text: `This batch: cook about ${d.servingsToCook} servings.` } } : {}),
    publisher: { "@type": "Organization", name: "Relish" },
  }));
  return JSON.stringify(out, null, 2);
}

/** Paste-import text for Paprika, AnyList, Mela or Apple Notes: title, Ingredients, Directions, one recipe per block. */
export function recipesText(b) {
  return dishesOf(b).map((d) => {
    const lines = [d.name, ""];
    if (d.cuisine || d.prepMinutes) lines.push([d.cuisine, d.prepMinutes ? `${d.prepMinutes} min` : ""].filter(Boolean).join(" · "), "");
    if (d.servingsToCook) lines.push(`Servings: 1 (this batch: cook about ${d.servingsToCook})`, "");
    lines.push("Ingredients");
    for (const i of d.ingredients || []) lines.push(`${Math.max(1, Math.round(i.grams))} g ${i.as || foodTable[i.food]?.name || i.food}`);
    lines.push("", "Directions");
    (d.steps || []).forEach((s, i) => lines.push(`${i + 1}. ${s}`));
    if (d.check?.length) lines.push("", checkLine(d.check));
    if (d.keeps?.note) lines.push("", `Notes: ${d.keeps.note}`);
    lines.push("", "Source: Relish Nutrient Atlas");
    return lines.join("\n");
  }).join("\n\n----------\n\n");
}

// ---------- conversation ----------
export function conversationMarkdown(messages) {
  const date = new Date().toISOString().slice(0, 10);
  const body = messages.filter((m) => m.content).map((m) => `**${m.role === "user" ? "You" : "Relish"}:** ${stripLinks(m.content)}`).join("\n\n");
  return `# Ask Relish, ${date}\n\n${body}\n\n_Generated by an AI helper in the Relish Nutrient Atlas. Not medical advice._\n`;
}

// ---------- your own assistant ----------
export function assistantPrompt(s, model, messages, { includeBody = true, batchIdx = 0 } = {}) {
  const { t, plan, monthAvg } = model;
  const rows = coverageRows(t, monthAvg);
  const low = lowestRows(rows);
  const b = plan?.batches?.[batchIdx] || plan?.batches?.[0];
  const about = [
    `${s.sex === "female" ? "Woman" : "Man"}`,
    includeBody ? `${s.age} years, ${weightText(s.weightKg)}, ${heightText(s.heightCm)}` : "",
    `eats ${label(PATTERNS, s.pattern).toLowerCase()}`,
    `goal: ${label(GOALS, s.goal).toLowerCase()}`,
    daysLabel(s) ? `days: ${daysLabel(s)}` : "",
  ].filter(Boolean).join("; ");
  const lines = [
    "I'm planning my month of cooking with the Relish Nutrient Atlas (a whole-foods nutrition atlas). Please help me with food and cooking ideas based on the plan below.",
    "Ground rules: whole foods only (no supplements), no calorie counting, practical for an Indian home kitchen, and tell me plainly when something needs a doctor or a registered dietitian.",
    "",
    `About me: ${about}.`,
    (s.allergies || []).length ? `Allergies: ${s.allergies.join(", ")}.` : "",
    (s.excludes || []).length ? `I avoid: ${s.excludes.join(", ")}.` : "",
    t ? `Daily protein aim: about ${Math.round(t.protein)} g; water about ${t.water.toFixed(1)} L.` : "",
    "",
    "My plan's average day, as % of my target (sodium is % of the daily limit):",
    ...rows.map((r) => `- ${r.label}: ${r.pct}%`),
    "",
    low.length ? `Lowest: ${low.map((r) => `${r.label} (${r.pct}%)`).join(", ")}.` : "Every tracked nutrient is met.",
    "",
    b ? `This batch, ${batchTitle(b)}: ${b.dishes.map((d) => d.name).join("; ")}${b.addons.length ? `; daily add-ons: ${b.addons.map((a) => a.name).join(", ")}` : ""}.` : "",
    b ? checkLine(mergeChecks(dishesOf(b))) : "",
  ];
  const convo = messages.filter((m) => m.content);
  if (convo.length) {
    lines.push("", "What I've already asked the Relish helper:");
    for (const m of convo) lines.push(`${m.role === "user" ? "Me" : "Relish"}: ${stripLinks(m.content)}`);
  }
  lines.push("", "My question:");
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}

// ---------- browser helpers (moved to src/lib/clip.js so light pages can use them) ----------
export { copyText, download } from "../../lib/clip";
