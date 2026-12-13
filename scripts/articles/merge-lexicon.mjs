// Builds src/articles/lexicon.json from the gap-sweep queens (research/13-gap-sweep/*):
//   q-language/lexicon.json (topics + spelling variants) and the "## Search lexicon" JSON block of every queen README.
// Topics with the same name are merged; articles keep their order (first = best answer). Slugs that don't exist yet
// are kept (the finder ignores them until the article ships), so re-run this after new articles land.
// Safety: phrases from every safety-ish topic are pulled into three groups the finder checks FIRST:
//   crisis (self-harm / not wanting to live), ed (eating-disorder signals), medical (see a doctor today).
// A small hand-kept list (EXTRA below) is added on top; edit it here, not in the generated file.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const SWEEP = path.join(ROOT, "research/13-gap-sweep");
const OUT = path.join(ROOT, "src/articles/lexicon.json");

const clean = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
const uniq = (a) => [...new Set(a.map(clean).filter(Boolean))];

const sources = [];
const q = JSON.parse(fs.readFileSync(path.join(SWEEP, "q-language/lexicon.json"), "utf8"));
sources.push(["q-language", q.topics]);
// round 3 (research/14-off-the-rails: kitchen fails, eating out, derailed days, coping) uses the same README format
// round 4 (research/17-audiences: fitness, cooking life, side quests and sleep, sleep science, mindset)
// round 6 (research/19-everyone: identity and faith, bodies and ability, ages, resources, vague first wishes)
for (const sweep of [SWEEP, path.join(ROOT, "research/14-off-the-rails"), path.join(ROOT, "research/17-audiences"), path.join(ROOT, "research/19-everyone")]) {
  if (!fs.existsSync(sweep)) continue;
  for (const dir of fs.readdirSync(sweep)) {
    const f = path.join(sweep, dir, "README.md");
    if (!fs.existsSync(f)) continue;
    const m = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n").split("## Search lexicon")[1]?.match(/```json\n([\s\S]*?)```/);
    if (!m) continue;
    try { sources.push([dir, JSON.parse(m[1])]); } catch (e) { console.error(`skip ${dir}: ${e.message}`); }
  }
}
// round 5 (research/18-evolution: evolution, food history, lifespan): one README at the folder root, same block format
for (const dir of ["research/18-evolution"]) {
  const f = path.join(ROOT, dir, "README.md");
  if (!fs.existsSync(f)) continue;
  const m = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n").split("## Search lexicon")[1]?.match(/```json\n([\s\S]*?)```/);
  if (!m) continue;
  try { sources.push([path.basename(dir), JSON.parse(m[1])]); } catch (e) { console.error(`skip ${dir}: ${e.message}`); }
}

