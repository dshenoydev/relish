#!/usr/bin/env node
// Pulls country-level micronutrient indicators from the World Bank API (most recent non-empty value
// per country) and writes src/atlas/data/worldbank.json keyed by ISO 3166-1 numeric code, which is
// the id used by world-atlas/countries-110m.json. Re-run any time: node scripts/atlas/fetch-worldbank.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import countries from "i18n-iso-countries";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "src/atlas/data/worldbank.json");

const INDICATORS = [
  { id: "SH.ANM.ALLW.ZS", key: "anaemiaWomen", nutrient: "iron", label: "Anaemia, women 15–49", unit: "%", higherIsWorse: true },
  { id: "SH.ANM.CHLD.ZS", key: "anaemiaChildren", nutrient: "iron", label: "Anaemia, children 6–59 months", unit: "%", higherIsWorse: true },
  { id: "SH.PRG.ANEM", key: "anaemiaPregnant", nutrient: "iron", label: "Anaemia, pregnant women", unit: "%", higherIsWorse: true },
  { id: "SN.ITK.VITA.ZS", key: "vitASupplement", nutrient: "vitamin-a", label: "Vitamin A supplementation coverage, children 6–59 months", unit: "%", higherIsWorse: false },
  { id: "SN.ITK.SALT.ZS", key: "iodisedSalt", nutrient: "iodine", label: "Households consuming iodised salt", unit: "%", higherIsWorse: false },
  { id: "SH.STA.STNT.ZS", key: "stunting", nutrient: null, label: "Stunting, children under 5", unit: "%", higherIsWorse: true },
];

async function pull(ind) {
  const url = `https://api.worldbank.org/v2/country/all/indicator/${ind.id}?format=json&mrnev=1&per_page=500`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${ind.id}: HTTP ${res.status}`);
  const [meta, rows] = await res.json();
  const out = {};
  for (const r of rows || []) {
    if (r.value == null || !r.countryiso3code) continue;
    const num = countries.alpha3ToNumeric(r.countryiso3code);
    if (!num) continue; // aggregates (regions, income groups) have no ISO numeric code
    out[String(num).padStart(3, "0")] = { v: Math.round(r.value * 10) / 10, y: Number(r.date), n: r.country.value };
  }
  return { ...ind, updated: meta.lastupdated, source: `https://data.worldbank.org/indicator/${ind.id}`, values: out };
}

const layers = [];
for (const ind of INDICATORS) {
  try {
    const l = await pull(ind);
    console.log(`${ind.id}: ${Object.keys(l.values).length} countries`);
    if (Object.keys(l.values).length >= 20) layers.push(l);
    else console.log(`  skipped (too sparse)`);
  } catch (e) {
    console.error(e.message);
  }
}
// ---- Passarelli et al. 2024, Lancet Global Health: modelled % of population with inadequate intake ----
const INTAKE_CSV = "https://raw.githubusercontent.com/cfree14/global_intake_inadequacies/HEAD/output/2018_national_nutrient_intake_inadequacy_estimates.csv";
const INTAKE_MAP = {
  Calcium: "calcium", Folate: "folate", Iodine: "iodine", Iron: "iron", Magnesium: "magnesium", Niacin: "niacin",
  Riboflavin: "riboflavin", Selenium: "selenium", Thiamin: "thiamin", "Vitamin A (RAE)": "vitamin-a", "Vitamin B12": "vitamin-b12",
  "Vitamin B6": "vitamin-b6", "Vitamin C": "vitamin-c", "Vitamin E": "vitamin-e", Zinc: "zinc",
};
try {
  const csv = await (await fetch(INTAKE_CSV)).text();
  const rows = csv.trim().split(/\r?\n/).slice(1).map((l) => l.split(",").map((x) => x.replace(/^"|"$/g, "")));
  const by = {};
  for (const [nutrient, , iso3, country, , , p] of rows) {
    const num = countries.alpha3ToNumeric(iso3);
    if (!num || !INTAKE_MAP[nutrient] || p === "NA") continue;
    (by[nutrient] ||= {})[String(num).padStart(3, "0")] = { v: Math.round(Number(p) * 1000) / 10, y: 2018, n: country };
  }
  for (const [nutrient, values] of Object.entries(by).sort()) {
    layers.push({
      id: `passarelli-${INTAKE_MAP[nutrient]}`, key: `intake-${INTAKE_MAP[nutrient]}`, nutrient: INTAKE_MAP[nutrient],
      label: `Inadequate intake: ${nutrient.replace(" (RAE)", "")}`, unit: "%", higherIsWorse: true,
      source: "https://doi.org/10.1016/S2214-109X(24)00276-6",
      sourceLabel: "Passarelli et al. 2024, Lancet Global Health (modelled, 2018)", values,
    });
  }
  console.log(`Passarelli 2024: ${Object.keys(by).length} nutrient layers`);
} catch (e) { console.error("Passarelli ingest failed:", e.message); }

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), provider: "World Bank World Development Indicators (WHO/UNICEF source data)", layers }, null, 0));
console.log(`wrote ${path.relative(ROOT, OUT)}`);
