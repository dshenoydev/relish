// "Show me" (Amit, 26 Dec 2026): one large button, a few picture taps (each skippable, about 30 seconds), then a month of
// meals fills in, saved to the monthly calendar on this device at once. Re-roll one meal, a day, a week, only drinks or only
// snacks; Keep locks a meal; Edit opens it on the plate; Undo always. Changing a drink or snack answer reshuffles only
// those slots and says what changed. Answers stay on the device (export and delete in "Your answers").
import { useEffect, useMemo, useRef, useState } from "react";
import { food, totals, shoppingList } from "../build/lib.js";
import { DISHES, dishById, SLOT_NAME } from "./dishes.js";
import { ALLERGENS, PATTERNS, itemsOf, barred, DV, MACROS, checksOf } from "./rules.js";
import { checkLine } from "../../lib/labelCheck.js";
import { generateMonth, reroll, reshuffle, auditMonth, toIcs, dayName, dateOf, iso, SLOTS, monthItems } from "./engine.js";
import { loadPrefs, savePrefs, hasPrefs, clearAll } from "./store.js";
import { picOf } from "./RollingPlate.jsx";
import COOKERS from "./cookers.json";
import "./showme.css";
import Info from "../../ui/Info.jsx";

const MONTH_KEY = "relish-month-v1";
const CUISINES = [["indian", "Indian", "🍛"], ["east-asian", "East Asian", "🥢"], ["mexican", "Mexican", "🌮"], ["mediterranean", "Mediterranean", "🫒"], ["middle-eastern", "Middle Eastern", "🧆"],
  ["western", "Western", "🥪"], ["italian", "Italian", "🍝"], ["southeast-asian", "Southeast Asian", "🥥"], ["latin", "Latin American", "🌽"]];
const FLAVOURS = [["savoury", "Savoury"], ["sweet", "Sweet"], ["tangy", "Tangy"], ["umami", "Umami"], ["warm-spice", "Warm spices"], ["fresh", "Fresh"]];
const HEAT = ["Mild only", "A little heat", "Medium", "Bring it"];
const GEAR = [["stove", "Stove"], ["oven", "Oven"], ["none", "No-cook"], ["ip", "Pressure cooker or Instant Pot"]];
const DRINK_KINDS = [["hot", "Tea or coffee"], ["creamy", "Smoothies and lassi"], ["fresh", "Juice and water"]];
const SNACK_KINDS = [["fruit", "Fruit"], ["nutty", "Nuts and seeds"], ["savoury", "Savoury"]];
const loadMonth = () => { try { const m = JSON.parse(localStorage.getItem(MONTH_KEY) || "null"); return m && m.v === 1 ? m : null; } catch { return null; } };
const saveMonth = (m) => { try { localStorage.setItem(MONTH_KEY, JSON.stringify(m)); } catch { /* private mode */ } };

const Chip = ({ on, onClick, children, big }) => (<button type="button" className={"sm-chip" + (on ? " is-on" : "") + (big ? " is-big" : "")} aria-pressed={!!on} onClick={onClick}>{children}</button>);
const toggle = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export function DishTile({ id, size = 56, alt = true }) {
  const d = dishById[id]; if (!d) return null;
  const p = picOf(id);
  if (p) return <img className="sm-tile" style={{ "--s": size + "px" }} src={p.src} alt={alt ? d.name : ""} loading="lazy" width={size} height={size} />;
  return <span className="sm-tile sm-emoji" style={{ "--s": size + "px" }} role="img" aria-label={d.name + " (no picture yet)"}>{d.ing.slice(0, 3).map(([k]) => food(k)?.e || "").join("")}</span>;
}
const tOf = (cell) => totals((cell.items || itemsOf(dishById[cell.dish])).map((i) => ({ ...i, unit: i.unit || "g" })));

/** Every label to check across a month's meals, each said once. */
const monthChecks = (m) => [...new Set((m?.days || []).flatMap((d) => Object.values(d.meals).filter(Boolean).flatMap((c) => checksOf(dishById[c.dish], c.items, c.name))))];