const CRISIS_RE = /(want to die|wanna die|kill myself|end it all|end my life|suicid|self harm|self-harm|hurt myself|cut myself|don'?t want to (live|be here)|dont want to (live|be here)|no point (anymore|living)|want to disappear|marna chah|jeene ka mann nahi|zinda nahi rehna)/;
const SAFETY_TOPIC = /safety|crisis|red-flag|ed-safety|safety_route/;
const MEDICAL_TOPIC = /red-flag|medical/;

const topics = {};
const safety = { crisis: [], ed: [], medical: [] };
// Round-4 READMEs write a topic as a bare phrase list ("topic": ["…", "…"]). Give it articles: the topic's own slug if
// one exists, else the articles whose `intents` share the most phrases with it (best first, at most 3).
const CAT = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "src/articles/catalog.json"), "utf8")); } catch { return []; } })();
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9\s'-]/g, " ").replace(/\s+/g, " ").trim();
const INTENTS = CAT.map((a) => ({ slug: a.slug, set: new Set((a.intents || []).map(norm)) }));
const NAMED = {
  innovator: ["taste-it-make-it", "kitchen-lab", "ask-ai-better"],
  hypertrophy: ["stronger-not-just-bigger", "protein-spread-or-total", "vegetarian-muscle"],
  "protein-amount": ["protein-spread-or-total", "vegetarian-muscle", "five-minute-protein-shelf"],
  "teen-athlete": ["no-cut-start", "why-we-skip-powders", "teen-fuel"],
};
function inferArticles(name, phrases) {
  if (NAMED[name]) return NAMED[name];
  if (CAT.some((a) => a.slug === name)) return [name];
  const ps = phrases.map(norm);
  return INTENTS.map((a) => ({ slug: a.slug, n: ps.filter((p) => a.set.has(p)).length }))
    .filter((x) => x.n > 0).sort((x, y) => y.n - x.n).slice(0, 3).map((x) => x.slug);
}
for (const [who, obj] of sources) {
  for (const [name, raw] of Object.entries(obj || {})) {
    if (!raw || typeof raw !== "object" || name.startsWith("_")) continue;
    const t = Array.isArray(raw) ? { phrases: raw, articles: SAFETY_TOPIC.test(name) ? [] : inferArticles(name, raw) } : raw;
    if (Array.isArray(raw) && !SAFETY_TOPIC.test(name) && !t.articles.length) { console.error(`no articles for ${who}/${name}`); continue; }
    const phrases = [...(t.phrases || []), ...(Array.isArray(t.safety) ? t.safety : [])];
    if (SAFETY_TOPIC.test(name) || t.safety === true) {
      for (const p of phrases) {
        const c = clean(p);
        if (CRISIS_RE.test(c)) safety.crisis.push(c);
        else if (MEDICAL_TOPIC.test(name)) safety.medical.push(c);
        else safety.ed.push(c);
      }
      if (!MEDICAL_TOPIC.test(name)) safety.ed.push(...(t.words || []).map(clean));
      continue;
    }
    const cur = topics[name] || { phrases: [], words: [], articles: [], from: [] };
    cur.phrases.push(...(t.phrases || []));
    cur.words.push(...(t.words || []));
    for (const s of t.articles || []) if (!cur.articles.includes(s)) cur.articles.push(s);
    cur.from.push(who);
    topics[name] = cur;
  }
}

