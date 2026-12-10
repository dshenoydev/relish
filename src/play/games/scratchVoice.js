// From Scratch: spoken and typed commands -> game ops. Pure functions, no DOM, no engine import (pass ctx in).
//   parseCommand("combine fire with water", ctx)            -> [{ op: "combine", a: "el:fire", b: "water" }]
//   parseCommand("move the kidney beans to the stove", ctx)  -> [{ op: "move", item: "kidney-beans", to: "stove" }]
// ctx = { items: [{ key, name, aka? }], tools: [{ id, name, aka? }], crops?: [{ id, name, aka? }], last?: { item?, tool? } }
//   (scratchEngine.voiceContext(D, { have, last }) builds it; items you hold should come first: they win ties.)
// Ops: combine {a,b} | move {item,to,n?} | start {tool, heat?, minutes?} | take {tool} | heat {tool, level} |
// wait {minutes, until?} | search {q} | plant {crop, bed?} | water {bed?} | lid {tool, lid} | clear {tool?} | undo {} |
// help {}. Unknown words -> [{ op: "unknown", text }].
//   - level: "low" | "med" | "high" | "up" | "down".  bed: the spoken number (1-based), null = all beds.
//   - "it"/"that"/"them" = the last item (in an item slot) or the last tool (in a tool slot), carried across clauses and
//     from ctx.last. After a combine the last item is "@result" (whatever the combine made).
//   - "mix flour, water and yeast" -> combine flour+water, then combine "@result"+yeast.
//   - A verb with its own station ("boil the rice", "freeze bananas") -> move + start on that tool.
//   - Unresolved names fall back to a slug of the words, flagged `guess: true`.

const NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40,
  fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
const UNIT_MIN = { s: 1 / 60, sec: 1 / 60, secs: 1 / 60, second: 1 / 60, seconds: 1 / 60, m: 1, min: 1, mins: 1, minute: 1, minutes: 1,
  h: 60, hr: 60, hrs: 60, hour: 60, hours: 60, d: 1440, day: 1440, days: 1440, w: 10080, wk: 10080, wks: 10080, week: 10080, weeks: 10080,
  month: 43200, months: 43200 };
const UNIT_RE = "(seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?|wks?|months?|[smhdw])";

// verbs that put something on their own tool
const VERB_TOOL = {
  boil: "pot", simmer: "pot", stew: "pot", fry: "pan", saute: "pan", sauté: "pan", scramble: "pan", sear: "pan", bake: "oven", roast: "oven",
  grill: "grill", barbecue: "grill", toast: "toaster", steam: "steamer", blend: "blender", puree: "blender", mill: "mill", grind: "mill",
  pound: "mortar", crush: "mortar", juice: "juicer", squeeze: "juicer", press: "juicer", churn: "churn", freeze: "freezer", chill: "fridge",
  refrigerate: "fridge", thaw: "fridge", defrost: "fridge", marinate: "fridge", soak: "soak", ferment: "jar", pickle: "jar", prove: "warm",
  proof: "warm", rise: "warm", dry: "dehydrator", dehydrate: "dehydrator", smoke: "smoker", pop: "popper", sprout: "sprout-jar",
  compost: "compost", brew: "kettle", steep: "kettle", culture: "warm", incubate: "warm", whip: "churn", knead: "bowl",
};
const MULTI_VERB = [["air fry", "airfryer"], ["air-fry", "airfryer"], ["pressure cook", "pressure"], ["sun dry", "sunrack"], ["sun-dry", "sunrack"], ["deep fry", "pan"], ["stir fry", "pan"]];
const MOVE_VERBS = ["put", "move", "drop", "place", "throw", "toss", "add", "load", "stick", "transfer", "drag", "bring", "set", "tip", "pour", "send", "dump", "slide"];
const COMBINE_VERBS = ["combine", "mix", "merge", "stir", "fuse", "join", "match", "pair", "cross"];
const START_VERBS = ["cook", "start", "heat", "run", "go", "warm"];
const TAKE_VERBS = ["take", "remove", "pull", "lift", "get", "serve", "grab", "collect"];
const OTHER_VERBS = ["turn", "switch", "lower", "reduce", "raise", "increase", "wait", "skip", "fast", "leave", "let", "search", "find", "look",
  "show", "where", "plant", "sow", "grow", "water", "undo", "clear", "empty", "wipe", "reset", "help", "open", "close", "seal", "cover",
  "uncover", "harvest", "pick", "stop", "then", "crank", "bump", "keep"];
