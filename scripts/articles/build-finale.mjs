// Builds src/articles/finale/<slug>.json: for every article, four to six real next steps for the end-of-article finale, each a different
// KIND of step (read on, play it, go inside a nutrient, cut open a food, a festival, build it on a plate), each with a reason that is
// true of both pages and a `proof` the checker re-derives (scripts/articles/check-finale.mjs). Nothing here is invented: a step
// exists only when the data supports it (shared tag, a game built from this article, a nutrient or food named in the text).
//   node scripts/articles/build-finale.mjs
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "../..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const dir = path.join(root, "src/articles/content");
const arts = Object.fromEntries(fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => { const a = J("src/articles/content/" + f); return [a.slug, a]; }));
const nutrients = J("src/nutrients/data/index.json").nutrients;
const deep = new Set(J("src/nutrients/deep/index.json"));
const festivals = J("src/festivities/calendar.json").festivals;
const reg = fs.readFileSync(path.join(root, "src/play/registry.js"), "utf8");
const games = [...reg.matchAll(/id: "([\w-]+)", tab: "[\w-]+"[^\n]*?title: "([^"]+)"[^\n]*?mascot: "([\w-]+)"[\s\S]*?articles: \[([^\]]*)\]/g)]
  .map((m) => ({ id: m[1], title: m[2], mascot: m[3], articles: [...m[4].matchAll(/"([\w-]+)"/g)].map((x) => x[1]) }));