function Questions({ prefs, setPrefs, onDone, onSkipAll }) {
  const [i, setI] = useState(0);
  const set = (patch) => setPrefs((p) => ({ ...p, ...patch }));
  const [foodText, setFoodText] = useState("");
  const addFood = () => { const t = foodText.trim().toLowerCase(); if (!t) return; const hit = DISHES.flatMap((d) => d.ing.map(([k]) => k)).find((k) => k === t.replace(/\s+/g, "-") || food(k)?.name.toLowerCase().startsWith(t)); if (hit) set({ out: { ...prefs.out, foods: [...new Set([...prefs.out.foods, hit])] } }); setFoodText(""); };
  const steps = [
    { t: "Anything to leave out?", sub: "These never appear. Where only some brands carry one, the dish says to check the label.", body: (<>
      <div className="sm-chips">{ALLERGENS.map(([id, l]) => <Chip key={id} on={prefs.out.allergens.includes(id)} onClick={() => set({ out: { ...prefs.out, allergens: toggle(prefs.out.allergens, id) } })}>{l}</Chip>)}
        <Chip on={prefs.out.noPork} onClick={() => set({ out: { ...prefs.out, noPork: !prefs.out.noPork } })}>Pork</Chip>
        <Chip on={prefs.out.noBeef} onClick={() => set({ out: { ...prefs.out, noBeef: !prefs.out.noBeef } })}>Beef</Chip></div>
      <div className="sm-add"><label>Another food to leave out<input value={foodText} onChange={(e) => setFoodText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addFood()} placeholder="e.g. mushrooms" /></label><button type="button" onClick={addFood}>Add</button></div>
      {prefs.out.foods.length > 0 && <p className="sm-small">Left out: {prefs.out.foods.map((k) => <button key={k} type="button" className="sm-x" onClick={() => set({ out: { ...prefs.out, foods: prefs.out.foods.filter((x) => x !== k) } })}>{food(k)?.name || k} ✕</button>)}</p>}</>) },
    { t: "How do you eat?", body: (<div className="sm-chips">{PATTERNS.map(([id, l]) => <Chip big key={id} on={prefs.pattern === id} onClick={() => set({ pattern: id })}>{l}</Chip>)}</div>) },
    { t: "Which foods did you grow up with, or love?", sub: "Pick several, or let it surprise you. This is about food, nothing else.", body: (<>
      <div className="sm-cuis">{CUISINES.map(([id, l, e]) => <button key={id} type="button" className={"sm-cu" + (prefs.cuisines.includes(id) ? " is-on" : "")} aria-pressed={prefs.cuisines.includes(id)} onClick={() => set({ cuisines: toggle(prefs.cuisines, id) })}><span aria-hidden="true">{e}</span>{l}</button>)}</div>
      <Chip on={prefs.surprise} onClick={() => set({ surprise: !prefs.surprise })}>Surprise me with others too</Chip></>) },
    { t: "Flavours and heat", body: (<><div className="sm-chips">{FLAVOURS.map(([id, l]) => <Chip key={id} on={prefs.flavours.includes(id)} onClick={() => set({ flavours: toggle(prefs.flavours, id) })}>{l}</Chip>)}</div>
      <label className="sm-range">Heat: <b>{HEAT[prefs.maxHeat]}</b><input type="range" min="0" max="3" value={prefs.maxHeat} onChange={(e) => set({ maxHeat: +e.target.value })} /></label></>) },
    { t: "Time and kitchen", body: (<>
      <p className="sm-lab">Most time for a meal</p><div className="sm-chips">{[[20, "20 min"], [30, "30 min"], [45, "45 min"], [90, "As long as it takes"]].map(([m, l]) => <Chip key={m} on={prefs.minutes === m} onClick={() => set({ minutes: m })}>{l}</Chip>)}</div>
      <p className="sm-lab">What you cook with</p><div className="sm-chips">{GEAR.map(([id, l]) => <Chip key={id} on={prefs.gear.includes(id)} onClick={() => set({ gear: toggle(prefs.gear, id) })}>{l}</Chip>)}</div>
      {prefs.gear.includes("ip") && (<label className="sm-sel">Which kind of pressure cooker?<select value={prefs.cooker || ""} onChange={(e) => set({ cooker: e.target.value })}>
        <option value="">Choose one</option>{COOKERS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>)}</>) },
    { t: "Who is eating, and do you cook once?", body: (<>
      <p className="sm-lab">How many people</p><div className="sm-chips">{[1, 2, 3, 4, 5, 6].map((n) => <Chip key={n} on={prefs.people === n} onClick={() => set({ people: n })}>{n}</Chip>)}</div>
      <p className="sm-lab">Cook once, eat again</p><div className="sm-chips">{[[1, "Cook fresh each time"], [2, "Cook once, eat twice"], [3, "Cook once, eat for 3 days"]].map(([n, l]) => <Chip key={n} on={prefs.batch === n} onClick={() => set({ batch: n })}>{l}</Chip>)}</div></>) },
    { t: "Which meals, snacks and drinks?", body: (<>
      <div className="sm-chips">{[["b", "Breakfast"], ["l", "Lunch"], ["d", "Dinner"]].map(([id, l]) => <Chip key={id} on={prefs.meals.includes(id)} onClick={() => set({ meals: toggle(prefs.meals, id) })}>{l}</Chip>)}
        <Chip on={prefs.snacks} onClick={() => set({ snacks: !prefs.snacks })}>Snacks</Chip><Chip on={prefs.drinks} onClick={() => set({ drinks: !prefs.drinks })}>Drinks</Chip></div>
      {prefs.snacks && <><p className="sm-lab">Snacks you like</p><div className="sm-chips">{SNACK_KINDS.map(([id, l]) => <Chip key={id} on={prefs.snackKinds.includes(id)} onClick={() => set({ snackKinds: toggle(prefs.snackKinds, id) })}>{l}</Chip>)}</div></>}
      {prefs.drinks && <><p className="sm-lab">Drinks you like</p><div className="sm-chips">{DRINK_KINDS.map(([id, l]) => <Chip key={id} on={prefs.drinkKinds.includes(id)} onClick={() => set({ drinkKinds: toggle(prefs.drinkKinds, id) })}>{l}</Chip>)}</div></>}</>) },
  ];
  const s = steps[i], last = i === steps.length - 1;
  return (
    <div className="sm-q" role="group" aria-label={`Question ${i + 1} of ${steps.length}`}>
      <p className="sm-step">{i + 1} of {steps.length}</p>
      <h3>{s.t}</h3>{s.sub && <p className="sm-small">{s.sub}</p>}
      {s.body}
      <div className="sm-nav">
        {i > 0 && <button type="button" className="sm-ghost" onClick={() => setI(i - 1)}>Back</button>}
        <button type="button" className="sm-ghost" onClick={() => (last ? onDone() : setI(i + 1))}>Skip</button>
        <button type="button" className="sm-go" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? "Fill my month" : "Next"}</button>
        <button type="button" className="sm-link" onClick={onSkipAll}>Skip everything, just show me</button>
      </div>
    </div>
  );
}

