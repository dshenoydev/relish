// "Plan 4 weeks" on /plate/build (docs/plate-builder.md). Build a prep day as breakfast, lunch and dinner plates side
// by side (plus optional snacks, drinks, dessert), finish it and it folds into a turntable you can spin and open again;
// lay the prep days over 4 weeks in batches ("cook once, eat for 3 days") with eating-out days, and get each batch's
// recipes and shopping list. A plan of what to cook, never a log of what was eaten: each plate may show its own
// estimate, but energy is never summed into a day, week or month (CLAUDE.md "no calorie counters").
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Fold } from "../../ui/Fold.jsx";
import Icon from "../../ui/Icon.jsx";
import { W } from "../../ui/world.jsx";
import { food, totals, shoppingList, recipe, niceGrams } from "./lib.js";
import { Workbench, FoodIcon } from "./Workbench.jsx";
import { Shopping } from "./Folds.jsx";
import {
  MEALS, EXTRAS, MEAL_LABEL, WEEKS, WEEKDAYS, dayById, batches, batchItems, batchPlates, batchLabel, monthItems, mealsOf, hasFood,
  setMeal, updateDay, addExtra, removeExtra, addDay, removeDay, setSlot, setBatching, slotLabel, loadPlan, savePlan,
} from "./plan.js";
import "./rotation.css";

// Insights (the 4-week nutrient view) is another module; mount it only if it exists, so this builds either way.
const INSIGHTS = import.meta.glob("./Insights.jsx");
const Insights = INSIGHTS["./Insights.jsx"] ? lazy(INSIGHTS["./Insights.jsx"]) : null;

const COZY_MEAL = { breakfast: "Brekkie", lunch: "Lunch", dinner: "Dinner", snack: "Snacks", drink: "Drinks", dessert: "Pudding" };
const fmt = (x) => (Number.isFinite(x) ? Math.round(x).toLocaleString() : "—");
const dayIndex = (plan, id) => Math.max(0, plan.days.findIndex((d) => d.id === id));

// ---------------------------------------------------------------- a small plate (no controls of its own)
function MiniPlate({ plate, meal, showEnergy, size = 132 }) {
  const n = plate?.items.length || 0;
  const kcal = useMemo(() => (n ? totals(plate.items).energy : 0), [plate, n]);
  const icon = Math.max(18, Math.round(size * 0.2));
  return (
    <span className="rt-mini" style={{ "--rt-s": size + "px" }}>
      <span className="rt-mini-plate" aria-hidden="true">
        {plate?.items.slice(0, 9).map((it) => (
          <span key={it.id} className="rt-mini-food" style={{ left: `${it.x * 100}%`, top: `${it.y * 100}%` }}><FoodIcon k={it.k} size={icon} /></span>
        ))}
        {!n && <span className="rt-mini-empty"><W real="Empty" cozy="Nothing yet" /></span>}
      </span>
      <span className="rt-mini-label">
        <b><W real={MEAL_LABEL[meal]} cozy={COZY_MEAL[meal]} /></b>
        <small>{n ? `${n} ${n === 1 ? "food" : "foods"}${showEnergy ? ` · ~${fmt(kcal)} kcal` : ""}` : <W real="Tap to add food" cozy="Tap to fill me" />}</small>
      </span>
    </span>
  );
}

