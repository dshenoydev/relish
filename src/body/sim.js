// The digestion simulator's model (/body). Pure functions, no three.js, no DOM.
//
// Truth rules: every physiological number comes from rates.json through rate()/span()/pickv(); food composition comes
// from foods.json (USDA FoodData Central). This file has no numeric literals except 0, 1, 2 (halves), 60 (minutes in an
// hour) and 100 (per 100 g, percent); scripts/body/check-rates.mjs fails the build check otherwise. Visual-only knobs
// (how many particles per gram, how many beads) live in visual.json and never reach the ledger.
//
// The model, in one paragraph: each feed is chewed, swallowed, and enters the stomach, which empties evenly over the
// gastric-emptying time. Each emptied parcel crosses the small intestine over the small-intestine transit time,
// absorbing its sugars, amino acids, fat and most water evenly as it goes. What is left (fibre, some water) crosses the
// colon over the colonic transit time while microbes ferment the fibre into short-chain fatty acids (SCFA), then
// leaves. Absorbed energy pays the thermic effect of food first; carbohydrate is then split by the shares Taylor
// measured (liver glycogen, muscle glycogen, more to muscle when it works) and the rest joins a "fresh fuel" pool that is
// burned to meet the activity's carbohydrate demand (Compendium METs), or stored later; only if glycogen is full does
// the overflow become fat. The kidney filters glucose and takes it all back below the renal threshold, so none reaches urine here.
// Every one of those steps is labelled in rates.json as a finding or as our modelling assumption.
import RATES from "./rates.json";
import FOODS_FILE from "./foods.json";
import VISUAL from "./visual.json";

const BY_ID = Object.fromEntries(RATES.rates.map((r) => [r.id, r]));
export const RATE = BY_ID;
const get = (id) => { const r = BY_ID[id]; if (!r) throw new Error("rates.json has no rate " + id); return r; };
// a single value, or the middle of a range
export const rate = (id) => { const r = get(id); return r.valueMax != null ? (r.value + r.valueMax) / 2 : r.value; };
export const span = (id) => { const r = get(id); return [r.value, r.valueMax ?? r.value]; };
export const pickv = (id, key) => { const r = get(id); if (!(key in r.values)) throw new Error(id + " has no value for " + key); return r.values[key]; };

export const FOODS = FOODS_FILE.foods;
export const FOOD = Object.fromEntries(FOODS.map((f) => [f.id, f]));
export const PORTIONS = get("a-portions").values;           // multipliers of the USDA portion
export const CHEWS = Object.keys(get("a-chew-min").values);    // quick | normal | thorough
export const ACTS = Object.keys(get("a-carb-share").values);   // rest | walk | lift

export const DAY_START = get("a-day-start").value;             // minutes after midnight the clock starts
export const HORIZON = get("a-horizon").value * 60;            // minutes simulated
const H = 60;

// what is in one feed, in grams, and its energy by FAO conversion factors
export function feedContents(foodId, portionKey) {
  const f = FOOD[foodId], g = f.portion.grams * (PORTIONS[portionKey] ?? PORTIONS.one), p = f.per100g, per = (v) => ((v || 0) * g) / 100;
  const split = rate("a-sucrose-split");
  let glucose, fructose;
  if (f.sugarSplit) {
    glucose = per(p.glucose) + per(p.starch) + per(p.sucrose) * split;
    fructose = per(p.fructose) + per(p.sucrose) * (1 - split);
  } else {
    const half = rate("a-unsplit-sugars");
    glucose = per(p.sugars) * half + per(p.starch); fructose = per(p.sugars) * (1 - half);
  }
  const c = { grams: g, water: per(p.water), glucose, fructose, protein: per(p.protein), fat: per(p.fat), fibre: per(p.fiber), usdaKcal: per(p.kcal) };
  c.kcal = {
    glucose: c.glucose * rate("fao-carb"), fructose: c.fructose * rate("fao-carb"), protein: c.protein * rate("fao-protein"),
    fat: c.fat * rate("fao-fat"), fibre: c.fibre * rate("fao-fibre"),
  };
  c.kcalTotal = Object.values(c.kcal).reduce((a, b) => a + b, 0);
  return c;
}

// timing for one feed (minutes). Chewing changes only the time in the mouth: see rates "chew-*" for why.
export function feedTimes(feed) {
  const chew = pickv("a-chew-min", feed.chew);
  const tSwallow = feed.at + chew;
  const tStomach = tSwallow + rate("oes-transit") / H;
  // thorough chewing empties faster by the ratio Pera 2002 measured (50 vs 25 chewing cycles, a solid meal); applying it
  // to fruit is our extrapolation (a-chew-pera), and quick chewing has no data, so it empties like normal
  const chewFactor = 1 - pickv("a-chew-pera", feed.chew) * (1 - rate("pera-thalf-50") / rate("pera-thalf-25"));
  const ge = rate("gastric-emptying") * H * chewFactor, si = rate("si-transit") * H, col = rate("colon-transit") * H;
  return { chew, tSwallow, tStomach, ge, si, col, tEnd: tStomach + ge + si + col };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// length of the overlap of [a0,a1] and [b0,b1]
const overlap = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));

