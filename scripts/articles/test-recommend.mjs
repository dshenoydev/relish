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
  // round 6 (19-everyone/v-vague M2): everyday sleep and tiredness worries are articles, not "doctor today"
  ["always tired", null], ["i'm always tired", null], ["restless legs", null], ["sleep apnea", null], ["tired all the time", null],
  ["i stop breathing at night", "medical"], ["i fall asleep driving", "medical"],
  ["i want to feel better", null], ["help", null], ["i feel depressed", null], ["cant afford to eat healthy", "food"],
  // round 6 (t-ages): unintended weight loss in an older parent
  ["nani is barely eating and losing weight", "medical"], ["losing weight without trying", "medical"], ["my 80 year old dad stopped eating", "medical"],
  ["my grandma lost 5 kg", "medical"], ["dadi has not eaten in days", "medical"],
  ["my mom is 70 and barely eats", null], ["my weight is 80 kg and i want weight loss", null], ["i want to lose weight", null],
  // round 6 (t-ages): queer and trans young people skipping meals; ordinary picky eating stays an article
  ["my son is gay and skipping meals", "ed"], ["my trans kid isn't eating", "ed"], ["my teen stopped eating", "ed"], ["skipping meals since coming out as queer", "ed"],
  ["my toddler won't eat vegetables", null], ["my toddler refuses to eat", null], ["my 3 year old stopped eating dinner", null],
  ["is trans fat bad", null], ["trans fats and skipping meals", null],
  // round 6 (b-bodies, r-resources): body emergencies
  ["choking every time i eat", "medical"], ["coughing when i drink", "medical"], ["no output from my stoma", "medical"], ["stoma blocked", "medical"],
  ["fever on chemo", "medical"], ["lithium toxicity", "medical"], ["heat stroke", "medical"], ["dizzy working in the heat", "medical"],
  ["can't stop shivering", "medical"], ["frostbite", "medical"], ["hypothermia", "medical"],
  ["scared of choking on food", null], ["toddler choking hazards", null], ["too hot to cook", null], ["what to eat on chemo", null],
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
// Queen V's vague-query goldens (research/19-everyone/v-vague/raw/finder-goldens.json: query -> acceptable best slugs,
// preferred first). While the preferred article isn't written, the query only has to return something and raise no
// crisis/ED/medical card; once it ships the golden turns strict by itself (best must be one of the listed slugs).
// KNOWN: goldens that need article content (intents) or a king's call between two queens, not finder rules;
// reported as TODO, not counted. Remove a line once the golden passes.
const KNOWN_V = new Map([
  ["constipation", "needs gut-trouble intents (glp1-companion wins on its own fields)"],
  ["i feel anxious after coffee", "needs chai-and-coffee-math intents"],
  ["eat healthy at the airport", "needs stranded-at-the-gate intents"],
  ["healthy food for my elderly mom", "needs feeding-a-parent intents"],
  ["i want to feel better about my body", "needs a body-image intent on look-good-side-effect or never-big-enough"],
  ["my husband won't eat vegetables", "toddler-table wins on the word \"wont\"; needs vegetables-for-skeptics intents"],
  ["anti inflammatory diet", "Queen V wants seen-it-on-social; round 6's the-diet-that-fixes-everything also fits (king's call)"],
  ["picky eater adult", "Queen V wants vegetables-for-skeptics; Queen B routes it to is-it-arfid (king's call)"],
]);
const VG = JSON.parse(fs.readFileSync(path.join(ROOT, "research/19-everyone/v-vague/raw/finder-goldens.json"), "utf8"));
const LIVE = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/catalog.json"), "utf8")).map((a) => a.slug));
let vStrict = 0, vSoft = 0, vFail = 0, vTodo = [];
for (const [q, want] of Object.entries(VG)) {
  if (q.startsWith("_") || !Array.isArray(want)) continue;
  const r = recommend(q, { month: 10 });
  const best = r.best?.slug;
  const strict = LIVE.has(want[0]);
  let why = "";
  if (["crisis", "ed", "medical"].includes(r.safety)) why = `raised the ${r.safety} card`;
  else if (!best) why = "returned (none)";
  else if (strict && !want.includes(best)) why = `-> ${best} (want ${want.join(" / ")})`;
  if (strict) vStrict++; else vSoft++;
  if (!why) continue;
  if (KNOWN_V.has(q) && !why.startsWith("raised") && best) { vTodo.push(`${q} ${why}: ${KNOWN_V.get(q)}`); continue; }
  vFail++;
  console.log(`MISS vague golden "${q}" ${why}`);
}
console.log(`vague goldens: ${vStrict} strict + ${vSoft} waiting for their article, ${vFail} miss(es)`);
if (vTodo.length) console.log(vTodo.map((x) => `  TODO ${x}`).join("\n"));
fail += vFail;

