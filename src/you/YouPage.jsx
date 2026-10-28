// /you: Future You. Build a voxel character, say what you're into (or where you want to get), and see who you'll be
// in 3, 6 or 12 months: a character sheet of abilities and habits, never a body. Every rate comes from rates.json via
// plan.js; our adherence assumptions are labelled as ours. Height and weight are optional, adult-only, kept in this
// browser's localStorage and never sent or put in a URL; weight feeds one thing, a protein range.
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { FORCE_MOTION, useReducedMotion } from "../story/motion";
import "../story/story.css";
import "../play/play.css";
import "./you.css";
import { RelishLogo } from "../logo";
import { FxLayer, burstAt, confetti, pop } from "../play/kit/fx";
import { sfx, setSound, useSound } from "../play/kit/sfx";
import COMMUNITY from "../content/community.json";
import SAFETY from "../content/safety.json";
import RATES from "./rates.json";
import Avatar, { GEAR, HAIR_COLORS, HAIR_STYLES, OUTFITS, SKINS } from "./Avatar";
import {
  AGE_BANDS, ASSUMPTIONS, DAYS, DAY_LONG, EFFORTS, GRID, HORIZONS, INTEREST, INTERESTS, LAPSE_LINE, REFERRAL_LINE, WPM,
  busyFromEvents, effectiveWeeks, friendMessage, gcalLink, isAdult, isTeen, kindForVenue, mondayOf, niceTime, outcomesFor, parseIcs,
  placeInWeek, planFor, project, rateIndex, safetyFor, shareLinks, titleFor, toIcs, toMin, toggleSlot,
} from "./plan";

const ActivityFinder = lazy(() => import("./ActivityFinder.jsx"));
const R = rateIndex(RATES);
const KEY = "relish-you-v1";
const DEFAULT = {
  step: "create", age: null, name: "",
  look: { skin: 3, hair: "short", hairColor: 0, top: 0, bottom: 3 },
  now: { moveDays: 1, cookNights: 2, sleep: "mixed", friends: false },
  body: { heightCm: "", weightKg: "" },
  mode: null, effort: 1, interests: [], outcomes: [], months: 6, wake: "07:00", friend: false, note: "",
  busy: [], venues: {},
};

// ---------- local state (this device only) ----------
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    const s = JSON.parse(raw);
    return { ...DEFAULT, ...s, look: { ...DEFAULT.look, ...s.look }, now: { ...DEFAULT.now, ...s.now }, body: { ...DEFAULT.body, ...s.body } };
  } catch { return DEFAULT; }
}
function useStore() {
  const [s, setS] = useState(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked: still works */ } }, [s]);
  const set = (patch) => setS((p) => ({ ...p, ...(typeof patch === "function" ? patch(p) : patch) }));
  const reset = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } setS(DEFAULT); };
  return [s, set, reset];
}

// ---------- shell ----------
function Shell({ children }) {
  const on = useSound();
  useEffect(() => {
    const prev = document.title;
    document.title = "Future You · Relish";
    return () => { document.title = prev; };
  }, []);
  return (
    <MotionConfig reducedMotion={FORCE_MOTION ? "never" : "user"}>
      <div className={`story pk yu${FORCE_MOTION ? " force-motion" : ""}`}>
        <a className="st-skip" href="#yu-main">Skip to Future You</a>
        <nav className="st-bar pk-bar" aria-label="Relish">
          <Link to="/" className="st-bar-home" aria-label="Relish home"><RelishLogo variant="pom" size={0.56} /></Link>
          <span className="pk-bar-r">
            <button type="button" className="pk-sound" aria-pressed={on} onClick={() => setSound(!on)}>{on ? "🔊 Sound on" : "🔈 Sound off"}</button>
            <Link to="/articles" className="st-bar-atlas">Articles →</Link>
          </span>
        </nav>
        <FxLayer />
        {children}
        <footer className="st-foot">
          <p>Every rate here comes from a public guideline or a study we read, listed under "How we got this". The game stats are a picture of habits, not a measurement of you.</p>
          <p><Link to="/articles">All articles</Link> · <Link to="/for">Find your corner</Link> · <Link to="/play">The arcade</Link></p>
        </footer>
      </div>
    </MotionConfig>
  );
}

