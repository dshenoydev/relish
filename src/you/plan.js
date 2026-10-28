// Future You (/you): pure planning functions. No React, no DOM, no network: the page and scripts/you/test-plan.mjs
// both import this file. Every number that reaches the reader comes from rates.json (passed in as `rates`) or from
// ASSUMPTIONS below, which the page labels as OUR assumptions, never as findings. Weight is optional, adult-only and
// used for exactly one thing: a protein range in g/kg/day. No BMI, no projected weight, no body picture.

export const HORIZONS = [3, 6, 12];
export const WPM = 52 / 12; // weeks per month
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const DAY_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const GRID = { start: 6 * 60, end: 22 * 60, step: 30 };

export const AGE_BANDS = [
  { id: "u13", label: "12 or under" },
  { id: "13-17", label: "13 to 17" },
  { id: "18-60", label: "18 to 60" },
  { id: "61-64", label: "61 to 64" },
  { id: "65+", label: "65 and up" },
];
export const isTeen = (age) => age === "13-17";
export const isAdult = (age) => age === "18-60" || age === "61-64" || age === "65+";

export const EFFORTS = [
  { id: 0, label: "Light", blurb: "Two sessions a week. A start you can keep on a bad month.", sessions: 2, mult: 0.6, minutes: 30 },
  { id: 1, label: "Steady", blurb: "Three sessions a week, plus strength basics. The sweet spot for most people.", sessions: 3, mult: 0.85, minutes: 45 },
  { id: 2, label: "All in", blurb: "Five sessions a week. Great if your life has room; it's fine to step back down.", sessions: 5, mult: 1, minutes: 40 },
];

// Our modelling assumptions. Shown on screen with the label "our assumption"; never presented as research.
export const ASSUMPTIONS = [
  { id: "good-weeks", value: 0.75, text: "About 3 good weeks in every 4. One week a month goes sideways: a cold, a deadline, a wedding, a kid's fever." },
  { id: "derail", value: 13, text: "On top of that, one full week every quarter where nothing happens at all." },
  { id: "rough-month", value: WPM, text: "The \"even with a rough month\" line also takes out one whole month: a move, an exam season, a family thing." },
  { id: "daily-habits", text: "The habit timelines come from people practising something daily. Weekly habits may take longer, so we treat them as a floor, not a promise." },
  { id: "effort", text: "Effort sets how many sessions go in your week (Light 2, Steady 3, All in 5) and how fast the game stats grow. The stats are a picture of habits, not a measurement of you." },
  { id: "sleep-buffer", value: 30, text: "Bedtime leaves about 30 minutes to fall asleep on top of the hours you're aiming for." },
];

export const LAPSE_LINE = "A bad week is a week, not the end. The next decent meal or session is the plan.";
// Copied from the careLine of the sourced article lose-fat-keep-your-mind (src/articles/content/).
export const REFERRAL_LINE = "If you binge with a sense of losing control, make up for food with vomiting, laxatives or exercise, or are aiming below a healthy weight range, talk to your doctor or call the ANAD helpline (1-888-375-7767, free, weekdays). For a personal plan, see a registered dietitian.";

export const STATS = [
  { id: "strength", label: "Strength", color: "#c9452e" },
  { id: "endurance", label: "Endurance", color: "#e3a33b" },
  { id: "kitchen", label: "Kitchen", color: "#86a24c" },
  { id: "sleep", label: "Sleep", color: "#6f7fbf" },
  { id: "social", label: "Social", color: "#dc7a2e" },
  { id: "calm", label: "Calm", color: "#5fb3a1" },
];

// stats: how much each interest feeds each stat (0..1). gear: what the avatar earns. minutes: per session at
// [Light, Steady, All in]; a climbing or hiking session is as long as it is.
export const INTERESTS = [
  { id: "lifting", label: "Lifting", emoji: "🏋️", gear: "dumbbell", strength: true, stats: { strength: 1, calm: 0.25 }, minutes: [30, 45, 45], friend: "a lifting session", venue: "gym" },
  { id: "running", label: "Running", emoji: "🏃", gear: "shoes", stats: { endurance: 1, calm: 0.3 }, minutes: [30, 30, 35], friend: "a run", venue: "running club" },
  { id: "climbing", label: "Climbing", emoji: "🧗", gear: "chalk", strength: true, stats: { strength: 0.8, calm: 0.5, social: 0.3 }, minutes: [75, 75, 75], friend: "bouldering", venue: "climbing gym" },
  { id: "boxing", label: "Boxing", emoji: "🥊", gear: "gloves", strength: true, stats: { endurance: 0.7, strength: 0.6, calm: 0.4 }, minutes: [45, 60, 60], friend: "a boxing class", venue: "boxing gym" },
  { id: "dance", label: "Dance", emoji: "💃", gear: "headband", stats: { endurance: 0.7, social: 0.6, calm: 0.5 }, minutes: [45, 60, 60], friend: "a dance class", venue: "dance studio" },
  { id: "yoga", label: "Yoga", emoji: "🧘", gear: "mat", stats: { calm: 1, strength: 0.4 }, minutes: [30, 45, 45], friend: "a yoga class", venue: "yoga studio" },
  { id: "swimming", label: "Swimming", emoji: "🏊", gear: "goggles", stats: { endurance: 1, calm: 0.3 }, minutes: [30, 45, 45], friend: "a swim", venue: "pool" },
  { id: "cycling", label: "Cycling", emoji: "🚴", gear: "helmet", stats: { endurance: 1, calm: 0.3 }, minutes: [30, 45, 45], friend: "a ride", venue: "cycling group" },
  { id: "team", label: "Team sports", emoji: "⚽", gear: "ball", stats: { social: 1, endurance: 0.7 }, minutes: [60, 60, 60], friend: "a pickup game", venue: "rec league" },
  { id: "hiking", label: "Hiking", emoji: "🥾", gear: "backpack", weekend: true, stats: { endurance: 0.6, calm: 0.8, social: 0.3 }, minutes: [90, 120, 120], friend: "a hike", venue: "trail" },
  { id: "cooking", label: "Cooking", emoji: "🍳", gear: "apron", cook: true, stats: { kitchen: 1, social: 0.3, calm: 0.2 }, minutes: [60, 60, 60], friend: "cooking dinner", venue: "cooking class" },
];
export const INTEREST = Object.fromEntries(INTERESTS.map((i) => [i.id, i]));
const STRENGTH_BASICS = { id: "strength", label: "Strength basics", emoji: "💪", strength: true, gear: "dumbbell", friend: "a short strength session", venue: "gym" };
const WALK = { id: "walk", label: "Brisk walk", emoji: "🚶", friend: "a walk", venue: "park" };
const COOK = { id: "cook", label: "Cook night", emoji: "🍳", friend: "cooking dinner", venue: "kitchen" };

