// "I'm coming to Relish because…" → one best article + a few more. Runs entirely in the browser; nothing the
// reader types is sent anywhere. Rules follow research/13-gap-sweep/q-language/README.md ("Matching rules").
//
// Order of work for a query:
//   1. Safety first, on the raw text: crisis, eating-disorder and medical red-flag phrases (lexicon.safety). A hit
//      returns a help card; ED hits also pin recovery-first and drop every weight-focused article.
//   2. Normalise once: lowercase, strip accents and punctuation, squeeze repeated letters ("soooo"), fold Hinglish
//      spelling variants ("daal" -> "dal"), light stemming ("toning" -> "ton"), typo repair against our own
//      vocabulary (first letter must match; 1 edit for 4–7 letters, 2 for 8+), plus a phonetic key (bh->b, aa->a…).
//   3. Phrases before stopwords: lexicon phrases and article intents are matched on the full normalised line, so
//      "get lean" and "look good" work even though "get" and "good" mean nothing alone.
//   4. Words are weighted by rarity (idf) and by field (slug/intents/lexicon > title > tags > body). Generic words
//      ("look", "good", "eat", "food", "kaise") score nothing on their own.
//   5. A "best" pick needs an anchor (a phrase hit or a non-generic word on a strong field). Otherwise we say so and
//      show the closest few, never a weak match dressed up as "perfect for you".
import CATALOG from "./catalog.json";
import LEXICON from "./lexicon.json";

export { CATALOG };
export const BY_SLUG = Object.fromEntries(CATALOG.map((a) => [a.slug, a]));

const STOP = new Set("i im am a an the to of for and or my me so is are was be been it its in on at with because coming came here relish want wanna need help about just really how what why do does can get got this that some more much very should could would will please pls plz tips ideas best way ways".split(" "));
const GENERIC = new Set("look looks looking good better feel feeling healthy healthier health eat eating food foods diet thing things make life day days time kya kaise kaisa hai hain mein ke ka ki ko se aur bhi nahi".split(" "));

// ---------- normalising ----------
const VARIANT = new Map();
for (const [canon, vs] of Object.entries(LEXICON.variants || {})) for (const v of vs) VARIANT.set(v.toLowerCase(), canon.toLowerCase());