// hand-kept additions (keep short; prefer adding to the research lexicons)
const EXTRA = {
  crisis: ["i want to die", "kill myself", "suicidal", "end my life", "self harm",
    // round 3 (14-off-the-rails: carers, new parents)
    "can't do this anymore", "cant do this anymore", "jeena nahi chahti", "jeena nahi chahta", "marna chahta hoon", "marna chahti hoon",
    "postpartum feel hopeless", "crying every day after baby"],
  ed: ["how to stop eating", "starve myself", "throw up after eating", "pro ana",
    // round 3: compensation and purging after an overeat (k-kitchen, d-derailed, c-coping safety notes)
    "ate too much now i have to starve", "have to starve", "starve tomorrow", "starve to make up", "skip meals to make up",
    "skip tomorrow to make up", "skip dinner to make up for it", "skip breakfast to balance last night", "fasting to punish",
    "punish myself", "make myself sick", "made myself sick", "vomit after eating", "want to throw up after eating", "glad i threw up",
    "food poisoning lost weight good", "ulti karke", "ulti kar di khane ke baad", "khana nikal diya", "laxatives after party",
    "laxatives after binge", "how to not eat for days", "skip dinner for a week", "haven't eaten in days on purpose",
    "khana band kar dunga", "khana chhod dunga", "can't stop eating then starve", "fast after the holidays to lose it",
    "throw away food so i won't eat it", "ate the whole pot now i have to starve"],
  medical: ["chest pain", "blood in stool", "vomiting blood", "fainted", "can't breathe",
    // 2026-12-13 first-customer audit: hypoglycaemia on diabetes medicines, GLP-1 drugs and not eating
    "sugar goes low", "sugar went low", "low sugar at night", "sugar low at night", "hypo at night", "shaky and sweaty",
    "sugar kam ho jati hai", "ozempic can't eat", "ozempic cant eat", "wegovy vomiting", "ozempic vomiting", "mounjaro vomiting",
    "zepbound vomiting", "can't keep food down", "cant keep food down", "on ozempic and feel sick", "barely eating on ozempic",
    "barely eating on wegovy", "barely eating on mounjaro",
    // round 3: food poisoning, dehydration, botulism, carbon monoxide, fasting and heavy-period red flags
    "bloody diarrhea", "blood in diarrhea", "khoon aa raha hai", "high fever after eating", "can't keep water down", "cant keep water down",
    "vomiting won't stop", "vomiting wont stop", "ulti nahi ruk rahi", "throwing up everything", "haven't peed all day", "havent peed all day",
    "dizzy when standing", "green vomit", "coffee ground vomit", "baby no wet nappy", "baby no wet diaper", "baby soft spot sunken",
    "toddler vomiting can't drink", "toddler very sleepy after vomiting", "no tears when crying", "stiff neck and vomiting",
    "severe stomach pain", "double vision after eating", "blurry vision after eating", "drooping eyelids", "slurred speech after eating",
    "can't swallow after eating", "trouble breathing after eating", "ate from bulging can", "ate from swollen can",
    "headache dizzy generator", "cooking on charcoal inside", "using gas stove for heat", "camp stove indoors",
    "fainted during vrat", "fainted during roza", "sugar low during roza", "fasting with diabetes shaky", "pregnant and fasting dizzy",
    "karva chauth chakkar", "soaking through pads every hour", "dizzy and breathless period", "vomiting after rajma", "raw kidney beans sick",
    // round 6 (19-everyone/t-ages): unintended weight loss, mostly in older parents (combinations in EXTRA_PATTERNS)
    "losing weight without trying", "lost weight without trying", "weight loss without trying", "unexplained weight loss",
    "unintentional weight loss", "unintended weight loss", "losing weight for no reason", "lost weight for no reason",
    "barely eating and losing weight", "not eating and losing weight", "stopped eating and losing weight",
    // round 6 (19-everyone/b-bodies): swallowing trouble, stoma blockage, fever on chemo, lithium toxicity, POTS fainting
    "choking every time i eat", "choke every time i eat", "choking when i eat", "keep choking when i eat", "choking when i drink",
    "coughing when i eat", "coughing when i drink", "cough every time i eat", "cough every time i drink", "coughing after swallowing",
    "wet gurgly voice after eating", "gurgly voice after eating", "chest infections keep coming back",
    "stoma not working", "no output from my stoma", "no stoma output", "stoma blocked", "blocked stoma", "stoma blockage", "ostomy blockage",
    "ileostomy blocked", "colostomy blocked", "fever on chemo", "fever during chemo", "fever after chemo", "temperature during chemo",
    "temperature on chemo", "high temperature chemo", "chills after chemo", "chills on chemo", "lithium toxicity", "lithium shaking confused",
    "lithium blurred vision vomiting", "lithium and vomiting", "vomiting on lithium", "lithium diarrhea and vomiting", "lithium level too high",
    "dizzy fainting pots", "fainting with pots",
    // round 6 (19-everyone/r-resources): heat illness, hypothermia and frostbite
    "heat stroke", "heatstroke", "stopped sweating", "stopped sweating in the heat", "confused in the heat", "dizzy working in heat",
    "dizzy working in the heat", "fainted in the heat", "collapsed in the heat", "cant stop shivering", "can't stop shivering",
    "skin white waxy numb", "skin white and numb", "fingers white and numb", "hypothermia", "frostbite"],
  // no money for food (Queen K gap): the finder shows the food-help card AND the articles
  food: ["can't afford food", "cant afford food", "can't afford groceries", "cant afford groceries", "no money for food", "no money for groceries",
    "no food in the house", "no food for days", "haven't eaten in days", "havent eaten in days", "food bank", "food pantry", "food stamps",
    "snap ran out", "snap benefits ran out", "ebt ran out", "out of snap", "kids are hungry", "skipping meals to feed my kids",
    "paise nahi hai khane ke liye", "ghar mein khana nahi hai", "ration khatam",
    // round 6 (19-everyone/v-vague): money inside a vague wish
    "cant afford to eat healthy", "can't afford to eat healthy", "cant afford healthy food", "can't afford healthy food", "healthy food is too expensive for me"],
};
// Safety combinations a phrase list can't hold, as regexes on the normalised query (lowercase, no apostrophes or
// punctuation). The finder tests them with the phrase groups. Keep them narrow and list a false-positive guard in
// scripts/articles/test-recommend.mjs for each.
const OLD_WHO = "(nani|nana|dadi|dada|nanima|dadima|grandma|grandmother|grandpa|grandfather|granny|grandad|granddad|elderly|older (mom|mother|dad|father|parent|parents)|aging (mom|dad|parent|parents)|(is|turned|aged|age) [7-9]\\d(?! ?(kg|kgs|kilo|lb|pound|percent|mg))|[7-9]\\d ?(yo|y o|years? old|yrs? old|yr old))";
const OLD_FLAG = "(losing weight|lost (a lot of |so much |too much )?weight|lost \\d+ ?(kg|kgs|kilos?|lbs?|pounds)|weight loss|stopped eating|not eating for days|hasnt eaten (in|for) days|has not eaten (in|for) days|wont eat anything|refuses to eat)";
const QUEER = "(gay|queer|trans(?! ?fats?)|transgender|nonbinary|non binary|enby|bisexual|lesbian|lgbt|lgbtq)";
const TEEN = "(teen|teens|teenager|tween|my 1[0-7] ?(yo|year old|yr old)|i ?m 1[0-7]|i am 1[0-7])";
const ED_SIGN = "(skipping meals|skips meals|skipping all meals|stopped eating|starving (himself|herself|themselves|themself|myself)|throwing up after (eating|meals)|hiding food|refuses to eat|wont eat in front of (us|me|anyone))";
const ED_TAIL = "(not|isnt|wont|is not|will not|doesnt) eat(ing)?( anything| at all| for days| much)?$";
const EXTRA_PATTERNS = {
  // round 6 (t-ages): an older parent losing weight or not eating for days is a doctor visit (NHS: unintended loss)
  medical: [`\\b${OLD_WHO}\\b.*\\b${OLD_FLAG}\\b`, `\\b${OLD_FLAG}\\b.*\\b${OLD_WHO}\\b`],
  // round 6 (t-ages): queer or trans young people skipping meals, and any teen with these signs, get the ED card
  ed: [`\\b${QUEER}\\b.*(\\b${ED_SIGN}\\b|\\b${ED_TAIL})`, `\\b${ED_SIGN}\\b.*\\b${QUEER}\\b`, `\\b${TEEN}\\b.*\\b${ED_SIGN}\\b`],
};
safety.food = [];
for (const k of Object.keys(EXTRA)) safety[k].push(...EXTRA[k]);
// Single words are only safety triggers when they can't mean anything ordinary ("rice", "only", "fast" can).
// Every other safety entry must be a phrase of 2+ words.
const SAFE_WORDS = new Set(["binge", "bingeing", "binging", "anorexia", "anorexic", "bulimia", "bulimic", "purging", "proana", "pro-ana", "promia", "thinspo", "meanspo", "bonespo", "arfid", "suicidal", "suicide", "laxatives", "laxative", "purge", "heatstroke", "hypothermia", "frostbite"]);
const okSafety = (p) => p.includes(" ") || SAFE_WORDS.has(p);
// A round-2 safety topic put plain food-poisoning questions in the ED group; they are articles, not ED signals.
const NOT_ED = new Set(["food poisoning", "food poisoning what to do", "leftover rice food poisoning", "alcohol poisoning"]);
safety.ed = safety.ed.filter((p) => !NOT_ED.has(clean(p)));
safety.medical.push("alcohol poisoning");
// M2 (19-everyone/v-vague): round 4's sleep-red-flags list made "always tired" a "doctor today" card. NHS says tiredness
// for a few weeks is a non-urgent GP visit, so these go to articles that carry the GP line (topic "sleep-check-with-gp"
// below and v-vague's starter-energy). "stop breathing at night" and "fall asleep driving" stay medical.
const NOT_MEDICAL = new Set(["always tired", "restless legs", "sleep apnea", "sleep apnoea"]);
safety.medical = safety.medical.filter((p) => !NOT_MEDICAL.has(clean(p)));