export const OUTCOMES = [
  { id: "run5k", label: "Run 5K without stopping", emoji: "🏃", interests: ["running"] },
  { id: "pushup", label: "My first push-up", emoji: "💪", interests: ["lifting"] },
  { id: "pullup", label: "My first pull-up", emoji: "🧗", interests: ["lifting"] },
  { id: "groceries", label: "Carry the groceries up the stairs", emoji: "🛍️", interests: ["lifting"] },
  { id: "climb", label: "Climb a V2 or V3", emoji: "🪨", interests: ["climbing"] },
  { id: "cook4", label: "Cook 4 dinners a week", emoji: "🍳", interests: ["cooking"] },
  { id: "sleep7", label: "Sleep enough most nights", emoji: "😴", interests: [] },
  { id: "stronger", label: "Look and feel stronger", emoji: "✨", interests: ["lifting"], body: true },
  { id: "losefat", label: "Lose some fat", emoji: "🌿", interests: ["lifting"], body: true },
];
export const OUTCOME = Object.fromEntries(OUTCOMES.map((o) => [o.id, o]));
export const outcomesFor = (age) => OUTCOMES.filter((o) => !(o.body && !isAdult(age)));

// ---------- helpers ----------
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r1 = (x) => Math.round(x * 10) / 10;
const r5 = (x) => Math.round(x / 5) * 5;
const uniq = (a) => [...new Set(a)];

/** Index rates.json ({ rates: [...] } or an array) by id. */
export function rateIndex(rates) {
  const list = Array.isArray(rates) ? rates : rates?.rates || [];
  return Object.fromEntries(list.map((r) => [r.id, r]));
}
function need(R, id) {
  const r = R[id];
  if (!r) throw new Error(`plan.js: rate "${id}" is not in rates.json`);
  return r;
}

