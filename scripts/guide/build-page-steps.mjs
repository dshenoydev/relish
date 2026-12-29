// The reading guide's steps for every other page (home, plate, foods, glossary, arcade, ...), read from the page as it
// renders, so every highlighted sentence is the page's own words. Stops name their heading by text (stop.h); the guide
// finds the heading's block at run time (src/guide/Guide.jsx chunkOf/keyOf).
//   node scripts/guide/build-page-steps.mjs <base> [--only=key,key]     (needs a running preview, e.g. vite preview)
// Hand-written lists win: a file with "hand": true is never overwritten. Tool and game pages (TOOLS) get at most three
// stops and a "Try it" that hands the page back to the reader.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { open } from "../ui/regress/cdp.mjs";
import { sentences } from "./sentences.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(root, "src/guide/steps/pages");
const B = process.argv[2] || "http://localhost:4720";
const only = (process.argv.find((x) => x.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);

// one sample route per steps key (src/guide/steps.js stepsKey); pages that only redirect are left out on purpose
export const ROUTES = {
  home: "/", articles: "/articles", nutrients: "/nutrients", plate: "/plate", "plate-build": "/plate/build",
  foods: "/foods", food: "/foods/egg", glossary: "/glossary", play: "/play", "play-game": "/play/thali-match",
  fields: "/fields", body: "/body", you: "/you", active: "/active", atlas: "/atlas", story: "/story", start: "/start",
  for: "/for", "for-one": "/for/students", deep: "/deep/iron", certified: "/certified", "certified-compare": "/certified/compare",
  consult: "/consult", lean: "/lean", strength: "/strength", longevity: "/longevity", welcome: "/welcome", privacy: "/privacy",
  account: "/account", creator: "/creator", diya: "/diya", survey: "/survey",
  "home-next": "/home-next", "home-diya": "/home-diya", article: "/article", start: "/start", foods: "/foods",
  articles: "/articles", play: "/play", "certified-track": "/certified/track/nestle", "hi-survey": "/hi/survey",
  "certified-route": "/certified/exam-facts", festivities: "/festivities/christmas", mysteries: "/mysteries",
};
const TOOLS = new Set(["plate-build", "play-game", "play", "you", "active", "atlas", "body", "survey", "account", "creator", "start", "hi-survey", "festivities"]);
const SKIP_HEAD = /^(sources?|references|more|menu|contents|on this page|share|related)$/i;

fs.mkdirSync(OUT, { recursive: true });
const c = await open({ w: 390, h: 800 });
await c.go(B + "/glossary?tour=0&intros=0&boot=0&tabintro=0", 1500);
await c.ev(`localStorage.setItem('relish.tour.v1', JSON.stringify({off:1})); localStorage.setItem('relish.guide','off');`);
const report = [];
for (const [key, route] of Object.entries(ROUTES)) {
  if (only.length && !only.includes(key)) continue;
  const file = path.join(OUT, `${key === "for-one" ? "for" : key}.json`);
  if (key === "for" ) continue; // /for index shares a key with /for/:id ("for"); the per-audience page is the one read
  if (fs.existsSync(file) && JSON.parse(fs.readFileSync(file, "utf8")).hand) { report.push(`${key}: hand-written, kept`); continue; }
  await c.go(B + route + "?tour=0&intros=0&boot=0&tabintro=0", 4000);
  const found = JSON.parse(await c.ev(`JSON.stringify((() => {
    const norm = (t) => (t || "").replace(/\\s+/g, " ").trim();
    const shown = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden") return false; } return el.getClientRects().length > 0; };
    const heads = [...document.querySelectorAll("h1, h2, h3, summary")].filter((h) => !h.closest("nav, footer, .rl-top, .rl-foot") && shown(h));
    const seen = new Set();
    return heads.map((h) => {
      const t = norm(h.innerText); if (!t || seen.has(t) || t.length > 80) return null; seen.add(t);
      const box = h.closest("details, section, article, fieldset, [data-group], li") || h.parentElement;
      const det = h.closest("details");
      const fold = det && det.id ? "#" + det.id : null;   // a closed fold is opened first (the guide opens stop.open)
      const p = [...box.querySelectorAll("p, li, dd, figcaption")].filter(shown).map((x) => norm(x.innerText)).find((x) => x.split(" ").length >= 5) || "";
      return { h: t, tag: h.tagName, p, fold, top: h.getBoundingClientRect().top + scrollY };
    }).filter(Boolean);
  })())`));
  // uniqueness at run time: chunkOf takes the first visible heading with that text
  let stops = found.filter((f) => !SKIP_HEAD.test(f.h) && f.tag !== "SUMMARY" || f.p).filter((f) => !SKIP_HEAD.test(f.h))
    .map((f, i) => {
      const say = sentences(f.p)[0] || "";
      return { id: `s${i}`, kind: i === 0 ? "point" : "part", label: f.h, h: f.h, ...(say ? { say } : {}), ...(f.fold ? { open: f.fold } : {}), };   // no line: the guide shows its prompt for the kind (a line that repeats the heading is a repeat)
    });
  const tool = TOOLS.has(key);
  stops = tool ? stops.slice(0, 3) : stops.slice(0, 10);
  if (tool && stops.length) stops[stops.length - 1] = { ...stops[stops.length - 1], tool: true, line: "That's the idea. Your turn: tap Try it." };
  if (!stops.length) { report.push(`${key}: NO HEADINGS FOUND at ${route}`); continue; }
  fs.writeFileSync(file, JSON.stringify({ page: key, route, quiet: false, generated: true, stops }, null, 1) + "\n");
  report.push(`${key}: ${stops.length} stops${tool ? " (tool)" : ""}`);
}
await c.close();
console.log(report.join("\n"));