// ---------- small controls ----------
function Radios({ label, value, options, onChange, render, className = "yu-chips", itemClass = "yu-chip", help }) {
  return (
    <fieldset className="yu-field">
      <legend>{label}</legend>
      {help && <p className="yu-help">{help}</p>}
      <div className={className} role="radiogroup" aria-label={label}>
        {options.map((o) => {
          const v = o.value ?? o.id;
          return (
            <button key={String(v)} type="button" role="radio" aria-checked={value === v} className={itemClass}
              style={o.style} aria-label={o.aria} onClick={() => { sfx.tap(); onChange(v); }}>
              {render ? render(o) : o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
function Toggles({ label, values, options, onChange, help }) {
  return (
    <fieldset className="yu-field">
      <legend>{label}</legend>
      {help && <p className="yu-help">{help}</p>}
      <div className="yu-chips">
        {options.map((o) => {
          const on = values.includes(o.id);
          return (
            <button key={o.id} type="button" className="yu-chip" aria-pressed={on}
              onClick={(e) => { sfx.pop(on ? -2 : 2); if (!on) burstAt(e.currentTarget, { n: 8, spread: 0.5 }); onChange(on ? values.filter((x) => x !== o.id) : [...values, o.id]); }}>
              <span aria-hidden="true">{o.emoji}</span> {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function HelpCard({ kind, teen }) {
  const c = SAFETY[kind];
  if (!c) return null;
  return (
    <section className="yu-help-card" role="alert" aria-labelledby="yu-help-t">
      <h2 id="yu-help-t">{c.title}</h2>
      <p>{c.body}</p>
      <ul>{c.lines.map((l) => <li key={l.label}>{l.href ? (l.href.startsWith("/") ? <Link to={l.href}>{l.label}</Link> : <a href={l.href}>{l.label}</a>) : l.label}</li>)}</ul>
      {teen && <p style={{ marginTop: 12 }}>There's a page made for 13 to 17 year olds: <Link to="/for/teens">Relish for teens →</Link></p>}
    </section>
  );
}

// ---------- step 1: character creation ----------
function Create({ s, set, next }) {
  const adult = isAdult(s.age);
  const teen = isTeen(s.age);
  const kg = Number(s.body.weightKg);
  const kgBad = s.body.weightKg !== "" && (!Number.isFinite(kg) || kg < 30 || kg > 250);
  return (
    <div className="yu-create">
      <div className="yu-create-av">
        <Avatar look={s.look} size={1.15} label="You, now" />
        <p className="yu-namecard" aria-live="polite">{s.name || " "}</p>
      </div>
      <div className="yu-panel">
        <section className="yu-card" aria-labelledby="yu-age-t">
          <h2 id="yu-age-t">First: how old are you?</h2>
          <p>So the plan fits you. Sleep needs, activity guidelines and what we'll ask all change with age.</p>
          <Radios label="Age" value={s.age} options={AGE_BANDS} onChange={(age) => set((p) => ({ age, outcomes: p.outcomes.filter((o) => outcomesFor(age).some((x) => x.id === o)), body: isAdult(age) ? p.body : { heightCm: "", weightKg: "" } }))} />
          {s.age === "u13" && (
            <div className="yu-stop" style={{ marginTop: 14 }}>
              Future You is built for 13 and up. For younger cooks and movers, the best plan is one you make with a grown-up at home: <Link to="/for">find your corner of Relish</Link> together.
            </div>
          )}
          {teen && <p className="yu-help" style={{ marginTop: 12 }}>For 13 to 17: no weight, no body goals here, just skills, strength, sleep and food that fuels what you love. There's also a page made for you: <Link to="/for/teens" style={{ color: "var(--yu-hi)" }}>Relish for teens</Link>.</p>}
        </section>

        {s.age && s.age !== "u13" && (<>
          <section className="yu-card" aria-labelledby="yu-look-t">
            <h2 id="yu-look-t">Make your character</h2>
            <p>Same person now and later. What changes is the gear and the stats.</p>
            <label className="yu-num" style={{ marginTop: 6 }}>Name (optional)
              <input className="yu-input" maxLength={24} value={s.name} onChange={(e) => set({ name: e.target.value })} placeholder="Future legend" />
            </label>
            <Radios label="Skin" value={s.look.skin} itemClass="yu-sw" onChange={(v) => set((p) => ({ look: { ...p.look, skin: v } }))}
              options={SKINS.map((c, i) => ({ value: i, aria: `Skin tone ${i + 1} of ${SKINS.length}`, style: { "--c": c } }))} render={() => null} />
            <Radios label="Hair" value={s.look.hair} onChange={(v) => set((p) => ({ look: { ...p.look, hair: v } }))} options={HAIR_STYLES} />
            <Radios label={s.look.hair === "wrap" ? "Wrap colour" : "Hair colour"} value={s.look.hairColor} itemClass="yu-sw" onChange={(v) => set((p) => ({ look: { ...p.look, hairColor: v } }))}
              options={(s.look.hair === "wrap" ? OUTFITS.map((c, i) => ({ id: String(i), c })) : HAIR_COLORS).map((h, i) => ({ value: i, aria: h.id, style: { "--c": h.c } }))} render={() => null} />
            <Radios label="Top" value={s.look.top} itemClass="yu-sw" onChange={(v) => set((p) => ({ look: { ...p.look, top: v } }))}
              options={OUTFITS.map((c, i) => ({ value: i, aria: `Top colour ${i + 1}`, style: { "--c": c } }))} render={() => null} />
            <Radios label="Bottoms" value={s.look.bottom} itemClass="yu-sw" onChange={(v) => set((p) => ({ look: { ...p.look, bottom: v } }))}
              options={OUTFITS.map((c, i) => ({ value: i, aria: `Bottoms colour ${i + 1}`, style: { "--c": c } }))} render={() => null} />
          </section>

          <section className="yu-card" aria-labelledby="yu-now-t">
            <h2 id="yu-now-t">Where you are now</h2>
            <p>Rough answers are perfect. These set your starting stats; nobody is grading.</p>
            <Radios label="Moving on purpose" value={s.now.moveDays} onChange={(v) => set((p) => ({ now: { ...p.now, moveDays: v } }))}
              options={[{ value: 0, label: "Rarely" }, { value: 1, label: "Once a week" }, { value: 2, label: "Twice a week" }, { value: 3, label: "3+ a week" }]} />
            <Radios label="Dinners you cook in a week" value={s.now.cookNights} onChange={(v) => set((p) => ({ now: { ...p.now, cookNights: v } }))}
              options={[{ value: 1, label: "0 to 1" }, { value: 2, label: "2 to 3" }, { value: 4, label: "4 to 5" }, { value: 6, label: "6 to 7" }]} />
            <Radios label="Sleep lately" value={s.now.sleep} onChange={(v) => set((p) => ({ now: { ...p.now, sleep: v } }))}
              options={[{ value: "under", label: "Short most nights" }, { value: "mixed", label: "Hit and miss" }, { value: "enough", label: "Mostly enough" }]} />
            <Radios label="Doing things with people" value={s.now.friends} onChange={(v) => set((p) => ({ now: { ...p.now, friends: v } }))}
              options={[{ value: false, label: "Mostly solo" }, { value: true, label: "Often with people" }]} />
          </section>

          {adult && (
            <section className="yu-card" aria-labelledby="yu-body-t">
              <h2 id="yu-body-t">Optional: height and weight</h2>
              <p>Skip this if you like; everything still works. We use weight for one thing only: a protein range in grams a day. No BMI, no target weight, no body picture.</p>
              <div className="yu-row">
                <label className="yu-num">Height (cm)
                  <input className="yu-input" inputMode="decimal" autoComplete="off" value={s.body.heightCm} onChange={(e) => set((p) => ({ body: { ...p.body, heightCm: e.target.value.replace(/[^0-9.]/g, "").slice(0, 5) } }))} />
                </label>
                <label className="yu-num">Weight (kg)
                  <input className="yu-input" inputMode="decimal" autoComplete="off" aria-invalid={kgBad} value={s.body.weightKg} onChange={(e) => set((p) => ({ body: { ...p.body, weightKg: e.target.value.replace(/[^0-9.]/g, "").slice(0, 5) } }))} />
                </label>
              </div>
              {kgBad && <p className="yu-help" style={{ marginTop: 8 }}>That number looks off, so we'll leave protein grams out. Fix it or leave it blank; both are fine.</p>}
              <div className="yu-private"><span aria-hidden="true">🔒</span><span><b>Stays on this device.</b> Saved in this browser only, never sent anywhere, never in a link. Height isn't used for any number; it's just on your card. <button type="button" className="yu-linkbtn" onClick={() => set({ body: { heightCm: "", weightKg: "" } })}>Forget these</button></span></div>
            </section>
          )}

          <div className="yu-nav">
            <span />
            <button type="button" className="pk-btn is-big" onClick={() => { sfx.whoosh(); next(); }}>Choose your path →</button>
          </div>
        </>)}
      </div>
    </div>
  );
}

// ---------- step 2: the path ----------
function Path({ s, set, back, go }) {
  const outs = outcomesFor(s.age);
  const can = s.mode === "effort" || (s.mode === "outcome" && s.outcomes.length > 0);
  const eff = EFFORTS[s.effort];
  return (
    <div className="yu-panel" style={{ marginTop: 18 }}>
      <section className="yu-card" aria-labelledby="yu-mode-t">
        <h2 id="yu-mode-t">Pick your path</h2>
        <div className="yu-modes" role="radiogroup" aria-labelledby="yu-mode-t">
          <button type="button" role="radio" aria-checked={s.mode === "effort"} className="yu-mode" onClick={() => { sfx.pop(3); set({ mode: "effort" }); }}>
            <i aria-hidden="true">🎚️</i><b>Effort → Future</b><span>Say how much you'll put in and what you're into. See who you become if you stick with it, bad weeks included.</span>
          </button>
          <button type="button" role="radio" aria-checked={s.mode === "outcome"} className="yu-mode is-out" onClick={() => { sfx.pop(5); set({ mode: "outcome" }); }}>
            <i aria-hidden="true">🎯</i><b>Outcome → Plan</b><span>Pick where you want to be in a few months. See what it takes, and whether the clock is kind.</span>
          </button>
        </div>
      </section>

      {s.mode === "effort" && (
        <section className="yu-card" aria-labelledby="yu-eff-t">
          <h2 id="yu-eff-t">How much, and what's fun?</h2>
          <div className="yu-field yu-slider">
            <label className="yu-label" htmlFor="yu-effort">Effort</label>
            <input id="yu-effort" type="range" min={0} max={2} step={1} value={s.effort} aria-valuetext={eff.label}
              onChange={(e) => { sfx.pop(Number(e.target.value) * 3); set({ effort: Number(e.target.value) }); }} />
            <div className="yu-slider-ticks" aria-hidden="true">{EFFORTS.map((x) => <span key={x.id} className={x.id === s.effort ? "is-on" : ""}>{x.label}</span>)}</div>
            <p className="yu-effort-blurb" aria-live="polite"><b>{eff.label}.</b> {eff.blurb}</p>
          </div>
          <Toggles label="What you're into" values={s.interests} onChange={(v) => set({ interests: v })} options={INTERESTS} help="Pick any. None is fine too: we'll start you with walks." />
        </section>
      )}

      {s.mode === "outcome" && (
        <section className="yu-card" aria-labelledby="yu-out-t">
          <h2 id="yu-out-t">Where do you want to be?</h2>
          <Toggles label="Pick one or a few" values={s.outcomes} onChange={(v) => set({ outcomes: v })} options={outs.map((o) => ({ ...o, label: o.id === "sleep7" ? (isTeen(s.age) ? "Sleep 8+ hours most nights" : "Sleep 7+ hours most nights") : o.label }))}
            help={isAdult(s.age) ? "\"Look and feel stronger\" and \"lose some fat\" come as habits, never a number for your body." : undefined} />
        </section>
      )}

      {s.mode && (
        <section className="yu-card" aria-labelledby="yu-when-t">
          <h2 id="yu-when-t">When, and a few details</h2>
          <Radios label="How far ahead" value={s.months} onChange={(v) => set({ months: v })} options={HORIZONS.map((h) => ({ value: h, label: `${h} months` }))} />
          <div className="yu-row" style={{ marginTop: 14 }}>
            <label className="yu-num">Usual wake-up time
              <input className="yu-input" type="time" value={s.wake} onChange={(e) => set({ wake: e.target.value || "07:00" })} />
            </label>
            <label className="yu-chip" style={{ alignSelf: "end" }}>
              <input type="checkbox" checked={s.friend} onChange={(e) => set({ friend: e.target.checked })} style={{ width: 20, height: 20, accentColor: "var(--g-mango)" }} />
              I'd bring a friend sometimes
            </label>
          </div>
          <label className="yu-num" style={{ marginTop: 14 }}>Anything Relish should know? (optional, stays on this device)
            <textarea className="yu-input" maxLength={400} value={s.note} onChange={(e) => set({ note: e.target.value })} placeholder="e.g. night shifts, bad knee, I hate running but love dancing" />
          </label>
        </section>
      )}

      <div className="yu-nav">
        <button type="button" className="pk-btn is-ghost" onClick={back}>← Back</button>
        <button type="button" className="pk-btn is-big" disabled={!can} aria-disabled={!can} onClick={go}>Show me Future Me ✨</button>
      </div>
    </div>
  );
}

// ---------- step 3: the reveal ----------
function StatSheet({ stats, months }) {
  const reduced = useReducedMotion();
  const spring = (i) => ({ type: "spring", stiffness: 55, damping: 13, delay: reduced ? 0 : 0.6 + i * 0.14 });
  return (
    <section className="yu-card yu-sheet" aria-labelledby="yu-sheet-t">
      <h2 id="yu-sheet-t" className="yu-h">Character sheet</h2>
      {stats.map((st, i) => (
        <div key={st.id} className="yu-stat" style={{ "--c": st.color }}>
          <span className="yu-stat-name">{st.label}</span>
          <div className="yu-bar" role="img" aria-label={`${st.label}: now ${st.now}; in ${months} months ${st.rough} even with a rough month, ${st.likely} if most weeks go to plan (out of 100, a game stat)`}>
            <motion.i className="yu-bar-likely" initial={reduced ? false : { width: `${st.now}%` }} animate={{ width: `${st.likely}%` }} transition={spring(i)} />
            <motion.i className="yu-bar-rough" initial={reduced ? false : { width: `${st.now}%` }} animate={{ width: `${st.rough}%` }} transition={spring(i)} />
            <i className="yu-bar-now" style={{ left: `${st.now}%` }} />
          </div>
          <span className="yu-stat-val" aria-hidden="true">{st.now}→{st.rough === st.likely ? st.likely : `${st.rough}–${st.likely}`}</span>
        </div>
      ))}
      <p className="yu-legend"><span><i className="l-now" />now</span><span><i className="l-rough" />even with a rough month</span><span><i className="l-likely" />if you stick to it most weeks</span></p>
    </section>
  );
}

function Weeks({ months }) {
  const e = effectiveWeeks(months);
  return (
    <section className="yu-card" aria-labelledby="yu-weeks-t">
      <h2 id="yu-weeks-t" className="yu-h">We planned for real life</h2>
      <p className="yu-help">Plans that expect perfect weeks break. {R["gym-dropout"].text} So we counted your weeks generously:</p>
      <div className="yu-weeks">
        <div><b>{Math.round(e.weeks)}</b><span>weeks on the calendar</span></div>
        <div><b>{Math.round(e.likely)}</b><span>good weeks if most go to plan</span></div>
        <div><b>{Math.round(e.rough)}</b><span>even with a rough month</span></div>
      </div>
      <ul className="yu-assume">
        {ASSUMPTIONS.slice(0, 3).map((a) => <li key={a.id}><span className="yu-tag">Our assumption</span>{a.text}</li>)}
      </ul>
      <p className="yu-help" style={{ marginTop: 10 }}>{R["habit-missed-day"].text}</p>
      <p className="yu-lapse">{LAPSE_LINE}</p>
    </section>
  );
}

function Milestones({ ms }) {
  const reduced = useReducedMotion();
  return (
    <section className="yu-card" aria-labelledby="yu-ms-t">
      <h2 id="yu-ms-t" className="yu-h">What you could unlock</h2>
      <ul className="yu-miles">
        {ms.map((m, i) => (
          <li key={m.id} className="yu-mile" style={{ "--c": m.rough ? "#86a24c" : "#e3a33b" }}>
            <span className="yu-mile-t">{GEAR[m.gear]?.emoji ? <span aria-hidden="true">{GEAR[m.gear].emoji} </span> : null}{m.text}
              <em className={m.rough ? "is-yes" : m.likely ? "is-likely" : "is-later"}>{m.rough ? "Even with a rough month" : m.likely ? "If most weeks go to plan" : `About ${m.pctLikely}% there`}</em>
            </span>
            <div className="yu-bar" aria-hidden="true">
              <motion.i className="yu-bar-likely" initial={reduced ? false : { width: 0 }} animate={{ width: `${m.pctLikely}%` }} transition={{ type: "spring", stiffness: 50, damping: 14, delay: reduced ? 0 : 1 + i * 0.1 }} />
              <motion.i className="yu-bar-rough" initial={reduced ? false : { width: 0 }} animate={{ width: `${m.pctRough}%` }} transition={{ type: "spring", stiffness: 50, damping: 14, delay: reduced ? 0 : 1 + i * 0.1 }} />
            </div>
            <small className="yu-help" style={{ margin: 0 }}>Needs about {Math.round(m.needWeeks)} good weeks. {m.rateIds.map((id) => <a key={id} className="yu-cite" href={R[id].sourceUrl} target="_blank" rel="noreferrer" style={{ marginRight: 8 }}>{R[id].sourceLabel}</a>)}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Outcomes({ outs }) {
  if (!outs.length) return null;
  const body = outs.some((o) => o.body);
  return (
    <section className="yu-card" aria-labelledby="yu-outs-t">
      <h2 id="yu-outs-t" className="yu-h">Is the clock kind?</h2>
      <div className="yu-outs">
        {outs.map((o) => (
          <article key={o.id} className={`yu-out v-${o.verdict}`}>
            <h3><span aria-hidden="true">{o.emoji}</span> {o.label}</h3>
            <p className="yu-verdict">{o.line}</p>
            <p>{o.what}</p>
          </article>
        ))}
      </div>
      {body && (
        <div className="yu-care">
          <p><b>The lapse script.</b> {LAPSE_LINE} One meal is one meal; no repaying, no punishing.</p>
          <p>{REFERRAL_LINE}</p>
        </div>
      )}
    </section>
  );
}

function PlanList({ plan }) {
  const groups = {};
  for (const x of plan.sessions) {
    if (!groups[x.kind]) groups[x.kind] = { ...x, n: 0, mins: [] };
    groups[x.kind].n += 1;
    groups[x.kind].mins.push(x.minutes);
  }
  const cite = (id) => <a className="yu-cite" href={R[id].sourceUrl} target="_blank" rel="noreferrer">{R[id].sourceLabel}</a>;
  const p = plan.protein;
  return (
    <section className="yu-card" aria-labelledby="yu-plan-t">
      <h2 id="yu-plan-t" className="yu-h">Your week</h2>
      <ul className="yu-planlist">
        {Object.values(groups).map((g) => (
          <li key={g.kind}><i aria-hidden="true">{g.emoji}</i><span><b>{g.venueName ? `${g.label} at ${g.venueName}` : g.label}</b> × {g.n} a week, {[...new Set(g.mins)].join(" or ")} min</span></li>
        ))}
        <li><i aria-hidden="true">⏱️</i><span>{plan.minutes} planned minutes a week across {plan.sessions.length} sessions{plan.strengthDays ? ` (${plan.strengthDays} of them strength)` : ""}.{plan.teen ? " These are the planned ones; walking, PE and play are the rest of your day." : ""}
          <small>{plan.teen ? R["cdc-teen-activity"].text : R["cdc-adult-aerobic"].text} {plan.teen ? R["cdc-teen-strength"].text : R["cdc-adult-strength"].text} {cite(plan.guideline.rateId)}</small></span></li>
        <li><i aria-hidden="true">🍳</i><span><b>{plan.cookNights} cook nights.</b> Make extra on one and it covers the next.
          <small>{R["cook-frequency"].text} {cite("cook-frequency")}</small></span></li>
        <li><i aria-hidden="true">😴</i><span><b>Lights out around {niceTime(toMin(plan.sleep.bed))}, up at {niceTime(toMin(plan.sleep.wake))}</b>, same time every day. Screens off around {niceTime(toMin(plan.sleep.windDown))}.
          <small>CDC: {plan.sleep.hoursText} for your age. {cite(plan.sleep.rateIds[0])}</small></span></li>
        <li><i aria-hidden="true">🥚</i><span>
          {p.perDay
            ? <><b>Protein: about {p.perDay[0]}–{p.perDay[1]} g a day</b>, across {p.stops} protein stops of roughly {p.perStop[0]}–{p.perStop[1]} g: dal, curd, eggs, paneer, chana, tofu, fish or chicken.
              <small>{p.gkg[0]}–{p.gkg[1]} g per kg a day. {p.rateIds.filter((id) => id !== "protein-spread").map((id) => <span key={id}>{R[id].text} </span>)} {cite(p.rateIds[0])}</small></>
            : <><b>Protein at every meal</b>: {p.stops} protein stops a day, like dal at lunch, curd or eggs at breakfast, chana as a snack, paneer or tofu at dinner.
              <small>{R["protein-spread"].text} {cite("protein-spread")}</small></>}
        </span></li>
      </ul>
    </section>
  );
}

function ShareBox({ e, onClose }) {
  const [msg, setMsg] = useState(() => friendMessage(e));
  const [said, setSaid] = useState("");
  const can = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const links = shareLinks(msg);
  const copy = async () => {
    try { await navigator.clipboard.writeText(msg); setSaid("Copied. Paste it wherever your friends are."); sfx.good(); } catch { setSaid("Couldn't copy here; select the text above and copy it."); }
  };
  return (
    <div className="yu-share">
      <label className="yu-num">Your message (edit it, it's yours)
        <textarea className="yu-input" value={msg} onChange={(ev) => setMsg(ev.target.value)} maxLength={300} />
      </label>
      <div className="yu-evbtns">
        {can && <button type="button" className="yu-mini" onClick={() => navigator.share({ text: msg }).catch(() => {})}>📤 Share…</button>}
        <button type="button" className="yu-mini" onClick={copy}>📋 Copy</button>
        <a className="yu-mini" href={links.sms}>💬 Text it</a>
        <a className="yu-mini" href={links.whatsapp} target="_blank" rel="noreferrer">🟢 WhatsApp</a>
        <button type="button" className="yu-mini" onClick={onClose}>Close</button>
      </div>
      {said && <p className="yu-status" role="status">{said}</p>}
      <small className="yu-help" style={{ margin: 0 }}>You send it; Relish never messages anyone. Why bother? {R["friends-stick"].text}</small>
    </div>
  );
}

function WeekCalendar({ plan, busy, setBusy, months }) {
  const { placed, unplaced } = useMemo(() => placeInWeek(plan, busy), [plan, busy]);
  const [sel, setSel] = useState(null);
  const [share, setShare] = useState(null);
  const [focus, setFocus] = useState({ d: 0, r: 24 });
  const [status, setStatus] = useState("");
  const gridRef = useRef(null);
  const paint = useRef(null);
  const mouseDown = useRef(false);
  const weeks = Math.max(1, Math.round(months * WPM));
  const rows = (GRID.end - GRID.start) / GRID.step;
  const busyAt = (d, t) => busy.find((b) => b.day === d && b.start <= t && b.end >= t + GRID.step);

  useEffect(() => {
    const up = () => { paint.current = null; };
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  }, []);

  const apply = (d, r, force) => setBusy((b) => toggleSlot(b, d, GRID.start + r * GRID.step, force));
  const onKey = (e) => {
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], Home: [-7, 0], End: [7, 0] }[e.key];
    if (!m) return;
    e.preventDefault();
    const d = Math.max(0, Math.min(6, focus.d + m[0])); const r = Math.max(0, Math.min(rows - 1, focus.r + m[1]));
    setFocus({ d, r });
    gridRef.current?.querySelector(`[data-cell="${d}-${r}"]`)?.focus();
  };
  const onFile = (ev) => {
    const f = ev.target.files?.[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const events = parseIcs(String(rd.result || ""));
        const blocks = busyFromEvents(events, mondayOf(new Date()));
        setBusy((b) => [...b.filter((x) => !x.imported), ...blocks]);
        setStatus(`Read ${events.length} events on this device and marked ${blocks.length} busy blocks. Nothing was uploaded.`);
        sfx.good();
      } catch { setStatus("Couldn't read that file. Is it an .ics calendar export?"); }
    };
    rd.readAsText(f);
    ev.target.value = "";
  };
  const download = () => {
    const ics = toIcs(placed, { weeks, daily: [{ label: "Wind down: screens off", start: toMin(plan.sleep.windDown), minutes: 30 }] });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "relish-future-you.ics"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setStatus(`Downloaded ${placed.length} weekly events for ${weeks} weeks, plus a nightly wind-down. Open the file to add them to your calendar.`);
    sfx.good();
  };
  const pick = (id) => {
    setSel(id);
    setTimeout(() => document.getElementById(`yu-ev-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 30);
  };

  const cells = [];
  for (let r = 0; r < rows; r++) {
    const t = GRID.start + r * GRID.step;
    if (r % 2 === 0) cells.push(<span key={`t${r}`} className="yu-week-t" style={{ gridRow: `${r + 2} / span 2` }} aria-hidden="true">{niceTime(t)}</span>);
    for (let d = 0; d < 7; d++) {
      const b = busyAt(d, t);
      cells.push(
        <button key={`${d}-${r}`} type="button" data-cell={`${d}-${r}`} className={`yu-cell${r % 2 === 0 ? " is-hour" : ""}${b?.imported ? " is-imported" : ""}`}
          style={{ gridColumn: d + 2, gridRow: r + 2 }} tabIndex={focus.d === d && focus.r === r ? 0 : -1} aria-pressed={!!b}
          aria-label={`${DAY_LONG[d]} ${niceTime(t)}, ${b ? "busy" : "free"}`}
          onFocus={() => setFocus({ d, r })}
          onPointerDown={(e) => { if (e.pointerType !== "mouse") return; mouseDown.current = true; paint.current = !b; apply(d, r, !b); }}
          onPointerEnter={() => { if (paint.current != null) apply(d, r, paint.current); }}
          onClick={() => { if (mouseDown.current) { mouseDown.current = false; return; } apply(d, r); }} />,
      );
    }
  }

  return (
    <section className="yu-card yu-cal" aria-labelledby="yu-cal-t">
      <h2 id="yu-cal-t" className="yu-h">Your new week</h2>
      <p className="yu-help">Tap (or drag) to mark when you're busy; the plan moves around you. Arrow keys work too.</p>
      <div className="yu-cal-tools">
        <label className="pk-btn is-ghost yu-file">📥 Import a calendar (.ics)
          <input type="file" accept=".ics,text/calendar" onChange={onFile} />
        </label>
        <button type="button" className="pk-btn" onClick={download} disabled={!placed.length}>📅 Download .ics</button>
        {busy.length > 0 && <button type="button" className="yu-mini" onClick={() => { setBusy([]); setStatus("Cleared your busy blocks."); }}>Clear busy blocks</button>}
      </div>
      {status && <p className="yu-status" role="status">{status}</p>}
      <div className="yu-week" ref={gridRef} role="group" aria-label="Week planner, Monday to Sunday, 6am to 10pm. Each cell is a half hour; press to mark busy." onKeyDown={onKey}>
        <span className="yu-week-h" style={{ gridColumn: 1 }} />
        {DAYS.map((d, i) => <span key={d} className="yu-week-h" style={{ gridColumn: i + 2 }}>{d}</span>)}
        {cells}
        {placed.map((e) => (
          <button key={e.id} type="button" tabIndex={-1} className={`yu-ev${e.kind === "cook" ? " is-cook" : ""}${e.strength ? " is-strength" : ""}${sel === e.id ? " is-sel" : ""}`}
            style={{ gridColumn: e.day + 2, gridRow: `${(e.start - GRID.start) / GRID.step + 2} / span ${Math.ceil((e.end - e.start) / GRID.step)}` }}
            onClick={() => pick(e.id)} aria-hidden="true">
            <span>{e.emoji}</span><span>{e.label}</span>
          </button>
        ))}
      </div>
      {unplaced.length > 0 && <p className="yu-help" style={{ marginTop: 10 }}>No free slot for: {unplaced.map((u) => u.label).join(", ")}. Free up a block, or let that one float.</p>}
      <ul className="yu-evlist" aria-label="Planned sessions">
        {placed.map((e) => (
          <li key={e.id} id={`yu-ev-${e.id}`} className={sel === e.id ? "is-sel" : ""}>
            <span className="yu-evlist-t"><span aria-hidden="true">{e.emoji} </span>{titleFor(e)}<small>{DAY_LONG[e.day]}, {niceTime(e.start)} to {niceTime(e.end)} · weekly for {weeks} weeks</small></span>
            <div className="yu-evbtns">
              <a className="yu-mini" href={gcalLink(e, { weeks })} target="_blank" rel="noreferrer">➕ Add to Google Calendar</a>
              <button type="button" className="yu-mini" aria-expanded={share === e.id} onClick={() => { sfx.pop(4); setShare(share === e.id ? null : e.id); }}>👋 Ask a friend</button>
            </div>
            {share === e.id && <ShareBox e={e} onClose={() => setShare(null)} />}
          </li>
        ))}
      </ul>
      <p className="yu-note"><b>Why not connect Google or Outlook directly?</b> That needs Relish to pass Google's and Microsoft's app verification, which the owner has to set up. Until then, import and export .ics files: they're read and made right here in your browser, and nothing leaves your device. (Google Calendar: Settings → Import &amp; export → Export, then unzip.) The links and the file carry only titles and times.</p>
    </section>
  );
}

function FinderSlot({ interests, venues, onPick, onRemove }) {
  const picked = Object.entries(venues);
  return (
    <section className="yu-card yu-finder" aria-labelledby="yu-find-t">
      <h2 id="yu-find-t" className="yu-h">Near you</h2>
      <p className="yu-help">Find a place for it. Pick one and it lands in your week, ready to share.</p>
      <Suspense fallback={<p className="yu-help">Looking around…</p>}>
        <ActivityFinder interests={interests} onPick={onPick} />
      </Suspense>
      {picked.length > 0 && (
        <ul className="yu-picked" aria-label="Picked places">
          {picked.map(([k, v]) => (
            <li key={k}><button type="button" className="yu-chip" aria-pressed="true" onClick={() => onRemove(k)} aria-label={`Remove ${v.name}`}>{INTEREST[k]?.emoji} {v.name} ✕</button></li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Drawer({ ids }) {
  const used = ids.map((id) => R[id]).filter(Boolean);
  return (
    <details className="yu-drawer">
      <summary>How we got this</summary>
      <h3>The rates we used ({used.length})</h3>
      <ol className="yu-rates">
        {used.map((r) => <li key={r.id}>{r.text} <a href={r.sourceUrl} target="_blank" rel="noreferrer">{r.sourceLabel}</a></li>)}
      </ol>
      <h3>Our assumptions (not research)</h3>
      <ul className="yu-assume">{ASSUMPTIONS.map((a) => <li key={a.id}><span className="yu-tag">Our assumption</span>{a.text}</li>)}</ul>
      <h3>What the stats are</h3>
      <p className="yu-help">Game stats from 0 to 100: where you said you are now, grown toward a cap by how many good weeks you'd get and how long the sources say that kind of habit or programme takes. They are a picture of habits, not a test result. Two bars, because nobody gets perfect weeks.</p>
      <h3>Privacy</h3>
      <p className="yu-help">Everything you entered lives in this browser's storage only. Nothing is sent to Relish or anyone else, and nothing goes in a link. Calendar files are read and made on your device.</p>
    </details>
  );
}

function Reveal({ s, set, edit, restart, noteSafety }) {
  const reduced = useReducedMotion();
  const futureRef = useRef(null);
  const input = useMemo(() => ({
    age: s.age, mode: s.mode, effort: s.effort, interests: s.interests, outcomes: s.outcomes, months: s.months, wake: s.wake,
    weightKg: isAdult(s.age) && s.body.weightKg !== "" ? Number(s.body.weightKg) : undefined, now: s.now, friend: s.friend, venues: s.venues,
  }), [s]);
  const plan = useMemo(() => planFor(input, RATES), [input]);
  const pr = useMemo(() => (plan.safety || plan.blocked ? null : project(input, plan, RATES)), [input, plan]);
  const stop = noteSafety && noteSafety !== "food" ? noteSafety : plan.safety;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (stop || !pr || reduced) return undefined;
    sfx.whoosh();
    const ts = [setTimeout(() => { confetti(150); sfx.win(); burstAt(futureRef.current, { n: 30, spread: 1.2 }); }, 900)];
    pr.gear.forEach((g, i) => ts.push(setTimeout(() => {
      sfx.pop(i + 2);
      const el = futureRef.current;
      if (el) { const r = el.getBoundingClientRect(); pop(r.left + r.width / 2, r.top + 30, `+ ${GEAR[g]?.label}`, "#e9c84d"); }
    }, 600 + i * 280)));
    return () => ts.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (stop) {
    return (
      <div className="yu-panel" style={{ marginTop: 18 }}>
        <HelpCard kind={stop} teen={plan.teen || isTeen(s.age)} />
        <div className="yu-foot-btns"><button type="button" className="pk-btn is-ghost" onClick={edit}>← Change my choices</button></div>
      </div>
    );
  }
  if (!pr) return null;

  const finderInterests = [...new Set([...plan.sessions.map((x) => x.kind).filter((k) => INTEREST[k] || k === "walk" || k === "strength"), ...s.interests])];
  const onPick = (v) => {
    if (!v) return;
    let k = kindForVenue(v.kind, finderInterests[0] || null);
    const has = (kind) => plan.sessions.some((x) => x.kind === kind);
    if (k === "lifting" && !has("lifting") && has("strength")) k = "strength";
    if (!k) return;
    sfx.good();
    set((p) => ({ venues: { ...p.venues, [k]: { id: v.id, name: v.name, kind: v.kind, address: v.address || "", website: v.website || "" } } }));
  };
  const ids = [...new Set([...plan.rateIds, ...pr.rateIds, "gym-dropout", "habit-missed-day", "friends-stick", "cook-frequency"])];
  const d = COMMUNITY.diya;
  const levelNow = Math.max(1, Math.round(pr.stats.reduce((a, x) => a + x.now, 0) / pr.stats.length / 10));
  const levelThen = Math.max(levelNow, Math.round(pr.stats.reduce((a, x) => a + x.likely, 0) / pr.stats.length / 10));

  return (
    <div style={{ marginTop: 10 }}>
      {noteSafety === "food" && <HelpCard kind="food" />}
      <header className="yu-reveal-head">
        <motion.span className="yu-levelup" initial={reduced ? false : { scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: -3 }} transition={{ type: "spring", stiffness: 220, damping: 10, delay: reduced ? 0 : 0.9 }}>LEVEL {levelNow} → {levelThen}</motion.span>
        <h2 className="yu-title" style={{ fontSize: "clamp(40px, 7vw, 84px)", marginTop: 14 }}>{s.name ? `${s.name}, ` : "You, "}<span>in {s.months} months</span></h2>
      </header>
      <div className="yu-duo">
        <div className="yu-duo-side">
          <Avatar look={s.look} size={0.82} label="" still />
          <h3>Now</h3><small>Lv {levelNow}</small>
        </div>
        <span className="yu-arrow" aria-hidden="true">→</span>
        <div className="yu-duo-side" ref={futureRef}>
          <Avatar look={s.look} gear={pr.gear} size={0.92} drop label="" glow="#e9c84d" />
          <h3>In {s.months} months</h3><small>Lv {levelThen}</small>
          {pr.gear.length > 0 && <ul className="yu-gearlist" aria-label="Gear earned">{pr.gear.map((g) => <li key={g}>{GEAR[g]?.emoji} {GEAR[g]?.label}</li>)}</ul>}
        </div>
      </div>

      <StatSheet stats={pr.stats} months={s.months} />
      <div className="yu-grid2">
        <Weeks months={s.months} />
        <Milestones ms={pr.milestones} />
      </div>
      <div style={{ marginTop: 18 }}><Outcomes outs={pr.outcomes} /></div>
      <div className="yu-grid2"><PlanList plan={plan} /></div>
      <WeekCalendar plan={plan} busy={s.busy} months={s.months} setBusy={(f) => set((p) => ({ busy: typeof f === "function" ? f(p.busy) : f }))} />
      <FinderSlot interests={finderInterests} venues={s.venues} onPick={onPick}
        onRemove={(k) => set((p) => { const v = { ...p.venues }; delete v[k]; return { venues: v }; })} />

      {plan.teen ? (
        <aside className="yu-coach">
          <h2>More made for you</h2>
          <p>Relish has a page written for 13 to 17 year olds. And if food or your body ever feels heavy to think about, tell someone you trust: a parent, a coach, a school nurse.</p>
          <Link className="pk-btn" to="/for/teens">Relish for teens →</Link>
        </aside>
      ) : d?.enabled && (
        <aside className="yu-coach" aria-labelledby="yu-coach-t">
          <span className="st-kicker" style={{ color: "var(--g-lemon)" }}>{d.kicker}</span>
          <h2 id="yu-coach-t">This is the plan if nothing goes wrong. {d.name.split(" ")[0]} is for when things do.</h2>
          <p>{d.bio} She turns this into your actual week: your kitchen, your schedule, your bad Tuesdays.</p>
          <a className="pk-btn" href={d.cta.href}>{d.cta.label}</a>
          <small>{d.fineprint}</small>
        </aside>
      )}

      <Drawer ids={ids} />
      <div className="yu-foot-btns">
        <button type="button" className="pk-btn is-ghost" onClick={edit}>← Change my choices</button>
        <button type="button" className="pk-btn is-ghost" onClick={restart}>Start over (and forget everything)</button>
      </div>
    </div>
  );
}

// ---------- page ----------
export default function YouPage() {
  const [s, set, reset] = useStore();
  // the free-text note is checked against the help-card phrases before any plan shows (lexicon loads only if needed)
  const [checked, setChecked] = useState({ note: null, hit: null });
  const step = s.step === "reveal" && !s.mode ? "path" : s.age === "u13" ? "create" : s.step;
  const note = s.note.trim();
  const ready = !note || checked.note === note;
  useEffect(() => {
    if (step !== "reveal" || ready) return undefined;
    let live = true;
    import("../articles/lexicon.json")
      .then((m) => { if (live) setChecked({ note, hit: safetyFor(note, (m.default || m).safety) }); })
      .catch(() => { if (live) setChecked({ note, hit: null }); });
    return () => { live = false; };
  }, [step, ready, note]);
  const noteSafety = note ? checked.hit : null;
  const go = () => set({ step: "reveal" });
  const labels = [["create", "1 · Create"], ["path", "2 · Path"], ["reveal", "3 · Future"]];
  return (
    <Shell>
      <main id="yu-main" className="yu-main">
        {step !== "reveal" && (
          <header className="yu-hero">
            <span className="st-kicker">Build your character</span>
            <h1 className="yu-title">Future <span>You</span></h1>
            <p className="yu-dek">Make your character, pick a path, and meet who you'll be in a few months. Abilities and habits, not a body. Bad weeks included.</p>
          </header>
        )}
        {step === "reveal" && <h1 className="st-kicker" style={{ textAlign: "center", marginTop: 26, color: "var(--g-mango)" }}>Future You</h1>}
        <ol className="yu-steps" aria-label="Steps">
          {labels.map(([id, l]) => <li key={id} aria-current={step === id ? "step" : undefined}>{l}</li>)}
        </ol>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }}>
            {step === "create" && <Create s={s} set={set} next={() => { set({ step: "path" }); window.scrollTo(0, 0); }} />}
            {step === "path" && <Path s={s} set={set} back={() => set({ step: "create" })} go={go} />}
            {step === "reveal" && !ready && <p className="pk-loading">Reading your note…</p>}
            {step === "reveal" && ready && <Reveal s={s} set={set} noteSafety={noteSafety} edit={() => set({ step: "path" })} restart={() => { reset(); setChecked({ note: null, hit: null }); window.scrollTo(0, 0); }} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </Shell>
  );
}
