// The practical layer of the plan builder: how you cook, who you feed, what you need, and how to take
// the plan with you (Notion export, a Claude automation prompt, checklists with store links).
import { heightText, weightText } from "../../ui/units.jsx";
import { useMemo, useState } from "react";
import { annotations, kitchenData, householdData, triageData, foodTable, has } from "../data";
import { Refs, Chip, Fold } from "../ui";
import Info from "../../ui/Info.jsx";
import { CADENCES } from "./engine";
import { ALLERGY_CHIPS } from "./allergy";
import { exportPlan, deletePlan } from "./planStore";
import { householdMultiplier, ayurFlavors } from "./plannerData";
import { checkLine, mergeChecks } from "../../lib/labelCheck.js";

export const COOK_TYPES = [
  { id: "cook-lover", label: "I love to cook", cadence: "twice", timeCost: 0.8, maxActive: null },
  { id: "prepper-weekly", label: "One big prep a week", cadence: "weekly", timeCost: 0.6, maxActive: 45 },
  { id: "prepper-3day", label: "Two smaller preps", cadence: "twice", timeCost: 0.5, maxActive: 40 },
  { id: "commuter", label: "Long commute, little time", cadence: "weekly", timeCost: 0.2, maxActive: 25 },
  { id: "necessity", label: "I cook because I have to", cadence: "weekly", timeCost: 0.9, maxActive: 30 },
];
const FLAVORS = ["spicy", "savory", "tangy", "sweet", "herby", "smoky", "umami", "mild", "creamy", "crunchy"];
const ALLERGENS = ALLERGY_CHIPS; // the same list the hard filter reads (allergy.js)