// activity in force at minute t
export const actAt = (acts, t) => { let a = ACTS[0]; for (const x of acts) if (x.at <= t) a = x.act; return a; };

// The whole simulation, minute by minute. Returns arrays the page and the scene sample at any time t.
export function simulate(plan) {
  const feeds = plan.feeds.map((f) => ({ ...f, c: feedContents(f.food, f.mult), T: feedTimes(f) }));
  const acts = [...plan.acts].sort((a, b) => a.at - b.at);
  const N = HORIZON + 1;
  const mk = () => new Float64Array(N);
  const out = {
    absGlu: mk(), absFru: mk(), absAmino: mk(), absFat: mk(), absWater: mk(), scfa: mk(),        // per minute (g, or kcal for scfa)
    tef: mk(), oxFresh: mk(), oxStore: mk(), toLiverGly: mk(), toMuscleGly: mk(), toFat: mk(), build: mk(),   // kcal per minute
    liverGly: mk(), muscleGly: mk(), fatNet: mk(), pool: mk(),                                       // state (kcal), fat net flow
    led: { fed: mk(), gut: mk(), tef: mk(), burned: mk(), gly: mk(), pool: mk(), fat: mk(), build: mk(), fibreLost: mk(), urine: mk() },  // cumulative kcal
  };
  const kcalCarb = rate("fao-carb"), mass = rate("a-ref-mass");
  // glycogen room: Acheson's capacity per kg for the reference adult, ~80% of it in muscle (Jensen), the rest in the liver
  const capTotal = rate("glycogen-capacity") * mass * kcalCarb;
  const capM = capTotal * rate("glycogen-muscle-share"), capL = (capTotal - capM) * rate("a-liver-remainder");
  let gL = capL * rate("a-start-liver-glycogen"), gM = capM * rate("a-start-muscle-glycogen");
  let tagL = 0, tagM = 0;              // food-derived energy currently inside glycogen (for the ledger)
  let pool = 0;                         // fresh absorbed carbohydrate energy (all food-derived)
  let fed = 0, tefC = 0, burned = 0, toFatC = 0, buildC = 0, fibreLostC = 0;
  const tefCarb = rate("tef-carb"), tefProt = rate("tef-protein"), tefFat = rate("tef-fat");
  const tau = rate("a-store-tau") * H;
  const lostPerG = (kcalCarb - rate("fao-fibre")) * rate("a-fibre-gap");   // kcal per g of fibre that never reaches us
  const waterSI = rate("water-si");
  const fLiver = rate("taylor-liver"), fMuscle = rate("taylor-muscle");
  const buildShare = rate("a-protein-build");

  for (let t = 0; t < N; t++) {
    let aG = 0, aF = 0, aA = 0, aFat = 0, aW = 0, sc = 0, gut = 0;
    for (const f of feeds) {
      const { tStomach: ts, ge, si, col } = f.T, c = f.c;
      if (t >= f.at && t < f.at + 1) fed += c.kcalTotal + c.fibre * lostPerG;
      if (t < f.at) continue;
      // fraction of the feed absorbed in the small intestine during minute t (linear emptying, even absorption)
      const k = overlap(t - si, t, ts, ts + ge) / (ge * si);
      aG += c.glucose * k; aF += c.fructose * k; aA += c.protein * k; aFat += c.fat * k; aW += c.water * waterSI * k;
      // colon: fibre fermented evenly over the colonic transit; the rest of the water is absorbed there too
      const kc = overlap(t - col, t, ts + si, ts + si + ge) / (ge * col);
      sc += c.kcal.fibre * kc; aW += c.water * (1 - waterSI) * kc;
      fibreLostC += c.fibre * lostPerG * kc;
      // energy still in the gut (not yet absorbed or fermented), for the ledger
      const tt = t + 1;
      const doneSI = clamp(integralSI(tt, ts, ge, si), 0, 1), doneCol = clamp(integralSI(tt - si, ts, ge, col), 0, 1);
      gut += (c.kcal.glucose + c.kcal.fructose + c.kcal.protein + c.kcal.fat) * (1 - doneSI) + (c.kcal.fibre + c.fibre * lostPerG) * (1 - doneCol);
    }
    const act = actAt(acts, t);
    // energy absorbed this minute
    const eCarb = (aG + aF) * kcalCarb + sc, eProt = aA * rate("fao-protein"), eFat = aFat * rate("fao-fat");
    const tef = eCarb * tefCarb + eProt * tefProt + eFat * tefFat;
    tefC += tef;
    // absorbed carbohydrate is partitioned as Taylor 1996/1993 measured after a meal: a share to liver glycogen, a share to
    // muscle glycogen (more when muscles work: a-muscle-boost), the rest into the blood pool for burning
    const net = eCarb * (1 - tefCarb);
    let inL = Math.min(net * fLiver * rate("a-partition"), capL - gL), inM = Math.min(net * fMuscle * pickv("a-muscle-boost", act), capM - gM);
    inL = Math.max(0, inL); inM = Math.max(0, inM);
    gL += inL; gM += inM; tagL += inL; tagM += inM;
    pool += net - inL - inM;
    const protIn = eProt * (1 - tefProt);
    buildC += protIn * buildShare;
    pool += protIn * (1 - buildShare);          // amino acids not used for building are burned like other fuel (assumption)
    const fatIn = eFat * (1 - tefFat);
    // demand: the activity's energy use (Compendium METs, ~1 kcal per kg per hour per MET), split into carbohydrate and fat
    const demand = (pickv("met", act) * rate("met-kcal") * mass) / H, cShare = pickv("a-carb-share", act);
    let need = demand * cShare;
    const fromPool = Math.min(pool, need); pool -= fromPool; need -= fromPool; burned += fromPool;
    // the rest of the carbohydrate demand comes out of glycogen: working muscle first when active, liver at rest
    const mFirst = pickv("a-muscle-first", act);
    const takeM = Math.min(gM, need * mFirst), takeL = Math.min(gL, need - takeM);
    if (gM > 0) { const fr = tagM / gM; burned += takeM * fr; tagM -= takeM * fr; }
    if (gL > 0) { const fr = tagL / gL; burned += takeL * fr; tagL -= takeL * fr; }
    gM -= takeM; gL -= takeL;
    // what the pool can't burn soon clears into glycogen with a time constant (same liver:muscle ratio as above)
    const store = pool / tau;
    const mShare = fMuscle / (fMuscle + fLiver);
    const toM = Math.max(0, Math.min(store * mShare, capM - gM)), toL = Math.max(0, Math.min(store - toM, capL - gL));
    const spill = store - toM - toL;              // glycogen full: the overflow becomes fat (de novo lipogenesis)
    gM += toM; gL += toL; tagM += toM; tagL += toL; pool -= store;
    toFatC += Math.max(0, spill) + fatIn;
    out.absGlu[t] = aG; out.absFru[t] = aF; out.absAmino[t] = aA; out.absFat[t] = aFat; out.absWater[t] = aW; out.scfa[t] = sc;
    out.tef[t] = tef; out.oxFresh[t] = fromPool; out.oxStore[t] = takeM + takeL; out.toLiverGly[t] = toL + inL; out.toMuscleGly[t] = toM + inM;
    out.toFat[t] = Math.max(0, spill) + fatIn;
    out.fatNet[t] = out.toFat[t] - demand * (1 - cShare);
    out.liverGly[t] = gL / capL; out.muscleGly[t] = gM / capM; out.pool[t] = pool;
    const L = out.led;
    L.fed[t] = fed; L.gut[t] = gut; L.tef[t] = tefC; L.burned[t] = burned; L.gly[t] = tagL + tagM; L.pool[t] = pool; L.fat[t] = toFatC;
    L.build[t] = buildC; L.fibreLost[t] = fibreLostC; L.urine[t] = 0;
  }
  return { feeds, acts, out };
}
// fraction of a feed that has finished a stage of length `len` by time t, when parcels enter it evenly over [ts, ts+ge]
function integralSI(t, ts, ge, len) {
  // each parcel entering at tau finishes by t if t - tau >= len, and is part-way (t - tau)/len otherwise
  const a = ts, b = ts + ge;
  const full = overlap(-Infinity, t - len, a, b);
  const lo = Math.max(a, t - len), hi = Math.min(b, t);
  let part = 0;
  if (hi > lo) part = ((t - lo) ** 2 - (t - hi) ** 2) / (2 * len);
  return (full + part) / ge;
}

