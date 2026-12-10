// From Scratch: the play screen's state. Pure reducer over the engine (scratchEngine.js holds every rule and number).
// One pantry is the truth: the worktop holds references to pantry items (a token with none left greys out); stations,
// combining and baskets take real portions out of it. Elements, the market (seed packets too), tools and farm sources
// never run out. Tools and sources found by combining join the kitchen and the yard.
import { D, E, isInf, isFood, combine, couldGrow, quoteOf, shortName, nameOf, findCrop, cropName, toolName, TOOL } from "./data.js";

const { HOUR, DAY, GROW, CROPS, TOOLS, ORDERS } = E;
const FARM = E.SOURCES;
export const BEDS = 4;
const add = (p, id, n = 1) => ({ ...p, [id]: Math.max(0, (p[id] || 0) + n) });
export const has = (s, id) => isInf(id) || s.pantry[id] > 0;
const take = (p, id, n = 1) => (isInf(id) ? p : add(p, id, -n));
const give = (p, id, n = 1) => (isInf(id) ? p : add(p, id, n));
const newStation = () => ({ contents: {}, heat: "med", lid: "closed", run: null });
const farmEntry = (src, now) => ({ stock: src.id === "boat" ? 0 : src.q ? 0 : 1, next: now + (E.sourceStart ? E.sourceStart(D, src) : 0) + src.every, out: null });

export function init() {
  const now = 6 * HOUR;
  const startTools = E.START?.tools || TOOLS.map((t) => t.id);
  const startSrc = E.START?.sources || FARM.map((x) => x.id);
  return {
    now, rate: 0, pantry: {}, dishes: {}, seq: 0, tk: 0, known: {}, secrets: {}, served: [],
    owned: Object.fromEntries(startTools.map((t) => [t, true])),
    beds: Array.from({ length: BEDS }, () => ({ crop: null, grown: 0, wateredAt: now, compost: false })),
    farm: Object.fromEntries(FARM.filter((x) => startSrc.includes(x.id)).map((x) => [x.id, farmEntry(x, now)])),
    st: Object.fromEntries(TOOLS.map((t) => [t.id, newStation()])),
    shelf: [], board: [], baskets: {},
    say: "Drag something from the shelf onto a station, a bed or the worktop. Two things stacked on the worktop combine.",
    flash: null, reveal: null, past: [], last: null, lastCmd: null,
  };
}

function advance(s, dt) {
  if (dt <= 0) return s;
  const now = s.now + dt;
  const beds = s.beds.map((b) => (b.crop ? E.growBed(b, now, dt) : b));
  const farm = { ...s.farm };
  for (const src of FARM) {
    if (!farm[src.id]) continue;
    const f = { ...farm[src.id] };
    if (src.id === "boat") { if (f.out != null && now >= f.out) { f.stock = Math.min(src.max, f.stock + 1); f.out = null; } }
    else while (now >= f.next) { f.stock = Math.min(src.max, f.stock + 1); f.next += src.every; }
    farm[src.id] = f;
  }
  return { ...s, now, beds, farm };
}
const recipe = (id) => D.recipes.find((x) => x.id === id);
function waits(s) {
  const w = [];
  s.beds.forEach((b) => { if (!b.crop) return; const st = E.bedState(D, b, s.now); if (!st.ready && !st.dry) w.push(Math.min(st.need - b.grown, b.wateredAt + GROW.dryAfter - s.now)); });
  if (s.farm.boat?.out != null) w.push(s.farm.boat.out - s.now);
  for (const j of s.shelf) { const n = E.nextStageIn(recipe(j.recipe), s.now - j.at); if (n != null) w.push(n); }
  for (const x of Object.values(s.st)) {
    if (!x.run) continue;
    if (x.run.auto) w.push(x.run.at + x.run.auto - s.now);
    const n = E.nextStageIn(recipe(x.run.recipe), s.now - x.run.at, x.run.heat);
    if (n != null) w.push(n);
  }
  return w;
}
const busyPace = (s) => {
  const p = Object.entries(s.st).filter(([, x]) => x.run).map(([t]) => TOOL[t]?.pace).filter((x) => x != null);
  return p.length ? Math.min(...p) : null;
};