// Download or delete the plate answers kept on this device. Delete is two taps, and says what it does to an account copy.
function PlanAnswers() {
  const [sure, setSure] = useState(false);
  const download = () => {
    const blob = new Blob([exportPlan()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "relish-plate-answers.json"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="pt-store-row">
      <button type="button" className="chip" onClick={download}>Download my plate answers</button>
      {!sure
        ? <button type="button" className="chip" onClick={() => setSure(true)}>Delete my plate answers</button>
        : <>
            <p className="prose small">This resets your plate answers on this device. If you are signed in, your account copy is replaced at its next sync.</p>
            <button type="button" className="chip" onClick={() => { deletePlan(); setSure(false); }}>Yes, delete them</button>
            <button type="button" className="chip" onClick={() => setSure(false)}>Keep them</button>
          </>}
    </div>
  );
}
const RAILS = [["never", "Rarely"], ["monthly", "About once a month"], ["biweekly", "Every other week"], ["weekly", "Most weeks"]];
const DAYS = ["", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// householdMultiplier and ayurFlavors live in plannerData.js (light, shared with /plate); re-exported for old imports.
export { householdMultiplier, ayurFlavors };

export function KitchenControls({ s, set }) {
  const addMember = () => set({ members: [...(s.members || []), { age: 10, sex: "female" }] });
  const upd = (i, patch) => set({ members: s.members.map((m, k) => (k === i ? { ...m, ...patch } : m)) });
  return (
    <div className="me kc">
      <div className="me-row"><span className="mini-k">How you cook</span><div className="chips">
        {COOK_TYPES.map((c) => <Chip key={c.id} active={s.cookType === c.id} onClick={() => set({ cookType: c.id, cadence: c.cadence, timeCost: c.timeCost, maxActive: c.maxActive })}>{c.label}</Chip>)}
      </div></div>
      <div className="me-row"><span className="mini-k">Prep</span><div className="seg seg-sm">
        {Object.entries(CADENCES).map(([k, c]) => <button key={k} type="button" className={s.cadence === k ? "is-active" : ""} onClick={() => set({ cadence: k })}>{c.label}</button>)}
      </div></div>
      <label className="knob">
        <span className="knob-l">Save time<b>{s.timeCost < 0.35 ? "time matters most" : s.timeCost > 0.65 ? "money matters most" : "balanced"}</b>Save money</span>
        <input type="range" min={0} max={1} step={0.05} value={s.timeCost} onChange={(e) => set({ timeCost: Number(e.target.value) })} aria-label="Time versus money" />
      </label>
      <div className="me-row"><span className="mini-k">Flavours you love</span><div className="chips">
        {FLAVORS.map((f) => <Chip key={f} active={s.flavors.includes(f)} onClick={() => set({ flavors: s.flavors.includes(f) ? s.flavors.filter((x) => x !== f) : [...s.flavors, f] })}>{f}</Chip>)}
      </div></div>
      <div className="me-row"><span className="mini-k">Ayurvedic lean</span>
        <select value={s.dosha || ""} onChange={(e) => set({ dosha: e.target.value })} aria-label="Optional Ayurvedic lean">
          <option value="">None</option><option value="vata">Vata</option><option value="pitta">Pitta</option><option value="kapha">Kapha</option>
        </select>
        <span className="prose small">Optional, and only a flavour preference: doshas are a tradition, not a tested science (see "When to eat").</span>
      </div>
      <div className="me-row"><span className="mini-k">Allergies at the table</span><div className="chips">
        {ALLERGENS.map(([k, l]) => <Chip key={k} active={s.allergies.includes(k)} onClick={() => set({ allergies: s.allergies.includes(k) ? s.allergies.filter((x) => x !== k) : [...s.allergies, k] })}>{l}</Chip>)}
      </div>
        {s.allergies.length > 0 && <p className="prose small">Dishes that contain one of these are left out, and so is any dish with no allergen data on record (check labels). Your answers stay on this device, except that Ask Relish sends your plan, allergies included, with each question you ask it.</p>}
        <PlanAnswers />
      </div>
      <div className="members">
        <span className="mini-k">Also eating</span>
        {(s.members || []).map((m, i) => (
          <span key={i} className="member">
            <input type="number" min={1} max={99} value={m.age} onChange={(e) => upd(i, { age: Number(e.target.value) })} aria-label="Age" />yrs
            <select value={m.sex} onChange={(e) => upd(i, { sex: e.target.value })} aria-label="Sex"><option value="female">F</option><option value="male">M</option></select>
            <button type="button" className="link small" onClick={() => set({ members: s.members.filter((_, k) => k !== i) })} aria-label="Remove">remove</button>
          </span>
        ))}
        <button type="button" className="chip" onClick={addMember}>+ Add someone</button>
      </div>
      <div className="me-row"><span className="mini-k">Things go off the rails</span><div className="chips">
        {RAILS.map(([k, l]) => <Chip key={k} active={s.rails === k} onClick={() => set({ rails: k })}>{l}</Chip>)}
      </div></div>
      <div className="me-row">
        <label className="ctl"><span>Coupon check day</span><select value={s.couponDay} onChange={(e) => set({ couponDay: e.target.value })}>{DAYS.map((d) => <option key={d} value={d}>{d || "Skip coupons"}</option>)}</select></label>
        <label className="ctl"><span>Town or ZIP (for store links)</span><input type="text" value={s.location} onChange={(e) => set({ location: e.target.value })} placeholder="e.g. Somerville, MA" /></label>
        <label className="ctl ctl-check"><input type="checkbox" checked={!!s.movedIn} onChange={(e) => set({ movedIn: e.target.checked })} /> <span>I'm setting up a kitchen from scratch</span></label>
      </div>
    </div>
  );
}

/* ---------------- outputs ---------------- */
const maps = (q, loc) => `https://www.google.com/maps/search/${encodeURIComponent(`${q}${loc ? ` near ${loc}` : " near me"}`)}`;
const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d }) : "—");

function download(name, text, type = "text/csv") {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
}
const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export function plannedEquipment(plan) {
  const need = new Set();
  for (const b of plan.batches) for (const d of b.dishes) for (const e of annotations[d.id]?.equipment || []) need.add(e);
  return need;
}