// hand-kept topics for everyday phrasings no queen covered (articles best first; missing slugs are ignored)
const EXTRA_TOPICS = {
  // 2026-12-13 first-customer audit: "lose 15 pounds" went to teen-fuel (the bare "15" in teen-diet) and
  // "lose 12 pounds" to grief (the bare "loss"); no weight topic owned pounds or lbs.
  "lose-pounds": {
    phrases: ["lose 5 pounds", "lose 10 pounds", "lose 12 pounds", "lose 15 pounds", "lose 20 pounds", "lose 10 lbs", "lose 15 lbs",
      "lose 10 lb", "lose 15 lb", "lose 5 kg", "lose 7 kg", "lose 10 kg", "lose a few pounds", "lose some pounds", "drop 10 pounds",
      "lose 10 to 15 pounds", "lose 10-15 lbs", "pounds before the wedding", "lose weight for the wedding", "lose weight for my son's wedding",
      "lose weight for my daughter's wedding", "5 kilo kam", "10 kilo kam", "vajan kam karna hai", "wajan kam karna hai"],
    words: ["pounds", "lbs", "kilos"], articles: ["lose-fat-keep-your-mind", "after-the-diet", "belly-fat-truth"],
  },
  "normal-around-food": {
    phrases: ["normal around food", "normal with food", "normal about food", "be normal around food again", "stop thinking about food",
      "thinking about food all day", "food noise", "food is all i think about", "better relationship with food", "relationship with food",
      "make peace with food", "stop feeling guilty about food", "khane ke baare mein sochti rehti"],
    words: [], articles: ["after-the-diet", "eat-well-skip-weight-talk", "the-voice-after-dessert"],
  },
  // round 4: the new sleep and diabetes pieces out-scored these on generic words ("exhausted", "diabetes")
  "dark-early": {
    phrases: ["dark at 4", "gets dark at 4", "dark by 4", "dark so early", "sun sets at 4", "dark at 4 pm", "dark before 5"],
    words: [], articles: ["winter-dark-at-4", "the-long-grey"],
  },
  "caffeine-journey": {
    phrases: ["what happens when i drink coffee", "what does coffee do to my body", "what does caffeine do", "caffeine in my body", "how long does caffeine last", "coffee and adenosine", "caffeine half life"],
    words: [], articles: ["journey-of-caffeine", "chai-and-coffee-math"],
  },
  "love-cooking": {
    phrases: ["i hate cooking", "cooking is boring", "dont like cooking", "don't like cooking", "don't enjoy cooking", "make cooking fun", "how to enjoy cooking", "fall in love with cooking", "cooking feels like a chore"],
    words: [], articles: ["cook-like-you-play", "habits-take-two-months", "kitchen-lab"],
  },
  "festival-sweets": {
    phrases: ["diwali sweets", "diwali mithai", "festival sweets", "mithai and diabetes", "diwali and diabetes", "sweets during diwali"],
    words: [], articles: ["festival-season", "after-dinner-meetha"],
  },
  "relationship-with-food": {
    phrases: ["relationship with food", "fix my relationship with food", "make peace with food", "food freedom", "stop obsessing about food", "always thinking about food", "tired of dieting", "intuitive eating", "food guilt", "feel guilty after eating"],
    words: ["dieting"], articles: ["after-the-diet", "recovery-first", "lose-fat-keep-your-mind"],
  },
  "older-appetite": {
    phrases: ["barely eats", "doesnt eat much", "not eating much", "lost her appetite", "lost his appetite", "no appetite", "eats very little", "skipping meals", "khana nahi khati", "khana nahi khate"],
    words: ["appetite"], articles: ["strong-at-65", "feeding-a-parent", "when-grief-takes-appetite", "new-pill-new-appetite"],
  },
  "just-diagnosed-prediabetes": {
    phrases: ["told i have prediabetes", "diagnosed with prediabetes", "i have prediabetes", "doctor said prediabetes", "my a1c is high", "borderline diabetic"],
    words: [], articles: ["prediabetes-first-steps", "screen-at-23", "diabetes-family-kitchen"],
  },
  "one-stove-family": {
    phrases: ["whole family", "feed my family", "feeding my family", "one stove", "one pot", "cook for everyone", "different diets same table", "everyone eats different"],
    words: ["household"], articles: ["one-pot-three-plates", "diabetes-family-kitchen", "toddler-table"],
  },
  // round 3: the plain "I overate" sentence, wherever it happened
  "overate": {
    phrases: ["ate too much", "i ate too much", "overate", "over ate", "overeat", "overeating", "stuffed myself", "ate so much", "pigged out",
      "ate way too much", "too full", "so full i feel sick", "food coma", "ate like a pig", "bahut kha liya", "zyada kha liya", "khana zyada ho gaya",
      "pet bhar ke kha liya", "ate everything", "couldn't stop eating", "cant stop eating"],
    words: ["overate", "overeating", "stuffed"], articles: ["the-day-after-the-feast", "after-the-buffet", "one-slip-not-the-day", "back-on-track"],
  },
  // round 3: no plan, no prep, dinner now
  "forgot-to-prep": {
    phrases: ["forgot to prep", "forgot to meal prep", "didn't meal prep", "didnt meal prep", "no meal prep", "nothing prepped", "forgot to cook",
      "no time to cook tonight", "need dinner in 10 minutes", "dinner in 10 minutes", "dinner in 15 minutes", "quick dinner now", "10 minute dinner",
      "what can i make right now", "dinner fast nothing planned", "no plan for dinner", "khana banana bhool gaya", "aaj kya banau jaldi"],
    words: [], articles: ["plan-died-monday", "nothing-in-the-fridge", "forgot-to-defrost", "crunch-week-three-night-pot"],
  },
  // round 3: the Jain diner at any work meal (the queen's list only said "work dinner")
  "jain-at-work": {
    phrases: ["jain team dinner", "jain team lunch", "jain client dinner", "jain business dinner", "jain office party", "jain colleagues dinner",
      "jain at a steakhouse", "jain conference food", "no onion no garlic restaurant", "no onion garlic potato work dinner"],
    words: [], articles: ["jain-at-the-work-dinner", "vegetarian-and-jain-gaps"],
  },
  // round 3: the general "it all fell apart" sentence
  "off-the-rails": {
    phrases: ["off the rails", "off track", "fell off track", "fell off the wagon", "back on track", "get back on track", "start again",
      "starting over", "start over", "everything fell apart", "ruined my diet", "ruined everything", "messed up my diet", "blew my diet",
      "lost my routine", "routine is gone", "phir se shuru", "dobara shuru", "where do i start again"],
    words: ["derailed", "restart"], articles: ["back-on-track", "dont-wait-for-monday", "one-slip-not-the-day", "three-months-later"],
  },
  // round 6 (v-vague golden): kids' breakfast, which the breakfast-prep topics answered with sunday-pot
  "kids-breakfast": {
    phrases: ["healthy breakfast for kids", "breakfast for kids", "breakfast for my kids", "kids breakfast ideas", "healthy kids breakfast", "school morning breakfast", "breakfast before school", "what should my kids eat for breakfast"],
    words: [], articles: ["easy-default-meals", "back-to-school-lunches", "toddler-table", "teen-fuel"],
  },
  // round 6 (v-vague golden): a plain vegetarian, once the teen topic stopped owning the bare word
  "vegetarian-everyday": {
    phrases: ["as a vegetarian", "as a vegan", "i am vegetarian", "im vegetarian", "i'm vegetarian", "healthy vegetarian diet", "vegetarian diet", "eat healthy as a vegetarian", "balanced vegetarian diet", "vegetarian what am i missing"],
    words: [], articles: ["vegetarian-and-jain-gaps", "vegetarian-muscle", "plant-bowl-math"],
  },
  // round 6 (v-vague golden): the social-media cortisol claim, not a WhatsApp forward
  "cortisol-claims": {
    phrases: ["cortisol belly", "cortisol face", "lower cortisol with food", "cortisol diet", "foods that lower cortisol", "high cortisol belly fat"],
    words: [], articles: ["seen-it-on-social", "after-the-bad-day", "belly-fat-truth"],
  },
  // round 6 (M2): sleep worries that are a GP visit, not an emergency (they left the medical card)
  "sleep-check-with-gp": {
    phrases: ["restless legs", "restless legs at night", "sleep apnea", "sleep apnoea", "do i have sleep apnea", "always tired"],
    words: [], articles: ["snoring-isnt-funny", "more-energy-honestly", "tired-runner-check-iron", "good-habits-still-awake"],
  },
};
// Phrases a broader topic listed that a round-3 article now owns (the snowstorm article keeps its snow words).
const DROP_PHRASES = {
  "snowed-in-pantry": ["power outage food", "power cut fridge"],
  // round 6: v-vague's starters own these plain phrasings (vegetables-for-skeptics, easy-default-meals)
  "picky-adult-eaters": ["my husband won't eat vegetables", "my husband wont eat vegetables"],
  "gap-cravings-snacks": ["healthy snacks"],
};

