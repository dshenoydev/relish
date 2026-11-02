// /body — the digestion simulator (docs/v2-plan.md "Digestion journey"; game design in docs/body-sim.md).
//   scene      a 3D body you can rotate, zoom and pan (three.js, loaded on demand); labels, a HUD with the stores, a caption
//   controls   one panel: food, portion, chewing, activity, Feed; play / pause, speed, time scrub
//   folds      Energy ledger · Your day · Sources and assumptions
// Numbers: the model is src/body/sim.js, which reads every rate from src/body/rates.json (checked by
// scripts/body/check-rates.mjs) and every food from src/body/foods.json (USDA FoodData Central). No body weight, body
// shape, calorie count or streak appears anywhere on this page.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import TopBar from "../ui/TopBar.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W, w, useWorld } from "../ui/world.jsx";
import { FOODS, FOOD, PORTIONS, CHEWS, ACTS, HORIZON, RATE, simulate, viewAt, ledgerAt, storesAt, clock, feedTimes, rate } from "./sim.js";
import { ORGANS, ORGAN_ORDER, TEAM, CHEW_WORDS, ACT_WORDS, PORTION_WORDS, LEDGER_ROWS } from "./words.js";
import RATES from "./rates.json";
import FOODS_FILE from "./foods.json";
import MEDIA from "./media.json";
import "./body.css";

const KEY = "relish.sim";
const SPEEDS = [[1, { real: "1 min/s", cozy: "slow" }], [10, { real: "10 min/s", cozy: "quick" }], [60, { real: "1 h/s", cozy: "zoom" }]];
const DEFAULT = { v: 1, feeds: [{ id: "f1", at: 120, food: "apple", mult: "one", chew: "normal" }], acts: [], t: 120, speed: 10, labels: true };

const load = () => {
  let s = DEFAULT;
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1 && Array.isArray(x.feeds)) s = { ...DEFAULT, ...x }; } catch {}
  // ?t=<minutes after 06:00> opens at a moment (shareable); clamped to the simulated span
  try { const q = new URLSearchParams(location.search).get("t"); if (q != null && !isNaN(+q)) s = { ...s, t: Math.max(0, Math.min(HORIZON, +q)) }; } catch {}
  return s;
};
const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const pct = (v) => (v * 100 < 0.05 ? "0" : (v * 100).toFixed(1)) + "%";

// where a feed is right now, in words
function phaseOf(f, t) {
  const T = feedTimes(f);
  if (t < f.at) return null;
  if (t < T.tSwallow) return { real: "being chewed", cozy: "being chewed" };
  if (t < T.tStomach) return { real: "in the oesophagus", cozy: "sliding down" };
  if (t < T.tStomach + T.ge) return { real: "in the stomach and small intestine", cozy: "in the tummy" };
  if (t < T.tStomach + T.ge + T.si) return { real: "in the small intestine; the residue is reaching the colon", cozy: "in the long, twisty gut" };
  if (t < T.tEnd) return { real: "fibre fermenting in the colon", cozy: "gut microbes munching the fibre" };
  return { real: "residue has left the body", cozy: "all done, out it goes" };
}