function MealCard({ cell, dayIdx, slot, date, act, kept }) {
  const d = dishById[cell.dish]; const t = tOf(cell); const check = checksOf(d, cell.items, cell.name);
  return (
    <div className={"sm-meal" + (cell.state !== "auto" ? " is-" + cell.state : "")}>
      <DishTile id={cell.dish} size={72} />
      <div className="sm-meal-body">
        <p className="sm-meal-slot">{dayName(date)} · {SLOT_NAME[slot]}{cell.cook === "leftover" ? " · leftover" : cell.cook === "cook" ? " · cook once" : ""}{cell.state === "kept" ? " · kept" : cell.state === "edited" ? " · edited" : ""}</p>
        <p className="sm-meal-name">{cell.name || d.name}</p>
        <p className="sm-meal-why">{cell.reason}</p>
        {check.length > 0 && <p className="sm-small">{checkLine(check)}</p>}
        <p className="sm-meal-n">{MACROS.map(([k, l]) => `${Math.round(t[k])} g ${l.toLowerCase()}`).join(" · ")}</p>
        <div className="sm-meal-act">
          <button type="button" onClick={() => act("reroll", dayIdx, slot)} disabled={cell.state !== "auto"} aria-label={`Re-roll ${SLOT_NAME[slot]} on ${dayName(date)}`}>Re-roll</button>
          <button type="button" aria-pressed={cell.state === "kept"} onClick={() => act("keep", dayIdx, slot)}>{cell.state === "kept" ? "Unkeep" : "Keep"}</button>
          <button type="button" onClick={() => act("edit", dayIdx, slot)}>Edit</button>
        </div>
      </div>
    </div>
  );
}

