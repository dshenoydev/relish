// "Choose for me" (Amit, 29 Dec 2026): beside designing a month by hand, a short set of picks (money, taste, where you shop,
// what you cook with) and Relish lays out a month as a slideshow of real dishes with pictures and recipes. It leans toward
// South Asian home cooking (pressure cooker, cheap staples) by default; other cuisines are there for enjoyment and to fill
// what a dal-and-rice week tends to run short of. Every answer can be changed at any time and stays on this device.
// Each pick shows a one-line reason that opens to more: what is cooked together, and how the month covers the nutrients.
// Never here: calorie or weight targets, day/week/month energy totals, "good" or "bad" foods.
import { useMemo, useState } from "react";
import { totals, recipe, food } from "../build/lib.js";
import { dishById, SLOT_NAME } from "./dishes.js";
import { DV, itemsOf, ALLERGENS, barred, checksOf } from "./rules.js";
import { checkLine } from "../../lib/labelCheck.js";
import { generateMonth, auditMonth } from "./engine.js";
import { loadPrefs, savePrefs } from "./store.js";
import { coverage, prepGroups, prepLine, COVER_KEYS } from "./coverage.js";
import { dishBand, BAND_NAME, needsOf } from "./costs.js";
import { DishTile } from "./ShowMe.jsx";
import COOKERS from "./cookers.json";
import GAPS from "./gaps.json";
import "./showme.css";
import "./choose.css";
import Info from "../../ui/Info.jsx";

const MONTH_KEY = "relish-month-v1", CHOOSE_KEY = "relish-choose-v1";
const BUDGET = [["lean", "Keep it lean", "Dried beans and lentils, rice, eggs, seasonal vegetables"], ["mid", "Some room", "Add fish, nuts or cheese now and then"], ["any", "No limit", "Whatever suits the month"]];
const LEAN = [["indian", "South Asian home cooking"], ["", "No lean, mix it up"]];
const OPEN = [[0.15, "Mostly home food"], [0.5, "A mix"], [1, "Surprise me"]];
const SHOPS = [["supermarket", "Supermarket"], ["sa", "South Asian grocery"], ["warehouse", "Warehouse club"], ["spec", "Asian or world-foods shop"], ["online", "Online"]];
const GEAR = [["ip", "Pressure cooker or Instant Pot"], ["stove", "Stove"], ["oven", "Oven"], ["none", "No-cook is fine"]];
const HEAT = ["Mild only", "A little heat", "Medium", "Bring it"];
const DEFAULTS = { budget: "lean", lean: "indian", openness: 0.5, shops: ["supermarket", "sa"], gear: ["ip", "stove", "oven", "none"], maxHeat: 2, cooker: "" };
const NUT = Object.fromEntries(Object.entries(DV).map(([k, d]) => [k, d.label]));
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
const toggle = (a, x) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);
const Chip = ({ on, onClick, children }) => (<button type="button" className={"sm-chip" + (on ? " is-on" : "")} aria-pressed={!!on} onClick={onClick}>{children}</button>);

/** A word the reader can tap for a plain explanation, in place. Terms can sit inside cards that sit inside the panel. */
function Term({ t, plain }) {
  const [open, setOpen] = useState(false);
  return (<><button type="button" className="cf-term" aria-expanded={open} onClick={() => setOpen(!open)}>{t}</button>{open && <span className="cf-plain" role="note"> {plain} </span>}</>);
}