const VERBS = new Set([...Object.keys(VERB_TOOL), ...MOVE_VERBS, ...COMBINE_VERBS, ...START_VERBS, ...TAKE_VERBS, ...OTHER_VERBS, "air", "pressure", "sun", "deep", "stir"]);
const DUAL = new Set(["water", "heat", "smoke", "steam", "juice", "toast", "press", "pop", "dry", "culture", "pickle", "compost", "air",
  "pressure", "sun", "stew", "warm", "seed", "grill", "chill", "match", "cross", "pair", "set", "go", "run", "time"]);
const PRONOUN =/^(it|that|this|them|those|these|they|the same|same|that one|this one|the thing|the result)$/;
const FILLER = /^(please |ok |okay |so |now |right |alright |um |uh |hey |and |then |also |next |can you |could you |would you |will you |i want to |i'd like to |id like to |i would like to |let's |lets |let us |go ahead and |try to |just |maybe |i need to |we need to |you can |time to |please )+/;

/** lower-case, spell out nothing, numbers as digits, punctuation to spaces (keeps "." in decimals) */
export function normalize(text) {
  let s = String(text || "").toLowerCase().replace(/[’']/g, "'").replace(/[“”"]/g, " ");
  s = s.replace(/\bhalf an hour\b/g, "30 minutes").replace(/\bhalf a day\b/g, "12 hours").replace(/\ban hour and a half\b/g, "90 minutes")
    .replace(/\bquarter of an hour\b/g, "15 minutes").replace(/\bovernight\b/g, "8 hours").replace(/\bcouple of\b/g, "2").replace(/\ba couple\b/g, "2")
    .replace(/\ba few\b/g, "3").replace(/\bfortnight\b/g, "2 weeks");
  // number words: "twenty five" -> 25, "one and a half" -> 1.5
  s = s.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[ -](one|two|three|four|five|six|seven|eight|nine)\b/g, (_, a, b) => String(NUM[a] + NUM[b]));
  s = s.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/g, (w) => String(NUM[w]));
  s = s.replace(/\b(\d+) and a half\b/g, (_, n) => String(+n + 0.5));
  s = s.replace(new RegExp("\\ban? (?=" + UNIT_RE + "\\b)", "g"), "1 ");
  s = s.replace(/(\d)(st|nd|rd|th)\b/g, "$1");
  s = s.replace(/[^a-z0-9.,\- ]+/g, " ").replace(/(\d?)\.(\d?)/g, (m, a, b) => (a && b ? m : a + " " + b)).replace(/\s*,\s*/g, ", ").replace(/\s+/g, " ").replace(/^,\s*|,\s*$/g, "").trim();
  return s;
}
export const singular = (w) => (w.length <= 3 ? w : w.replace(/ies$/, "y").replace(/ves$/, "f").replace(/(oes|ches|shes|sses|xes)$/, (m) => m.slice(0, -2)).replace(/([^s])s$/, "$1"));
const words = (s) => s.split(" ").filter(Boolean);
const stem = (s) => words(s.replace(/[,-]/g, " ")).map(singular).join(" ");
const ARTICLE = /^(the|a|an|some|my|our|your|this|that|those|these|of|bit of|little|more|all|all the|any|few|handful of|cup of|bowl of|spoon of|spoonful of|portion of|portions of|piece of|pieces of|bunch of|slice of|slices of|plate of)\s+/;
function stripArticles(p) { let s = p.trim(), prev; do { prev = s; s = s.replace(ARTICLE, ""); } while (s !== prev); return s.trim(); }