export const toMin = (hhmm) => { const [h, m] = String(hhmm || "07:00").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
export const toHHMM = (min) => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
export function niceTime(min) {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60); const mm = m % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${mm ? `:${String(mm).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
}

/** How many weeks actually count, under our adherence assumptions. */
export function effectiveWeeks(months) {
  const weeks = months * WPM;
  const derails = Math.floor(weeks / ASSUMPTIONS[1].value);
  const good = ASSUMPTIONS[0].value;
  return {
    weeks: r1(weeks),
    derails,
    likely: r1(Math.max(0, (weeks - derails) * good)),
    rough: r1(Math.max(0, (weeks - derails - ASSUMPTIONS[2].value) * good)),
  };
}

/** Exercise-habit floor in weeks: 66 days x 1.5, from the same study summary. */
function exerciseHabitWeeks(R) {
  return (need(R, "habit-66").value * need(R, "habit-exercise-slower").value) / 7;
}

// ---------- safety ----------
const norm = (s) => ` ${String(s || "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9\u0900-\u097f]+/g, " ").trim()} `;
/** Match free text against lexicon.json `safety` lists. Returns "crisis" | "ed" | "medical" | "food" | null. */
export function safetyFor(text, safety) {
  if (!text || !safety) return null;
  const line = norm(text);
  const has = (list) => (list || []).some((p) => { const q = norm(p).trim(); return q && line.includes(` ${q} `); });
  if (has(safety.crisis)) return "crisis";
  const edRe = (safety.edPatterns || []).some((p) => { try { return new RegExp(p, "i").test(text); } catch { return false; } });
  if ((has(safety.ed) && !/binge ?watch/i.test(text)) || edRe) return "ed";
  if (has(safety.medical)) return "medical";
  if (has(safety.food)) return "food";
  return null;
}

// ---------- the week ----------
/**
 * planFor(input, rates) -> the weekly plan.
 * input: { age, weightKg?, mode: "effort"|"outcome", effort: 0|1|2, interests: [], outcomes: [], months, wake: "07:00", venues?: {} }
 * Returns { blocked?, safety?, sessions, cookNights, sleep, protein, minutes, guideline, strengthDays, rateIds, notes }.
 */
export function planFor(input, rates) {
  const R = rateIndex(rates);
  const age = input.age;
  if (age === "u13") return { blocked: "u13", rateIds: [] };
  if (!age) return { blocked: "age", rateIds: [] };
  const teen = isTeen(age);
  const outcomes = (input.outcomes || []).filter((o) => OUTCOME[o]);
  if (input.mode === "outcome" && !isAdult(age) && outcomes.some((o) => OUTCOME[o].body)) {
    // Under 18 picking an appearance goal: no plan, the help card and the teen page instead.
    return { safety: "ed", teen: true, rateIds: [] };
  }
  const ids = [];
  const use = (id) => { need(R, id); ids.push(id); return R[id]; };
  const effort = EFFORTS[clamp(input.effort ?? 1, 0, 2)];
  const sessions = [];
  const add = (base, minutes, extra = {}) => sessions.push({
    kind: base.id, label: base.label, emoji: base.emoji, minutes, strength: !!base.strength,
    weekend: !!base.weekend, friend: base.friend, venue: base.venue, ...extra,
  });
  const strengthNeed = teen ? use("cdc-teen-strength").value : use("cdc-adult-strength").value;
  let cookNights;

  if (input.mode === "outcome") {
    const has = (id) => outcomes.includes(id);
    if (has("run5k")) { const runs = use("c25k-runs").value; use("c25k-weeks"); for (let i = 0; i < runs; i++) add(INTEREST.running, 30); }
    if (has("climb")) { add(INTEREST.climbing, 75); add(INTEREST.climbing, 75); }
    const wantsStrength = ["pushup", "pullup", "groceries", "stronger", "losefat"].some(has);
    if (wantsStrength) {
      use("strength-twice"); use("strength-12wk-range");
      const already = sessions.filter((s) => s.strength).length;
      for (let i = already; i < strengthNeed; i++) add(STRENGTH_BASICS, 40);
    }
    if (has("losefat") || has("stronger")) {
      // Movement up to the CDC weekly minutes with walks; no body target anywhere.
      const target = teen ? null : use("cdc-adult-aerobic").value;
      let aerobic = sessions.filter((s) => !s.strength).reduce((a, s) => a + s.minutes, 0);
      while (target && aerobic < target) { add(WALK, 50); aerobic += 50; }
    }
    if (!sessions.length && !has("cook4") && !has("sleep7")) add(WALK, 30);
    cookNights = has("cook4") ? 4 : 2;
    if (has("cook4") || has("sleep7")) { use("habit-10-weeks"); use("habit-66"); }
  } else {
    const moves = (input.interests || []).map((i) => INTEREST[i]).filter((i) => i && !i.cook);
    const order = [...moves].sort((a, b) => (b.id === "running") - (a.id === "running"));
    const list = order.length ? order : [WALK];
    for (let i = 0; i < effort.sessions; i++) {
      const it = list[i % list.length];
      const mins = it.minutes ? it.minutes[effort.id] : effort.minutes;
      add(it, mins);
    }
    if (effort.id >= 1) {
      use("strength-twice");
      const have = sessions.filter((s) => s.strength).length;
      for (let i = have; i < strengthNeed; i++) add(STRENGTH_BASICS, 20);
    }
    if (moves.some((m) => m.id === "running")) { use("c25k-weeks"); use("c25k-runs"); }
    cookNights = [2, 2, 3][effort.id] + ((input.interests || []).includes("cooking") ? 1 : 0);
  }
  cookNights = clamp(cookNights, 0, 5);
  use("habit-10-weeks");

  // venues picked in the activity finder rename the matching session
  const venues = input.venues || {};
  for (const k of Object.keys(venues)) {
    if (sessions.some((s) => s.kind === k)) continue;
    if (INTEREST[k]) add(INTEREST[k], INTEREST[k].minutes[1]);
    else if (k === "walk") add(WALK, 30);
  }
  for (const s of sessions) {
    const v = venues[s.kind];
    if (v) { s.venueName = v.name; s.location = [v.name, v.address].filter(Boolean).join(", "); }
  }

  // minutes against the guideline for the age band
  const minutes = sessions.reduce((a, s) => a + s.minutes, 0);
  const guideline = teen
    ? { rateId: "cdc-teen-activity", value: use("cdc-teen-activity").value, unit: "minutes a day" }
    : { rateId: "cdc-adult-aerobic", value: use("cdc-adult-aerobic").value, unit: "minutes a week" };

  // sleep window
  const sleepRate = teen ? use("sleep-teen") : use("sleep-adult");
  use("sleep-regular");
  const wake = toMin(input.wake || "07:00");
  const hours = sleepRate.value;
  const bed = wake - hours * 60 - ASSUMPTIONS[5].value;
  const sleep = {
    wake: toHHMM(wake), bed: toHHMM(bed), windDown: toHHMM(bed - need(R, "sleep-regular").value),
    hours, hoursText: teen ? "8 to 10 hours" : age === "61-64" ? "7 to 9 hours" : age === "65+" ? "7 to 8 hours" : "7 or more hours",
    rateIds: [sleepRate.id, "sleep-regular"],
  };

  const lifts = sessions.some((s) => s.strength);
  const protein = proteinFor({ age, weightKg: input.weightKg, lifts }, rates);
  ids.push(...protein.rateIds);

  return {
    teen, age, mode: input.mode, months: input.months, effort: effort.id,
    sessions, cookNights, sleep, protein, minutes, guideline,
    strengthDays: sessions.filter((s) => s.strength).length, strengthNeed,
    rateIds: uniq(ids),
  };
}

/** Protein: adults with a plausible weight get g/day; teens and everyone without a weight get the pattern only. */
export function proteinFor({ age, weightKg, lifts }, rates) {
  const R = rateIndex(rates);
  const spread = need(R, "protein-spread");
  const stops = spread.value;
  const kg = Number(weightKg);
  if (!isAdult(age) || !Number.isFinite(kg) || kg < 30 || kg > 250) {
    return { perDay: null, perStop: null, stops, rateIds: [spread.id] };
  }
  let lo; let hi; let ids;
  if (age === "65+") {
    const o = need(R, "protein-older");
    lo = o.value; hi = lifts ? need(R, "protein-ceiling").value : o.valueMax;
    ids = lifts ? [o.id, "protein-ceiling"] : [o.id];
  } else {
    lo = need(R, "protein-nin").value;
    hi = lifts ? need(R, "protein-ceiling").value : need(R, "protein-nin-cereal").value;
    ids = lifts ? ["protein-nin", "protein-ceiling"] : ["protein-nin", "protein-nin-cereal"];
  }
  const perDay = [r5(kg * lo), r5(kg * hi)];
  return { perDay, perStop: [r5(perDay[0] / stops), r5(perDay[1] / stops)], stops, gkg: [lo, hi], rateIds: [...ids, spread.id] };
}

// ---------- the character sheet ----------
/** Self-reported starting point -> game stats (0..100). Not a measurement. */
export function nowStats(now = {}) {
  const mv = [15, 30, 45, 60][clamp(Number(now.moveDays) || 0, 0, 3)];
  return {
    strength: mv,
    endurance: mv,
    kitchen: clamp(15 + 10 * (Number(now.cookNights) || 0), 10, 85),
    sleep: { under: 25, mixed: 45, enough: 70 }[now.sleep] ?? 45,
    social: now.friends ? 50 : 25,
    calm: 35,
  };
}

/**
 * project(input, plan, rates) -> { eff, stats, milestones, gear, outcomes, rateIds }.
 * Every milestone and stat lists the rate ids it used; the test checks they all exist in rates.json.
 */
export function project(input, plan, rates) {
  const R = rateIndex(rates);
  const months = HORIZONS.includes(input.months) ? input.months : 6;
  const eff = effectiveWeeks(months);
  const effMult = input.mode === "outcome" ? EFFORTS[1].mult : EFFORTS[clamp(input.effort ?? 1, 0, 2)].mult;
  const now = nowStats(input.now);
  const sessions = plan.sessions || [];
  const kinds = uniq(sessions.map((s) => s.kind));
  const interestIds = uniq([...kinds, ...(input.interests || []), ...(input.outcomes || []).flatMap((o) => OUTCOME[o]?.interests || [])]).filter((k) => INTEREST[k]);
  const runs = sessions.filter((s) => s.kind === "running").length;
  const strengthDays = sessions.filter((s) => s.strength).length;
  const exW = exerciseHabitWeeks(R);
  const ids = [];
  const cite = (...xs) => { xs.forEach((x) => need(R, x)); ids.push(...xs); return xs; };

  // weeks of practice for each stat to grow fully, and which rates say so
  const c25k = need(R, "c25k-weeks").value; const c25kRuns = need(R, "c25k-runs").value;
  const block = need(R, "strength-12wk-range").value; const twice = need(R, "strength-twice").value;
  const habit10 = need(R, "habit-10-weeks").value;
  const target = {
    endurance: runs ? { w: (c25k * c25kRuns) / runs, ids: ["c25k-weeks", "c25k-runs"] } : { w: exW, ids: ["habit-66", "habit-exercise-slower"] },
    strength: { w: (block * twice) / Math.max(1, Math.min(strengthDays, twice)), ids: ["strength-12wk-range", "strength-twice"] },
    kitchen: { w: habit10, ids: ["habit-10-weeks", "habit-66"] },
    sleep: { w: habit10, ids: ["habit-10-weeks", "sleep-regular"] },
    social: { w: exW, ids: ["habit-66", "habit-exercise-slower", "friends-stick"] },
    calm: { w: exW, ids: ["habit-66", "habit-exercise-slower"] },
  };
  // how much this plan feeds each stat (0..1)
  const rel = { strength: strengthDays ? 0.6 : 0, endurance: sessions.length ? 0.4 : 0, kitchen: (plan.cookNights || 0) >= 2 ? 0.6 : 0.3, sleep: 0.8, social: input.friend ? 0.5 : 0.15, calm: sessions.length ? 0.3 : 0.1 };
  for (const k of interestIds) for (const [s, w] of Object.entries(INTEREST[k].stats)) rel[s] = Math.max(rel[s], w);
  if ((input.outcomes || []).includes("sleep7")) rel.sleep = 1;
  if ((input.outcomes || []).includes("cook4")) rel.kitchen = 1;

  const grow = (s, weeks) => {
    const p = Math.min(1, weeks / target[s].w) * rel[s] * effMult;
    return Math.round(now[s] + (95 - now[s]) * p);
  };
  const stats = STATS.map((s) => ({
    ...s, now: now[s.id], rough: grow(s.id, eff.rough), likely: grow(s.id, eff.likely), rateIds: cite(...target[s.id].ids),
  }));

  // milestones: what you could unlock, in both scenarios
  const ms = [];
  const mile = (id, text, needWeeks, rateIds, extra = {}) => {
    cite(...rateIds);
    ms.push({ id, text, needWeeks: r1(needWeeks), likely: eff.likely >= needWeeks, rough: eff.rough >= needWeeks,
      pctLikely: Math.min(100, Math.round((eff.likely / needWeeks) * 100)), pctRough: Math.min(100, Math.round((eff.rough / needWeeks) * 100)), rateIds, ...extra });
  };
  if (runs) mile("c25k", "Run for 30 minutes without stopping (the finish line of Couch to 5K)", (c25k * c25kRuns) / runs, ["c25k-weeks", "c25k-runs"], { gear: "shoes" });
  if (strengthDays) mile("block", `Finish a 12-week strength block, ${Math.min(strengthDays, twice)}× a week`, (block * twice) / Math.min(strengthDays, twice), ["strength-12wk-range", "strength-twice"], { gear: interestIds.includes("climbing") ? "chalk" : interestIds.includes("boxing") ? "gloves" : "dumbbell" });
  for (const k of interestIds) {
    const it = INTEREST[k];
    if (k === "running" || it.cook) continue;
    if (it.strength && strengthDays && k !== "climbing" && k !== "boxing") continue;
    mile(`habit-${k}`, `${it.label} is just part of your week, not a project`, exW, ["habit-66", "habit-exercise-slower"], { gear: it.gear });
  }
  if ((plan.cookNights || 0) > 0) mile("cook", `Cooking ${plan.cookNights} nights a week feels normal, not heroic`, habit10, ["habit-10-weeks", "habit-66"], { gear: "apron" });
  mile("sleep", `Bedtime around ${niceTime(toMin(plan.sleep?.bed || "23:00"))} runs on autopilot`, habit10, ["habit-10-weeks", "sleep-regular"], { gear: "mask" });

  // gear: earned when its milestone is at least halfway in the likely case
  const gear = uniq(ms.filter((m) => m.gear && m.pctLikely >= 50).map((m) => m.gear));

  const outs = (input.outcomes || []).filter((o) => OUTCOME[o]).map((o) => checkOutcome(o, months, plan, rates));
  outs.forEach((o) => ids.push(...o.rateIds));

  return { months, eff, stats, milestones: ms, gear, outcomes: outs, rateIds: uniq(ids), assumptions: ASSUMPTIONS.map((a) => a.id) };
}

/** Is N months realistic for this outcome? Warm verdicts; a suggested horizon when it's tight. */
export function checkOutcome(id, months, plan, rates) {
  const R = rateIndex(rates);
  const eff = effectiveWeeks(months);
  const o = OUTCOME[id];
  const exW = exerciseHabitWeeks(R);
  let needW = null; let rateIds = []; let what = ""; let habitOnly = false;
  const runs = (plan.sessions || []).filter((s) => s.kind === "running").length || need(R, "c25k-runs").value;
  switch (id) {
    case "run5k":
      needW = (need(R, "c25k-weeks").value * need(R, "c25k-runs").value) / runs; rateIds = ["c25k-weeks", "c25k-runs"];
      what = `Couch to 5K is ${need(R, "c25k-weeks").value} weeks of ${need(R, "c25k-runs").value} runs a week, and the NHS says it's fine to take longer.`;
      break;
    case "pushup": case "pullup": case "groceries":
      needW = need(R, "strength-12wk-range").value; rateIds = ["strength-12wk-range", "strength-twice"];
      what = "We couldn't find a trustworthy timeline for this exact goal. What we do know: train it twice a week, and treat 12 weeks as your first check-in, because in one study the same 12 weeks gave some people no gain and others a lot.";
      break;
    case "climb":
      rateIds = ["habit-66", "habit-exercise-slower"];
      what = "Nobody has measured how long a V2 or V3 takes, and grades vary from gym to gym. Anyone promising you a date is guessing. Climb twice a week, ask for a beginner session, and enjoy the problems you can do.";
      break;
    case "cook4": case "sleep7":
      needW = need(R, "habit-10-weeks").value; rateIds = ["habit-10-weeks", "habit-66"]; habitOnly = true;
      what = "This is a habit, and habits take about 10 weeks to start feeling automatic (66 days on average in one study, with a wide range).";
      break;
    case "stronger":
      needW = need(R, "strength-12wk-range").value; rateIds = ["strength-12wk-range", "strength-twice", "habit-66", "habit-exercise-slower"]; habitOnly = true;
      what = "Feeling stronger is a habit stack: strength twice a week, protein at each meal, and sleep. No body target, no photos. Check in after a 12-week block, by how stairs, bags and mornings feel.";
      break;
    case "losefat":
      needW = exW; rateIds = ["habit-66", "habit-exercise-slower", "cdc-adult-aerobic", "strength-twice", "lapse-fork"]; habitOnly = true;
      what = "We won't give you a number for your body. What works long-term is a set of habits you keep: a plate that's half sabzi, a quarter protein and a quarter rice or roti; movement most days; strength twice a week; sleep. Exercise habits take a few months to stick, so that is the timeline we plan for.";
      break;
    default: break;
  }
  rateIds.forEach((x) => need(R, x));
  let verdict = "unknown"; let suggest = null;
  if (needW != null) {
    if (eff.rough >= needW) verdict = "comfortable";
    else if (eff.likely >= needW) verdict = "doable";
    else { verdict = "tight"; suggest = HORIZONS.find((h) => effectiveWeeks(h).likely >= needW) || null; }
  }
  const lines = {
    comfortable: `${months} months is comfortable. Even with a rough month you get about ${Math.round(eff.rough)} good weeks, and this needs about ${Math.round(needW || 0)}.`,
    doable: `${months} months works if most weeks go to plan: about ${Math.round(eff.likely)} good weeks for the ~${Math.round(needW || 0)} this needs. A rough month pushes it a little later, and that's fine.`,
    tight: `Honestly? ${months} months is tight for this. With real life in the mix you'd get about ${Math.round(eff.likely)} good weeks, and this needs about ${Math.round(needW || 0)}.${suggest ? ` Give it ${suggest} months instead. Same goal, kinder clock.` : ""}`,
    unknown: "No sourced timeline, so no verdict. Plan the sessions; judge it by how it feels at 3 months.",
  };
  return { id, label: o.label, emoji: o.emoji, needWeeks: needW == null ? null : r1(needW), verdict, suggest, habitOnly, what, line: lines[verdict], body: !!o.body, rateIds };
}

// ---------- placing the week ----------
const SESSION_DAYS = { 1: [2], 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 3, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
const COOK_DAYS = { 1: [2], 2: [1, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4] };
const half = (h) => h * 60;
const PREF = {
  session: [18, 18.5, 17.5, 7, 6.5, 19, 7.5, 12.5, 19.5, 17, 20, 8, 6, 12, 20.5].map(half),
  weekend: [9, 8, 10, 8.5, 9.5, 11, 14, 15, 7].map(half),
  cook: [18.5, 19, 18, 19.5, 17.5, 20].map(half),
};
const overlaps = (a, b) => a.day === b.day && a.start < b.end && b.start < a.end;

/**
 * placeInWeek(plan, busy) -> { placed, unplaced }. busy: [{ day 0..6 (Mon..Sun), start, end }] in minutes.
 * Never overlaps a busy block or another placed item; stays inside 6am-10pm.
 */
export function placeInWeek(plan, busy = []) {
  const taken = busy.map((b) => ({ day: b.day, start: b.start, end: b.end }));
  const items = [];
  (plan.sessions || []).forEach((s, i) => items.push({ ...s, id: `s${i}-${s.kind}`, type: s.weekend ? "weekend" : "session" }));
  for (let i = 0; i < (plan.cookNights || 0); i++) items.push({ ...COOK, kind: "cook", minutes: 60, id: `c${i}`, type: "cook" });
  const nS = items.filter((x) => x.type === "session").length;
  const nC = items.filter((x) => x.type === "cook").length;
  const sPat = SESSION_DAYS[clamp(nS, 1, 7)] || []; const cPat = COOK_DAYS[clamp(nC, 1, 5)] || [];
  const load = [0, 0, 0, 0, 0, 0, 0];
  let si = 0; let ci = 0;
  const placed = []; const unplaced = [];
  // weekend items first so the weekday pattern can route around them
  const order = [...items].sort((a, b) => (b.type === "weekend") - (a.type === "weekend"));
  for (const it of order) {
    let first;
    if (it.type === "weekend") first = [5, 6];
    else if (it.type === "cook") first = [cPat[ci++ % Math.max(1, cPat.length)]];
    else first = [sPat[si++ % Math.max(1, sPat.length)]];
    const rest = [0, 1, 2, 3, 4, 5, 6].filter((d) => !first.includes(d)).sort((a, b) => load[a] - load[b] || a - b);
    const days = [...first, ...rest];
    const prefs = PREF[it.type];
    const all = []; for (let t = GRID.start; t <= GRID.end; t += GRID.step) all.push(t);
    const times = [...prefs, ...all.filter((t) => !prefs.includes(t))];
    let spot = null;
    for (const day of days) {
      for (const start of times) {
        const end = start + it.minutes;
        if (start < GRID.start || end > GRID.end) continue;
        const cand = { day, start, end };
        if (taken.some((b) => overlaps(cand, b))) continue;
        spot = cand; break;
      }
      if (spot) break;
    }
    if (!spot) { unplaced.push(it); continue; }
    taken.push(spot);
    if (it.type !== "cook") load[spot.day] += 1;
    placed.push({ ...it, ...spot });
  }
  placed.sort((a, b) => a.day - b.day || a.start - b.start);
  return { placed, unplaced };
}

export const titleFor = (e) => (e.venueName ? `${e.label} at ${e.venueName}` : e.label);

// ---------- calendar files ----------
const pad = (n, w = 2) => String(n).padStart(w, "0");
const icsDate = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const icsLocal = (d, min) => `${icsDate(d)}T${pad(Math.floor(min / 60))}${pad(min % 60)}00`;
const icsUtc = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
const esc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const unesc = (s) => String(s || "").replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");
const monIndex = (d) => (d.getDay() + 6) % 7;

/** First date strictly after `from` that falls on weekday `day` (0 = Monday). */
export function firstDate(day, from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
  while (monIndex(d) !== day) d.setDate(d.getDate() + 1);
  return d;
}

function fold(line) {
  const enc = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
  const bytes = (s) => (enc ? enc.encode(s).length : s.length);
  if (bytes(line) <= 75) return line;
  const out = []; let cur = ""; let limit = 75;
  for (const ch of line) {
    if (bytes(cur + ch) > limit) { out.push(cur); cur = ""; limit = 74; }
    cur += ch;
  }
  out.push(cur);
  return out.join("\r\n ");
}

/**
 * toIcs(placed, { weeks, from, daily }) -> an .ics string. Floating local times (no time zone), so calendars show
 * them at the same clock time wherever you are. Weekly RRULE for `weeks` weeks. `daily`: [{ label, start, minutes }].
 * Titles and times only: nothing personal goes in the file.
 */
export function toIcs(placed, { weeks = 26, from = new Date(), daily = [], stamp = new Date() } = {}) {
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Relish//Future You//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Relish: Future You"];
  const desc = `From your Relish Future You plan. ${LAPSE_LINE}`;
  const ev = (uid, date, start, minutes, title, rrule, location) => {
    L.push("BEGIN:VEVENT", `UID:${uid}@relish.future-you`, `DTSTAMP:${icsUtc(stamp)}`,
      `DTSTART:${icsLocal(date, start)}`, `DTEND:${icsLocal(date, start + minutes)}`, `RRULE:${rrule}`,
      `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(desc)}`);
    if (location) L.push(`LOCATION:${esc(location)}`);
    L.push("END:VEVENT");
  };
  placed.forEach((e, i) => ev(`${e.id || i}-${icsDate(stamp)}`, firstDate(e.day, from), e.start, e.end - e.start, titleFor(e), `FREQ=WEEKLY;COUNT=${weeks}`, e.location));
  daily.forEach((d, i) => {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
    ev(`daily${i}-${icsDate(stamp)}`, date, d.start, d.minutes, d.label, `FREQ=DAILY;COUNT=${weeks * 7}`);
  });
  L.push("END:VCALENDAR");
  return L.map(fold).join("\r\n") + "\r\n";
}

/** Parse an .ics file (in the browser; never uploaded). Returns [{ summary, start, end, allDay, utc, rrule, location }]. */
export function parseIcs(text) {
  const lines = String(text || "").replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const out = []; let cur = null;
  const when = (params, value) => {
    const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(value.trim());
    if (!m) return null;
    const [, y, mo, d, h, mi, , z] = m;
    const allDay = !h || /VALUE=DATE(?!-)/i.test(params);
    if (allDay) return { date: new Date(+y, +mo - 1, +d), allDay: true, utc: false };
    if (z) return { date: new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi)), allDay: false, utc: true };
    // floating or TZID: read as local wall-clock time (good enough for a typical week)
    return { date: new Date(+y, +mo - 1, +d, +h, +mi), allDay: false, utc: false, tzid: (/TZID=([^;:]+)/i.exec(params) || [])[1] };
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^BEGIN:VEVENT$/i.test(line)) { cur = {}; continue; }
    if (/^END:VEVENT$/i.test(line)) { if (cur?.start) out.push(cur); cur = null; continue; }
    if (!cur) continue;
    const i = line.indexOf(":"); if (i < 0) continue;
    const head = line.slice(0, i); const value = line.slice(i + 1);
    const [name, ...ps] = head.split(";"); const params = ps.join(";");
    switch (name.toUpperCase()) {
      case "SUMMARY": cur.summary = unesc(value); break;
      case "LOCATION": cur.location = unesc(value); break;
      case "RRULE": cur.rrule = value; break;
      case "DTSTART": { const w = when(params, value); if (w) { cur.start = w.date; cur.allDay = w.allDay; cur.utc = w.utc; } break; }
      case "DTEND": { const w = when(params, value); if (w) cur.end = w.date; break; }
      case "DURATION": cur.duration = value; break;
      default: break;
    }
  }
  for (const e of out) {
    if (!e.end && e.duration && e.start) {
      const m = /P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(e.duration) || [];
      e.end = new Date(e.start.getTime() + ((+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0)) * 60000);
    }
    if (!e.end && e.start) e.end = new Date(e.start.getTime() + 3600000);
  }
  return out;
}

const BYDAY = { MO: 0, TU: 1, WE: 2, TH: 3, FR: 4, SA: 5, SU: 6 };
/**
 * Turn parsed events into busy blocks for one typical week starting `weekStart` (a Monday, local).
 * Weekly/daily repeats always count; one-off events count if they fall in that week. All-day events are skipped.
 */
export function busyFromEvents(events, weekStart = mondayOf(new Date())) {
  const ws = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate());
  const we = new Date(ws.getTime() + 7 * 86400000);
  const blocks = [];
  const push = (day, s, e) => {
    const start = Math.max(GRID.start, s); const end = Math.min(GRID.end, e);
    if (end > start) blocks.push({ day, start, end, imported: true });
  };
  for (const ev of events) {
    if (ev.allDay || !ev.start || !ev.end) continue;
    if (ev.end - ev.start > 86400000) continue;
    const s = ev.start.getHours() * 60 + ev.start.getMinutes();
    let e = s + Math.round((ev.end - ev.start) / 60000);
    if (e > 1440) e = 1440;
    const rule = ev.rrule || "";
    const freq = (/FREQ=([A-Z]+)/i.exec(rule) || [])[1]?.toUpperCase();
    const until = (/UNTIL=(\d{8})/i.exec(rule) || [])[1];
    if (until) { const u = new Date(+until.slice(0, 4), +until.slice(4, 6) - 1, +until.slice(6, 8)); if (u < ws) continue; }
    if (freq === "DAILY") { for (let d = 0; d < 7; d++) push(d, s, e); continue; }
    if (freq === "WEEKLY") {
      const by = (/BYDAY=([A-Z,0-9-]+)/i.exec(rule) || [])[1];
      const days = by ? by.split(",").map((x) => BYDAY[x.replace(/[^A-Z]/gi, "").toUpperCase()]).filter((x) => x != null) : [monIndex(ev.start)];
      days.forEach((d) => push(d, s, e));
      continue;
    }
    if (ev.start >= ws && ev.start < we) push(monIndex(ev.start), s, e);
  }
  return mergeBlocks(blocks);
}

export function mondayOf(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - monIndex(x)); return x; }