export function KitchenOutputs({ s, set, plan, t, profile }) {
  const [copied, setCopied] = useState("");
  const need = useMemo(() => plannedEquipment(plan), [plan]);
  const equip = (kitchenData?.equipment || []).filter((e) => need.has(e.id) || ((e.forTypes || []).includes(s.cookType) && e.priority === "essential"));
  const have = s.have || {};
  const toggleHave = (id) => set({ have: { ...have, [id]: !have[id] } });
  const missing = equip.filter((e) => !have[e.id]);
  const oneTime = missing.reduce((a, e) => [a[0] + (e.typicalPrice?.low || 0), a[1] + (e.typicalPrice?.high || 0)], [0, 0]);
  const cuisines = new Set(plan.batches.flatMap((b) => b.dishes.map((d) => (d.cuisine || "").toLowerCase())));
  const pantry = (kitchenData?.pantry || []).filter((p) => s.movedIn || (p.cuisines || []).some((c) => [...cuisines].some((x) => x.includes(c.replace(/-/g, " ").split(" ")[0]))));
  const cook = triageData?.cookTypes?.find((c) => c.id === s.cookType);

  const mealRows = plan.batches.flatMap((b) => b.dishes.map((d) => [b.index + 1, `Week ${b.week}`, b.cookDay, d.slot, d.name, d.cuisine, d.servingsToCook, d.active || d.prepMinutes, d.keeps?.fridgeDays ?? "", d.keeps?.freezes ? "yes" : "no", (d.ingredients || []).map((i) => `${i.as || foodTable[i.food]?.name} ${Math.round(i.grams)} g`).join("; "), checkLine(d.check)]));
  const mealsCSV = [["Batch", "Week", "Cook day", "Slot", "Dish", "Cuisine", "Servings to cook", "Hands-on minutes", "Fridge days", "Freezes", "Ingredients per serving", "Label check"], ...mealRows].map((r) => r.map(csvCell).join(",")).join("\n");
  const shopCSV = [["Batch", "Item", "Grams"], ...plan.batches.flatMap((b) => b.shop.map((x) => [b.index + 1, x.as || foodTable[x.food]?.name, Math.round(x.grams)])), ...plan.batches.map((b) => [b.index + 1, checkLine(mergeChecks([...b.dishes, ...b.addons])), ""]).filter((r) => r[1])].map((r) => r.map(csvCell).join(",")).join("\n");
  const mealsMD = plan.batches.map((b) => `### Batch ${b.index + 1} · Week ${b.week} · cook ${b.cookDay} · covers ${b.days} days\n` + b.dishes.map((d) => `- [ ] **${d.name}** (${d.slot}, ${d.cuisine}) · cook ${d.servingsToCook} servings · keeps ${d.keeps?.fridgeDays ?? "?"} days${d.keeps?.freezes ? ", freezes" : ""}${d.check?.length ? `\n  - ${checkLine(d.check)}` : ""}`).join("\n") + (b.addons.length ? `\nAdd each day: ${b.addons.map((a) => a.name).join(" and ")}. ${checkLine(mergeChecks(b.addons))}` : "")).join("\n\n");

  const railsText = { never: "rarely", monthly: "about once a month", biweekly: "about every other week", weekly: "most weeks" }[s.rails] || "sometimes";
  const prompt = `You are my weekly meal-prep assistant. Set up a recurring task that emails me the day before each prep. Use my email and calendar connectors if they are available; if one is missing, tell me what to connect.

ABOUT ME
- ${profile.sex === "male" ? "Man" : "Woman"}, ${profile.age}, ${weightText(profile.weightKg)}, ${heightText(profile.heightCm)}. Goal: ${{ maintain: "hold steady", lean: "lean out slowly", gain: "build strength and muscle" }[profile.goal]}.
- Activities: ${profile.prototypes.map((p) => `${p.id} ${p.sessions}×/week, ${p.minutes} min, ${p.intensity}`).join("; ") || "none set"}.
- Eats: ${profile.pattern}. Leave out: ${[...(profile.excludes || []), ...s.allergies].join(", ") || "nothing"}. ALLERGIES ARE STRICT: never suggest a dish or swap containing ${s.allergies.join(", ") || "(none listed)"}; check labels for hidden sources.
- Flavours I love: ${[...s.flavors, ...ayurFlavors(s.dosha)].join(", ") || "anything"}. How I cook: ${COOK_TYPES.find((c) => c.id === s.cookType)?.label}.
- Household: me${(s.members || []).map((m) => `, a ${m.age}-year-old`).join("")}. Scale portions by about ${fmt(profile.people || 1, 1)}× a single adult serving.

DAILY TARGETS (from the Relish Nutrient Atlas; never count calories with me, use them only to size portions)
- Protein about ${Math.round(t.protein)} g, fibre ${Math.round(t.fiber)} g, water ${t.water.toFixed(1)} L. Cover iron, calcium, B12, folate, vitamin D (sun or fortified), omega-3 across the week.

SCHEDULE
- Prep cadence: ${CADENCES[s.cadence]?.label}. Cook days: ${CADENCES[s.cadence]?.cookDays.join(" and ")}. Send my email the evening before each cook day with: the dishes, the shopping list (grouped by store section), hands-on time, what to freeze, and what to thaw.
${s.couponDay ? `- Every ${s.couponDay}, check the weekly ads and digital coupons at my usual stores${s.location ? ` near ${s.location}` : ""} and prefer dishes that use what is on sale that week.` : "- Skip coupon checks."}

MY MONTH (start here; you may rotate within the same rules)
${mealsMD}

WHEN THINGS GO OFF THE RAILS (expect it ${railsText})
- If I tell you I missed a prep, move it to the next free evening, shrink it to the one or two dishes that keep longest, and fall back to the quickest dish on the list.
- Keep a running inventory of what is in my fridge and freezer (what I cooked, the date, and what I report eating). Use it first before asking me to buy more, and remind me of anything past its fridge life (cooked food 3–4 days; cooked rice 1 day).
- Never guilt me about a missed week. Just pick up from where we are.

ONE-TIME SETUP
- Equipment I still need: ${missing.map((e) => e.name).join(", ") || "nothing"}.
${s.movedIn ? `- I'm setting up from scratch: include a one-trip pantry list (spices, oils, staples) and which kind of store is cheapest for each${s.location ? ` near ${s.location}` : ""}.` : ""}

Ask me once to confirm all of this, then set it up.`;

  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(""), 2000); } catch { setCopied("error"); }
  };

  return (
    <div className="kout">
      {cook && (
        <p className="q-do"><span>{cook.name}</span>{cook.strategy} {has(cook.pitfalls) && <em> Watch for: {cook.pitfalls}</em>} <Refs ids={cook.refs} inline /></p>
      )}
      <div className="kout-grid">
        <div>
          <h4 className="col-h">Kitchen checklist for this month</h4>
          {!equip.length && <p className="prose small">The equipment list is being researched.</p>}
          <ul className="checklist">
            {equip.map((e) => (
              <li key={e.id} className={have[e.id] ? "is-have" : ""}>
                <label><input type="checkbox" checked={!!have[e.id]} onChange={() => toggleHave(e.id)} /> <b>{e.name}</b></label>
                {has(e.why) && <span className="prose small">{e.why}</span>}
                {!have[e.id] && (
                  <span className="buy">
                    {e.typicalPrice?.low ? <em>${e.typicalPrice.low}–{e.typicalPrice.high} (as of {e.typicalPrice.asOf})</em> : null}
                    {(e.buy || []).map((b) => <a key={b.store} href={b.url} target="_blank" rel="noreferrer">{b.store}</a>)}
                  </span>
                )}
              </li>
            ))}
          </ul>
          {missing.length > 0 && <p className="prose small">Still to get: {missing.length} items, roughly ${fmt(oneTime[0])}–{fmt(oneTime[1])} one time. Links are plain store searches, not endorsements.</p>}
        </div>
        <div>
          <h4 className="col-h">{s.movedIn ? "Starter pantry: one shopping trip" : "Pantry for this month's cuisines"}</h4>
          {!pantry.length && <p className="prose small">The pantry list is being researched.</p>}
          <ul className="checklist">
            {pantry.map((p) => (
              <li key={p.id} className={have[`p:${p.id}`] ? "is-have" : ""}>
                <label><input type="checkbox" checked={!!have[`p:${p.id}`]} onChange={() => toggleHave(`p:${p.id}`)} /> <b>{p.name}</b></label>
                {has(p.why) && <span className="prose small">{p.why}</span>}
                {!have[`p:${p.id}`] && has(p.where) && <span className="buy">{p.where.map((w) => <a key={w} href={maps(w.replace(/-/g, " "), s.location)} target="_blank" rel="noreferrer">{w.replace(/-/g, " ")}</a>)}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="subplate">
        <h3 className="subplate-h">Take it with you</h3>
        <div className="exports">
          <button type="button" className="btn-line" onClick={() => download("relish-month-meals.csv", mealsCSV)}>Meals for Notion (CSV)</button>
          <button type="button" className="btn-line" onClick={() => download("relish-shopping.csv", shopCSV)}>Shopping lists (CSV)</button>
          <button type="button" className="btn-line" onClick={() => copy(mealsMD, "md")}>{copied === "md" ? "Copied" : "Copy as a Notion page"}</button>
        </div>
        <Info about="importing into Notion">In Notion, import the CSV as a database (Import → CSV), or paste the copied text into any page to get checkboxes.</Info>
        <h4 className="col-h">Your automation prompt</h4>
        <p className="prose small">Paste this into Claude (any Claude that can use your email and calendar and run scheduled tasks). It carries your preferences, your month, your allergies and what to do when a week falls apart.</p>
        <textarea className="prompt" readOnly value={prompt} rows={14} onFocus={(e) => e.target.select()} />
        <button type="button" className="btn-line" onClick={() => copy(prompt, "prompt")}>{copied === "prompt" ? "Copied" : "Copy the prompt"}</button>
      </div>
    </div>
  );
}