/** "10 minutes" -> 10, "2 hours" -> 120, "3 days" -> 4320; null when no duration */
export function parseDuration(s) {
  const m = new RegExp("(\\d+(?:\\.\\d+)?)\\s*" + UNIT_RE + "\\b").exec(s);
  if (!m) return null;
  return Math.round(+m[1] * UNIT_MIN[m[2]] * 100) / 100;
}
function parseHeat(s) {
  if (/\b(high|max|maximum|full|full blast|hot|hottest|strong)\b/.test(s)) return "high";
  if (/\b(medium|med|moderate|middle|mid)\b/.test(s)) return "med";
  if (/\b(low|gentle|gently|lowest|simmer|soft)\b/.test(s)) return "low";
  return null;
}

// ---------- name matching ----------
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const close = (a, b) => a === b || (a.length >= 5 && b.length >= 5 && lev(a, b) <= (Math.min(a.length, b.length) >= 7 ? 2 : 1));
const namesOf = (x) => [x.name, ...(x.aka || [])].map((n) => normalize(n)).filter(Boolean);
/** Best match for a phrase among entries ({ key|id, name, aka }). Earlier entries win ties. -> entry | null */
let lastScore = 0;
/** score of a phrase against a list (0 = no match): for choosing between a tool and an item reading */
export const matchScore = (phrase, list) => { lastScore = 0; return bestMatch(phrase, list) ? lastScore : 0; };
export function bestMatch(phrase, list) {
  const p = stem(stripArticles(normalize(phrase)));
  if (!p || !list?.length) return null;
  const pw = words(p);
  let best = null, bestScore = 0;
  list.forEach((x, idx) => {
    let sc = 0;
    for (const n of namesOf(x)) {
      const ns = stem(n);
      if (ns === p) sc = Math.max(sc, 100);
      else if (ns.replace(/ /g, "") === p.replace(/ /g, "")) sc = Math.max(sc, 95);
      else {
        const nw = words(ns);
        const hit = pw.filter((w) => nw.some((v) => close(w, v))).length;
        const all = hit === pw.length, full = nw.every((v) => pw.some((w) => close(w, v)));
        if (all && full) sc = Math.max(sc, 90);
        else if (full && hit) sc = Math.max(sc, 70 + 10 * hit / pw.length - nw.length);        // the name sits inside the phrase
        else if (all) sc = Math.max(sc, 60 - (nw.length - pw.length) * 5);                    // the phrase is part of the name
        else if (hit) sc = Math.max(sc, 30 * hit / Math.max(pw.length, nw.length));
      }
    }
    if (x.have && sc >= 50) sc += 50;   // something in hand beats a closer name you don't have
    sc -= idx * 1e-6;
    if (sc > bestScore) { bestScore = sc; best = x; }
  });
  if (best) lastScore = bestScore;
  return bestScore >= 25 ? best : null;
}
const slug = (s) => stripArticles(normalize(s)).replace(/\s+/g, "-");