const TOPICS = [["protein", "Protein, dal and leucine"], ["vitd", "Vitamin D and sunlight"], ["desk", "Desk work, sunlight and cooking time"], ["b12", "Vitamin B12 without meat"], ["iron", "Iron and what blocks it"], ["micros", "Calcium, zinc, omega-3 and the rest"], ["fillers", "Foods and cuisines that fill the gaps"], ["cooking", "What cooking does"], ["cost", "Cost and where to shop"], ["region", "Not one diet: regions and communities"], ["guide", "What official guidelines say"], ["audit", "Checking popular claims"]];
const ALWAYS_TOPICS = ["protein", "audit", "region", "cost", "cooking", "guide", "desk"];
const VERDICT = { supported: "The sources support this", mixed: "The sources are mixed", "not supported": "Not supported by the sources we read" };
function GapCard({ c }) {
  return (
    <details className={"cf-card v-" + String(c.verdict).replace(" ", "-")}>
      <summary><span className="cf-vd">{VERDICT[c.verdict] || c.verdict}</span> <b>{c.title}</b>{c.lead && <span className="cf-vd"> lead only</span>}</summary>
      <p className="cf-tend">{c.tendency}</p>
      <p className="cf-pop"><b>Who was measured:</b> {c.population}{c.number ? <> · <b>{c.number}</b></> : null}</p>
      {c.food_link && <p className="cf-food"><b>In food terms:</b> {c.food_link}</p>}
      {c.caveat && <p className="cf-cav"><b>Keep in mind:</b> {c.caveat}</p>}
      {!!c.terms?.length && <p className="cf-terms">Words: {c.terms.map((t, i) => <span key={t.term}>{i ? ", " : ""}<Term t={t.term} plain={t.plain} /></span>)}</p>}
      <p className="cf-src"><b>Source:</b> {c.source?.url ? <a href={c.source.url} target="_blank" rel="noopener noreferrer">{c.source.cite || c.source.title}</a> : (c.source?.cite || "")} <span className="cf-read">(we read: {String(c.source?.read || "").toLowerCase()})</span>
        {c.source?.quote ? <q className="cf-quote">{c.source.quote}</q> : null}</p>
      {!!c.also?.length && <p className="cf-src">Also: {c.also.map((a, i) => <span key={i}>{i ? "; " : ""}{a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer">{a.cite}</a> : a.cite}</span>)}</p>}
    </details>
  );
}

function Why({ month, prefs }) {
  const cov = useMemo(() => coverage(month), [month]);
  const groups = useMemo(() => prepGroups(month), [month]);
  const thin = COVER_KEYS.filter((k) => cov[k].level === "thin");
  const shown = (GAPS.cards || []).filter((c) => c.always || ALWAYS_TOPICS.includes(c.topic) || (c.nutrients || []).some((n) => thin.includes(n)));
  const topicGroups = TOPICS.map(([id, label]) => [id, label, shown.filter((c) => c.topic === id)]).filter((g) => g[2].length);
  const cards = shown;
  return (
    <div className="cf-why">
      <details open><summary><b>Cooked together</b>: {prepLine(month)}</summary>
        <ul className="cf-list">{groups.map((g) => (g.oven.length || g.pot.length || g.shared.length) ? (
          <li key={g.week}><b>Week {g.week}.</b>{" "}
            {g.pot.length ? `Pressure cooker: ${g.pot.map((id) => dishById[id].name).join(", ")}. ` : ""}
            {g.oven.length ? `Oven in one go: ${g.oven.map((id) => dishById[id].name).join(", ")}. ` : ""}
            {g.shared.map((s) => `Cook ${s.name} once for ${s.dishes.length} dishes. `).join("")}</li>) : null)}</ul></details>
      <details open><summary><b>How the month covers the nutrients</b></summary>
        <p className="sm-small">Counts of plates in your month that are rich in each nutrient (20% or more of the <Term t="Daily Value" plain="the reference amount the US food label uses for one day, a way to read a number, not a goal you are told to hit" /> on one plate). Not intake totals, not targets. “Not known” means our food table has no value, never zero.</p>
        <ul className="cf-cov">{COVER_KEYS.map((k) => { const c = cov[k]; return (
          <li key={k} className={"lv-" + c.level}><span className="cf-n">{NUT[k]}</span>
            <span className="cf-bar" aria-hidden="true"><i style={{ width: Math.min(100, (c.high / Math.max(1, c.plates / 3)) * 100) + "%" }} /></span>
            <span className="cf-c">{c.high} rich plate{c.high === 1 ? "" : "s"} · {c.level === "steady" ? "steady" : c.level === "some" ? "some" : "thin"}{c.unknown ? ` · ${c.unknown} not known` : ""}</span></li>); })}</ul>
        {!!thin.length && <p className="sm-small">Thin this month: {thin.map((k) => NUT[k]).join(", ")}. {prefs.pattern === "vegan" || prefs.pattern === "vegetarian" ? "Your eating pattern limits which dishes can fill these; the cards below say what usually helps." : "The cards below say what usually helps."}</p>}
      </details>
      <details><summary><b>What diets like this tend to run short of</b>, and the evidence ({cards.length})</summary>
        <p className="sm-small">These are tendencies in named groups of people in published studies, not statements about every South Asian person, and not advice for you. Where the sources do not support a popular claim, the card says so. For tests or supplements, talk to a clinician.</p>
        {topicGroups.map(([id, label, cs]) => (<details key={id} className="cf-group"><summary>{label} <span className="cf-ct">{cs.length}</span></summary>{cs.map((c) => <GapCard key={c.id} c={c} />)}</details>))}
        {!topicGroups.length && <p className="sm-small">No sourced cards for this month's thin spots yet.</p>}
      </details>
    </div>
  );
}

function Slide({ id, cell, month, onPrev, onNext, i, n, onSwap }) {
  const d = dishById[id], t = useMemo(() => totals(itemsOf(d)), [d]);
  const rich = COVER_KEYS.filter((k) => t.known[k] !== false && (t[k] || 0) / DV[k].v >= 0.2).slice(0, 4);
  const rec = useMemo(() => recipe(itemsOf(d).map((x) => ({ ...x, unit: "g" })), 1), [d]);
  const n2 = needsOf(d);
  const line = /Brings|Leftover|Cook once|you said/.test(cell.reason || "") ? cell.reason
    : `${rich.length ? `Rich in ${rich.slice(0, 3).map((k) => NUT[k].toLowerCase()).join(", ")}` : "A light plate"}${d.gear === "ip" ? ", cooks in the pressure cooker" : d.gear === "oven" ? ", bakes with other oven dishes" : ""}${d.batch > 1 ? `, keeps ${d.batch} days` : ""}.`;
  return (
    <article className="cf-slide" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`}>
      <DishTile id={id} size={220} />
      <div className="cf-body">
        <p className="sm-meal-slot">{SLOT_NAME[cell.slot]} · {d.min} min{d.gear === "ip" ? " · pressure cooker" : d.gear === "oven" ? " · oven" : ""} · {BAND_NAME[dishBand(d)]}</p>
        <h3 className="cf-name">{d.name}</h3>
        {checksOf(d).length > 0 && <p className="sm-small">{checkLine(checksOf(d))}</p>}
        <details className="cf-reason"><summary>{line}</summary>
          <p className="sm-small">{rich.length ? `Rich in ${rich.map((k) => NUT[k].toLowerCase()).join(", ")} on one plate.` : "A lighter plate on the nutrients we track."} {BAND_NAME[dishBand(d)]} is a rough rank among our dishes, not a price. {n2.sa.length ? `Easiest to find at a South Asian grocery: ${n2.sa.map((k) => (food(k)?.name || k).toLowerCase()).join(", ")}.` : ""}</p>
          {d.batch > 1 && <p className="sm-small">Keeps for {d.batch} days: cook once, eat again.</p>}
        </details>
        <details className="cf-rec"><summary>See the recipe</summary>
          <ul className="cf-list">{rec.ingredients.map((x, k) => <li key={k}>{x.amount} {x.name}</li>)}</ul>
          <ol className="cf-list">{rec.steps.map((x, k) => <li key={k}>{x}</li>)}</ol>
          <p className="sm-small">Amounts are for one plate. Numbers are estimates from USDA tables.</p></details>
        <p className="cf-ai">Picture: made by an AI image tool to show the dish, not a photo of this exact plate.</p>
        <div className="sm-nav">
          <button type="button" className="sm-ghost" onClick={onPrev} aria-label="Previous pick">‹ Back</button>
          <button type="button" className="sm-ghost" onClick={onSwap}>Swap this one</button>
          <button type="button" className="sm-go" onClick={onNext} aria-label="Next pick">Next ›</button>
        </div>
      </div>
    </article>
  );
}

export default function ChooseForMe({ onOpenMonth }) {
  const base = loadPrefs();
  const [ans, setAns] = useState(() => ({ ...DEFAULTS, ...(read(CHOOSE_KEY) || {}) }));
  const [month, setMonth] = useState(() => { const m = read(MONTH_KEY); return m && m.v === 1 && m.chosen ? m : null; });
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(!!month);
  const set = (p) => setAns((a) => ({ ...a, ...p }));
  const prefsOf = (a) => ({ ...base, lean: a.lean || undefined, openness: a.openness, budget: a.budget, shops: a.shops.includes("online") ? [...new Set([...a.shops, "sa", "spec"])] : a.shops, gear: a.gear.length ? a.gear : ["stove", "none"], maxHeat: a.maxHeat, cooker: a.cooker, meals: base.meals?.length ? base.meals : ["b", "l", "d"] });
  const build = (seed = (Date.now() % 100000) + 1) => {
    const p = prefsOf(ans); write(CHOOSE_KEY, ans); savePrefs(p);
    const m = { ...generateMonth(p, { seed }), chosen: true };
    if (auditMonth(m, p).length) return;      // a month with a left-out food in it is never shown
    write(MONTH_KEY, m); setMonth(m); setAt(0); setOpen(true);
  };
  const prefs = useMemo(() => prefsOf(ans), [ans]);   // eslint-disable-line
  const picks = useMemo(() => {
    if (!month) return [];
    const seen = new Set(), out = [];
    month.days.forEach((d, i) => { for (const s of ["d", "l", "b"]) { const c = d.meals[s]; if (c?.dish && c.cook !== "leftover" && !seen.has(c.dish)) { seen.add(c.dish); out.push({ id: c.dish, cell: { ...c, slot: s }, day: i }); } } });
    return out.slice(0, 16);
  }, [month]);
  const swap = () => {
    const p = picks[at]; if (!p || !month) return;
    const m = structuredClone(month); const c = m.days[p.day].meals[p.cell.slot];
    const r = generateMonth(prefs, { seed: (Date.now() % 100000) + 7 }).days[p.day]?.meals[p.cell.slot];
    if (r?.dish && r.dish !== c.dish && !barred(dishById[r.dish], prefs.out)) { m.days[p.day].meals[p.cell.slot] = { ...r, state: "auto" }; if (!auditMonth(m, prefs).length) { write(MONTH_KEY, m); setMonth(m); } }
  };
  const never = [...(base.out.allergens || []).map((a) => (ALLERGENS.find((x) => x[0] === a) || [a, a])[1]), ...(base.out.foods || []), base.out.noPork ? "Pork" : "", base.out.noBeef ? "Beef" : ""].filter(Boolean);

  return (
    <section className="sm cf" aria-labelledby="cf-h">
      <div className="sm-panel">
        <div className="sm-top"><h2 id="cf-h">Choose for me</h2>{month && <button type="button" className="sm-link" onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"}</button>}</div>
        <p className="sm-small">Tell Relish a little, and it lays out a month of dishes you can cook, with pictures and recipes. <Info about="your answers">Change any answer, any time. It stays on this device.</Info></p>
        <p className="cf-never">Never on your plate: {never.length ? never.join(", ") : "nothing set yet"}. <button type="button" className="sm-link" onClick={() => window.dispatchEvent(new Event("relish-showme"))}>Change on the Show me questions</button></p>
        {(!month || open) && (<>
          <p className="sm-lab">Money</p><div className="sm-chips">{BUDGET.map(([id, l]) => <Chip key={id} on={ans.budget === id} onClick={() => set({ budget: id })}>{l}</Chip>)}</div>
          <p className="sm-small">{BUDGET.find((b) => b[0] === ans.budget)?.[2]}. We rank dishes by a rough cost tier, not by prices.</p>
          <p className="sm-lab">Taste</p><div className="sm-chips">{LEAN.map(([id, l]) => <Chip key={l} on={ans.lean === id} onClick={() => set({ lean: id })}>{l}</Chip>)}</div>
          <div className="sm-chips">{OPEN.map(([v, l]) => <Chip key={l} on={ans.openness === v} onClick={() => set({ openness: v })}>{l}</Chip>)}</div>
          <label className="sm-range">Heat: <b>{HEAT[ans.maxHeat]}</b><input type="range" min="0" max="3" value={ans.maxHeat} onChange={(e) => set({ maxHeat: +e.target.value })} /></label>
          <p className="sm-lab">Where you shop</p><div className="sm-chips">{SHOPS.map(([id, l]) => <Chip key={id} on={ans.shops.includes(id)} onClick={() => set({ shops: toggle(ans.shops, id) })}>{l}</Chip>)}</div>
          <p className="sm-lab">What you cook with</p><div className="sm-chips">{GEAR.map(([id, l]) => <Chip key={id} on={ans.gear.includes(id)} onClick={() => set({ gear: toggle(ans.gear, id) })}>{l}</Chip>)}</div>
          {ans.gear.includes("ip") && (<label className="sm-sel">Which kind of pressure cooker? (Not sure is fine.)<select value={ans.cooker} onChange={(e) => set({ cooker: e.target.value })}><option value="">Not sure</option>{COOKERS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>)}
          <div className="sm-nav"><button type="button" className="sm-go" onClick={() => build()}>{month ? "Lay out my month again" : "Choose my month"}</button></div>
        </>)}
        {month && open && picks.length > 0 && (<>
          <div className="cf-show" role="group" aria-roledescription="carousel" aria-label="Dishes picked for your month">
            <Slide key={picks[at].id} id={picks[at].id} cell={picks[at].cell} month={month} i={at} n={picks.length}
              onPrev={() => setAt((at + picks.length - 1) % picks.length)} onNext={() => setAt((at + 1) % picks.length)} onSwap={swap} />
            <p className="cf-dots" aria-hidden="true">{picks.map((p, k) => <i key={p.id} className={k === at ? "on" : ""} />)}</p>
          </div>
          <Why month={month} prefs={prefs} />
          <div className="sm-nav"><button type="button" className="sm-go" onClick={() => onOpenMonth?.()}>Open my month calendar</button>
            <span className="sm-small">Saved on this device at once. Re-roll, keep or edit any meal there.</span></div>
        </>)}
      </div>
    </section>
  );
}