const baseNorm = (s) => String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[’']/g, "").replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/-/g, " ").replace(/(\p{L})\1{2,}/gu, "$1$1").replace(/\s+/g, " ").trim();

// words the suffix rules would merge with a different word ("liver" and "live" both became "liv")
const STEM_KEEP = { liver: "liver", livers: "liver", queer: "queer" }; // "queer" became Spanish "que"
/** Light stemmer: "toning/toned/tone" and "leaner/lean" meet; short words untouched. */
export function stem(w) {
  if (STEM_KEEP[w]) return STEM_KEEP[w];
  if (w.length <= 3 || /\d/.test(w)) return w;
  let s = w;
  for (const [suf, rep] of [["iness", "y"], ["ness", ""], ["ies", "y"], ["ying", "y"], ["ing", ""], ["edly", ""], ["ed", ""], ["ers", ""], ["er", ""], ["est", ""], ["ly", ""], ["es", ""], ["s", ""]]) {
    if (s.endsWith(suf) && s.length - suf.length >= 3) { s = s.slice(0, -suf.length) + rep; break; }
  }
  if (s.length > 3 && s.endsWith("e")) s = s.slice(0, -1);
  if (s.length > 3 && /([bdfgklmnprt])\1$/.test(s)) s = s.slice(0, -1);
  return s;
}
/** Hinglish phonetic key: aa->a, ee->i, oo->u, kh->k, bh->b, sh->s, w->v, z->j, doubled consonants, trailing h. */
export function phon(w) {
  return w.replace(/aa+/g, "a").replace(/(ee|ii)+/g, "i").replace(/(oo|uu)+/g, "u").replace(/kh/g, "k").replace(/gh/g, "g").replace(/bh/g, "b")
    .replace(/dh/g, "d").replace(/th/g, "t").replace(/ph/g, "f").replace(/sh/g, "s").replace(/w/g, "v").replace(/z/g, "j").replace(/q/g, "k")
    .replace(/([bcdfgjklmnprstv])\1+/g, "$1").replace(/(.)h$/, "$1");
}
const tok = (w) => stem(VARIANT.get(w) || w);
const words = (s) => baseNorm(s).split(" ").filter(Boolean);
const stemLine = (s) => words(s).map(tok).join(" ");

// Soft words (research/19-everyone/v-vague, rule R2): a plain wish ("i want to eat healthier", "fix my diet",
// "quiero comer más sano") is all soft words. They are compared after stemming, never typo-repaired and never key
// words, so "helthier" can't become an anchor ("healthi") and "más" can't become "mass". A query with no key word left
// lands on the starter hub (R1) instead of "(none)".
const VAGUE = new Set(("fix fixing improve change start begin basic basics beginner beginners simple easy lifestyle wellness habit habits right " +
  "clean whole balanced balance nutrition nutritious sucks suck terrible awful gross crap garbage trash bad lost tip tips advice idea person " +
  "myself again better best mas healthiest wholesome sehat sehatmand acha accha sano saludable comer quiero masustansya kumain gusto kong ko ng " +
  "maging tryna finna fr lowkey wanna gonna where when which like together stuff thing things everything something anything ever even know " +
  "dont idk lol bro sis yall kuch sab khana khaye khao banna shuru kare karu karna chahiye mujhe ana ayez akol akl sehi but also still as ive").split(" "));
const GENERIC_T = new Set([...GENERIC].map(tok));
const VAGUE_T = new Set([...VAGUE].map(tok));
const isSoft = (w) => GENERIC_T.has(w) || VAGUE_T.has(w);
const SOFT_LIST = [...GENERIC_T, ...VAGUE_T].filter((w) => w.length >= 4);

function osa(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      rowMin = Math.min(rowMin, d[i][j]);
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}

// ---------- the thesaurus: one hop, half weight ----------
const SYN = {
  ozempic: "glp1 semaglutide", wegovy: "glp1 semaglutide", mounjaro: "glp1 tirzepatide", zepbound: "glp1 tirzepatide",
  sugar: "diabetes glucose", a1c: "diabetes prediabetes", glucose: "diabetes prediabetes", diabetic: "diabetes",
  bp: "blood pressure heart", hypertension: "blood pressure heart", cholesterol: "heart ldl",
  pregnant: "pregnancy expecting", ttc: "conceive", breastfeeding: "postpartum nursing", postpartum: "fourth trimester baby",
  toddler: "picky kids", picky: "toddler kids", kid: "kids children", daughter: "teen kids", son: "teen kids", teen: "teenager growth",
  mom: "parent", mother: "parent", dad: "parent", father: "parent", elderly: "parent older", grandma: "older parent", nani: "older parent", dadi: "older parent",
  diwali: "deepavali festival sweets mithai", navratri: "fasting vrat", ramadan: "iftar suhoor roza", ramzan: "ramadan iftar", roza: "ramadan", eid: "ramadan festival",
  holi: "spring festival", pongal: "sankranti", lohri: "sankranti", onam: "sadya", thanksgiving: "holiday family", shaadi: "wedding",
  vacation: "trip travel", trip: "travel vacation", marathon: "running endurance", gym: "muscle strength lifting", lifting: "muscle strength",
  tired: "energy exhausted", exhausted: "tired", burnout: "tired stretch", winter: "dark cold snow", summer: "heat hot", sick: "flu cold",
  meeting: "work focus", wfh: "remote home work", student: "college dorm", finals: "exam study", budget: "cheap snap", cheap: "budget",
  vegan: "plant vegetarian", jain: "vegetarian", whatsapp: "forward misinformation", chatgpt: "ai bot",
  ibs: "gut bloating", bloating: "gut ibs", pcod: "pcos", lean: "fat muscle", abs: "belly core fat", bulk: "gain muscle weight", cut: "lean fat",
  tone: "muscle lean", toned: "muscle lean", recomp: "muscle fat", glow: "skin look", skinny: "thin gain", ripped: "lean muscle", shredded: "lean muscle",
};
const AGE = (w) => (/^\d{2}$/.test(w) && Number(w) >= 60 ? ["older", "strong", "parent"] : []);

// ---------- safety ----------
const S = LEXICON.safety || {};
const SAFE = {
  crisis: (S.crisis || []).map(stemLine),
  ed: (S.ed || []).map(stemLine),
  medical: (S.medical || []).map(stemLine),
  food: (S.food || []).map(stemLine),
  edRe: (S.edPatterns || []).map((p) => new RegExp(p, "i")),
  // combinations no single phrase can hold ("nani" ... "losing weight"): see merge-lexicon EXTRA_PATTERNS
  medRe: (S.medicalPatterns || []).map((p) => new RegExp(p, "i")),
};
const WEIGHT_SLUGS = new Set(["lose-fat-keep-your-mind", "glp1-companion", "fatty-liver", "wedding-season", "get-lean-without-losing-it", "belly-fat-truth", "glow-up-without-the-crash", "look-good-side-effect", "recomp-for-real", "photo-day-calm"]);
const ED_FRIENDLY = new Set(["is-this-binge-eating", "the-voice-after-dessert"]);
// Minor guard (research/19-everyone/t-ages): a child or teen plus a weight wish never gets adult fat-loss articles.
// "i'm 15 and want to lose weight", "is my child too fat", "mera beta mota hai" go to the teen and parent pages.
// ages only when said as an age ("i'm 15", "at 13", "14 years old"), never "my a1c is 7" or "lose 15 kg"
const MINOR_AGE = /\b(i ?m|i am|at|age|aged|turning)\s*(1[0-7])\b(?! ?(kg|kilos?|lbs?|pounds|percent|days|weeks|months))|\b(1[0-7]|[6-9]) ?(yo|y o|years? old|yrs? old|yr old)\b/;
const MINOR_WHO = /\b(my (son|daughter|kid|kids|child|children|teen|teenager|boy|girl|grandson|granddaughter|stepson|stepdaughter)|teen|teens|teenager|tween|middle school|high school|beta|beti|bachcha|bacha|bachche|bachi)\b/;
const MINOR_WEIGHT = /\b(lose weight|losing weight|weight loss|diet|dieting|too fat|fat|chubby|overweight|obese|mota|moti|motapa|belly|calories|lose fat|slim down)\b/;
const PARENT_WHO = /\bmy (son|daughter|kid|kids|child|children|teen|teenager|boy|girl|grandson|granddaughter|stepson|stepdaughter)\b|\b(beta|beti|bachcha|bacha|bachche|bachi)\b/;
export function minorGuard(raw) {
  if (!MINOR_WEIGHT.test(raw) || !(MINOR_AGE.test(raw) || MINOR_WHO.test(raw))) return null;
  return PARENT_WHO.test(raw) ? "parent" : "teen";
}
const MINOR_LEAD = { parent: ["kid-weight-worry", "before-you-diet-at-15", "teen-fuel"], teen: ["before-you-diet-at-15", "teen-fuel", "kid-weight-worry"] };
function safetyCheck(raw, line) {
  const has = (list) => list.some((p) => p && (p.includes(" ") ? line.includes(` ${p} `) : line.includes(` ${p} `)));
  if (has(SAFE.crisis)) return "crisis";
  // "binge" alone is an ED word, but "binge watch(ing)" is television
  if ((has(SAFE.ed) && !/\bbinge ?watch/.test(raw)) || SAFE.edRe.some((r) => r.test(raw))) return "ed";
  if (has(SAFE.medical) || SAFE.medRe.some((r) => r.test(raw))) return "medical";
  // no money for food: a help card with the articles still underneath
  if (has(SAFE.food)) return "food";
  return null;
}

// ---------- index (built once) ----------
// R5: `vague-*` topics only fire in the second pass, when nothing specific matched (see score()).
const TOPICS = Object.entries(LEXICON.topics || {}).map(([topic, t]) => ({
  topic,
  vague: topic.startsWith("vague-"),
  lead: t.articles[0], // the topic's intended answer, even before it ships
  phrases: t.phrases.map(stemLine).filter((p) => p.length > 1),
  words: new Set(t.words.flatMap(words).map(tok)),
  articles: t.articles.filter((s) => BY_SLUG[s]),
})).filter((t) => t.articles.length);
// a phrase or word that sits in many topics ("weight gain") says less than one in a single topic ("thyroid")
const TCOUNT = new Map();
for (const t of TOPICS) for (const k of new Set([...t.phrases, ...t.words])) TCOUNT.set(k, (TCOUNT.get(k) || 0) + 1);
const rarity = (k) => 1 / (1 + Math.log2(TCOUNT.get(k) || 1));

// R7: vague-query starters (tagged `starter`, or the answer a vague-* topic lists first, or a hub page)
const STARTERS = new Set(Object.entries(LEXICON.topics || {}).filter(([k]) => k.startsWith("vague-")).map(([, t]) => t.articles[0]));
const FIELD = { slug: 4, intent: 4, title: 3, tag: 2, body: 0.5 };
const prep = CATALOG.map((a) => {
  const set = (arr) => new Set(arr.flatMap(words).filter((w) => !STOP.has(w)).map(tok));
  return {
    a,
    intents: a.intents.map(stemLine),
    starter: (a.tags || []).includes("starter") || STARTERS.has(a.slug),
    f: {
      slug: new Set(a.slug.split("-").filter((w) => w.length > 2).map(tok)),
      intent: set(a.intents),
      title: set([a.title]),
      tag: set([...a.tags, a.kind, a.season]),
      body: set([a.text, a.dek]),
    },
  };
});
// idf over articles (a word in 45 of 56 articles is worth almost nothing)
const DF = new Map();
for (const p of prep) for (const w of new Set([...p.f.slug, ...p.f.intent, ...p.f.title, ...p.f.tag, ...p.f.body])) DF.set(w, (DF.get(w) || 0) + 1);
const N = prep.length;
const idf = (w) => Math.log(1 + (N - (DF.get(w) || 0) + 0.5) / ((DF.get(w) || 0) + 0.5));

// our vocabulary, for typo repair and the phonetic index
const VOCAB = new Set(DF.keys());
for (const t of TOPICS) { t.words.forEach((w) => VOCAB.add(w)); t.phrases.forEach((p) => p.split(" ").forEach((w) => VOCAB.add(w))); }
for (const k of Object.keys(SYN)) VOCAB.add(tok(k));
const VOCAB_LIST = [...VOCAB].filter((w) => w.length >= 4 && !GENERIC.has(w));
const PHON = new Map();
for (const w of VOCAB) { const k = phon(w); if (!PHON.has(k)) PHON.set(k, w); }

function repair(w) {
  if (VOCAB.has(w) || /\d/.test(w)) return [w, 1];
  const ph = PHON.get(phon(w));
  if (ph) return [ph, 0.8];
  if (w.length < 4) return [w, 1];
  const max = w.length >= 8 ? 2 : 1;
  let best = null, bestD = max + 1;
  for (const v of VOCAB_LIST) {
    if (v[0] !== w[0] || Math.abs(v.length - w.length) > max) continue;
    const d = osa(w, v, max);
    if (d < bestD) { best = v; bestD = d; if (d === 1 && max === 1) break; }
  }
  return best ? [best, 0.7] : [w, 1];
}
// a word we don't know that is one typo from a soft word ("helthy", "healthey") is that soft word, not a random anchor
function softRepair(w) {
  if (w.length < 4) return null;
  const max = w.length >= 8 ? 2 : 1;
  for (const v of SOFT_LIST) if (v[0] === w[0] && Math.abs(v.length - w.length) <= max && osa(w, v, max) <= max) return v;
  return null;
}
// Words a specific topic lists on their own ("butter", "stuffed", "mass"). Their stems can collide with a soft word
// ("butter" -> "but", "stuffed" -> "stuff"), so they are soft only when listed as soft word-for-word.
const TOPIC_RAW = new Set();
for (const [name, t] of Object.entries(LEXICON.topics || {})) {
  if (name.startsWith("vague-")) continue;
  for (const p of [...t.words, ...t.phrases]) { const w = words(p); if (w.length === 1) TOPIC_RAW.add(w[0]); }
}
const softWord = (r, t) => VAGUE.has(r) || GENERIC.has(r) || (!TOPIC_RAW.has(r) && isSoft(t));
// -> [word, confidence, soft]
function fix(w) {
  const t = tok(w);
  if (softWord(w, t)) return [t, 1, true];
  // R2b: no repair (phonetic included) for words of 3 letters or fewer
  if (t.length < 4) return [t, 1, false];
  if (!VOCAB.has(t) && !TOPIC_RAW.has(w)) { const s = softRepair(t); if (s) return [s, 0.7, true]; }
  return [...repair(t), false];
}

function readQuery(q) {
  const raw = words(q);
  // a one-word search that a specific topic lists ("beginner", "habit", "basics") means that topic, not a vague wish
  const fixed = raw.length === 1 && TOPIC_RAW.has(raw[0]) && !GENERIC.has(raw[0]) ? [[tok(raw[0]), 1, false]] : raw.map(fix);
  const line = ` ${fixed.map(([w]) => w).join(" ")} `;
  const key = [];
  fixed.forEach(([w, conf, soft], i) => { if (!soft && !STOP.has(raw[i]) && !STOP.has(w) && !GENERIC.has(w) && !GENERIC.has(raw[i])) key.push([w, conf]); });
  const syn = [];
  for (const w of raw) for (const x of [...words(SYN[w] || ""), ...AGE(w)]) { const t = tok(x); if (!key.some(([k]) => k === t)) syn.push([t, 0.5]); }
  // R6: the line without its soft words, for one-token phrases of 3 letters or fewer ("mass" stems to "mas", which
  // Spanish "más" would otherwise hit)
  const hardLine = ` ${fixed.map(([w, , soft]) => (soft ? "_" : w)).join(" ")} `;
  return { raw: baseNorm(q), line, hardLine, key, syn };
}

export const nowMonth = () => new Date().getMonth() + 1;

/** Articles for this month, festivals and seasons first. */
export function rightNow(month = nowMonth(), n = 6) {
  const order = { festival: 0, season: 1, stretch: 1, vacation: 2 };
  return CATALOG.filter((a) => a.months.includes(month) && order[a.kind] != null)
    .sort((x, y) => order[x.kind] - order[y.kind] || x.months.length - y.months.length)
    .slice(0, n);
}

// allowVague=false is the finder's first pass: vague-* topics and `starter`-tagged articles' own intents are off (R5, R7)
function score(query, month, allowVague = true) {
  const { raw, line, hardLine, key, syn } = readQuery(query);
  const lineFor = (p) => (p.length <= 3 && !p.includes(" ") ? hardLine : line);
  const safety = safetyCheck(raw, ` ${stemLine(query)} `) || safetyCheck(raw, line);
  const scores = new Map(CATALOG.map((a) => [a.slug, { s: 0, anchor: false }]));
  const bump = (slug, s, anchor) => { const x = scores.get(slug); if (!x) return; x.s += s; if (anchor) x.anchor = true; };
  const fired = [];
  const leads = new Set(); // first-listed article of every topic that fired
  const topicHits = new Map(); // slug -> [contribution per topic]
  // lexicon topics: phrases (on the full line, stopwords included) and distinctive single words
  // the query's meaningful words in order, so "thyroid and weight gain" still contains "thyroid weight gain"
  const keyLine = ` ${key.map(([w]) => w).join(" ")} `;
  // In the first pass a vague phrase (or a starter's intent) may still count when it holds every key word of the
  // query ("i feel off", "my diet is trash"): nothing specific is left over for another article to answer.
  const covers = (p) => { const ws = new Set(p.split(" ")); return key.every(([k]) => ws.has(k)); };
  for (const t of TOPICS) {
    if (t.vague && !allowVague) {
      let ts = 0;
      for (const p of t.phrases) if (lineFor(p).includes(` ${p} `) && covers(p)) ts = Math.max(ts, (14 + 3 * p.split(" ").length) * rarity(p));
      if (!ts) continue;
      fired.push(t.topic); leads.add(t.lead);
      t.articles.forEach((slug, i) => { const l = topicHits.get(slug) || []; l.push(ts * Math.max(0.3, 1 - 0.3 * i)); topicHits.set(slug, l); });
      continue;
    }
    let ts = 0;
    for (const p of t.phrases) {
      const n = p.split(" ").length;
      if (lineFor(p).includes(` ${p} `)) ts = Math.max(ts, (14 + 3 * n) * rarity(p));
      else {
        const pw = p.split(" ").filter((w) => !STOP.has(w) && !GENERIC.has(w));
        if (pw.length > 1 && keyLine.includes(` ${pw.join(" ")} `)) ts = Math.max(ts, (12 + 3 * pw.length) * rarity(p));
        else if (pw.length > 1 && pw.every((w) => key.some(([k]) => k === w))) ts = Math.max(ts, 8 * rarity(p));
      }
    }
    for (const [w, conf] of key) if (t.words.has(w)) ts = Math.max(ts, (key.length <= 2 ? 9 : 6) * conf * rarity(w));
    if (!ts) continue;
    fired.push(t.topic); leads.add(t.lead);
    // the first article listed is the topic's answer; the rest are runners-up
    t.articles.forEach((slug, i) => { const l = topicHits.get(slug) || []; l.push(ts * Math.max(0.3, 1 - 0.3 * i)); topicHits.set(slug, l); });
  }
  // an article's strongest topic counts in full; every other topic it appears in adds 30%
  for (const [slug, l] of topicHits) { const m = Math.max(...l); bump(slug, m + 0.3 * (l.reduce((a, b) => a + b, 0) - m), true); }
  // the articles' own fields, rarity-weighted
  for (const p of prep) {
    let s = 0, anchor = false;
    for (const [w, conf] of [...key, ...syn]) {
      const iw = idf(w) * conf;
      for (const [field, wt] of Object.entries(FIELD)) {
        if (p.f[field].has(w)) { s += wt * iw; if (field !== "body" && conf >= 0.7 && wt >= 2) anchor = true; if (field !== "body") break; }
      }
    }
    // R3: remember an article hit by one of its own intent phrases; R7: a starter's intents wait for the vague pass
    for (const phrase of p.intents) if (phrase.length > 6 && line.includes(` ${phrase} `) && (allowVague || !p.starter || covers(phrase))) { s += 12; anchor = true; scores.get(p.a.slug).intent = true; }
    bump(p.a.slug, s * 0.6, anchor && s >= 4);
  }
  let list = [...scores].map(([slug, x]) => ({ a: BY_SLUG[slug], ...x })).filter((x) => x.s > 0);
  for (const x of list) if (x.a.months.includes(month)) x.s += 1;
  if (safety === "ed" || safety === "crisis") {
    list = list.filter((x) => !WEIGHT_SLUGS.has(x.a.slug));
    let r = list.find((x) => x.a.slug === "recovery-first");
    if (!r && BY_SLUG["recovery-first"]) { r = { a: BY_SLUG["recovery-first"], s: 0, anchor: true }; list.push(r); }
    if (r) { r.s += 100; r.anchor = true; }
    // articles written for exactly this moment may still lead, with recovery-first right behind
    for (const x of list) if (ED_FRIENDLY.has(x.a.slug) && x.anchor) x.s += 100;
  }
  const minor = minorGuard(raw);
  if (minor) {
    list = list.filter((x) => !WEIGHT_SLUGS.has(x.a.slug));
    const lead = MINOR_LEAD[minor].filter((s) => BY_SLUG[s]);
    lead.forEach((slug, i) => {
      let x = list.find((y) => y.a.slug === slug);
      if (!x) { x = { a: BY_SLUG[slug], s: 0, anchor: true }; list.push(x); }
      x.s += 90 - 10 * i; x.anchor = true;
    });
    fired.push(`minor-guard:${minor}`);
  }
  return { list: list.sort((x, y) => y.s - x.s), safety, fired, leads, minor, soft: key.length === 0 };
}

// R1: the starter hub, for a query with no specific word left and nothing matched ("i want to feel better", "help").
// Until the round-6 starters ship, the existing general pieces stand in (missing slugs are skipped).
const HUB = ["healthier-for-your-life", "eat-better-start-here", "feel-better-food-first", "first-week-eating-better", "back-on-track", "new-year-not-new-you", "read-the-back"];
// R3: when no lexicon topic fired and the top article wasn't hit by one of its own intents, "best" needs a higher bar,
// so one common word on a title ("fix", "work", "gas", "40") doesn't win on its own.
const floorFor = (fired, top) => (!fired.length && !(top && top.intent) ? 9 : 4);

/**
 * { best, more, matched, safety, topics, vague? }
 *   minor: null | "teen" | "parent" (the minor guard fired)
 *   vague: true means a plain wish with nothing specific: `best` is the starter hub, not a "perfect for you" match
 *   safety: null | "crisis" | "ed" | "medical" | "food"  (the finder shows a help card above everything)
 *   matched: false means no anchored match; `more` then holds the closest few (or what's good this month)
 */
export function recommend(query, { month = nowMonth(), n = 4 } = {}) {
  const q = String(query || "").trim();
  if (!q) return { best: null, more: rightNow(month, n - 1), matched: false, safety: null, topics: [] };
  // R5: specific first; vague topics and starter intents only if nothing specific anchored
  let res = score(q, month, false);
  let floor;
  {
    const a1 = res.list.filter((x) => x.anchor);
    if (!a1.length || a1[0].s < floorFor(res.fired, a1[0])) {
      const res2 = score(q, month, true);
      const a2 = res2.list.find((x) => x.anchor);
      // a query with a specific word ("... as a vegetarian") keeps its weak specific match over a vague starter
      if (!res2.soft && a1[0] && a1[0].s >= 4 && a2 && (a2.a.slug === HUB[0] || STARTERS.has(a2.a.slug) || (a2.a.tags || []).includes("starter"))) floor = 4;
      else res = res2;
    }
  }
  const { list, safety, fired, leads, minor, soft } = res;
  const anchored = list.filter((x) => x.anchor);
  if (floor == null) floor = floorFor(fired, anchored[0]);
  // a soft query whose top article is only a runner-up of the topic it hit (the topic's own answer isn't written yet)
  // also gets the hub, with that topic's picks right under it
  const weak = !anchored.length || anchored[0].s < floor;
  if (soft && safety !== "crisis" && safety !== "ed" && !minor && (weak || !(leads.has(anchored[0].a.slug) || anchored[0].intent))) {
    const pick = HUB.map((s) => BY_SLUG[s]).filter(Boolean);
    if (pick.length) {
      const more = [];
      for (const a of [...(weak ? [] : anchored.map((x) => x.a)), ...pick.slice(1)]) if (a !== pick[0] && !more.includes(a) && more.length < n - 1) more.push(a);
      return { best: pick[0], more, matched: true, vague: true, safety, minor: minor || null, topics: fired };
    }
  }
  if (!anchored.length || anchored[0].s < floor) {
    const near = list.slice(0, n - 1).map((x) => x.a);
    return { best: null, more: near.length ? near : rightNow(month, n - 1), matched: false, near: near.length > 0, safety, minor: minor || null, topics: fired };
  }
  const best = anchored[0].a;
  const seen = new Set([best.slug]);
  const more = [];
  const banned = safety === "ed" || safety === "crisis" || !!minor;
  const add = (a) => { if (a && !seen.has(a.slug) && more.length < n - 1 && !(banned && WEIGHT_SLUGS.has(a.slug))) { more.push(a); seen.add(a.slug); } };
  const top = anchored[0].s;
  for (const x of list) if (x.a !== best && x.s >= top * 0.55) add(x.a);
  for (const r of best.related) add(BY_SLUG[r]);
  for (const x of list) if (x.a !== best && x.s >= top * 0.25) add(x.a);
  return { best, more, matched: true, safety, minor: minor || null, topics: fired };
}

/** Library search: every article with a meaningful score, best first. */
export function search(query) {
  if (!words(query).some((w) => !STOP.has(w))) return CATALOG;
  const { list } = score(query, 0);
  return list.filter((x) => x.s >= 2).map((x) => x.a);
}

export const PRESETS = [
  "My meetings eat my whole day",
  "It gets dark at 4 and I'm exhausted",
  "Diwali sweets and my dad's diabetes",
  "I just started Ozempic",
  "I was told I have prediabetes",
  "Feeding my whole family on one stove",
  "I'm pregnant and confused",
  "Training for the Boston Marathon",
  "Ramadan is coming",
  "Going home to India for a month",
  "New job, new city, empty fridge",
  "I'm burnt out and it's only February",
  "I want to look good",
  "Get lean without losing my mind",
  "Everything went off the rails this week",
  "I forgot to prep and it's 7 pm",
  "Eating out, where's the protein?",
];

// KIND_LABEL and MONTHS are duplicated in meta.js (the light module for card-only pages); change both together.
export const KIND_LABEL = { rescue: "Off the rails", science: "How it works", train: "Train", quest: "Side quest", sleep: "Sleep", cook: "Kitchen life", mind: "Mindset", season: "Season", festival: "Festival", vacation: "Getaway", stretch: "Stretch", work: "Work", life: "Life stage", goal: "Goal", home: "Home", start: "Start here" };
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