function makeResolver(ctx, state) {
  const item = (phrase) => {
    const p = stripArticles(normalize(phrase).replace(/^\d+(\.\d+)?\s+/, "")).replace(/\s+(seeds?|please|now|too|as well)$/, (m) => (/seed/.test(m) ? m : ""));
    if (PRONOUN.test(p) || !p) return state.item ? { key: state.item } : { key: null };
    const m = bestMatch(p, ctx.items || []);
    if (m) return { key: m.key };
    const t = bestMatch(p, ctx.tools || []);
    if (t && (ctx.items || []).length) return { key: t.id, tool: true };
    return { key: slug(p), guess: true };
  };
  const tool = (phrase) => {
    const p = stripArticles(normalize(phrase));
    if (!p || PRONOUN.test(p)) return state.tool ? { id: state.tool } : { id: null };
    const m = bestMatch(p, ctx.tools || []);
    return m ? { id: m.id } : null;
  };
  const crop = (phrase) => {
    const p = stripArticles(normalize(phrase)).replace(/\s*seeds?$/, "").replace(/^(some|seeds of)\s+/, "");
    const m = bestMatch(p, ctx.crops || []);
    return m ? m.id : (p ? slug(p) : null);
  };
  return { item, tool, crop };
}
const qty = (phrase) => { const m = /^(\d+)\s+/.exec(normalize(phrase)); return m ? +m[1] : null; };
/** "flour, water and yeast" -> ["flour", "water", "yeast"] */
const splitList = (s) => s.split(/\s*,\s*|\s+and\s+|\s+with\s+|\s+plus\s+|\s+\+\s+|\s*&\s*/).map((x) => x.trim()).filter(Boolean);

// ---------- clauses ----------
/** split an utterance into clauses: on . ; ! ? "then", and on "and"/"," when a verb follows */
export function splitClauses(raw) {
  const pre = String(raw || "").replace(/^\s*(oops|ok|okay|um|uh|right|so|hey|alright)\s*,\s*/i, "").replace(/[;!?]+|\.(?!\d)/g, " | ").replace(/\b(and then|after that|afterwards|then|next)\b/gi, " | ");
  const out = [];
  for (const part of pre.split("|")) {
    const toks = part.split(/(\s+and\s+|\s*,\s*)/i);
    let cur = toks[0] || "";
    for (let i = 1; i < toks.length; i += 2) {
      const sep = toks[i], next = toks[i + 1] || "";
      const first = normalize(next).replace(FILLER, "").split(" ")[0];
      // words that are both a thing and a verb ("water", "heat", "smoke"…) start a new command only when they read like one
      const dual = DUAL.has(first);
      if (VERBS.has(first) && (!dual || looksLikeCommand(normalize(next)))) { out.push(cur); cur = next; }
      else cur += sep + next;
    }
    out.push(cur);
  }
  return out.map((c) => c.trim()).filter((c) => normalize(c));
}
// "water the beds", "dry the grapes", "toast the bread" read as commands; "water" alone after "and" is an item
const looksLikeCommand = (s) => /^\w+\s+(the|it|them|that|those|some|my|bed|beds|garden|everything|all)\b/.test(s);

/** Parse one utterance into ops. */
export function parseCommand(text, ctx = {}) {
  const state = { item: ctx.last?.item ?? null, tool: ctx.last?.tool ?? null };
  const R = makeResolver(ctx, state);
  const ops = [];
  for (const clause of splitClauses(text)) {
    const got = parseClause(clause, R, state, ctx);
    ops.push(...(got.length ? got : [{ op: "unknown", text: clause.trim() }]));
  }
  return ops.length ? ops : [{ op: "unknown", text: String(text || "") }];
}