export default function ShowMe({ plate, setPlate, editing, setEditing, saveRef }) {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState(() => (loadMonth() ? "month" : "ask"));   // ask | month
  const [prefs, setPrefs] = useState(loadPrefs);
  const [month, setMonthState] = useState(loadMonth);
  const [hist, setHist] = useState([]);
  const [msg, setMsg] = useState("");
  const [sel, setSel] = useState(null);   // { i, slot }
  const [showAns, setShowAns] = useState(false);
  const prevPrefs = useRef(prefs);
  useEffect(() => { const f = () => { setOpen(true); setTimeout(() => root.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); }; window.addEventListener("relish-showme", f); return () => window.removeEventListener("relish-showme", f); }, []);
  const root = useRef(null);
  const setMonth = (m, say) => { setHist((h) => [...h.slice(-19), month]); setMonthState(m); saveMonth(m); if (say) setMsg(say); };

  const fill = (p = prefs) => {
    const m = generateMonth(p, { seed: Math.floor(Math.random() * 1e9), start: new Date(), n: 28 });
    if (auditMonth(m, p).length) { setMsg("Something did not pass the left-out check, so nothing was shown."); return; }
    savePrefs(p); prevPrefs.current = p; setMonthState(m); saveMonth(m); setHist([]); setPhase("month"); setSel(null);
    setMsg(`Your month is saved on this device. ${countMeals(m)} meals.`);
  };
  const countMeals = (m) => m.days.reduce((a, d) => a + Object.values(d.meals).filter(Boolean).length, 0);
  const act = (what, i, slot) => {
    if (what === "reroll") { const m = reroll(month, prefs, { day: i, slot }); setMonth(m, `Re-rolled ${dayName(month.days[i].date)} ${SLOT_NAME[slot].toLowerCase()}.`); }
    if (what === "keep") { const m = structuredClone(month); const c = m.days[i].meals[slot]; c.state = c.state === "kept" ? "auto" : "kept"; setMonth(m, c.state === "kept" ? "Kept. Re-rolls and new settings will leave it alone." : "Unkept."); }
    if (what === "edit") {
      const c = month.days[i].meals[slot]; const items = (c.items || itemsOf(dishById[c.dish])).map((it, n) => ({ ...it, id: "e" + n + it.k, x: 0.5, y: 0.5 }));
      import("../build/lib.js").then((L) => { const placed = []; for (const it of items) placed.push({ ...it, ...L.spotFor(placed, food(it.k)) }); setPlate((p) => ({ ...p, name: c.name || dishById[c.dish].name, items: placed })); setEditing({ i, slot, date: month.days[i].date }); document.getElementById("rp-edit")?.scrollIntoView({ behavior: "smooth" }); });
    }
  };
  const rerollScope = (scope, say) => setMonth(reroll(month, prefs, scope), say);
  const undo = () => { const h = hist[hist.length - 1]; if (!h) return; setMonthState(h); saveMonth(h); setHist(hist.slice(0, -1)); setMsg("Undone."); };

  // saving an edited meal back to its day
  useEffect(() => { /* the parent calls saveEdit through the ref below */ }, []);
  if (saveRef) saveRef.current = () => {
    if (!editing || !month) return "";
    const bad = plate.items.map((it) => barred({ ing: [[it.k, 1]] }, prefs.out)).find(Boolean);
    if (bad) return `That plate has a food you left out (${bad}). Swap it first.`;
    const m = structuredClone(month); const c = m.days[editing.i].meals[editing.slot];
    c.items = plate.items.map(({ k, q, unit }) => ({ k, q, unit })); c.name = plate.name || c.name; c.state = "edited"; c.reason = "Edited by you. Its numbers, recipe and shopping list follow the foods you chose.";
    setMonth(m, "Saved to your month."); setEditing(null); return "";
  };

  const changeAnswers = (next) => {
    // a setting changed: reshuffle only what it affects, then say what changed
    const a = prevPrefs.current, kind = JSON.stringify([next.drinks, next.drinkKinds]) !== JSON.stringify([a.drinks, a.drinkKinds]) && JSON.stringify({ ...next, drinks: 0, drinkKinds: 0 }) === JSON.stringify({ ...a, drinks: 0, drinkKinds: 0 }) ? "k"
      : JSON.stringify([next.snacks, next.snackKinds]) !== JSON.stringify([a.snacks, a.snackKinds]) && JSON.stringify({ ...next, snacks: 0, snackKinds: 0 }) === JSON.stringify({ ...a, snacks: 0, snackKinds: 0 }) ? "s" : "all";
    const onlyPeople = next.people !== a.people && JSON.stringify({ ...next, people: 0 }) === JSON.stringify({ ...a, people: 0 });
    if (onlyPeople) { // portions only: the picks stay, the shopping list scales
      savePrefs(next); prevPrefs.current = next; setMonth({ ...month, people: next.people },
        `Portions now for ${next.people} ${next.people === 1 ? "person" : "people"}. Your meals stay the same; the shopping list has scaled.`); return;
    }
    savePrefs(next); const r = reshuffle(month, next, kind); prevPrefs.current = next; setMonth(r.month,
      `${kind === "k" ? "Drinks" : kind === "s" ? "Snacks" : "Your answers"} changed: ${r.changed} slot${r.changed === 1 ? "" : "s"} re-picked${r.dropped ? `, ${r.dropped} removed` : ""}. Meals you kept or edited were left alone.`);
  };
  const exportData = () => { const blob = new Blob([JSON.stringify({ prefs, month, labelCheck: checkLine(monthChecks(month)) }, null, 1)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "relish-meals.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
  const download = () => { const blob = new Blob([toIcs(month)], { type: "text/calendar" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "relish-meals.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); setMsg("Calendar file saved. Open it to add the month to Apple, Outlook or Google Calendar."); };
  const wipe = () => { clearAll(); setMonthState(null); setHist([]); setPrefs(loadPrefs()); setPhase("ask"); setMsg("Your answers and month were deleted from this device."); };

  const weeks = month ? Array.from({ length: Math.ceil(month.days.length / 7) }, (_, w) => month.days.slice(w * 7, w * 7 + 7).map((d, k) => ({ ...d, i: w * 7 + k }))) : [];
  const selCell = sel && month?.days[sel.i]?.meals[sel.slot];
  return (
    <section ref={root} className="sm" aria-label="Show me: a month of meals">
      {!open ? (
        <button type="button" className="sm-big" onClick={() => { setOpen(true); setTimeout(() => root.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }}>
          <span className="sm-big-t">Show me</span><span className="sm-big-s">{month ? "Open my month of meals" : "A month of meals for you, in 30 seconds"}</span>
        </button>
      ) : (
        <div className="sm-panel">
          <div className="sm-top"><h2>{phase === "ask" ? "Show me" : "Your month"}</h2><button type="button" className="sm-ghost" onClick={() => setOpen(false)}>Close</button></div>
          {phase === "ask" && <Questions prefs={prefs} setPrefs={setPrefs} onDone={() => fill()} onSkipAll={() => fill({ ...prefs })} />}
          {phase === "month" && month && (
            <>
              <div className="sm-bar" role="toolbar" aria-label="Month actions">
                <button type="button" onClick={undo} disabled={!hist.length}>Undo</button>
                <button type="button" onClick={() => rerollScope({ week: 0 }, "Re-rolled week 1 (kept meals stayed).")}>Re-roll week 1</button>
                {prefs.drinks && <button type="button" onClick={() => rerollScope({ kind: "k" }, "Re-rolled every drink.")}>Only drinks</button>}
                {prefs.snacks && <button type="button" onClick={() => rerollScope({ kind: "s" }, "Re-rolled every snack.")}>Only snacks</button>}
                <button type="button" onClick={download}>Calendar file (.ics)</button>
                <button type="button" onClick={() => setShowAns((v) => !v)} aria-expanded={showAns}>Change answers</button>
              </div>
              {msg && <p className="sm-msg" role="status">{msg}</p>}
              {showAns && <Answers prefs={prefs} onApply={(p) => { setPrefs(p); changeAnswers(p); }} exportData={exportData} wipe={wipe} />}
              {weeks.map((wk, w) => (
                <details key={w} className="sm-week" open={w === 0}>
                  <summary>Week {w + 1} <small>{dayName(wk[0].date)} {wk[0].date.slice(5)} to {wk[wk.length - 1].date.slice(5)}</small></summary>
                  <div className="sm-days">
                    {wk.map((d) => (
                      <div key={d.date} className="sm-day">
                        <p className="sm-date"><b>{dayName(d.date).slice(0, 3)}</b> {d.date.slice(8)}</p>
                        <div className="sm-row">{SLOTS.filter((s) => d.meals[s]).map((s) => { const c = d.meals[s]; const on = sel && sel.i === d.i && sel.slot === s;
                          return (<button key={s} type="button" className={"sm-slot" + (on ? " is-sel" : "") + (c.state !== "auto" ? " is-" + c.state : "")} aria-pressed={on} onClick={() => setSel(on ? null : { i: d.i, slot: s })} aria-label={`${dayName(d.date)} ${SLOT_NAME[s]}: ${dishById[c.dish].name}`}>
                            <DishTile id={c.dish} size={52} alt={false} /><span className="sm-letter">{s.toUpperCase()}</span></button>); })}
                          <button type="button" className="sm-dayre" onClick={() => rerollScope({ day: d.i }, `Re-rolled ${dayName(d.date)}.`)} aria-label={`Re-roll all of ${dayName(d.date)}`}>⟳</button></div>
                        {sel && sel.i === d.i && selCell && <MealCard cell={selCell} dayIdx={d.i} slot={sel.slot} date={d.date} act={act} />}
                      </div>))}
                  </div>
                </details>))}
              {month && <details className="sm-shop"><summary>Shopping list for the month, for {month.people || 1} {(month.people || 1) === 1 ? "person" : "people"}</summary>
                {monthChecks(month).length > 0 && <p className="sm-small">{checkLine(monthChecks(month))}</p>}
                {shoppingList(monthItems(month), month.people || 1).map((grp) => (<div key={grp.aisle}><p className="sm-lab">{grp.title}</p><ul>{grp.lines.map((l) => <li key={l.key}>{l.name}: {l.label}</li>)}</ul></div>))}
              </details>}
              <p className="sm-small">Each meal's numbers are estimates from public food tables (USDA). Pictures are AI-made from the ingredient lists; a dish with no picture yet shows its foods. This is a menu to cook from, not a prescription.</p>
            </>)}
        </div>)}
    </section>
  );
}

function Answers({ prefs, onApply, exportData, wipe }) {
  const [p, setP] = useState(prefs);
  const set = (patch) => setP((x) => ({ ...x, ...patch }));
  return (
    <div className="sm-ans">
      <p className="sm-lab">Drinks</p><div className="sm-chips"><Chip on={p.drinks} onClick={() => set({ drinks: !p.drinks })}>Include drinks</Chip>{DRINK_KINDS.map(([id, l]) => <Chip key={id} on={p.drinkKinds.includes(id)} onClick={() => set({ drinkKinds: toggle(p.drinkKinds, id) })}>{l}</Chip>)}</div>
      <p className="sm-lab">Snacks</p><div className="sm-chips"><Chip on={p.snacks} onClick={() => set({ snacks: !p.snacks })}>Include snacks</Chip>{SNACK_KINDS.map(([id, l]) => <Chip key={id} on={p.snackKinds.includes(id)} onClick={() => set({ snackKinds: toggle(p.snackKinds, id) })}>{l}</Chip>)}</div>
      <p className="sm-lab">Eating pattern</p><div className="sm-chips">{PATTERNS.map(([id, l]) => <Chip key={id} on={p.pattern === id} onClick={() => set({ pattern: id })}>{l}</Chip>)}</div>
      <p className="sm-lab">Leave out</p><div className="sm-chips">{ALLERGENS.map(([id, l]) => <Chip key={id} on={p.out.allergens.includes(id)} onClick={() => set({ out: { ...p.out, allergens: toggle(p.out.allergens, id) } })}>{l}</Chip>)}</div>
      <p className="sm-lab">Cook once, eat again</p><div className="sm-chips">{[1, 2, 3].map((n) => <Chip key={n} on={p.batch === n} onClick={() => set({ batch: n })}>{n === 1 ? "Fresh each time" : `Cook once, ${n} meals`}</Chip>)}</div>
      <div className="sm-nav"><button type="button" className="sm-go" onClick={() => onApply(p)}>Apply</button><button type="button" className="sm-ghost" onClick={exportData}>Export my answers</button><button type="button" className="sm-ghost" onClick={wipe}>Delete my answers and month</button></div>
      <div className="sm-small"><Info about="what happens to your answers">Everything here stays on this device. Nothing is sent anywhere.</Info></div>
    </div>
  );
}