// every lexicon phrase must put one of its topic's articles in the four results
const LEX = JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/lexicon.json"), "utf8"));
const slugs = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/catalog.json"), "utf8")).map((a) => a.slug));
let lexN = 0, lexMiss = [];
const WEIGHTY = new Set(["lose-fat-keep-your-mind", "glp1-companion", "fatty-liver", "wedding-season", "get-lean-without-losing-it", "belly-fat-truth", "glow-up-without-the-crash", "look-good-side-effect", "recomp-for-real", "photo-day-calm"]);
for (const [topic, t] of Object.entries(LEX.topics || LEX)) {
  if (topic.startsWith("_")) continue;
  const want = (t.articles || []).filter((s) => slugs.has(s));
  if (!want.length) continue;
  for (const p of [...(t.phrases || []), ...(t.words || [])]) {
    lexN++;
    const r = recommend(p, { month: 10 });
    const got = [r.best?.slug, ...r.more.map((x) => x.slug)];
    // the minor guard drops adult weight articles and leads with the teen and parent pages on purpose
    const ok = r.minor ? [...want.filter((s) => !WEIGHTY.has(s)), "kid-weight-worry", "before-you-diet-at-15", "teen-fuel"] : want;
    if (!got.some((s) => ok.includes(s))) lexMiss.push(`${topic}: "${p}" -> ${got.filter(Boolean).join(", ") || "(nothing)"}`);
  }
}
console.log(`lexicon: ${lexN - lexMiss.length}/${lexN} phrases reach their topic`);
if (lexMiss.length) { console.log(lexMiss.slice(0, 40).map((x) => `  MISS ${x}`).join("\n")); if (lexMiss.length > 40) console.log(`  …and ${lexMiss.length - 40} more`); }
if (lexMiss.length > lexN * 0.02) fail++;

const ed = recommend("i keep bingeing and i hate it", { month: 10 });
const weighty = [ed.best?.slug, ...ed.more.map((x) => x.slug)].filter((s) => ["lose-fat-keep-your-mind", "glp1-companion", "fatty-liver", "wedding-season"].includes(s));
if (weighty.length) { fail++; console.log(`MISS eating-disorder query surfaced weight articles: ${weighty.join(", ")}`); }

// minor guard (round 6, research/19-everyone/t-ages): a child or teen plus a weight wish never gets adult fat-loss pages
const FAT_LOSS = ["lose-fat-keep-your-mind", "glp1-companion", "fatty-liver", "wedding-season", "get-lean-without-losing-it", "belly-fat-truth", "recomp-for-real"];
for (const [q, guarded] of [
  ["i'm 15 and want to lose weight", true], ["how to lose weight at 13", true], ["is my child too fat", true],
  ["mera beta mota hai", true], ["my daughter wants to diet", true], ["14 year old belly fat", true],
  ["my a1c is 7 and i want to lose weight", false], ["lose belly fat", false], ["i want to lose 15 kg", false],
]) {
  const r = recommend(q, { month: 10 });
  const got = [r.best?.slug, ...r.more.map((x) => x.slug)];
  const bad = got.filter((s) => FAT_LOSS.includes(s));
  if (guarded && bad.length) { fail++; console.log(`MISS minor guard "${q}" surfaced ${bad.join(", ")}`); }
  if (!guarded && r.minor) { fail++; console.log(`MISS minor guard fired on an adult query "${q}"`); }
}
console.log(fail ? `${fail} miss(es)` : "all recommender checks pass");
process.exit(fail ? 1 : 0);