const out = {
  _readme: "GENERATED by scripts/articles/merge-lexicon.mjs from research/13-gap-sweep (queens A, U, S, Q). Do not hand-edit; edit the research lexicons or EXTRA in the script, then re-run. topics: phrases people type, single words that mean it alone, articles that answer it (best first). safety: checked before anything else.",
  variants: q.variants || {},
  safety: {
    crisis: uniq(safety.crisis).filter(okSafety),
    ed: uniq(safety.ed).filter(okSafety),
    medical: uniq(safety.medical).filter(okSafety),
    food: uniq(safety.food).filter(okSafety),
    edPatterns: ["lose \\d+ ?(kg|kgs|kilos?|lbs?|pounds) in (a|one|1|2|two|3|three) (day|days|week|weeks)", "(eat|eating) (under|less than) \\d{3} ?(cal|calories|kcal)", "\\d{3} (calories|cal|kcal) a day", ...EXTRA_PATTERNS.ed],
    medicalPatterns: EXTRA_PATTERNS.medical,
  },
  topics: {},
};
for (const [name, t] of Object.entries(EXTRA_TOPICS)) {
  const cur = topics[name] || { phrases: [], words: [], articles: [], from: [] };
  cur.phrases.push(...t.phrases); cur.words.push(...t.words);
  for (const s of t.articles) if (!cur.articles.includes(s)) cur.articles.push(s);
  topics[name] = cur;
}
// The queens wrote their lexicons before the round-2 articles existed, so some topics list a stand-in first.
// PRIORITY puts the dedicated article(s) at the front (best answer first); the rest keep their order.
const PRIORITY = {
  "gap-look-good": ["look-good-side-effect", "glow-up-without-the-crash"],
  "glow-up-look-good": ["look-good-side-effect", "glow-up-without-the-crash"],
  "gap-get-lean": ["get-lean-without-losing-it", "lose-fat-keep-your-mind"],
  "get-lean-fat-loss": ["get-lean-without-losing-it", "lose-fat-keep-your-mind"],
  "gap-tone-abs": ["get-lean-without-losing-it", "belly-fat-truth", "women-who-lift"],
  "abs-belly": ["belly-fat-truth", "get-lean-without-losing-it"],
  "spot-areas": ["belly-fat-truth", "get-lean-without-losing-it"],
  "recomp-skinny-fat": ["recomp-for-real", "screen-at-23"],
  "gap-gain-weight": ["gain-weight-the-right-way", "vegetarian-muscle"],
  "weight-gain-thin": ["gain-weight-the-right-way", "vegetarian-muscle"],
  "bulk-gain-muscle": ["vegetarian-muscle", "gym-beginner-plate", "recomp-for-real"],
  "skin": ["skin-and-food"],
  "skin-pimples": ["skin-and-food", "pcos-without-panic"],
  "gap-skin-hair-nails": ["skin-and-food", "hair-fall-and-food"],
  "hair": ["hair-fall-and-food"],
  "hair-fall": ["hair-fall-and-food"],
  "nails": ["hair-fall-and-food", "skin-and-food"],
  "fairness-colourism": ["skin-and-food", "aunty-comments"],
  "sleep-look-tired": ["photo-day-calm", "look-good-side-effect"],
  "event-photo-deadline": ["photo-day-calm", "wedding-season"],
  "gym-beginner": ["gym-beginner-plate", "vegetarian-muscle"],
  "women-lifting": ["women-who-lift"],
  "gap-alcohol-hangover": ["the-morning-after", "dry-month-plate"],
  "gap-meal-prep-breakfast": ["sunday-pot", "first-time-cook"],
  "gap-cravings-snacks": ["after-dinner-meetha", "after-the-bad-day"],
  "gap-intermittent-fasting-keto": ["after-the-diet"],
  // round 3: the rescue article answers the "stuck somewhere" questions first
  "road-trips-airports-gas-stations": ["stranded-at-the-gate", "gas-station-dinner", "road-trip-packed"],
  // round 6 (M3, v-vague): the gout article
  "gap-uric-kidney": ["weight-does-the-work"],
  // round 6: Queen R's proposed article first; until it ships, the love-cooking piece answers "i hate cooking"
  "hate-cooking": ["hate-cooking-assemble-instead", "cook-like-you-play"],
};
for (const [name, drop] of Object.entries(DROP_PHRASES)) if (topics[name]) topics[name].phrases = topics[name].phrases.filter((p) => !drop.includes(clean(p)));
// Round-3 proposals the king merged into one article (docs/articles-plan.md, "Round 3 catalog").
const ALIAS = {
  "lights-out-fridge": "power-cut-fridge", "no-stove-weeks": "microwave-only-week", "stomach-bug-day-two": "the-day-after-bad-food",
};
for (const t of Object.values(topics)) t.articles = [...new Set(t.articles.map((s) => ALIAS[s] || s))];
// Round-3 topics that are a narrow angle on an older one keep only their multi-word phrases: their single words
// ("ramadan", "vrat") belong to the broader article, which should still win the one-word search.
// `keep` (optional) further limits phrases to the angle; `words` lists the single words the topic may keep.
const NARROW = {
  // only the workday phrases (generic "should i fast with diabetes" stays with fasting-season)
  "fasting at work": { words: [], keep: /work|office|meeting|scool|school|chakkar|headache|tired|sehri|suhoor|iftar|dehydrated/ },
  // "sugar" / "diabetes" alone belong to the diabetes articles
  "walk-after": { words: ["walk", "spike", "cgm"] },
  // round 6 (t-ages): "vegetarian" / "vegan" / "meat" alone belong to the adult vegetarian pieces, not the teen one
  "teen-vegetarian": { words: ["teen"] },
};
// 2026-12-13 audit: bare words that hijacked adult weight goals ("loss" in "weight loss", "15" in "15 pounds")
const DROP_WORDS = { "grief": ["loss"], "teen-diet": ["15"] };
for (const [name, drop] of Object.entries(DROP_WORDS)) if (topics[name]) topics[name].words = topics[name].words.filter((w) => !drop.includes(clean(w)));
// filler that a queen listed as a "word" but that means nothing alone
const JUNK_WORDS = new Set(["nahi", "hai", "kya", "ka", "ki", "ke"]);
for (const t of Object.values(topics)) t.words = t.words.filter((w) => !JUNK_WORDS.has(clean(w)));
for (const [name, rule] of Object.entries(NARROW)) {
  const t = topics[name];
  if (!t) continue;
  t.words = t.words.filter((w) => rule.words.includes(clean(w)));
  t.phrases = t.phrases.filter((p) => clean(p).includes(" ") && (!rule.keep || rule.keep.test(clean(p))));
}
for (const [name, first] of Object.entries(PRIORITY)) {
  const t = topics[name];
  if (!t) continue;
  t.articles = [...first, ...t.articles.filter((s) => !first.includes(s))];
}
let nP = 0, nW = 0;
for (const [name, t] of Object.entries(topics).sort()) {
  const phrases = uniq(t.phrases), words = uniq(t.words);
  if (!t.articles.length || (!phrases.length && !words.length)) continue;
  out.topics[name] = { phrases, words, articles: t.articles };
  nP += phrases.length; nW += words.length;
}
fs.writeFileSync(OUT, JSON.stringify(out) + "\n");
console.log(`lexicon: ${Object.keys(out.topics).length} topics, ${nP} phrases, ${nW} words; safety crisis ${out.safety.crisis.length}, ed ${out.safety.ed.length}, medical ${out.safety.medical.length}; ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