/** fold an outcome into the pantry; tools and sources join the kitchen and yard; remembers what is new for the reveal */
function apply(s, o, inputs) {
  let pantry = s.pantry, dishes = s.dishes, seq = s.seq, owned = s.owned, farm = s.farm;
  const gained = [];
  if (o.back) for (const [id, n] of Object.entries(inputs)) pantry = give(pantry, id, n);
  for (const [id, n] of o.make || []) {
    if (TOOL[id]) owned = { ...owned, [id]: true };
    else if (FARM.some((x) => x.id === id)) { if (!farm[id]) farm = { ...farm, [id]: farmEntry(FARM.find((x) => x.id === id), s.now) }; }
    else pantry = give(pantry, id, n);
    gained.push(id);
  }
  if (o.dish) { seq += 1; const id = "d:" + seq; dishes = { ...dishes, [id]: o.dish }; pantry = add(pantry, id, 1); gained.push(id); }
  const keyOf = (g) => (g.startsWith("d:") ? "dish:" + dishes[g].name : g);
  const fresh = gained.filter((g) => !s.known[keyOf(g)] && (!isInf(g) || TOOL[g] || FARM.some((x) => x.id === g)));
  const known = { ...s.known };
  for (const g of gained) { known[keyOf(g)] = true; if (g.startsWith("d:")) for (const p of dishes[g].parts) known[p] = true; }
  const secrets = o.secret ? { ...s.secrets, [o.secret]: true } : s.secrets;
  const isNew = o.secret && !s.secrets[o.secret];
  return {
    ...s, pantry, dishes, seq, owned, farm, secrets, known, flash: isNew ? o.secret : s.flash,
    reveal: fresh.length ? { ids: fresh, label: o.label, q: o.q, key: `${seq}:${s.now}:${fresh.join()}` } : s.reveal,
    last: { gained, label: o.label, back: !!o.back },
    lastCmd: gained[0] ? { ...(s.lastCmd || {}), item: gained[0] } : s.lastCmd,
  };
}
export function outcomeText(o) {
  const q = quoteOf(o.q);
  const t = o.temp != null ? ` (game thermometer ${o.temp} °F)` : "";
  let n = "";
  if (o.note?.startsWith("swell:")) { const k = o.note.slice(6); const f = D.food(k); if (f?.buy?.ratio) n = ` One portion dry made ${Math.round(1 / f.buy.ratio)} portions cooked (worked out from USDA's dry and cooked records for ${f.name.toLowerCase().replace(/, cooked$/, "")}).`; }
  if (o.note === "closest") n = " Its numbers come from the closest USDA record.";
  const label = String(o.label || "").replace(/\.$/, "");
  return `${label}${t}.${n}${o.back ? " It goes back in the pantry for now." : ""}${q ? " " + q : ""}`;
}