/** Merge overlapping busy blocks per day. */
export function mergeBlocks(blocks) {
  const out = [];
  for (let d = 0; d < 7; d++) {
    const ds = blocks.filter((b) => b.day === d).sort((a, b) => a.start - b.start);
    for (const b of ds) {
      const last = out[out.length - 1];
      if (last && last.day === d && b.start <= last.end) last.end = Math.max(last.end, b.end);
      else out.push({ ...b });
    }
  }
  return out;
}

/** Toggle one 30-minute slot in the busy list (tap to mark busy, tap again to free it). */
export function toggleSlot(busy, day, t, force) {
  const covered = busy.some((b) => b.day === day && b.start <= t && b.end >= t + GRID.step);
  const want = force ?? !covered;
  if (want === covered) return busy;
  if (want) return mergeBlocks([...busy, { day, start: t, end: t + GRID.step }]);
  const out = [];
  for (const b of busy) {
    if (b.day !== day || b.end <= t || b.start >= t + GRID.step) { out.push(b); continue; }
    if (b.start < t) out.push({ ...b, end: t });
    if (b.end > t + GRID.step) out.push({ ...b, start: t + GRID.step });
  }
  return out;
}

/** Map an activity-finder venue kind ("climbing_gym", "pool", "yoga studio") to one of our interests. */
export function kindForVenue(kind, fallback = null) {
  const k = String(kind || "").toLowerCase();
  if (INTEREST[k]) return k;
  const hit = INTERESTS.find((i) => k.includes(i.id) || k.includes(i.label.toLowerCase()) || k.includes(i.venue));
  if (hit) return hit.id;
  const words = { walk: "walk", boulder: "climbing", swim: "swimming", pool: "swimming", run: "running", track: "running", bike: "cycling", cycl: "cycling",
    trail: "hiking", park: "hiking", hike: "hiking", box: "boxing", martial: "boxing", danc: "dance", studio: "yoga", pilates: "yoga",
    gym: "lifting", fitness: "lifting", weight: "lifting", league: "team", football: "team", soccer: "team", cricket: "team", basketball: "team", court: "team", cook: "cooking", kitchen: "cooking" };
  for (const [w, id] of Object.entries(words)) if (k.includes(w)) return id;
  return fallback;
}

/** Add to Google Calendar link: title and time only. */
export function gcalLink(e, { weeks = 26, from = new Date() } = {}) {
  const d = firstDate(e.day, from);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: titleFor(e),
    dates: `${icsLocal(d, e.start)}/${icsLocal(d, e.end)}`,
    recur: `RRULE:FREQ=WEEKLY;COUNT=${weeks}`,
    details: "From your Relish Future You plan.",
  });
  if (e.location) q.set("location", e.location);
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** The friend nudge. The reader sends it; Relish never sends anything. */
export function friendMessage(e) {
  const what = e.venueName ? `${e.friend || e.label.toLowerCase()} at ${e.venueName}` : (e.friend || e.label.toLowerCase());
  return `Want to try ${what} with me ${DAY_LONG[e.day]} at ${niceTime(e.start)}? Low-key, first one's just to see.`;
}
export function shareLinks(msg) {
  const t = encodeURIComponent(msg);
  return { sms: `sms:?&body=${t}`, whatsapp: `https://wa.me/?text=${t}` };
}
