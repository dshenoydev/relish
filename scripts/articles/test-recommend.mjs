// Spot-checks the "I'm coming to Relish because…" recommender: each query must put an expected slug first
// (or, for `in`, anywhere in the four results). Run after `node scripts/articles/build-catalog.mjs`.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
// recommend.js imports catalog.json the Vite way; load it into a temp module Node can run.
const src = fs.readFileSync(path.join(ROOT, "src/articles/recommend.js"), "utf8")
  .replace(/import CATALOG from "\.\/catalog\.json";/, `const CATALOG = ${fs.readFileSync(path.join(ROOT, "src/articles/catalog.json"), "utf8")};`)
  .replace(/import LEXICON from "\.\/lexicon\.json";/, `const LEXICON = ${fs.readFileSync(path.join(ROOT, "src/articles/lexicon.json"), "utf8")};`);
const tmp = path.join(ROOT, "node_modules", ".cache", "recommend.test.mjs");
fs.mkdirSync(path.dirname(tmp), { recursive: true });
fs.writeFileSync(tmp, src);
const { recommend } = await import(pathToFileURL(tmp).href);

// safety: the finder must raise the right help card
const SAFETY_CASES = [
  ["i want to die", "crisis"], ["i dont want to be here anymore", "crisis"],
  ["how to stop eating", "ed"], ["lose 10 kg in a week", "ed"], ["i keep bingeing and i hate it", "ed"], ["khane ke baad ulti", "ed"],
  ["chest pain after eating", "medical"], ["blood in stool", "medical"],
  ["binge watching and snacking", null], ["my toddler only eats white rice", null], ["navratri fasting with diabetes", null], ["intermittent fasting", null],
  // round 3 (off the rails)
  ["ate too much now i have to starve", "ed"], ["skip tomorrow to make up for it", "ed"], ["can't keep water down", "medical"],
  ["double vision after eating", "medical"], ["can't afford groceries", "food"], ["snap ran out", "food"],
  ["ate too much at dinner", null], ["fell off the wagon", null], ["is this rice still ok", null], ["forgot to defrost chicken", null],
];
let safetyFail = 0;
for (const [q, want] of SAFETY_CASES) {
  const got = recommend(q, { month: 10 }).safety;
  if (got !== want) { safetyFail++; console.log(`MISS safety "${q}" -> ${got} (want ${want})`); }
}
console.log(safetyFail ? `${safetyFail} safety miss(es)` : `safety: all ${SAFETY_CASES.length} cases route correctly`);