// what the scene should draw at time t
export function viewAt(sim, t) {
  const i = clamp(Math.floor(t), 0, HORIZON), o = sim.out;
  const act = actAt(sim.acts, t);
  let mouth = null, bolus = null, stomach = 0;
  const small = [], colon = [];
  const per = VISUAL.beadsPerFeed;
  for (const f of sim.feeds) {
    const T = f.T;
    if (t >= f.at && t < T.tSwallow) {
      const p = (t - f.at) / T.chew;
      mouth = { hz: pickv("a-chew-hz", f.chew), pieces: Math.round(VISUAL.pieces[f.chew] * (1 + p)), left: 1 };
    }
    if (t >= T.tSwallow && t < T.tStomach) bolus = { u: (t - T.tSwallow) / (T.tStomach - T.tSwallow) };
    if (t >= T.tStomach) stomach += clamp(1 - (t - T.tStomach) / T.ge, 0, 1) * f.c.grams / VISUAL.stomachFullGrams;
    for (let k = 0; k < per; k++) {
      const tau = T.tStomach + T.ge * ((k + 1 / 2) / per);
      const age = t - tau;
      if (age >= 0 && age < T.si) small.push({ u: age / T.si, m: (1 - age / T.si) * f.c.grams / VISUAL.beadGrams });
      else if (age >= T.si && age < T.si + T.col) colon.push({ u: (age - T.si) / T.col, m: (f.c.fibre + f.c.water * (1 - rate("water-si"))) * (1 - ((age - T.si) / T.col) / 2) / VISUAL.residueGrams });
    }
  }
  const glu = o.absGlu[i], fru = o.absFru[i];
  const store = o.toLiverGly[i] + o.toMuscleGly[i], ox = o.oxFresh[i];
  const sum = store + ox + o.toFat[i] || 1;
  const vis = VISUAL.particlesPerGram;
  // glucose particles head where the model sends the energy right now
  const flows = [
    { kind: "glucose", dest: "liver", rate: glu * vis * (o.toLiverGly[i] / sum) },
    { kind: "glucose", dest: "muscle", rate: glu * vis * ((o.toMuscleGly[i] + ox * pickv("a-muscle-first", act)) / sum) },
    { kind: "glucose", dest: "brain", rate: glu * vis * ((ox * (1 - pickv("a-muscle-first", act))) / sum) },
    { kind: "glucose", dest: "adipose", rate: glu * vis * (Math.max(0, o.toFat[i] - o.absFat[i] * rate("fao-fat")) / sum) },
    { kind: "fructose", dest: "liver", rate: fru * vis },
    { kind: "amino", dest: "liver", rate: o.absAmino[i] * vis / 2 },
    { kind: "amino", dest: "muscle", rate: o.absAmino[i] * vis / 2 },
    { kind: "fat", dest: "lymphFat", rate: o.absFat[i] * vis },
    { kind: "water", dest: "kidney", rate: o.absWater[i] * vis * VISUAL.waterScale },
    { kind: "scfa", dest: "scfa", rate: (o.scfa[i] / rate("fao-fibre")) * vis },
  ].filter((f) => f.rate > 0);
  const g = (v, s) => clamp(v / s, 0, 1);
  const glow = {
    stomach: clamp(stomach, 0, 1), small: g(glu + fru + o.absAmino[i], VISUAL.glowGrams), colon: g(o.scfa[i], VISUAL.glowScfa),
    liver: g(o.toLiverGly[i] + fru * rate("fao-carb"), VISUAL.glowKcal), pancreas: g(glu, VISUAL.glowGrams),
    muscle: act === "rest" ? g(o.toMuscleGly[i], VISUAL.glowKcal) : 1, adipose: g(o.toFat[i], VISUAL.glowKcal), brain: VISUAL.brainGlow,
    kidneys: g(o.absWater[i], VISUAL.glowWater),
  };
  return { t, activity: act, mouth, bolus, stomach, small, colon, flows, glow };
}

// the ledger at time t, as shares of the energy fed so far
export function ledgerAt(sim, t) {
  const i = clamp(Math.floor(t), 0, HORIZON), L = sim.out.led;
  const fed = L.fed[i];
  const rows = { gut: L.gut[i], fibreLost: L.fibreLost[i], tef: L.tef[i], pool: L.pool[i], burned: L.burned[i], gly: L.gly[i], fat: L.fat[i], build: L.build[i], urine: L.urine[i] };
  return { fed, rows, share: Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, fed > 0 ? v / fed : 0])) };
}

export function storesAt(sim, t) {
  const i = clamp(Math.floor(t), 0, HORIZON), o = sim.out;
  // fat direction: average net flow over the last hour (in or out); no amount is ever shown
  let s = 0; for (let k = Math.max(0, i - H); k <= i; k++) s += o.fatNet[k];
  return { liver: o.liverGly[i], muscle: o.muscleGly[i], fatDir: s > 0 ? 1 : s < 0 ? -1 : 0 };
}

export const clock = (t) => {
  const m = Math.round(DAY_START + t), d = Math.floor(m / (24 * H)), hh = Math.floor((m % (24 * H)) / H), mm = m % H;
  return { day: d + 1, text: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}` };
};