const FOODS = { egg: ["egg", "eggs"], rice: ["rice"], apple: ["apple", "apples"], orange: ["orange", "oranges"], potato: ["potato", "potatoes", "aloo"], wheat: ["wheat", "roti", "atta"], avocado: ["avocado", "avocados"] };
const KIND_PLURAL = { rescue: "When it goes off the rails", train: "Train", cook: "Kitchen life", sleep: "Sleep", quest: "Side quests", mind: "Mindset", science: "How it works", season: "Seasons", festival: "Festivals & fasts", vacation: "Getaways", stretch: "Hard stretches", work: "Work", life: "Life stages", goal: "Goals & conditions", home: "Home & culture", start: "Start here" };
const texts = (a) => JSON.stringify([a.title, a.dek, a.skim, a.sections, a.takeaway]).toLowerCase();
const count = (t, words) => words.reduce((n, w) => n + (t.match(new RegExp(`(?<![a-z])${w}(?![a-z])`, "g")) || []).length, 0);
const baseName = (n) => n.replace(/\s*\(.*\)/, "").toLowerCase();
const T = Object.fromEntries(Object.values(arts).map((a) => [a.slug, texts(a)]));
const gamesOf = (slug) => games.filter((g) => g.articles.includes(slug));
const gameKinds = (g) => [...new Set(g.articles.map((s) => arts[s]?.kind).filter(Boolean))];
const shared = (a, b) => (a.tags || []).filter((t) => (b.tags || []).includes(t) && !["men", "women", "students", "beginner"].includes(t));
const out = {};
for (const a of Object.values(arts)) {
  const doors = [];
  const reads = (a.related || []).filter((s) => arts[s] && s !== a.slug);
  for (const s of reads.slice(0, 2)) {
    const b = arts[s], tag = shared(a, b)[0];
    const proof = tag ? { tag } : a.kind === b.kind ? { kind: a.kind } : { related: true };
    doors.push({ kind: "read", to: `/articles/${s}`, title: b.title, reason: tag ? `Both are about ${tag.replace(/-/g, " ")}.` : a.kind === b.kind ? `Both sit under ${KIND_PLURAL[a.kind]}.` : `Picked by the writer as the next read after this one.`, proof, slug: s });
  }
  // a game built from this article, else one built from articles of the same shelf
  let g = gamesOf(a.slug)[0], why = g && { built: a.slug };
  if (!g) { g = games.find((x) => x.articles.some((s) => reads.includes(s))); if (g) why = { fromRelated: reads.find((s) => g.articles.includes(s)) }; }
  if (!g) { g = games.find((x) => gameKinds(x).includes(a.kind)); if (g) why = { kind: a.kind }; }
  if (g) doors.push({ kind: "play", to: `/play/${g.id}`, title: `Play: ${g.title}`, mascot: g.mascot,
    reason: why.built ? `${g.title} is built from this article.` : why.fromRelated ? `${g.title} is built from "${arts[why.fromRelated].title}", a read linked from this one.` : `${g.title} is built from other ${KIND_PLURAL[a.kind]} reads like this one.`, proof: { game: g.id, ...why } });
  // go inside: the nutrient this article names most
  const nut = nutrients.map((n) => ({ n, c: count(T[a.slug], [baseName(n.name)]) })).filter((x) => x.c >= 3).sort((x, y) => y.c - x.c || (deep.has(y.n.id) ? 1 : 0) - (deep.has(x.n.id) ? 1 : 0))[0];
  if (nut) doors.push({ kind: "inside", to: deep.has(nut.n.id) ? `/deep/${nut.n.id}` : `/nutrients/${nut.n.id}`, title: `Go inside ${baseName(nut.n.name)}`, nutrient: nut.n.id,
    reason: `This article names ${baseName(nut.n.name)} ${nut.c} time${nut.c > 1 ? "s" : ""}; its page goes down to the molecule.`, proof: { nutrient: nut.n.id, words: baseName(nut.n.name), min: nut.c } });
  const food = Object.entries(FOODS).map(([id, w]) => ({ id, w, c: count(T[a.slug], w) })).filter((x) => x.c >= 3).sort((x, y) => y.c - x.c)[0];
  if (food) doors.push({ kind: "anatomy", to: `/foods/${food.id}`, title: `Cut open: ${food.id}`, food: food.id, reason: `This article names ${food.id} ${food.c} time${food.c > 1 ? "s" : ""}; this page cuts it open and shows what each part holds.`, proof: { food: food.id, words: food.w, min: food.c } });
  const fest = festivals.map((f) => { const w = f.name.toLowerCase().split(/[ (,]/)[0]; return { f, w, c: count(T[a.slug] + " " + a.slug.replace(/-/g, " "), [w]) }; }).filter((x) => x.c > 0 && x.w.length > 3).sort((x, y) => y.c - x.c)[0];
  if (fest) doors.push({ kind: "festival", to: `/festivities/${fest.f.id}`, title: fest.f.name.replace(/\s*\(.*/, ""), festival: fest.f.id, reason: `This article mentions ${fest.w}; the festival page lists its foods and fasts.`, proof: { festival: fest.f.id, words: [fest.w], min: 1 } });
  doors.push({ kind: "plate", to: "/plate/build", title: "Build it on a plate", reason: a.takeaway?.title ? `This article ends with "${a.takeaway.title}"; the plate builder lets you try it with real amounts.` : "The plate builder lets you try what you just read with real amounts.", proof: { takeaway: !!a.takeaway?.title } });
  doors.push({ kind: "words", to: "/glossary", title: "Look a word up", reason: "The underlined words in this article each open a card; the glossary holds every one of them in one place.", proof: { glossary: true } });
  // order: no two of a kind side by side (reads are split up), most specific first
  const rank = { inside: 0, anatomy: 1, festival: 2, read: 3, play: 4, plate: 5, words: 6 };
  const left = [...doors].sort((x, y) => rank[x.kind] - rank[y.kind]), ord = [];
  while (left.length) {
    const n = (k) => left.filter((d) => d.kind === k).length;
    const pick = left.filter((d) => d.kind !== ord[ord.length - 1]?.kind).sort((x, y) => n(y.kind) - n(x.kind) || rank[x.kind] - rank[y.kind])[0];
    if (!pick) break; ord.push(...left.splice(left.indexOf(pick), 1));
  }
  out[a.slug] = ord.slice(0, 6);
}
const fd = path.join(root, "src/articles/finale"); fs.rmSync(fd, { recursive: true, force: true }); fs.mkdirSync(fd);
for (const [slug, doors] of Object.entries(out)) fs.writeFileSync(path.join(fd, slug + ".json"), JSON.stringify(doors));
const n = Object.values(out); console.log(`finale/: ${n.length} articles, doors min ${Math.min(...n.map((d) => d.length))} max ${Math.max(...n.map((d) => d.length))}, ${games.length} games parsed`);