// ---------------------------------------------------------------- stations
function startTool(s, tool, minutes) {
  const x = s.st[tool];
  const T = TOOL[tool];
  const nm = toolName(tool).toLowerCase();
  const clean = Object.fromEntries(Object.entries(x.contents).filter(([, n]) => n > 0));
  if (!Object.keys(clean).length) return { ...s, say: `The ${nm} is empty. Drop something on it first.` };
  if (x.run) return { ...s, say: `The ${nm} is already on.` };
  const hit = E.findRecipe(D, tool, clean);
  if (!hit) return { ...s, say: `Nothing happens in the ${nm} with that. Try another station, or other ingredients.` };
  const st = { ...s.st, [tool]: { ...x, contents: {} } };
  const lastCmd = { ...(s.lastCmd || {}), tool };
  if (hit.r.mix) {
    const dish = E.mixBowl(D, clean, s.dishes);
    return { ...apply({ ...s, st, lastCmd }, { dish: { name: dish.name, e: dish.e, parts: dish.parts }, secret: dish.secret, label: dish.name }, clean), say: `Mixed: ${dish.name}.` };
  }
  if (T.instant) {
    const o = E.resolve(D, hit.r, hit.times, 0, { inputs: clean });
    return { ...apply({ ...s, st, lastCmd }, o, clean), say: outcomeText(o) };
  }
  if (T.shelf) {
    const j = { key: s.seq + 1, recipe: hit.r.id, tool, times: hit.times, inputs: clean, at: s.now, lid: T.lid ? x.lid : null, saltLate: false };
    return { ...s, seq: s.seq + 1, st, lastCmd, shelf: [...s.shelf, j], say: `Left in the ${nm}${T.lid ? `, lid ${x.lid}` : ""}. Time speeds up while it waits.` };
  }
  st[tool] = { ...st[tool], run: { recipe: hit.r.id, times: hit.times, inputs: clean, at: s.now, heat: hit.r.fixedHeat || x.heat, auto: minutes > 0 ? minutes : null } };
  return { ...s, st, lastCmd, say: `The ${nm} is on${minutes > 0 ? ` for ${E.fmtSpan(minutes)} of game time` : ""}. Take it off when you think it's ready.` };
}
function takeOff(s, tool) {
  const x = s.st[tool];
  if (!x?.run) {
    const j = [...s.shelf].reverse().find((y) => y.tool === tool);
    return j ? takeOut(s, j.key) : { ...s, say: `Nothing is cooking in the ${toolName(tool).toLowerCase()}.` };
  }
  const o = E.resolve(D, recipe(x.run.recipe), x.run.times, s.now - x.run.at, { heat: x.run.heat, inputs: x.run.inputs });
  return { ...apply({ ...s, st: { ...s.st, [tool]: { ...x, run: null } } }, o, x.run.inputs), say: outcomeText(o) };
}
function takeOut(s, key) {
  const j = s.shelf.find((x) => x.key === key);
  if (!j) return s;
  const o = E.resolve(D, recipe(j.recipe), j.times, s.now - j.at, { lid: j.lid, saltLate: j.saltLate, inputs: j.inputs });
  return { ...apply({ ...s, shelf: s.shelf.filter((x) => x !== j) }, o, j.inputs), say: outcomeText(o) };
}
/** put one of `id` into a tool; starts it straight away when nothing bigger could still be made */
function load(s, tool, id, uid) {
  const x = s.st[tool];
  const T = TOOL[tool];
  if (!T || !x) return s;
  const nm = toolName(tool).toLowerCase();
  if (!s.owned[tool]) return { ...s, say: `You haven't found a ${nm} yet.` };
  if (x.run) return { ...s, say: `The ${nm} is busy. Take it off first.` };
  if (!has(s, id)) return { ...s, say: `No ${shortName(id, s.dishes).toLowerCase()} left in the pantry.` };
  if (TOOL[id] || FARM.some((f) => f.id === id)) return { ...s, say: `That doesn't go in the ${nm}.` };
  const contents = add(x.contents, id);
  const n = { ...s, pantry: take(s.pantry, id), st: { ...s.st, [tool]: { ...x, contents } }, board: uid != null ? s.board.filter((t) => t.uid !== uid) : s.board, lastCmd: { item: id, tool } };
  const ids = Object.keys(contents).filter((k) => contents[k] > 0);
  const hit = E.findRecipe(D, tool, contents);
  if (hit && !hit.r.mix && !couldGrow(tool, ids, hit)) return startTool(n, tool);
  const list = ids.map((k) => shortName(k, s.dishes).toLowerCase()).join(" + ");
  return { ...n, say: hit ? `In the ${nm}: ${list}. Add more, or start it.` : `In the ${nm}: ${list}. Nothing happens with only that yet.` };
}