function Scene({ sim, tRef, playRef, speedRef, clearRef, organ, setOrgan, labels, stores, now }) {
  const host = useRef(null), api = useRef(null);
  const [world] = useWorld();
  const [failed, setFailed] = useState(false);
  const simRef = useRef(sim); simRef.current = sim;
  const organRef = useRef(organ); organRef.current = organ;
  useEffect(() => {
    let dead = false;
    import("./scene.js").then(({ createBodyScene }) => {
      if (dead || !host.current) return;
      try {
        api.current = createBodyScene(host.current, {
          reduced: reducedMotion(),
          onPick: (id) => setOrgan((o) => (o === id ? null : id)),
          onFrame: (dt) => {
            let simDt = 0;
            if (playRef.current) {
              simDt = dt * speedRef.current;
              tRef.current = Math.min(HORIZON, tRef.current + simDt);
              if (tRef.current >= HORIZON) playRef.current = false;
            }
            const cleared = clearRef.current; clearRef.current = false;
            return { view: viewAt(simRef.current, tRef.current), simDt, playing: playRef.current, cleared };
          },
        });
        if (organRef.current) api.current.focus(organRef.current);
      } catch (e) { console.error("body scene:", e); setFailed(true); }
    }).catch((e) => { console.error("body scene load:", e); setFailed(true); });
    return () => { dead = true; api.current?.dispose(); api.current = null; };
  }, []);
  useEffect(() => { api.current?.setWorld(world); }, [world]);
  useEffect(() => { api.current?.focus(organ); }, [organ]);
  const info = organ ? ORGANS[organ] : null;
  return (
    <figure className="bd-fig" data-group="scene">
      <div className="bd-stage" ref={host} role="img" aria-label="3D body: drag to rotate, pinch or scroll to zoom, two fingers or right-drag to pan">
      {failed && <p className="bd-fallback"><W real="3D needs WebGL, which this browser has turned off. The ledger and sources below still work." cozy="Your browser can't draw 3D right now, but the energy story below still works." /></p>}
      <div className={"bd-labels" + (labels ? "" : " is-off")}>
        {ORGAN_ORDER.map((id) => (
          <button key={id} type="button" className="bd-label" data-organ={id} aria-pressed={organ === id} onClick={() => setOrgan((o) => (o === id ? null : id))}>
            {w(ORGANS[id].name)}
          </button>
        ))}
      </div>
      <div className="bd-hud" aria-live="off">
        <span className="bd-clock">{now}</span>
        <Meter label={{ real: "Liver glycogen", cozy: "Liver sugar store" }} v={stores.liver} />
        <Meter label={{ real: "Muscle glycogen", cozy: "Muscle sugar store" }} v={stores.muscle} />
        <span className="bd-fatdir">{w(stores.fatDir > 0 ? { real: "Fat store: taking in", cozy: "Fat store: tucking some away" } : stores.fatDir < 0 ? { real: "Fat store: giving out", cozy: "Fat store: sharing fuel" } : { real: "Fat store: steady", cozy: "Fat store: resting" })}</span>
      </div>
      </div>
      <figcaption className="bd-caption">
        <p className="bd-caption-h">{w(info ? info.name : TEAM.title)}</p>
        <p>{w(info ? info.job : TEAM.body)}</p>
        {info && <p className="bd-muted"><W real="Sources: " cozy="Where from: " />{info.src.map((id) => RATE[id]?.sourceLabel).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join("; ")}</p>}
        {(MEDIA.organs[organ] || []).map((m) => (
          <p key={m.url} className="bd-muted"><a href={m.url} target="_blank" rel="noreferrer">{w(m.title)}</a> ({m.credit})</p>
        ))}
        <ul className="bd-legend" aria-label="Particle colours">
          {[["glucose", "Glucose"], ["fructose", "Fructose"], ["amino", "Amino acids"], ["fat", "Fat"], ["water", "Water"], ["fibre", "Fibre"], ["scfa", "SCFA"]].map(([k, l]) => (
            <li key={k}><span className={"bd-dot bd-k-" + k} />{l}</li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

function Meter({ label, v }) {
  return (
    <span className="bd-meter">
      <span>{w(label)}</span>
      <span className="bd-meter-track" role="img" aria-label={`${label.real}: ${v > 0.66 ? "fuller" : v > 0.33 ? "about half" : "lower"}`}>
        <span className="bd-meter-fill is-gly" style={{ width: `${Math.round(Math.max(0, Math.min(1, v)) * 100)}%` }} />
      </span>
    </span>
  );
}

function Seg({ name, legend, value, options, onChange }) {
  return (
    <fieldset className="bd-seg">
      <legend>{w(legend)}</legend>
      <div className="bd-seg-row">
        {options.map(([v, label]) => (
          <label key={v}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />{w(label)}</label>
        ))}
      </div>
    </fieldset>
  );
}

function Ledger({ led, t }) {
  const rows = LEDGER_ROWS.map((r) => ({ ...r, v: led.share[r.id] || 0 }));
  const has = led.fed > 0;
  return (
    <div className="bd-ledger">
      {!has && <p className="bd-hint"><W real="Nothing eaten yet at this time. Feed your person, or move the time slider." cozy="Nothing in the tummy yet. Feed them something!" /></p>}
      {has && (
        <>
          <p className="bd-hint"><W real={`Where the energy of everything eaten so far has gone, at ${clock(t).text} on day ${clock(t).day}. Shares of the food's energy (FAO conversion factors).`}
            cozy="Where the fruit's energy has gone so far, as slices of 100%." /></p>
          <div className="bd-stack" role="img" aria-label={rows.map((r) => `${r.label.real} ${pct(r.v)}`).join(", ")}>
            {rows.map((r) => <span key={r.id} className={"bd-k-" + r.key} style={{ width: `${r.v * 100}%` }} title={`${r.label.real}: ${pct(r.v)}`} />)}
          </div>
          <div className="bd-axis" aria-hidden="true">{[0, 25, 50, 75, 100].map((x) => <span key={x} style={{ left: x + "%" }}>{x}%</span>)}</div>
          <ul className="bd-rows">
            {rows.map((r) => (
              <li key={r.id}>
                <span className={"bd-dot bd-k-" + r.key} />
                <span><span className="bd-emoji" aria-hidden="true">{r.emoji}</span>{w(r.label)}{r.flag && <span className="bd-flag"><W real="model" cozy="our guess" /></span>}</span>
                <b>{pct(r.v)}</b>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="bd-callout"><W real={`Neither the kidneys nor the liver throw away spare energy. Spare glucose is stored, as glycogen and, once glycogen is full, as fat. The kidneys filter glucose and take it all back; it spills into urine only when blood glucose rises above the renal threshold (about ${RATE["renal-threshold"].value} mg/dL), as in uncontrolled diabetes. That is why "urine" stays at 0% here.`}
        cozy={`Myth check: your kidneys and liver don't flush out "extra" energy. Spare sugar gets saved, first as glycogen, then as fat. Kidneys catch every bit of sugar and send it back, unless blood sugar climbs past about ${RATE["renal-threshold"].value} mg/dL (like in diabetes that isn't under control). So urine gets 0% here.`} /></p>
      <div className="bd-text">
        <p><W real={`Burning isn't free either. Of the energy in glucose, about ${RATE["atp-capture"].value}% is captured as ATP; the rest leaves as heat. The body turns about ${RATE["eff-cycling"].value}% of the energy it uses into work when cycling, about ${RATE["eff-lifting"].value}% when weightlifting; the rest is heat. Digesting and storing food costs heat too: about ${RATE["tef-mixed"].value}% of what you eat on a mixed diet.`}
          cozy={`Even burning fuel is leaky: only about ${RATE["atp-capture"].value}% of glucose's energy ends up as ATP (the cell's spending money). The rest warms you up. Pedalling turns about ${RATE["eff-cycling"].value}% into movement, lifting about ${RATE["eff-lifting"].value}%. Just digesting costs about ${RATE["tef-mixed"].value}% too.`} /></p>
        <p><W real={`Fructose, measured with tracers in people: about ${RATE["fructose-fate"].value}% is burned within hours and about ${RATE["fructose-to-glucose"].value}% becomes glucose. The model sends fructose through the liver with glucose and does not simulate these splits.`}
          cozy={`Fructose mostly goes to the liver: about ${RATE["fructose-fate"].value}% gets burned within a few hours and about ${RATE["fructose-to-glucose"].value}% turns into glucose.`} /></p>
        <p className="bd-muted"><W real={`Fibre: FAO counts ${RATE["fao-fibre"].value} kcal/g of fibre as reaching you through microbial fermentation, against ${RATE["fao-carb"].value} kcal/g for digestible carbohydrate; we count the gap as lost to gas, heat and microbes (an assumption). Rows marked "model" are outputs of our simplified model, not measurements.`}
          cozy={`Fibre gives you only part of its energy (${RATE["fao-fibre"].value} kcal per gram, against ${RATE["fao-carb"].value} for sugar): the microbes keep the rest, and some leaves as gas. "Our guess" rows come from our simple model, not a lab.`} /></p>
      </div>
    </div>
  );
}

function Day({ plan, setPlan, t }) {
  const items = [
    ...plan.feeds.map((f) => ({ kind: "feed", at: f.at, id: f.id, text: { real: `${FOOD[f.food].name.real}, ${PORTION_WORDS[f.mult].real}, ${CHEW_WORDS[f.chew].real.toLowerCase()} chewing`, cozy: `${FOOD[f.food].name.cozy} (${PORTION_WORDS[f.mult].cozy}), ${CHEW_WORDS[f.chew].cozy.toLowerCase()}` } })),
    ...plan.acts.map((a, i) => ({ kind: "act", at: a.at, id: "a" + i, text: { real: `Activity: ${ACT_WORDS[a.act].real.toLowerCase()}`, cozy: `Now: ${ACT_WORDS[a.act].cozy.toLowerCase()}` } })),
  ].sort((a, b) => a.at - b.at);
  const remove = (it) => setPlan((p) => it.kind === "feed" ? { ...p, feeds: p.feeds.filter((f) => f.id !== it.id) } : { ...p, acts: p.acts.filter((_, i) => "a" + i !== it.id) });
  return (
    <div className="bd-text">
      {items.length ? (
        <ul className="bd-plan">
          {items.map((it) => (
            <li key={it.kind + it.id}>
              <time>{clock(it.at).text}{clock(it.at).day > 1 ? "+1" : ""}</time>
              <span>{w(it.text)}</span>
              <button type="button" onClick={() => remove(it)} aria-label={`Remove ${it.text.real}`}>✕</button>
            </li>
          ))}
        </ul>
      ) : <p><W real="An empty day. Feed something from the panel." cozy="Nothing planned yet. Pick a fruit and press Feed." /></p>}
      <p><W real="Move the time slider to any moment and press Feed to eat then; pick an activity to switch to it from that moment on. The simulation runs two days so you can follow the fibre to the end."
        cozy="Slide to a time, then Feed to snack then. Picking an activity switches your person to it from that moment. We run two days so the fibre can finish its trip." /></p>
      <p className="bd-muted"><W real="The stores show glycogen as a fill and fat only as a direction (taking in or giving out). This simulator never shows body weight or body shape, and it only knows fruit so far: a real day needs proper meals too."
        cozy="Stores show how full the sugar stores are, and whether fat is being tucked away or used. We never show weight or body shape. And fruit alone isn't a day's food: your person needs real meals too." /></p>
      <button type="button" className="bd-ghost" onClick={() => setPlan((p) => ({ ...p, feeds: [], acts: [] }))}><W real="Clear the day" cozy="Start fresh" /></button>
    </div>
  );
}

function Sources() {
  const facts = RATES.rates.filter((r) => !r.assumption), assumptions = RATES.rates.filter((r) => r.assumption);
  return (
    <div className="bd-src">
      <p><W real="Every number the simulator uses, with where it came from. Assumptions are ours: simplifications we needed to make the model run, flagged so you can judge them."
        cozy="Every number we used and where we found it. The ones marked 'our guess' are simplifications we made, not findings." /></p>
      <h3 className="rl-fold-title"><W real="Findings" cozy="What studies and textbooks say" /></h3>
      <ol>
        {facts.map((r) => (
          <li key={r.id}>{r.text} <q>{r.quote}</q> <a href={r.sourceUrl} target="_blank" rel="noreferrer">{r.sourceLabel}</a>{r.qualitative && <span className="bd-flag">qualitative</span>}</li>
        ))}
      </ol>
      <h3 className="rl-fold-title"><W real="Our modelling assumptions" cozy="Our guesses (so the sim can run)" /></h3>
      <ol>
        {assumptions.map((r) => <li key={r.id}>{r.text}{r.basis && <span className="bd-muted"> Basis: {r.basis}</span>} <span className="bd-flag">assumption</span></li>)}
      </ol>
      <h3 className="rl-fold-title"><W real="Foods" cozy="The fruit numbers" /></h3>
      <ol>
        {FOODS.map((f) => <li key={f.id}><a href={f.url} target="_blank" rel="noreferrer">{f.description}</a> <span className="bd-muted">FDC {f.fdc}, {f.dataType}; one portion = {f.portion.grams} g ({f.portion.fdcText}).{f.sugarSplit ? "" : " FDC does not split its sugars into glucose and fructose."}</span></li>)}
      </ol>
      <p className="bd-muted">{FOODS_FILE._readme} <W real="The 3D body is procedural and illustrative: organs are in the right order and rough place, not to scale. Particles show direction and relative flow, not amounts. Real swallow footage (X-ray and MRI, openly licensed, credited) is linked from the oesophagus; we found no openly licensed camera endoscopy footage, so none is shown."
        cozy="The 3D body is a drawing, not a scan: organs are in the right order, not the right size. The dots show where things go, not how much." /></p>
    </div>
  );
}

export default function BodyPage() {
  const init = useMemo(load, []);
  const [plan, setPlanRaw] = useState({ feeds: init.feeds, acts: init.acts });
  const [food, setFood] = useState("apple");
  const [mult, setMult] = useState("one");
  const [chew, setChew] = useState("normal");
  const [speed, setSpeed] = useState(init.speed);
  const [labels, setLabels] = useState(init.labels);
  const [organ, setOrgan] = useState(() => { try { const o = new URLSearchParams(location.search).get("organ"); return ORGANS[o] ? o : null; } catch { return null; } });
  const [playing, setPlaying] = useState(() => !reducedMotion());
  const [t, setT] = useState(init.t);
  const tRef = useRef(init.t), playRef = useRef(playing), speedRef = useRef(speed), clearRef = useRef(false);
  const sim = useMemo(() => simulate(plan), [plan]);
  const setPlan = useCallback((f) => setPlanRaw((p) => (typeof f === "function" ? f(p) : f)), []);

  useEffect(() => { playRef.current = playing; }, [playing]);
  useEffect(() => { speedRef.current = speed; }, [speed]);
  // the clock lives in a ref (the scene advances it every frame); React re-renders the panel four times a second
  useEffect(() => {
    const id = setInterval(() => {
      setT(tRef.current);
      if (!playRef.current) setPlaying((p) => (p ? false : p));
    }, 250);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { save({ v: 1, ...plan, t: Math.round(t), speed, labels }); }, [plan, speed, labels, Math.round(t / 15)]);

  const act = sim.acts.length ? [...sim.acts].reverse().find((a) => a.at <= t)?.act || ACTS[0] : ACTS[0];
  const scrub = (v) => { tRef.current = v; setT(v); clearRef.current = true; };
  const feed = () => {
    const at = Math.round(tRef.current);
    setPlan((p) => ({ ...p, feeds: [...p.feeds, { id: "f" + Date.now().toString(36), at, food, mult, chew }] }));
    if (!playRef.current && !reducedMotion()) setPlaying(true);
  };
  const setAct = (a) => {
    const at = Math.round(tRef.current);
    setPlan((p) => ({ ...p, acts: [...p.acts.filter((x) => x.at < at), { at, act: a }] }));
  };
  const led = ledgerAt(sim, t), stores = storesAt(sim, t), c = clock(t);
  const latest = [...sim.feeds].filter((f) => f.at <= t).sort((a, b) => b.at - a.at)[0];
  const ph = latest ? phaseOf(latest, t) : null;
  const ledShort = led.fed > 0 ? `${pct(led.share.burned)} burned · ${pct(led.share.gly)} in glycogen · ${pct(led.share.gut)} still in the gut` : null;

  return (
    <div className="rl-page bd-page">
      <TopBar here="/body" />
      <PageHead kicker={{ real: "Digestion simulator", cozy: "Inside your person" }}
        title={{ real: "Where a fruit goes, bite to exit", cozy: "Feed your person, watch the trip" }}
        lede={{ real: "A 3D body you can turn and zoom: pick a fruit, how you chew and what you do, and follow its energy.", cozy: "Pick a fruit, chew, move, and watch every bit of it travel. Drag to spin the body." }} />
      <div className="rl-wrap bd-layout">
        <Scene sim={sim} tRef={tRef} playRef={playRef} speedRef={speedRef} clearRef={clearRef} organ={organ} setOrgan={setOrgan} labels={labels}
          stores={stores} now={`Day ${c.day} · ${c.text}`} />
        <div className="bd-side">
          <section className="bd-panel" data-group="controls" aria-label="Simulator controls">
            <div className="bd-row">
              <label className="bd-field"><span><W real="Food" cozy="Fruit" /></span>
                <select value={food} onChange={(e) => setFood(e.target.value)}>{FOODS.map((f) => <option key={f.id} value={f.id}>{f.name.real}</option>)}</select>
              </label>
              <label className="bd-field"><span><W real="Portion" cozy="How much" /></span>
                <select value={mult} onChange={(e) => setMult(e.target.value)}>
                  {Object.keys(PORTIONS).map((k) => <option key={k} value={k}>{PORTION_WORDS[k].real} ({Math.round(FOOD[food].portion.grams * PORTIONS[k])} g)</option>)}
                </select>
              </label>
            </div>
            <Seg name="chew" legend={{ real: "Chewing", cozy: "Chewing" }} value={chew} onChange={setChew} options={CHEWS.map((k) => [k, CHEW_WORDS[k]])} />
            <Seg name="act" legend={{ real: "Activity from now", cozy: "What they're doing" }} value={act} onChange={setAct} options={ACTS.map((k) => [k, ACT_WORDS[k]])} />
            <button type="button" className="bd-btn" onClick={feed}><W real={`Feed ${PORTION_WORDS[mult].real} ${FOOD[food].name.real.toLowerCase()} at ${c.text}`} cozy={`Feed! (${FOOD[food].name.cozy.toLowerCase()})`} /></button>
            <div className="bd-time">
              <button type="button" className="bd-ghost" onClick={() => { if (tRef.current >= HORIZON) scrub(0); setPlaying((p) => !p); }} aria-pressed={playing}>
                {playing ? <W real="Pause" cozy="Pause" /> : <W real="Play" cozy="Play" />}
              </button>
              <label><span className="rl-sr">Time</span>
                <input type="range" min={0} max={HORIZON} step={1} value={Math.round(t)} onChange={(e) => scrub(Number(e.target.value))} aria-valuetext={`Day ${c.day}, ${c.text}`} />
              </label>
              <label><span className="rl-sr">Speed</span>
                <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>{SPEEDS.map(([v, l]) => <option key={v} value={v}>{l.real}</option>)}</select>
              </label>
            </div>
            <p className="bd-now"><span>{latest ? <><W real={FOOD[latest.food].name.real} cozy={FOOD[latest.food].name.cozy} />: {w(ph)}</> : <W real="Nothing eaten yet" cozy="Tummy's empty" />}</span>
              <span><label><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> <W real="Labels" cozy="Name tags" /></label></span></p>
            {ledShort && <p className="bd-now"><b>{ledShort}</b></p>}
            <p className="bd-model"><W real={`A simplified model, not a medical tool. Thorough chewing empties the stomach faster by the ratio one study measured for a solid meal (${RATE["pera-thalf-50"].value} vs ${RATE["pera-thalf-25"].value} min to half-empty); applying it to fruit is our extrapolation. Quick chewing has no data.`}
              cozy="A simple model, not a medical tool. Chewing slowly makes smaller bits that leave the stomach a little sooner (one study, on a different meal); for gulping, nobody has measured it." /></p>
          </section>
          <div className="bd-folds">
            <Fold id="ledger" icon="spark" title={{ real: "Energy ledger", cozy: "Where the energy went" }}
              preview={{ real: "Absorbed, burned, stored, lost: and why urine gets none.", cozy: "Burned, saved, lost, and a myth check." }}>
              <Ledger led={led} t={t} />
            </Fold>
            <Fold id="day" icon="clock" title={{ real: "Your day", cozy: "Your person's day" }}
              preview={{ real: `${plan.feeds.length} feed${plan.feeds.length === 1 ? "" : "s"}, ${plan.acts.length} activity change${plan.acts.length === 1 ? "" : "s"}.`, cozy: "Snacks and moves you've planned." }}>
              <Day plan={plan} setPlan={setPlan} t={t} />
            </Fold>
            <Fold id="sources" icon="book" title={{ real: "Sources and assumptions", cozy: "Where the numbers come from" }}
              preview={{ real: `${RATES.rates.filter((r) => !r.assumption).length} sourced findings, ${RATES.rates.filter((r) => r.assumption).length} flagged assumptions, USDA foods.`, cozy: "Studies, textbooks, USDA, and our guesses." }}>
              <Sources />
            </Fold>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
