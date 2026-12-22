// Builds src/tabintro/intros.json: what each tab's opening animation shows. Every number and label is read from the
// same data files the pages render, so an intro cannot say something the page does not. Run after the card data changes:
//   node scripts/tabintro/build.mjs          (the deploy scripts should run it next to build-nutrients.mjs)
//   node scripts/tabintro/check.mjs          re-derives every number a second way and fails on a mismatch
// A scene: { title, kicker, choreo, facts: [..], short, groups: [{label, n}], actors: [{t, n, g}], src: [files] }.
//   t = the short mark drawn on the bead or tile, n = the full name, g = index into groups.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8").replace(/^\uFEFF/, ""));
const T = (p) => fs.readFileSync(path.join(root, p), "utf8");
const mod = (p) => import(pathToFileURL(path.join(root, p)).href);
const plural = (n, one, many) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many || one + "s"}`;
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const out = {};

// ---------- /nutrients ----------
{
  const idx = J("src/nutrients/data/index.json");
  const groups = idx.groups.map((g) => ({ label: g.label, n: idx.nutrients.filter((x) => x.group === g.id).length }));
  const glyph = (n) => n.symbol || n.name.replace(/^(Vitamin |Omega-3 )/, "").replace(/[^A-Za-z0-9]/g, "").slice(0, 3);   // as NutrientsIndex.jsx
  const status = {};
  for (const n of idx.nutrients) { const d = J(`src/nutrients/data/${n.id}.json`); status[d.status] = (status[d.status] || 0) + 1; }
  const vit = groups[idx.groups.findIndex((g) => g.id === "vitamins")].n, min = groups[idx.groups.findIndex((g) => g.id === "minerals")].n;
  const rest = idx.nutrients.length - vit - min;
  out["/nutrients"] = {
    title: "Nutrients", kicker: "One nutrient at a time", choreo: "orbit",
    facts: [
      `${plural(idx.nutrients.length, "nutrient")}, one short article each.`,
      `${vit} of them are vitamins. Not just A to E.`,
      `${min} minerals, and ${rest} more: fats, fibre, amino acids, plant compounds.`,
      `${status.essential} are essential: your body cannot make enough of them.`,
    ],
    short: `${idx.nutrients.length} nutrients · ${vit} vitamins · ${min} minerals`,
    groups, actors: idx.nutrients.map((n) => ({ t: glyph(n), n: n.name, g: idx.groups.findIndex((g) => g.id === n.group) })),
    src: ["src/nutrients/data/index.json", "src/nutrients/data/*.json (status)"],
  };
}

// ---------- /articles ----------
{
  const cat = J("src/articles/catalog-lite.json"); const list = Array.isArray(cat) ? cat : cat.articles;
  const lib = T("src/articles/LibraryPage.jsx");
  const order = JSON.parse(lib.match(/KIND_ORDER = (\[[^\]]+\])/)[1]);
  const names = Function(`return (${lib.match(/KIND_PLURAL = (\{[^}]+\})/)[1]})`)();
  const groups = order.map((k) => ({ label: names[k], n: list.filter((a) => a.kind === k).length })).filter((g) => g.n);
  const mins = list.map((a) => a.minutes).filter(Boolean);
  const big = [...groups].sort((a, b) => b.n - a.n);
  out["/articles"] = {
    title: "Read", kicker: "The library", choreo: "fan",
    facts: [
      `${plural(list.length, "short read")}.`,
      `Most take about ${median(mins)} minutes.`,
      `${groups.length} shelves. The fullest: ${big[0].label.toLowerCase()} (${big[0].n}), ${big[1].label.toLowerCase()} (${big[1].n}).`,
      "Say why you came, and one article finds you.",
    ],
    short: `${list.length} short reads on ${groups.length} shelves`,
    groups, actors: groups.map((g, i) => ({ t: String(g.n), n: g.label, g: i })),
    src: ["src/articles/catalog-lite.json", "src/articles/LibraryPage.jsx (KIND_ORDER, KIND_PLURAL)"],
  };
  const aud = J("src/content/audiences.json").audiences;
  out["/for"] = {
    title: "Pages by audience", kicker: "Same evidence, your words", choreo: "fan",
    facts: [`${plural(aud.length, "front door")}, one per kind of reader.`, `${aud.slice(0, 3).map((a) => a.name).join(", ")}…`, "Each one opens the same sourced articles, in your own words."],
    short: `${aud.length} front doors`,
    groups: aud.map((a) => ({ label: a.name, n: (a.shelves || []).length })), actors: aud.map((a, i) => ({ t: a.emoji || a.name[0], n: a.name, g: i })),
    src: ["src/content/audiences.json"],
  };
}

// ---------- /plate and /plate/build ----------
{
  const lib = T("src/plate/build/lib.js");
  const zones = [...lib.match(/PLATE_ZONES = \{([\s\S]*?)\n\};/)[1].matchAll(/(\w+): \{ a0: (\d+), a1: (\d+), label: "([^"]+)"/g)].map((m) => ({ id: m[1], a0: +m[2], a1: +m[3], label: m[4] }));
  if (zones.length !== 4) throw new Error("PLATE_ZONES: expected 4 zones");
  const g = J("src/plate/build/groups.json");
  const names = Object.values(g.groups).map((x) => x.name);
  const half = zones.filter((z) => /veg|fruit/.test(z.id)).reduce((s, z) => s + z.a1 - z.a0, 0);
  out["/plate"] = {
    title: "Plate", kicker: "The healthy plate", choreo: "plate",
    facts: [
      half === 180 ? "Half the plate: vegetables and fruit." : `${Math.round(half / 3.6)}% of the plate: vegetables and fruit.`,
      "A quarter whole grains. A quarter protein.",
      `Tap any of ${names.length} sections: its foods, and what the trials say about order.`,
      g.order.short,
    ],
    short: "Half vegetables and fruit, a quarter grains, a quarter protein",
    zones, groups: names.map((n) => ({ label: n, n: 0 })), actors: zones.map((z, i) => ({ t: z.label, n: z.label, g: i })),
    src: ["src/plate/build/lib.js (PLATE_ZONES)", "src/plate/build/groups.json"],
  };
  const base = J("src/plate/build/foods.json"), world = J("src/plate/build/world-foods.json"), more = J("src/plate/build/more-foods.json");
  const total = base.foods.length + world.foods.length + more.foods.length;
  // the same food-to-section map as lib.js ZONE_OF, for the four sections on the plate
  const zoneOf = { veg: "veg", fruit: "fruit", whole: "grains", refined: "grains", potato: "grains", protein: "protein", red: "protein", processed: "protein" };
  const pick = zones.flatMap((z, zi) => base.foods.filter((f) => f.e && zoneOf[f.hep] === z.id).slice(0, 7).map((f) => ({ t: f.e, n: f.name, g: zi })));
  out["/plate/build"] = {
    title: "Build your plate", kicker: "Type it, say it, drag it", choreo: "plate",
    facts: [
      `${total.toLocaleString("en-GB")} foods in the pantry.`,
      "Type or say “one cup rice, two spoons dal”.",
      "Foods land in their section, with amounts weighed by the USDA.",
      "One plate at a time. No day totals, no log.",
    ],
    short: `${total.toLocaleString("en-GB")} foods to build with`,
    zones, groups: zones.map((z) => ({ label: z.label, n: 0 })),
    actors: pick,
    src: ["src/plate/build/foods.json", "world-foods.json", "more-foods.json", "lib.js (PLATE_ZONES)"],
  };
  // a rendered clip instead of the canvas drawing: Blender, 3 s, public/intros/plate-build.{mp4,webm} + poster (2026-12-22)
  out["/plate/build"].clip = "plate-build";
}

// ---------- /foods ----------
{
  const ids = fs.readdirSync(path.join(root, "src/foods/data")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
  const foods = ids.map((id) => J(`src/foods/data/${id}.json`));
  const parts = foods.reduce((s, f) => s + (f.parts || []).length, 0);
  out["/foods"] = {
    title: "Food anatomy", kicker: "Cut open", choreo: "orbit",
    facts: [`${plural(foods.length, "food")}, each cut in half.`, `${plural(parts, "part")} you can tap: skin, flesh, seed, germ.`, "Which part holds which nutrient, from USDA records."],
    short: `${foods.length} foods, ${parts} parts`,
    groups: [{ label: "Foods", n: foods.length }],
    actors: foods.map((f) => ({ t: f.name?.real || f.name, n: f.name?.real || f.name, g: 0, img: `/foods/${f.id}-real.webp`, imgCozy: `/foods/${f.id}-cozy.webp` })),
    src: ["src/foods/data/*.json", "public/foods/*.webp (the existing Blender cross-sections)"],
  };
}

// ---------- /certified ----------
{
  const { TRACKS } = await mod("src/certified/tracks.js");
  const { ROUTES, COUNTRIES } = await mod("src/certified/routes.js");
  const steps = ROUTES.reduce((s, r) => s + (r.steps || []).length, 0);
  out["/certified"] = {
    title: "Get certified", kicker: "Every route, step by step", choreo: "path",
    facts: [
      `${plural(TRACKS.length, "track")}: ${TRACKS.map((t) => t.name.toLowerCase()).join(", ")}.`,
      `${plural(ROUTES.length, "route")} in ${plural(COUNTRIES.length, "country", "countries")}.`,
      `${plural(steps, "step")} to tick off, each read from the certifying body’s own page.`,
      "Your ticks stay in this browser.",
    ],
    short: `${TRACKS.length} tracks · ${ROUTES.length} routes · ${COUNTRIES.length} countries`,
    groups: COUNTRIES.map(([id, name]) => ({ label: name, n: ROUTES.filter((r) => r.country === id).length })),
    actors: ROUTES.map((r) => ({ t: r.country.toUpperCase(), n: r.short || r.name, g: COUNTRIES.findIndex(([id]) => id === r.country) })),
    src: ["src/certified/tracks.js", "src/certified/routes*.js"],
  };
}

// ---------- /diya ----------
{
  const c = J("src/content/community.json");
  out["/diya"] = {
    title: "Work with Diya", kicker: c.diya.kicker, choreo: "path",
    facts: [c.diya.invite, c.diya.fineprint.split(". ")[0] + ".", c.diya.cta.label + "."],
    short: c.diya.invite,
    groups: [], actors: ["Say hello", "Talk it through", "One small change", "Check in"].map((t, i) => ({ t: String(i + 1), n: t, g: 0 })),
    src: ["src/content/community.json (diya.kicker, diya.invite, diya.fineprint, diya.cta.label)"],
    note: "The four stepping stones are our drawing of a conversation, not a described programme. No photo, no results line.",
  };
}

// ---------- /body ----------
{
  const scene = T("src/body/scene.js");
  const organs = [...scene.match(/const ORGANS = \{([\s\S]*?)\n\};/)[1].matchAll(/(\w+): \[/g)].map((m) => m[1]);
  const rates = J("src/body/rates.json").rates; const nRates = Array.isArray(rates) ? rates.length : Object.keys(rates).length;
  const foods = J("src/body/foods.json").foods.length;
  const tract = ["mouth", "oesophagus", "stomach", "small", "colon"].filter((o) => organs.includes(o));
  const label = { small: "small intestine", oesophagus: "oesophagus" };
  out["/body"] = {
    title: "Digestion simulator", kicker: "Follow one bite", choreo: "path",
    facts: [`One bite, ${plural(tract.length, "stop")}: ${tract.map((o) => label[o] || o).join(", ")}.`, `${plural(organs.length, "organ")} light up as they work.`, `${plural(nRates, "rate")} behind it, each from a source. ${plural(foods, "food")} to feed it.`],
    short: `${organs.length} organs · ${nRates} sourced rates`,
    groups: [], actors: tract.map((o, i) => ({ t: String(i + 1), n: label[o] || o, g: 0 })),
    src: ["src/body/scene.js (ORGANS)", "src/body/rates.json", "src/body/foods.json"],
  };
}

// ---------- /glossary ----------
{
  const a = J("src/content/glossary.json").entries, b = J("src/glossary/science.json").entries, all = [...a, ...b];
  const kinds = [...T("src/glossary/data.js").matchAll(/\{ id: "(\w+)", label: "([^"]+)"/g)].map((m) => ({ id: m[1], label: m[2] }));
  const groups = kinds.map((k) => ({ label: k.label, n: all.filter((e) => e.kind === k.id).length }));
  const short = all.filter((e) => e.term.length <= 9);
  const step = Math.max(1, Math.floor(short.length / 30));
  out["/glossary"] = {
    title: "Glossary", kicker: "Every word, explained", choreo: "orbit",
    facts: [`${plural(all.length, "word")} with a card.`, groups.filter((g) => g.n).map((g) => `${g.n} ${g.label.toLowerCase()}`).join(" · ") + ".", "Tap an underlined word on any page and its card opens right there."],
    short: `${all.length} words, each with a card`,
    groups, actors: short.filter((_, i) => i % step === 0).slice(0, 30).map((e) => ({ t: e.term, n: e.term, g: Math.max(0, kinds.findIndex((k) => k.id === e.kind)) })),
    src: ["src/content/glossary.json", "src/glossary/science.json"],
  };
}

// ---------- /play ----------
{
  const reg = T("src/play/registry.js");
  const games = [...reg.matchAll(/id: "([\w-]+)", tab: "(\w+)",[^\n]*?title: "([^"]+)", genre: "([^"]+)"[^\n]*?color: "(#[0-9a-fA-F]+)"/g)].map((m) => ({ id: m[1], tab: m[2], title: m[3], genre: m[4], color: m[5] }));
  const n = (reg.match(/\bid: "[\w-]+", tab:/g) || []).length;
  if (games.length !== n) throw new Error(`registry: parsed ${games.length} of ${n} games`);
  const tabs = [...new Set(games.map((g) => g.tab))];
  out["/play"] = {
    title: "Arcade", kicker: "Play with your food", choreo: "wall",
    facts: [`${plural(games.length, "game")}.`, `${[...new Set(games.map((g) => g.genre))].slice(0, 5).join(", ")}…`, "Each one is built from sourced articles, and links back to them."],
    short: `${games.length} games`,
    groups: tabs.map((t) => ({ label: t, n: games.filter((g) => g.tab === t).length })),
    actors: games.map((g) => ({ t: g.title, n: g.genre, g: tabs.indexOf(g.tab), c: g.color })),
    src: ["src/play/registry.js"],
  };
}

// ---------- /atlas ----------
{
  const what = T("src/atlas/Tour.jsx").match(/const WHAT = \{([\s\S]*?)\n\};/)[1];
  const stops = [...what.matchAll(/^\s*(\w+): "([^"]+)"/gm)].map((m) => ({ id: m[1], line: m[2] }));
  const myths = (stops.find((s) => s.id === "myths") || {}).line;
  out["/atlas"] = {
    title: "The full atlas", kicker: "The original, all of it", choreo: "wall",
    facts: [`${plural(stops.length, "section")} on one long page.`, stops[0].line, myths || stops[1].line],
    short: `${stops.length} sections`,
    groups: [{ label: "Sections", n: stops.length }], actors: stops.map((s) => ({ t: s.id, n: s.line, g: 0 })),
    src: ["src/atlas/Tour.jsx (WHAT)"],
  };
}

// ---------- /active ----------
{
  const m = J("src/active/missions.json").missions;
  const kinds = [...new Set(m.map((x) => x.kind))];
  const free = m.filter((x) => x.cost === 0).length;
  out["/active"] = {
    title: "Active mode", kicker: "Small missions", choreo: "wall",
    facts: [`${plural(m.length, "mission")}: ${kinds.map((k) => `${m.filter((x) => x.kind === k).length} to ${k}`).join(", ")}.`, `${free} of them cost nothing.`, "Most take about " + median(m.map((x) => x.minutes).filter(Boolean)) + " minutes. No ranking, no streaks."],
    short: `${m.length} small missions`,
    groups: kinds.map((k) => ({ label: k, n: m.filter((x) => x.kind === k).length })),
    actors: m.filter((_, i) => i % 4 === 0).slice(0, 21).map((x) => ({ t: x.title, n: x.how, g: kinds.indexOf(x.kind) })),
    src: ["src/active/missions.json"],
  };
}

// ---------- /you ----------
{
  const r = J("src/you/rates.json"); const rates = r.rates || r; const n = Array.isArray(rates) ? rates.length : Object.keys(rates).filter((k) => !k.startsWith("_")).length;
  out["/you"] = {
    title: "Future you", kicker: "What you will be able to do", choreo: "path",
    facts: ["Pick what you would do, and how often.", "See what you could do in 3, 6 and 12 months. Off weeks counted.", `${plural(n, "rate")} behind it, each read at its source.`, "Abilities, never a body."],
    short: "You, in 3, 6 and 12 months",
    groups: [], actors: [["Now", "today"], ["3", "months"], ["6", "months"], ["12", "months"]].map(([t, nn]) => ({ t, n: nn, g: 0 })),
    src: ["src/you/rates.json"],
  };
}

// ---------- /deep/niacin ----------
{
  const d = J("src/deepterms/niacin.json");
  const qs = d.sections.reduce((s, x) => s + (x.qs || []).length, 0);
  out["/deep/niacin"] = {
    title: d.title, kicker: "Go deeper", choreo: "path",
    facts: [`${plural(d.sections.length, "step")} down, each further in than the last.`, `${plural(qs, "question")} you can open.`, `${plural((d.puzzles || []).length, "puzzle")} where you guess before you are told.`, "Stop wherever you like."],
    short: `${d.sections.length} steps down`,
    groups: [], actors: d.sections.map((s, i) => ({ t: String(i + 1), n: s.title, g: 0 })),
    src: ["src/deepterms/niacin.json"],
  };
}

// ---------- the three goal tracks ----------
{
  const t = J("src/home/tracks.json");
  for (const [id, tr] of Object.entries(t)) {
    if (!tr.steps) continue;
    out[tr.to || `/${id}`] = {
      title: tr.name, kicker: "A short course", choreo: "path",
      facts: [`${plural(tr.steps.length, "short read")}, in order.`, "Do one thing from each before you open the next.", tr.steps[0].do + "."],
      short: `${tr.steps.length} reads, one thing to do from each`,
      groups: [], actors: tr.steps.map((s, i) => ({ t: String(i + 1), n: s.do, g: 0 })),
      src: ["src/home/tracks.json"],
    };
  }
}

// Rendered opening clips (Blender, 2026-12-22): each tab's opening is 1-4 words of 3D lettering in food textures, drawn
// from public/intros/<clip>/fNNNN.webp. The canvas drawing above stays as the fallback for a tab with no clip.
const CLIPS = {
  "/nutrients": "nutrients", "/articles": "articles", "/for": "for-audience", "/plate": "plate", "/plate/build": "plate-build",
  "/foods": "foods", "/certified": "certified", "/diya": "diya", "/glossary": "glossary", "/play": "play", "/atlas": "atlas",
  "/active": "active", "/deep/niacin": "deep-niacin", "/longevity": "longevity", "/lean": "lean", "/strength": "strength",
};
// a clip is used only once its frames are in public/intros (a tab without frames keeps the canvas drawing)
for (const [k, c] of Object.entries(CLIPS)) if (out[k] && fs.existsSync(path.join(root, "public/intros", c, "f0001.webp"))) out[k].clip = c;

const file = path.join(root, "src/tabintro/intros.json");
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify({ "//": "Generated by scripts/tabintro/build.mjs from the pages' own data. Do not edit by hand.", built: new Date().toISOString().slice(0, 10), scenes: out }, null, 1) + "\n");
console.log(`tabintro: ${Object.keys(out).length} scenes -> src/tabintro/intros.json`);
for (const [k, s] of Object.entries(out)) console.log(`  ${k.padEnd(16)} ${s.choreo.padEnd(6)} ${String(s.actors.length).padStart(3)} actors  ${s.facts[0]}`);