// ---------------------------------------------------------------- the reducer
const UNDO = new Set(["sow", "water", "compost", "harvest", "collect", "fish", "place", "moveTok", "dropTok", "clearBoard", "load", "unload", "heat", "lid", "start",
  "takeOff", "salt", "jarLid", "takeOut", "combine", "basket", "serve", "skip"]);
export function reducer(s, a) {
  if (a.type === "undo") {
    if (!s.past.length) return { ...s, say: "Nothing to undo." };
    const prev = s.past[s.past.length - 1];
    return { ...prev, past: s.past.slice(0, -1), rate: s.rate, say: "Undone.", reveal: null, flash: null };
  }
  const n = core(s, a);
  if (n === s || !UNDO.has(a.type)) return n;
  const { past, ...snap } = s;
  return { ...n, past: [...past.slice(-14), { ...snap, reveal: null, flash: null }] };
}
function core(s, a) {
  switch (a.type) {
    case "tick": {
      const rate = E.warp({ busyPace: busyPace(s), waits: waits(s) });
      let n = { ...advance(s, rate * a.dt), rate };
      for (const [tool, x] of Object.entries(n.st)) if (x.run?.auto && n.now - x.run.at >= x.run.auto) n = takeOff(n, tool);
      return n;
    }
    case "skip": return { ...advance(s, a.min), say: `${a.min >= DAY && a.min < 2 * DAY ? "A day" : E.fmtSpan(a.min)} passes on the farm.` };
    case "sow": {
      const b = s.beds[a.bed];
      if (!b) return s;
      if (b.crop) return { ...s, say: `Bed ${a.bed + 1} already has ${cropName(b.crop).toLowerCase()} in it.` };
      const crop = findCrop(a.crop);
      if (!crop) return { ...s, say: "That isn't a seed this farm has." };
      const beds = s.beds.map((x, i) => (i === a.bed ? { crop, grown: 0, wateredAt: s.now, compost: false } : x));
      const st = E.bedState(D, beds[a.bed], s.now);
      return { ...s, beds, say: `Sown and watered in bed ${a.bed + 1}. Iowa State lists “${D.quote("isu-harvest", st.crop.q)}” days to maturity; here the clock runs fast while it grows. Keep the soil wet.` };
    }
    case "water": {
      const idx = a.bed == null ? s.beds.map((b, i) => (b.crop ? i : -1)).filter((i) => i >= 0) : [a.bed];
      if (!idx.length || idx.some((i) => !s.beds[i]?.crop)) return { ...s, say: "Plant something first: watering an empty bed grows nothing." };
      return { ...s, beds: s.beds.map((b, i) => (idx.includes(i) ? { ...b, wateredAt: s.now } : b)), say: `Watered${idx.length > 1 ? " every bed" : ` bed ${idx[0] + 1}`}. In this game the soil dries out ${E.fmtSpan(GROW.dryAfter)} later, and a dry bed stops growing.` };
    }
    case "compost": {
      const b = s.beds[a.bed];
      if (!b?.crop) return { ...s, say: "Compost goes on a planted bed." };
      if (b.compost) return { ...s, say: "That bed already has compost." };
      if (!has(s, "x:compost")) return { ...s, say: "No compost yet: spoiled and burnt things turn into compost in the compost heap." };
      return { ...s, pantry: take(s.pantry, "x:compost"), beds: s.beds.map((x, i) => (i === a.bed ? { ...x, compost: true } : x)), say: "Compost dug in: in this game that doubles the harvest." };
    }
    case "harvest": {
      const b = s.beds[a.bed];
      if (!b?.crop) return s;
      if (!E.bedState(D, b, s.now).ready) return { ...s, say: `Bed ${a.bed + 1} isn't ready yet.` };
      const crop = CROPS.find((c) => c.id === b.crop);
      const n = b.compost ? GROW.compostYield : GROW.plainYield;
      const beds = s.beds.map((x, i) => (i === a.bed ? { crop: null, grown: 0, wateredAt: s.now, compost: false } : x));
      return { ...s, beds, pantry: add(s.pantry, crop.gives, n), known: { ...s.known, [crop.gives]: true }, last: { gained: [crop.gives] }, say: `Harvested ${n} portion${n > 1 ? "s" : ""} of ${nameOf(crop.gives).toLowerCase()}.` };
    }
    case "collect": {
      const src = FARM.find((x) => x.id === a.src);
      const f = s.farm[a.src];
      if (!src || !f?.stock) return s;
      return { ...s, farm: { ...s.farm, [a.src]: { ...f, stock: f.stock - 1 } }, pantry: add(s.pantry, src.gives), known: { ...s.known, [src.gives]: true }, last: { gained: [src.gives] }, say: `From the ${src.name.toLowerCase()}: ${nameOf(src.gives).toLowerCase()}.` };
    }
    case "fish": return s.farm.boat ? { ...s, farm: { ...s.farm, boat: { ...s.farm.boat, out: s.now + DAY } }, say: "The boat is out for a day (in this game)." } : s;
    // the worktop
    case "place": {
      if (s.board.length >= 12) return { ...s, say: "The worktop is full. Combine something, or wipe it." };
      return { ...s, tk: s.tk + 1, board: [...s.board, { uid: s.tk + 1, id: a.id, x: a.x ?? 50, y: a.y ?? 50 }], lastCmd: { ...(s.lastCmd || {}), item: a.id }, say: `${shortName(a.id, s.dishes)} on the worktop.` };
    }
    case "moveTok": return { ...s, board: s.board.map((t) => (t.uid === a.uid ? { ...t, x: a.x, y: a.y } : t)) };
    case "dropTok": return { ...s, board: s.board.filter((t) => t.uid !== a.uid) };
    case "clearBoard": return { ...s, board: [], say: "Worktop wiped." };
    case "combine": {
      const A = a.a, B = a.b;
      const sa = shortName(A, s.dishes).toLowerCase(), sb = shortName(B, s.dishes).toLowerCase();
      if (!has(s, A) || !has(s, B) || (A === B && !isInf(A) && (s.pantry[A] || 0) < 2)) return { ...s, say: `You need ${A === B ? "two portions" : "one of each"} in the pantry to combine those.` };
      const o = combine(A, B);
      if (!o) return { ...s, say: `Nothing happens when ${sa} meets ${sb}. Try a station, or another pair.` };
      if (o.no) return { ...s, say: `${String(o.label).replace(/\.$/, "")}.${o.q ? " " + quoteOf(o.q) : ""}` };
      const inputs = {};
      for (const id of o.uses || [A, B]) if (!isInf(id)) inputs[id] = (inputs[id] || 0) + 1;
      let pantry = s.pantry;
      for (const [id, k] of Object.entries(inputs)) pantry = add(pantry, id, -k);
      const used = new Set(Object.keys(inputs));
      // tokens of things that were used up leave the worktop; elements and tools stay where they were
      const board = s.board.filter((t) => !((t.uid === a.ua && used.has(A)) || (t.uid === a.ub && used.has(B))));
      const n = apply({ ...s, pantry, board }, o, inputs);
      let tk = n.tk;
      const placed = n.last.gained.filter((id) => !TOOL[id] && !FARM.some((f) => f.id === id)).slice(0, 2)
        .map((id, i) => ({ uid: ++tk, id, x: Math.min(90, (a.x ?? 50) + i * 12 + (used.size === 2 ? 0 : 16)), y: Math.min(85, (a.y ?? 50) + (used.size === 2 ? 0 : 26)) }));
      return { ...n, tk, board: [...n.board, ...placed].slice(-12), say: outcomeText(o) };
    }
    case "load": return load(s, a.tool, a.id, a.uid);
    case "unload": {
      const x = s.st[a.tool];
      if (!(x?.contents[a.id] > 0)) return s;
      return { ...s, pantry: give(s.pantry, a.id), st: { ...s.st, [a.tool]: { ...x, contents: add(x.contents, a.id, -1) } } };
    }
    case "heat": {
      const x = s.st[a.tool];
      if (!x || !TOOL[a.tool]?.heat) return s;
      const order = ["low", "med", "high"];
      const cur = x.run ? x.run.heat : x.heat;
      const h = a.heat === "up" ? order[Math.min(2, order.indexOf(cur) + 1)] : a.heat === "down" ? order[Math.max(0, order.indexOf(cur) - 1)] : a.heat;
      if (!order.includes(h)) return s;
      return { ...s, st: { ...s.st, [a.tool]: { ...x, heat: h, run: x.run ? { ...x.run, heat: h } : null } } };
    }
    case "lid": {
      if (!s.st[a.tool]) return s;
      const lid = a.lid === "open" ? "open" : "closed";
      const job = [...s.shelf].reverse().find((j) => j.tool === a.tool);
      return { ...s, st: { ...s.st, [a.tool]: { ...s.st[a.tool], lid } }, shelf: job ? s.shelf.map((j) => (j === job ? { ...j, lid } : j)) : s.shelf };
    }
    case "start": return startTool(s, a.tool, a.minutes);
    case "takeOff": return takeOff(s, a.tool);
    case "takeOut": return takeOut(s, a.key);
    case "salt": {
      const j = s.shelf.find((x) => x.key === a.key);
      if (!j) return s;
      const late = s.now - j.at > HOUR;
      const shelf = s.shelf.map((x) => (x !== j ? x : x.recipe === "no-salt" ? { ...x, recipe: "kraut", inputs: add(x.inputs, "x:salt"), saltLate: late } : x));
      return { ...s, shelf, pantry: take(s.pantry, "x:salt"), say: "Salt added to the jar." };
    }
    case "jarLid": return { ...s, shelf: s.shelf.map((j) => (j.key === a.key ? { ...j, lid: j.lid === "open" ? "closed" : "open" } : j)) };
    // mystery orders
    case "basket": {
      if (!isFood(a.id)) return { ...s, say: "Only food goes in an order's basket." };
      const b = { ...(s.baskets[a.order] || {}) };
      const cap = isInf(a.id) ? 99 : s.pantry[a.id] || 0;
      const v = Math.max(0, Math.min(cap, (b[a.id] || 0) + a.d));
      if (a.d > 0 && v === (b[a.id] || 0)) return { ...s, say: `No more ${shortName(a.id, s.dishes).toLowerCase()} in the pantry.` };
      if (v) b[a.id] = v; else delete b[a.id];
      const o = ORDERS.find((x) => x.id === a.order);
      return { ...s, baskets: { ...s.baskets, [a.order]: b }, say: a.d > 0 ? `${shortName(a.id, s.dishes)} into ${o?.who || "the"}'s basket.` : s.say };
    }
    case "serve": {
      const o = ORDERS.find((x) => x.id === a.order);
      const basket = s.baskets[a.order] || {};
      const sc = E.scoreOrder(D, o, basket, s.dishes);
      if (!sc.ok) return { ...s, say: a.why };
      let pantry = s.pantry;
      for (const [id, n] of Object.entries(basket)) pantry = take(pantry, id, n);
      return { ...s, pantry, served: [...s.served, o.id], baskets: { ...s.baskets, [a.order]: {} }, say: a.text };
    }
    case "say": return { ...s, say: a.text };
    case "unflash": return { ...s, flash: null };
    case "unreveal": return { ...s, reveal: null };
    default: return s;
  }
}