function parseClause(clause, R, state, ctx) {
  let s = normalize(clause).replace(FILLER, "").trim();
  s = s.replace(/\s+(please|now|for me|right now|thanks|thank you)$/, "").trim();
  if (!s) return [];
  const out = [];
  const setItem = (k) => { if (k) state.item = k; };
  const setTool = (t) => { if (t) state.tool = t; };
  const moveOp = (itemPhrase, toolId) => {
    const r = R.item(itemPhrase);
    const n = qty(itemPhrase);
    const op = { op: "move", item: r.key, to: toolId, ...(n && n > 1 ? { n } : {}), ...(r.guess ? { guess: true } : {}) };
    setItem(r.key); setTool(toolId);
    return op;
  };

  // undo / clear / help
  if (/^(undo|undo that|take that back|oops|go back|revert|never mind|nevermind|cancel that|scratch that)\b/.test(s)) return [{ op: "undo" }];
  let m;
  if ((m = /^(clear|empty|wipe|reset|tidy|clean)( up| out| off)?( the| my)?\s*(.*)$/.exec(s))) {
    const rest = m[4].trim();
    if (!rest || /^(table|workspace|work space|bench|board|counter|everything|all|it all|board|space|desk|area|kitchen)$/.test(rest)) return [{ op: "clear" }];
    const t = R.tool(rest);
    if (t?.id) { setTool(t.id); return [{ op: "clear", tool: t.id }]; }
    return [{ op: "clear" }];
  }
  if (/^(help|what can i (say|do)|what do i do|how does this work|commands|how do i play)\b/.test(s)) return [{ op: "help" }];

  // search
  if ((m = /^(search( for)?|find( me)?|look( for| up)?|where( is| are|'s|s)?|show( me)?|locate)\s+(.+)$/.exec(s))) {
    return [{ op: "search", q: stripArticles(m[m.length - 1]).replace(/\s+(in|on) (the )?(inventory|pantry|list)$/, "") }];
  }

  // wait
  if ((m = /^(wait|skip|fast forward|fast-forward|forward|jump|leave it|let it (sit|rest|cook|go|be)|give it|keep going|pass)\b(.*)$/.exec(s))) {
    const min = parseDuration(s);
    if (min != null) return [{ op: "wait", minutes: min }];
    return [{ op: "wait", minutes: null, until: "next" }];
  }

  // water
  if ((m = /^water\s+(the\s+|my\s+|all\s+(the\s+)?)?(beds?|garden|plants?|crops?|everything|seedlings?|field|plot)\s*(\d+)?\b(.*)$/.exec(s))) {
    const bed = m[4] ? +m[4] : (/\b(bed|plot)\s*(\d+)/.exec(m[5]) || [])[2];
    return [{ op: "water", bed: bed ? +bed : null }];
  }
  if ((m = /^water\s+(it|them|that)$/.exec(s))) return [{ op: "water", bed: null }];

  // plant / sow
  if ((m = /^(plant|sow|grow|seed)\s+(some\s+)?(.+?)(\s+(in|into|on)\s+(the\s+)?(bed|plot|garden bed|field|greenhouse)\s*(\d+)?)?$/.exec(s))) {
    const crop = R.crop(m[3].replace(/\s+(seeds?)$/, ""));
    const bed = m[8] ? +m[8] : null;
    return [{ op: "plant", crop, ...(bed ? { bed } : {}), ...(m[7] === "greenhouse" ? { in: "greenhouse" } : {}) }];
  }

  // lids
  if ((m = /^(open|close|seal|cover|uncover|shut)\s+(the\s+)?(lid( on| of)?\s+)?(the\s+)?(.*?)(\s+lid)?$/.exec(s))) {
    const t = R.tool(m[6] || "it");
    const lid = /^(open|uncover)$/.test(m[1]) ? "open" : "closed";
    if (/^(lid|the lid|it|that|)$/.test(m[6] || "")) return [{ op: "lid", tool: state.tool, lid }];
    if (t?.id) { setTool(t.id); return [{ op: "lid", tool: t.id, lid }]; }
  }

  // heat up / down
  if ((m = /^(turn|set|put|crank|bump|switch)\s+(the\s+)?(heat|flame|fire|temperature|temp|burner|hob|stove|it|that|(\w+(\s\w+)?))?\s*(up|down|higher|lower)\b/.exec(s)) ||
      (m = /^(lower|reduce|raise|increase|drop)\s+(the\s+)?(heat|flame|fire|temperature|temp)/.exec(s))) {
    const dir = /up|higher|raise|increase|crank|bump/.test(m[0]) && !/down|lower|reduce|drop/.test(m[0]) ? "up" : "down";
    const named = m[3] && !/^(heat|flame|fire|temperature|temp|burner|hob|stove|it|that)$/.test(m[3]) ? R.tool(m[3])?.id : null;
    const level = parseHeat(s.replace(/^(turn|set|put)\s+\S+\s*/, "")) || dir;
    return [{ op: "heat", tool: named || state.tool, level }];
  }
  if ((m = /^(turn|set|put|switch)\s+(the\s+)?(heat|flame|fire|burner|hob|stove|it|that|temperature)?\s*(to|on)\s+(low|medium|med|high|max|full|gentle|simmer)\b(.*)$/.exec(s)) && /^(heat|flame|fire|temperature)$/.test(m[3] || "")) {
    return [{ op: "heat", tool: state.tool, level: parseHeat(m[5]) }];
  }

  // turn on / off
  if ((m = /^(turn|switch|power|fire)\s+(on|off|up)\s+(the\s+)?(.+?)(\s+(on|to)\s+.*)?$/.exec(s)) || (m = /^(turn|switch|fire)\s+(the\s+)?(.+?)\s+(on|off)\b(.*)$/.exec(s)) || (m = /^(turn|switch)\s+(on|off)$/.exec(s))) {
    const onoff = /\boff\b/.test(m[0].split(/\s+(on|to)\s+(low|medium|med|high)/)[0]) ? "off" : "on";
    const phrase = (m.length === 3 ? "it" : m[1] && /^(turn|switch|power|fire)$/.test(m[1]) && /^(on|off|up)$/.test(m[2]) ? m[4] : m[3]) || "it";
    const t = R.tool(phrase) || { id: state.tool };
    setTool(t.id);
    if (onoff === "off") return [{ op: "take", tool: t.id }];
    const heat = parseHeat(s.replace(/^\S+\s+\S+/, "")), minutes = parseDuration(s);
    return [{ op: "start", tool: t.id, ...(heat ? { heat } : {}), ...(minutes != null ? { minutes } : {}) }];
  }
  if (/^(stop|stop it|stop cooking|kill the heat|off|it ?s done|its done|done|that ?s done|thats done|it is done|ready)$/.test(s)) return [{ op: "take", tool: state.tool }];

  // take out / off
  if ((m = /^(take|remove|pull|lift|get|grab|serve|collect|move)\s+(.+?)\s+(out|off|away|out of|off of|from)\b\s*(of\s+|from\s+)?(the\s+)?(.*)$/.exec(s)) ||
      (m = /^(take|remove|pull|lift|get|grab|serve)\s+(out|off)\s+(.+)$/.exec(s)) ||
      (m = /^(remove|serve|harvest|pick|collect)\s+(.+)$/.exec(s))) {
    let phrase, from;
    if (m.length === 7) { phrase = m[2]; from = m[6]; } else if (m.length === 4) { phrase = m[3]; from = ""; } else { phrase = m[2]; from = ""; }
    from = (from || "").replace(/^(the )?(heat|stove top|hob|fire|flame)$/, "");
    if (/^(harvest|pick|collect)$/.test(m[1])) {
      const src = (from && R.tool(from)) || R.tool(phrase);
      if (!src?.id || /^(bed|beds|greenhouse)$/.test(src.id)) { const b = /(\d+)/.exec(phrase); return [{ op: "take", tool: "bed", ...(b ? { bed: +b[1] } : {}) }]; }
      return [{ op: "take", tool: src.id }];
    }
    const tFrom = from ? R.tool(from) : null;
    const tPhrase = R.tool(phrase);
    const tool = tFrom?.id || (tPhrase?.id && !PRONOUN.test(stripArticles(phrase)) ? tPhrase.id : null) || state.tool;
    setTool(tool);
    return [{ op: "take", tool }];
  }

  // combine / mix
  if ((m = new RegExp("^(" + COMBINE_VERBS.join("|") + ")(\\s+together)?\\s+(.+)$").exec(s))) {
    let body = m[3].replace(/\s+together$/, "");
    let toTool = null;
    const inTool = /^(.+?)\s+(in|into|inside|on)\s+(the\s+)?(.+)$/.exec(body);
    if (inTool) {
      const t = R.tool(inTool[4]);
      const asTool = matchScore(inTool[4], ctx.tools || []), asItem = matchScore(inTool[4], ctx.items || []);
      if (t?.id && asTool >= asItem) { toTool = t.id; body = inTool[1]; }
      else if (asItem) { const a = R.item(inTool[1]).key, b = R.item(inTool[4]).key; state.item = "@result"; return [{ op: "combine", a, b }]; }
    }
    const parts = splitList(body.replace(/^(up\s+)/, ""));
    if (toTool) { for (const p of parts) out.push(moveOp(p, toTool)); out.push({ op: "start", tool: toTool }); return out; }
    if (parts.length === 1) { const r = R.item(parts[0]); return [{ op: "combine", a: state.item, b: r.key }]; }
    let a = R.item(parts[0]).key;
    for (let i = 1; i < parts.length; i++) {
      const b = R.item(parts[i]).key;
      out.push({ op: "combine", a, b });
      a = "@result";
    }
    state.item = "@result";
    return out;
  }

  // multi-word station verbs ("air fry the chips", "pressure cook the rice", "sun dry grapes")
  for (const [v, tool] of MULTI_VERB) if (s.startsWith(v + " ") || s === v) return verbOnTool(s.slice(v.length).trim(), tool, s);

  // move / put X in Y ; add X to Y (an item target = combine)
  const MV = new RegExp("^(" + MOVE_VERBS.join("|") + ")\\s+(.+?)\\s+(in to|on to|into|onto|inside|in|on|to|over|under|onto the top of|on top of|next to|with)\\s+(.+)$");
  if ((m = MV.exec(s))) {
    let target = m[4], extra = "";
    const tail = /^(.+?)\s+((?:and\s+)?(?:on|at|for)\s+.+)$/.exec(target);
    const t0 = R.tool(target);
    if (!t0?.id && tail) { target = tail[1]; extra = tail[2]; }
    const t = R.tool(target);
    const items = splitList(m[2]);
    if (t?.id && !(m[3] === "with")) {
      for (const p of items) out.push(moveOp(p, t.id));
      const heat = parseHeat(extra), minutes = parseDuration(extra);
      if (heat || minutes != null) out.push({ op: "start", tool: t.id, ...(heat ? { heat } : {}), ...(minutes != null ? { minutes } : {}) });
      return out;
    }
    // onto another item: combine each with the target
    const b = R.item(target);
    if (/^(on top of|onto the top of)$/.test(m[3]) || b.key) {
      for (const p of items) out.push({ op: "combine", a: R.item(p).key, b: b.key });
      state.item = "@result";
      return out;
    }
  }
  // "put the pot on" / "put it on high"
  if ((m = /^(put|set|start)\s+(.+?)\s+on\s*(low|medium|med|high|max|full)?(?:\s+heat)?(.*)$/.exec(s)) || (m = /^(put|set|start)\s+(.+?)\s+(on)$/.exec(s))) {
    const t = R.tool(m[2]);
    if (t?.id) { setTool(t.id); const heat = parseHeat(s), minutes = parseDuration(s); return [{ op: "start", tool: t.id, ...(heat ? { heat } : {}), ...(minutes != null ? { minutes } : {}) }]; }
  }
  // bare "add X" = put X in the last tool
  if ((m = /^(add|put|drop|throw|toss|stick)\s+(.+)$/.exec(s))) {
    const items = splitList(m[2].replace(/\s+(in|in there|too|as well)$/, ""));
    if (state.tool) { for (const p of items) out.push(moveOp(p, state.tool)); return out; }
    if (state.item && items.length) { for (const p of items) out.push({ op: "combine", a: state.item, b: R.item(p).key }); state.item = "@result"; return out; }
  }

  // cook / start
  if ((m = /^(cook|start|heat|run|go|warm|keep cooking|carry on)\b\s*(.*)$/.exec(s))) {
    let rest = m[2];
    const heat = parseHeat(rest), minutes = parseDuration(rest);
    rest = rest.replace(/\s*\b(on|at|over)\s+(low|medium|med|high|max|full|gentle)(\s+heat)?\b/g, "").replace(new RegExp("\\s*\\bfor\\s+\\d+(\\.\\d+)?\\s*" + UNIT_RE + "\\b", "g"), "").replace(/\s*\b(low|medium|high)\s+heat\b/, "").trim();
    let tool = null, itemPhrase = rest;
    const where = /^(.*?)\s*\b(in|on|inside|using|with)\s+(the\s+)?(.+)$/.exec(rest);
    if (where) { const t = R.tool(where[4]); if (t?.id) { tool = t.id; itemPhrase = where[1]; } }
    if (!tool && itemPhrase) { const t = R.tool(itemPhrase); if (t?.id && !PRONOUN.test(stripArticles(itemPhrase))) { tool = t.id; itemPhrase = ""; } }
    if (itemPhrase && !PRONOUN.test(stripArticles(itemPhrase)) && !/^(up|it up|through|until done)$/.test(itemPhrase)) {
      const to = tool || state.tool || "stove";
      out.push(moveOp(itemPhrase, to));
      tool = to;
    }
    tool = tool || state.tool;
    setTool(tool);
    out.push({ op: "start", tool, ...(heat ? { heat } : {}), ...(minutes != null ? { minutes } : {}) });
    return out;
  }

  // a verb with its own station: "boil the rice", "freeze the bananas", "thaw the chicken on the counter"
  const v = s.split(" ")[0];
  if (VERB_TOOL[v]) return verbOnTool(s.slice(v.length).trim(), VERB_TOOL[v], s);

  // a bare tool or item name: "pot" -> start nothing; treat "<item> in <tool>"
  if ((m = /^(.+?)\s+(in|into|on|to)\s+(the\s+)?(.+)$/.exec(s))) { const t = R.tool(m[4]); if (t?.id) return splitList(m[1]).map((p) => moveOp(p, t.id)); }
  if ((m = /^(.+?)\s+(and|with|plus|\+)\s+(.+)$/.exec(s))) { const a = R.item(m[1]), b = R.item(m[3]); if (!a.guess && !b.guess) { state.item = "@result"; return [{ op: "combine", a: a.key, b: b.key }]; } }
  return [];

  function verbOnTool(rest, defTool, whole) {
    const heat = parseHeat(rest), minutes = parseDuration(rest);
    let r = rest.replace(/\s*\b(on|at|over)\s+(low|medium|med|high|max|full|gentle)(\s+heat)?\b/g, "").replace(new RegExp("\\s*\\bfor\\s+\\d+(\\.\\d+)?\\s*" + UNIT_RE + "\\b", "g"), "").trim();
    let tool = defTool;
    const where = /^(.*?)\s*\b(in|on|inside|using|with)\s+(the\s+)?(.+)$/.exec(r);
    let withItems = [];
    if (where) {
      const t = R.tool(where[4]);
      if (t?.id) { tool = t.id; r = where[1]; }
      else if (/^(marinate|soak)/.test(whole) || where[2] === "with") { withItems = splitList(where[4]); r = where[1]; }
    }
    const res = [];
    const items = r && !/^(it|them|that|those|this)$/.test(stripArticles(r)) ? splitList(r) : [];
    for (const p of [...items, ...withItems]) res.push(moveOp(p, tool));
    if (!items.length && r && PRONOUN.test(stripArticles(r)) && state.item && state.tool !== tool) res.push(moveOp("it", tool));
    setTool(tool);
    res.push({ op: "start", tool, ...(heat ? { heat } : {}), ...(minutes != null ? { minutes } : {}) });
    return res;
  }
}