// ---------------------------------------------------------------- the turntable (a finished day)
function Turntable({ day, showEnergy, onExpand, small = false, collapsing = false, label }) {
  const meals = mealsOf(day);
  const n = meals.length;
  // a lazy Susan: meals evenly round a tilted ring; `turns` counts whole steps without wrapping, so it always spins
  // the short way and never snaps back
  const step = 360 / n;
  const [turns, setTurns] = useState(0);
  const front = ((turns % n) + n) % n;
  const [drag, setDrag] = useState(0);
  const start = useRef(null);
  const size = small ? 96 : typeof window !== "undefined" && window.innerWidth < 480 ? 118 : 150;
  const radius = Math.round(n <= 3 ? size * 0.62 : size / (2 * Math.tan(Math.PI / n)) + size * 0.1);
  const angle = -turns * step + drag;
  const turn = (by) => setTurns((t) => t + by);
  const onDown = (e) => { start.current = { x: e.clientX, id: e.pointerId }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* fine */ } };
  const onMove = (e) => { if (start.current) setDrag((e.clientX - start.current.x) * 0.6); };
  const onUp = () => {
    if (!start.current) return;
    start.current = null;
    const by = Math.round(-drag / step);
    setDrag(0);
    if (by) turn(by);
  };
  const name = label || day.name;
  return (
    <div className={"rt-turn" + (small ? " is-small" : "") + (collapsing ? " is-collapsing" : "")} style={{ "--rt-s": size + "px", "--rt-r": radius + "px" }}>
      <div className="rt-stage" role="group" aria-roledescription="carousel" aria-label={`${name}: ${meals.map((m) => MEAL_LABEL[m]).join(", ")}`} tabIndex={0}
        onKeyDown={(e) => { if (e.key === "ArrowLeft") { e.preventDefault(); turn(-1); } if (e.key === "ArrowRight") { e.preventDefault(); turn(1); } }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className={"rt-ring" + (drag ? " is-dragging" : "")} style={{ transform: `translateZ(calc(var(--rt-r) * -1)) rotateX(var(--rt-tilt)) rotateY(${angle}deg)` }}>
          {meals.map((m, i) => (
            <div key={m} className={"rt-face" + (i === front ? " is-front" : "")} style={{ transform: `rotateY(${i * step}deg) translateZ(var(--rt-r))`, "--rt-i": i - 1 }} aria-hidden={i !== front}>
              <div className="rt-face-in"><MiniPlate plate={day.meals[m]} meal={m} showEnergy={showEnergy} size={size} /></div>
            </div>
          ))}
        </div>
      </div>
      <div className="rt-turn-bar">
        <button type="button" className="rt-icon-btn" onClick={() => turn(-1)} aria-label="Previous meal"><Icon name="back" size={16} /></button>
        <span className="rt-turn-name" aria-live="polite">{small ? name : <><W real={MEAL_LABEL[meals[front]]} cozy={COZY_MEAL[meals[front]]} /> · {front + 1}/{n}</>}</span>
        <button type="button" className="rt-icon-btn" onClick={() => turn(1)} aria-label="Next meal"><Icon name="arrow" size={16} /></button>
        {onExpand && <button type="button" className="rt-chip" onClick={onExpand}><W real="Expand" cozy="Open up" /></button>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- the day builder
function DayPanel({ plan, setPlan, dayId, setDayId, openMeal, setOpenMeal, showEnergy, collapsing, onFinish, onAddDay }) {
  const day = dayById(plan, dayId);
  if (!day) return null;
  const meals = mealsOf(day);
  const missingExtras = EXTRAS.filter((x) => !day.meals[x]);
  const filled = hasFood(day);
  return (
    <section className="rt-day" data-group="rt-day" aria-label={day.name}>
      <div className="rt-day-head">
        <input className="rt-day-name" value={day.name} maxLength={40} aria-label="Name this prep day"
          onChange={(e) => setPlan((p) => updateDay(p, day.id, { name: e.target.value }))} />
        <div className="rt-day-tabs" role="tablist" aria-label="Prep days">
          {plan.days.map((d, i) => (
            <button key={d.id} type="button" role="tab" aria-selected={d.id === dayId} className="rt-tab" style={{ "--rt-c": `var(--rt-day-${i % 6})` }}
              onClick={() => { setDayId(d.id); setOpenMeal(null); }}>
              <i className="rt-dot" aria-hidden="true" />{d.name}
            </button>
          ))}
          <button type="button" className="rt-tab is-add" onClick={onAddDay} aria-label="Add another prep day">+</button>
        </div>
      </div>

      {day.done ? (
        <div className="rt-done">
          <Turntable day={day} showEnergy={showEnergy} collapsing={collapsing}
            onExpand={() => { setPlan((p) => updateDay(p, day.id, { done: false })); setOpenMeal(null); }} />
          <div className="rt-done-act">
            <p className="rt-note"><W real="Spin it to see each meal. Expand to change anything." cozy="Give it a spin! Open it up to change things." /></p>
            <button type="button" className="rl-btn" onClick={onAddDay}><Icon name="arrow" size={16} /> <W real="Add another prep day" cozy="Plan another day" /></button>
          </div>
        </div>
      ) : (
        <>
          {!filled && (
            <p className="rt-note rt-start"><W real="Start with one prep day: tap a meal and add what you would cook. Finish it, and the calendar below repeats it in batches."
              cozy="Let's plan day one! Tap a plate and tell me what's cooking. I'll spread it over your month." /></p>
          )}
          <div className="rt-row" role="list">
            {meals.map((m) => (
              <div key={m} className="rt-slot" role="listitem">
                <button type="button" className={"rt-plate-btn" + (openMeal === m ? " is-open" : "")} aria-expanded={openMeal === m}
                  aria-label={`${MEAL_LABEL[m]}: ${day.meals[m].items.length} foods. ${openMeal === m ? "Close" : "Open"} the plate`}
                  onClick={() => setOpenMeal(openMeal === m ? null : m)}>
                  <MiniPlate plate={day.meals[m]} meal={m} showEnergy={showEnergy} />
                </button>
                {EXTRAS.includes(m) && (
                  <button type="button" className="rt-x" aria-label={`Remove ${MEAL_LABEL[m].toLowerCase()}`}
                    onClick={() => { setPlan((p) => removeExtra(p, day.id, m)); if (openMeal === m) setOpenMeal(null); }}><Icon name="close" size={14} /></button>
                )}
              </div>
            ))}
            {missingExtras.length > 0 && (
              <div className="rt-extras" role="listitem">
                {missingExtras.map((x) => (
                  <button key={x} type="button" className="rt-chip" onClick={() => { setPlan((p) => addExtra(p, day.id, x)); setOpenMeal(x); }}>
                    + <W real={MEAL_LABEL[x]} cozy={COZY_MEAL[x]} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="rt-day-act">
            <button type="button" className="rl-btn" onClick={onFinish} disabled={!filled}>
              <Icon name="check" size={16} /> <W real="Finish this day" cozy="Done with this day!" />
            </button>
            {plan.days.length > 1 && (
              <button type="button" className="rl-btn is-ghost" onClick={() => { const i = dayIndex(plan, day.id); setPlan((p) => removeDay(p, day.id)); setDayId(plan.days[i === 0 ? 1 : i - 1].id); setOpenMeal(null); }}>
                <W real="Remove day" cozy="Delete this day" />
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- the calendar
function Calendar({ plan, setPlan, onOpenDay }) {
  const [pick, setPick] = useState(null);
  const bs = useMemo(() => batches(plan), [plan]);
  const color = (id) => `var(--rt-day-${dayIndex(plan, id) % 6})`;
  const drop = (i, e) => {
    e.preventDefault();
    const v = e.dataTransfer.getData("text/x-relish-day");
    if (v) setPlan((p) => setSlot(p, i, v === "out" ? { out: true } : { day: v }));
  };
  return (
    <section className="rt-cal" data-group="rt-cal" aria-label="Your 4 weeks">
      <div className="rt-cal-head">
        <h2 className="rt-h2"><W real="Your 4 weeks" cozy="Your month" /></h2>
        <div className="rt-legend" aria-label="Drag a prep day onto the calendar">
          {plan.days.map((d) => (
            <span key={d.id} className="rt-leg" draggable onDragStart={(e) => e.dataTransfer.setData("text/x-relish-day", d.id)} style={{ "--rt-c": color(d.id) }}>
              <i className="rt-dot" aria-hidden="true" />{d.name}
            </span>
          ))}
          <span className="rt-leg is-out" draggable onDragStart={(e) => e.dataTransfer.setData("text/x-relish-day", "out")}>
            <W real="Eating out" cozy="Eating out" />
          </span>
        </div>
      </div>
      <div className="rt-grid" role="grid" aria-label="Four weeks, Monday to Sunday">
        <div className="rt-wk" role="row">
          <span className="rt-wk-n" aria-hidden="true" />
          {WEEKDAYS.map((d) => <span key={d} className="rt-wd" role="columnheader">{d}</span>)}
        </div>
        {Array.from({ length: WEEKS }, (_, w) => (
          <div key={w} className="rt-wk-block">
            <div className="rt-brackets" aria-hidden="true">
              <span className="rt-wk-n" />
              {bs.filter((b) => Math.floor(b.to / 7) >= w && Math.floor(b.from / 7) <= w).map((b) => {
                const from = Math.max(b.from, w * 7) % 7, to = Math.min(b.to, w * 7 + 6) % 7;
                return (
                  <span key={b.from} className="rt-bracket" style={{ gridColumn: `${from + 2} / ${to + 3}`, "--rt-c": color(b.dayId) }}>
                    <W real={`Prep ${bs.indexOf(b) + 1}`} cozy={`Cook-up ${bs.indexOf(b) + 1}`} />
                  </span>
                );
              })}
            </div>
            <div className="rt-wk" role="row">
              <span className="rt-wk-n" role="rowheader">W{w + 1}</span>
              {plan.slots.slice(w * 7, w * 7 + 7).map((s, j) => {
                const i = w * 7 + j;
                const d = s.day && dayById(plan, s.day);
                const icons = d ? mealsOf(d).map((m) => d.meals[m].items[0]?.k).filter(Boolean).slice(0, 3) : [];
                return (
                  <button key={i} type="button" role="gridcell" className={"rt-tile" + (s.out ? " is-out" : "") + (pick === i ? " is-pick" : "")}
                    style={{ "--rt-c": d ? color(d.id) : "var(--rl-line)" }} aria-label={`${slotLabel(i)}: ${s.out ? "eating out" : d ? d.name : "nothing planned"}`}
                    onClick={() => setPick(pick === i ? null : i)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => drop(i, e)}>
                    {s.out ? <span className="rt-out" aria-hidden="true">🍽️</span> : (
                      <span className="rt-stack" aria-hidden="true">
                        {icons.map((k, n) => <span key={n} className="rt-stack-i" style={{ "--n": n }}><FoodIcon k={k} size={20} /></span>)}
                      </span>
                    )}
                    <span className="rt-tile-t">{s.out ? <W real="Out" cozy="Out!" /> : d ? d.name.replace(/^Day /, "") : "—"}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {pick != null && (
        <div className="rt-pick" role="group" aria-label={`Change ${slotLabel(pick)}`}>
          <span className="rt-pick-t">{slotLabel(pick)}:</span>
          {plan.days.map((d) => (
            <button key={d.id} type="button" className="rt-chip" aria-pressed={plan.slots[pick].day === d.id} style={{ "--rt-c": color(d.id) }}
              onClick={() => setPlan((p) => setSlot(p, pick, { day: d.id }))}><i className="rt-dot" aria-hidden="true" />{d.name}</button>
          ))}
          <button type="button" className="rt-chip" aria-pressed={plan.slots[pick].out} onClick={() => setPlan((p) => setSlot(p, pick, { out: true }))}>
            <W real="Eating out" cozy="Eating out" />
          </button>
          {plan.slots[pick].day && (
            <button type="button" className="rt-chip is-strong" onClick={() => { onOpenDay(plan.slots[pick].day); setPick(null); }}>
              <W real="Open this day" cozy="Open it" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- prep rhythm
function Rhythm({ plan, setPlan }) {
  const step = (label, value, min, max, set) => (
    <div className="rt-step">
      <span>{label}</span>
      <button type="button" className="bp-step" onClick={() => set(Math.max(min, value - 1))} aria-label="Fewer">−</button>
      <b aria-live="polite">{value}</b>
      <button type="button" className="bp-step" onClick={() => set(Math.min(max, value + 1))} aria-label="More">+</button>
    </div>
  );
  return (
    <details className="rt-rhythm">
      <summary className="rt-chip">
        <Icon name="clock" size={16} />
        <W real={`Cook every ${plan.batch} days · ${plan.outPerWeek} out a week`} cozy={`Cook every ${plan.batch} days · eat out ${plan.outPerWeek}×/week`} />
      </summary>
      <div className="rt-rhythm-pop">
        {step(<W real="Cook for this many days at a time" cozy="One cook-up lasts" />, plan.batch, 1, 7, (v) => setPlan((p) => setBatching(p, { batch: v })))}
        {step(<W real="Eating-out days per week" cozy="Days you eat out" />, plan.outPerWeek, 0, 7, (v) => setPlan((p) => setBatching(p, { outPerWeek: v })))}
        <p className="rt-note"><W real="An eating-out day is three meals not cooked at home. Changing these lays the calendar out again."
          cozy="Eating out = three meals someone else cooks. Changing these reshuffles the calendar." /></p>
      </div>
    </details>
  );
}

// ---------------------------------------------------------------- batch recipes + shopping
function BatchRecipes({ plan, b }) {
  const d = dayById(plan, b.dayId);
  if (!d) return null;
  const meals = mealsOf(d).filter((m) => d.meals[m].items.length);
  if (!meals.length) return <p className="bp-note"><W real="This prep day has no food yet." cozy="Nothing to cook yet!" /></p>;
  return (
    <div className="rt-recipes">
      {meals.map((m) => {
        const plate = d.meals[m];
        const rec = recipe(plate.items, b.days * (plate.serves || 1));
        return (
          <div key={m} className="rt-recipe">
            <h3 className="bp-h3"><W real={MEAL_LABEL[m]} cozy={COZY_MEAL[m]} /> · <W real={`${b.days} ${b.days === 1 ? "portion" : "portions"}`} cozy={`makes ${b.days}`} /></h3>
            <ul className="bp-ing">
              {rec.ingredients.map((x, i) => <li key={i}><FoodIcon k={x.k} size={22} /><span><b>{x.amount}</b> {x.name.toLowerCase()} <small>({niceGrams(x.grams)})</small></span></li>)}
            </ul>
            <ol className="bp-steps">{rec.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          </div>
        );
      })}
    </div>
  );
}
function BatchSection({ plan }) {
  const bs = useMemo(() => batches(plan), [plan]);
  const [sel, setSel] = useState(0);
  const b = bs[Math.min(sel, bs.length - 1)];
  const shop = useMemo(() => (b ? shoppingList(batchItems(plan, b), 1) : []), [plan, b]);
  const month = useMemo(() => shoppingList(monthItems(plan), 1), [plan]);
  const monthPlates = bs.reduce((a, x) => a + batchPlates(plan, x), 0);
  if (!bs.length) return null;
  return (
    <div className="rt-folds">
      <Fold id="prep" icon="bowl" title={{ real: "Prep batches: recipes and shopping", cozy: "Cook-ups: recipes and shopping" }}
        preview={{ real: `${bs.length} batches over 4 weeks. Pick one to see what to cook and buy.`, cozy: `${bs.length} cook-ups this month. Pick one!` }}>
        <div className="rt-batches" role="tablist" aria-label="Prep batches">
          {bs.map((x, i) => {
            const d = dayById(plan, x.dayId);
            return (
              <button key={x.from} type="button" role="tab" aria-selected={x === b} className="rt-chip" style={{ "--rt-c": `var(--rt-day-${dayIndex(plan, x.dayId) % 6})` }} onClick={() => setSel(i)}>
                <i className="rt-dot" aria-hidden="true" />
                <W real={`Prep ${i + 1}`} cozy={`Cook-up ${i + 1}`} /> · {d?.name} · {batchLabel(x)}
              </button>
            );
          })}
        </div>
        {b && (
          <>
            <p className="rt-note"><W real={`Cook once, eat for ${b.days} ${b.days === 1 ? "day" : "days"} (${batchLabel(b)}).`} cozy={`Cook once, eat for ${b.days} ${b.days === 1 ? "day" : "days"}!`} /></p>
            <BatchRecipes plan={plan} b={b} />
            {shop.length > 0 && <><h3 className="bp-h3"><W real="Shopping for this batch" cozy="Shopping list" /></h3><Shopping shop={shop} serves={batchPlates(plan, b)} title={`Relish shopping list: prep ${Math.min(sel, bs.length - 1) + 1} (${batchLabel(b)})`} /></>}
          </>
        )}
      </Fold>
      <Fold id="month-shop" icon="cart" title={{ real: "Whole month shopping list", cozy: "The big month list" }}
        preview={{ real: month.length ? `${month.reduce((a, g) => a + g.lines.length, 0)} things to buy for ${monthPlates} home-cooked plates.` : "Fill a prep day to see it.", cozy: month.length ? `${month.reduce((a, g) => a + g.lines.length, 0)} things for the whole month!` : "Fill a day first!" }}>
        {month.length ? <Shopping shop={month} serves={monthPlates} title="Relish shopping list: the whole month" /> : <p className="bp-note"><W real="Nothing planned yet." cozy="Nothing planned yet!" /></p>}
      </Fold>
    </div>
  );
}

function InsightsMount({ plan, setPlan }) {
  if (!Insights) return null;
  return (
    <Fold id="insights" icon="leaf" title={{ real: "What the 4 weeks add up to", cozy: "How your month adds up" }}
      preview={{ real: "Nutrients week by week, what runs short, and swaps that fit the meals you already plan.", cozy: "What's topped up, what's low, and easy swaps!" }}>
      <Suspense fallback={<p className="bp-note" aria-busy="true">…</p>}>
        <Insights plan={plan} setPlan={setPlan} />
      </Suspense>
    </Fold>
  );
}

// ---------------------------------------------------------------- page
export default function Rotation({ showEnergy, setShowEnergy }) {
  const [plan, setPlan] = useState(loadPlan);
  const [dayId, setDayId] = useState(() => (plan.days.find((d) => !d.done) || plan.days[0]).id);
  const [openMeal, setOpenMeal] = useState(null);
  const [collapsing, setCollapsing] = useState(false);
  const benchRef = useRef(null);
  useEffect(() => { savePlan(plan); }, [plan]);
  // a removed or replaced day falls back to the first one
  useEffect(() => { if (!dayById(plan, dayId)) setDayId(plan.days[0].id); }, [plan, dayId]);

  const day = dayById(plan, dayId);
  const meal = openMeal && day?.meals[openMeal] && !day.done ? openMeal : null;
  const setMealPlate = (fn) => setPlan((p) => {
    const d = dayById(p, dayId);
    if (!d || !d.meals[meal]) return p;
    return setMeal(p, dayId, meal, typeof fn === "function" ? fn(d.meals[meal]) : fn);
  });
  const finish = () => {
    setOpenMeal(null);
    setCollapsing(true);
    setPlan((p) => updateDay(p, dayId, { done: true }));
    setTimeout(() => setCollapsing(false), 900);
  };
  const newDay = () => {
    const { next, day: d } = addDay(plan);
    setPlan(next); setDayId(d.id); setOpenMeal("breakfast");
  };
  const openDay = (id) => { setDayId(id); setOpenMeal(null); window.scrollTo({ top: 0, behavior: "smooth" }); };
  useEffect(() => { if (meal) benchRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [meal]);

  return (
    <div className="rt">
      <div className="rt-top" data-group="rt-head">
        <Rhythm plan={plan} setPlan={setPlan} />
        <p className="rt-note rt-rule"><W real="A plan of what to cook. Each plate shows its own numbers; nothing is added up into a day."
          cozy="Plan what to cook. Each plate has its own numbers; no daily totals here." /></p>
      </div>
      <DayPanel plan={plan} setPlan={setPlan} dayId={dayId} setDayId={setDayId} openMeal={meal} setOpenMeal={setOpenMeal}
        showEnergy={showEnergy} collapsing={collapsing} onFinish={finish} onAddDay={newDay} />
      {meal && day && (
        <section className="rt-bench" ref={benchRef} aria-label={`${MEAL_LABEL[meal]} plate`}>
          <h2 className="rt-h2"><W real={`${day.name} · ${MEAL_LABEL[meal]}`} cozy={`${day.name} · ${COZY_MEAL[meal]}`} />
            <button type="button" className="rt-chip" onClick={() => setOpenMeal(null)}><W real="Close plate" cozy="Done here" /></button>
          </h2>
          <Workbench compact plate={day.meals[meal]} setPlate={setMealPlate} showEnergy={showEnergy} setShowEnergy={setShowEnergy} />
        </section>
      )}
      {plan.days.filter((d) => d.done && d.id !== dayId).length > 0 && (
        <section className="rt-rail" data-group="rt-rail" aria-label="Finished prep days">
          <h2 className="rt-h2"><W real="Finished prep days" cozy="Days you've planned" /></h2>
          <div className="rt-rail-row">
            {plan.days.filter((d) => d.done && d.id !== dayId).map((d) => (
              <Turntable key={d.id} day={d} small showEnergy={false} onExpand={() => { setPlan((p) => updateDay(p, d.id, { done: false })); openDay(d.id); }} />
            ))}
          </div>
        </section>
      )}
      <Calendar plan={plan} setPlan={setPlan} onOpenDay={openDay} />
      <BatchSection plan={plan} />
      <InsightsMount plan={plan} setPlan={setPlan} />
    </div>
  );
}