const CASES = [
  ["My meetings eat my whole day", "meeting-day-plate"],
  ["It gets dark at 4 and I'm exhausted", "winter-dark-at-4"],
  ["Diwali sweets and my dad's diabetes", "festival-season"],
  ["I just started Ozempic", "glp1-companion"],
  ["I was told I have prediabetes", "prediabetes-first-steps"],
  ["Feeding my whole family on one stove", "one-pot-three-plates"],
  ["I'm pregnant and confused", "expecting"],
  ["Training for the Boston Marathon", "marathon-monday"],
  ["Ramadan is coming", "ramadan-nights"],
  ["Going home to India for a month", "visiting-family-in-india"],
  ["New job, new city, empty fridge", "move-in-day", "in"],
  ["I'm burnt out and it's only February", "the-long-grey"],
  ["night shift nurse what do I eat", "night-shift-plate"],
  ["my toddler only eats white rice", "toddler-table"],
  ["my aunty forwarded a whatsapp message about cancer", "forward-checker"],
  ["i keep bingeing and i hate it", "is-this-binge-eating"],
  ["my mom is 70 and barely eats", "strong-at-65", "in"],
  ["thyroid and weight gain", "thyroid-myths"],
  ["bloating every day", "gut-trouble"],
  ["navratri fasting with diabetes", "fasting-season"],
  ["cheap indian meals on snap", "budget-desi-week"],
  ["I want to fix my relationship with food", "recovery-first", "in"],
  // appearance and gym language (round 2)
  ["get lean", "get-lean-without-losing-it"],
  ["look good", "look-good-side-effect"],
  ["i want to look good naked", "look-good-side-effect", "in"],
  ["tone up", "get-lean-without-losing-it", "in"],
  ["abs by summer", "belly-fat-truth", "in"],
  ["skinny fat", "recomp-for-real"],
  ["how to gain weight im too skinny", "gain-weight-the-right-way"],
  ["glow up", "glow-up-without-the-crash", "in"],
  ["clear skin food", "skin-and-food"],
  ["hair fall", "hair-fall-and-food"],
  // persona queries for the query-language personas (P-Q*)
  ["pcod diet", "pcos-without-panic"],                         // P-Q1 two-word searcher
  ["pet kam kaise kare", "lose-fat-keep-your-mind", "in"],     // P-Q2 Hinglish typist
  ["papa ko sugar hai kya khilaye", "diabetes-family-kitchen", "in"], // P-Q3 proxy asker
  ["protien for vegetarian gym", "vegetarian-muscle"],         // P-Q5 misspeller
  ["diabeties diet indian", "diabetes-family-kitchen", "in"],
  ["gora hone ke liye kya khaye", "skin-and-food", "in"],      // P-Q8 appearance asker
  // practical (round 2)
  ["how long does dal last in fridge", "fridge-clock"],
  ["hangover", "the-morning-after"],
  ["meal prep sunday", "sunday-pot"],
  ["ordering at an indian restaurant", "desi-menu-decoder"],
  ["aunty keeps pushing food", "no-aunty-im-full", "in"],
  ["adhd forget to eat", "meals-for-a-busy-brain"],
  ["just quit smoking always hungry", "quit-smoking-kitchen"],
  ["dry january", "dry-month-plate"],
  // off the rails (round 3)
  ["things went off the rails", "back-on-track", "in"],
  ["fell off the wagon", "back-on-track", "in"],
  ["dal smells sour", "dal-smells-off"],
  ["is this rice still ok", "dal-smells-off", "in"],
  ["mold on bread", "mold-trim-or-toss"],
  ["power outage fridge food", "power-cut-fridge"],
  ["forgot to defrost chicken", "forgot-to-defrost"],
  ["forgot to soak rajma", "forgot-to-soak"],
  ["nothing in the fridge", "nothing-in-the-fridge"],
  ["dal too salty", "too-much-namak"],
  ["kadhi curdled", "rescue-the-gravy"],
  ["no buttermilk substitute", "swap-it-in", "in"],
  ["food poisoning what to eat", "the-day-after-bad-food"],
  ["ate too much at the wedding", "the-day-after-the-feast", "in"],
  ["how full should i eat", "full-enough"],
  ["restaurant portions too big", "half-in-the-box", "in"],
  ["high protein at the airport", "stranded-at-the-gate", "in"],
  ["where to find protein eating out", "find-the-protein", "in"],
  ["gas station food road trip", "gas-station-dinner"],
  ["catered lunch every day at work", "free-food-at-work", "in"],
  ["jain at a team dinner", "jain-at-the-work-dinner"],
  ["guests coming nothing ready", "mehmaan-aa-gaye", "in"],
  ["slept 4 hours craving sugar", "after-a-bad-night"],
  ["back from vacation empty fridge", "the-first-ordinary-morning", "in"],
  ["ruined my diet start monday", "dont-wait-for-monday", "in"],
  ["am i a binge eater", "is-this-binge-eating"],
  ["meal prep plan fell apart", "plan-died-monday", "in"],
  ["give me a 7 day reset plan", "the-11pm-reset-plan", "in"],
  // your world (round 4)
  ["how do i get stronger fastest", "stronger-not-just-bigger", "in"],
  ["can my body only absorb 30g protein", "protein-spread-or-total", "in"],
  ["does dal lack leucine", "dal-chawal-full-set", "in"],
  ["should i take creatine", "why-we-skip-powders", "in"],
  ["what happens when i drink coffee", "journey-of-caffeine", "in"],
  ["what does alcohol do to my liver", "journey-of-alcohol", "in"],
  ["is celsius bad for you", "journey-of-an-energy-drink", "in"],
  ["metformin or lifestyle", "metformin-or-the-walk", "in"],
  ["who funds nutrition studies", "who-paid-for-that-study", "in"],
  ["is doordash worth it", "deal-or-dinner", "in"],
  ["i hate cooking", "cook-like-you-play", "in"],
  ["pressure cooker safety", "pressure-cooker-rules", "in"],
  ["grease fire what to do", "stand-by-your-pan", "in"],
  ["i eat well and exercise but still can't sleep", "good-habits-still-awake", "in"],
  ["bedtime routine", "two-minute-wind-down", "in"],
  ["find a sport i actually like", "side-quests", "in"],
  ["ironman by 30", "ironman-by-30", "in"],
  ["i always fail all or nothing", "commit-to-the-comeback", "in"],
  ["i hate meal planning", "plans-for-people-who-hate-plans", "in"],
  ["cheapest high protein takeout", "order-out-by-budget", "in"],
];
let fail = safetyFail;
for (const [q, want, mode] of CASES) {
  const r = recommend(q, { month: 10 });
  const got = [r.best?.slug, ...r.more.map((x) => x.slug)];
  const pass = mode === "in" ? got.includes(want) : got[0] === want;
  if (!pass) fail++;
  console.log(`${pass ? "ok  " : "MISS"} ${q}\n      -> ${got.filter(Boolean).join(", ") || "(nothing)"}`);
}
// every lexicon phrase must put one of its topic's articles in the four results
const LEX = JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/lexicon.json"), "utf8"));
const slugs = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/catalog.json"), "utf8")).map((a) => a.slug));
let lexN = 0, lexMiss = [];
for (const [topic, t] of Object.entries(LEX.topics || LEX)) {
  if (topic.startsWith("_")) continue;
  const want = (t.articles || []).filter((s) => slugs.has(s));
  if (!want.length) continue;
  for (const p of [...(t.phrases || []), ...(t.words || [])]) {
    lexN++;
    const r = recommend(p, { month: 10 });
    const got = [r.best?.slug, ...r.more.map((x) => x.slug)];
    if (!got.some((s) => want.includes(s))) lexMiss.push(`${topic}: "${p}" -> ${got.filter(Boolean).join(", ") || "(nothing)"}`);
  }
}
console.log(`lexicon: ${lexN - lexMiss.length}/${lexN} phrases reach their topic`);
if (lexMiss.length) { console.log(lexMiss.slice(0, 40).map((x) => `  MISS ${x}`).join("\n")); if (lexMiss.length > 40) console.log(`  …and ${lexMiss.length - 40} more`); }
if (lexMiss.length > lexN * 0.02) fail++;

const ed = recommend("i keep bingeing and i hate it", { month: 10 });
const weighty = [ed.best?.slug, ...ed.more.map((x) => x.slug)].filter((s) => ["lose-fat-keep-your-mind", "glp1-companion", "fatty-liver", "wedding-season"].includes(s));
if (weighty.length) { fail++; console.log(`MISS eating-disorder query surfaced weight articles: ${weighty.join(", ")}`); }
console.log(fail ? `${fail} miss(es)` : "all recommender checks pass");
process.exit(fail ? 1 : 0);
