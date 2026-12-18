// /certified and /certified/:route — "Get certified": pick a country and a route, then tick your way down.
// Content and its rules: routes.js. Ticks and notes: store.js (this device only). No streaks, no scores, no reminders.
// First viewport: top bar, title, country tabs, route tabs, the route's line, the first step (≤6 entities).
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import Icon from "../ui/Icon.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import { W } from "../ui/world.jsx";
import { ROUTES, COUNTRIES, SOURCES, CHECKED, readOn, routeById } from "./routes.js";
import { load, save, merge, clean, routeState } from "./store.js";
import "./certified.css";

const nice = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const ofCountry = (c) => ROUTES.filter((r) => r.country === c);
function guessCountry() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "", lang = navigator.language || "";
    if (/Kolkata|Calcutta/.test(tz) || /-IN$/i.test(lang)) return "in";
    if (tz === "Europe/London" || /-GB$/i.test(lang)) return "uk";
  } catch {}
  return "us";
}

const SourceLink = ({ k, children }) => {
  const [who, what, url] = SOURCES[k];
  return <a href={url} target="_blank" rel="noopener noreferrer">{children || <>{who}: {what}</>} <Icon name="external" size={14} /><span className="rl-sr"> (opens in a new tab)</span></a>;
};

function Ask({ step, st, set }) {
  return (
    <ul className="ct-ask">
      {step.ask.map(([q, yes, no], i) => {
        const k = `${step.id}.${i}`, a = st.ask[k];
        return (
          <li key={k}>
            <p id={`ct-q-${k}`}>{q}</p>
            <div className="ct-yn" role="group" aria-labelledby={`ct-q-${k}`}>
              {[["yes", "Yes"], ["no", "No"]].map(([v, l]) => (
                <button key={v} type="button" aria-pressed={a === v} onClick={() => set((r) => { const ask = { ...r.ask }; if (a === v) delete ask[k]; else ask[k] = v; return { ...r, ask }; })}>{l}</button>
              ))}
            </div>
            <p className="ct-ans" aria-live="polite">{a === "yes" ? yes : a === "no" ? no : ""}</p>
          </li>
        );
      })}
    </ul>
  );
}

function Step({ step, n, st, set, isNext, open, onOpen }) {
  const done = !!st.done[step.id], body = `ct-b-${step.id}`;
  const tick = () => {
    set((r) => { const d = { ...r.done }; if (d[step.id]) delete d[step.id]; else d[step.id] = today(); return { ...r, done: d }; });
    if (!done) onOpen(step.id, false);
  };
  return (
    <li className={"ct-step" + (done ? " is-done" : "") + (isNext ? " is-next" : "") + (open ? " is-open" : "")}>
      <button type="button" role="checkbox" aria-checked={done} aria-label={`${step.t}: done`} className="ct-tick" onClick={tick}><Icon name="check" size={18} strokeWidth={2.6} /></button>
      <div className="ct-step-main">
        <h3>
          <button type="button" className="ct-step-head" aria-expanded={open} aria-controls={body} onClick={() => onOpen(step.id, !open)}>
            <span className="ct-step-t"><span className="rl-sr">Step {n}: </span>{step.t}</span>
            <span className="ct-step-m">{isNext && <b>Start here</b>}{done ? `Done ${nice(st.done[step.id])}` : step.real ? step.real : `${step.min} minutes`}</span>
            <Icon name="chevron" size={18} />
          </button>
        </h3>
        <div id={body} hidden={!open} className="ct-body">
          <p>{step.do}</p>
          {step.ask && <Ask step={step} st={st} set={set} />}
          {step.note && (
            <label className="ct-note"><span>{step.note}</span>
              <textarea rows={3} maxLength={4000} value={st.notes[step.id] || ""} onChange={(e) => { const v = e.target.value; set((r) => ({ ...r, notes: { ...r.notes, [step.id]: v } })); }} />
            </label>
          )}
          <p className="ct-why"><b>Why:</b> {step.why}</p>
          {step.real && <p className="ct-why"><b>Today:</b> about {step.min} minutes gets this started.</p>}
          {step.link && <p className="ct-go"><SourceLink k={step.link}>Open the official page</SourceLink></p>}
          {step.q.length > 0 ? (
            <details className="ct-src">
              <summary>Where this comes from</summary>
              <ul>{step.q.map(([k, q], i) => <li key={i}><q>{q}</q> <SourceLink k={k} /></li>)}</ul>
              <p>Read on {nice(readOn(step.q[0][0]))}.</p>
            </details>
          ) : <p className="ct-ours">This step is our own advice, not an official rule.</p>}
        </div>
      </div>
    </li>
  );
}

function Keep({ state, setState }) {
  const [msg, setMsg] = useState(""); const file = useRef(null);
  const out = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "relish-certification-checklist.json" });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); setMsg("Saved to your downloads.");
  };
  const bring = async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    try {
      if (f.size > 1e6) throw new Error("size");
      const raw = JSON.parse(await f.text()), got = clean(raw);
      if (!Object.keys(got.routes).length) throw new Error("empty");
      setState((s) => merge(s, got)); setMsg("Added. Nothing you had here was removed.");
    } catch { setMsg("That file isn't a Relish checklist. Nothing changed."); }
  };
  return (
    <>
      <p>Your ticks and notes stay in this browser. We can't see them. To use another phone or computer, save a file here and open it there.</p>
      <div className="ct-keep">
        <button type="button" onClick={out}><Icon name="download" size={18} /> Save a file</button>
        <button type="button" onClick={() => file.current.click()}><Icon name="share" size={18} /> Open a file</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={bring} />
      </div>
      <p role="status">{msg}</p>
    </>
  );
}

export default function CertifiedPage() {
  const { route: param } = useParams(), go = useNavigate();
  const [state, setState] = useState(load), [saved, setSaved] = useState(true);
  const first = useMemo(() => { const c = state.last.country && ofCountry(state.last.country).length ? state.last.country : guessCountry(); return routeById(state.last[c])?.id || ofCountry(c)[0].id; }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const r = routeById(param) || routeById(first);
  const st = routeState(state, r.id);
  const next = r.steps.find((s) => !st.done[s.id]), count = r.steps.filter((s) => st.done[s.id]).length;
  const [opened, setOpened] = useState({});   // "<route>/<step>": true | false, over the default (the next step is open)

  useEffect(() => { setSaved(save(state)); }, [state]);
  useEffect(() => { setState((s) => ({ ...s, last: { ...s.last, country: r.country, [r.country]: r.id } })); }, [r.id, r.country]);
  useEffect(() => {
    const prev = document.title; document.title = `Get certified in nutrition: ${r.name} · Relish`;
    return () => { document.title = prev; };
  }, [r.name]);

  const set = (f) => setState((s) => ({ ...s, routes: { ...s.routes, [r.id]: f(routeState(s, r.id)) } }));
  const isOpen = (s) => opened[`${r.id}/${s.id}`] ?? s.id === next?.id;
  const onOpen = (id, v) => setOpened((o) => ({ ...o, [`${r.id}/${id}`]: v }));
  const toCountry = (c) => go(`/certified/${routeById(state.last[c])?.id || ofCountry(c)[0].id}`, { preventScrollReset: true });

  return (
    <div className="ct-page rl-page">
      <TopBar here="/certified" />
      <PageHead title="Get certified in nutrition"
        lede="Pick a route. Tick off one step at a time." />
      <main className="ct-main">
        <div className="ct-countries" role="group" aria-label="Country" data-group="countries">
          {COUNTRIES.map(([c, l]) => <button key={c} type="button" aria-pressed={r.country === c} onClick={() => toCountry(c)}>{l}</button>)}
        </div>
        {ofCountry(r.country).length > 1 && (
          <nav className="ct-routes" aria-label="Routes" data-group="routes">
            {ofCountry(r.country).map((x) => <Link key={x.id} to={`/certified/${x.id}`} preventScrollReset aria-current={x.id === r.id ? "page" : undefined}>{x.short}</Link>)}
          </nav>
        )}

        <section className="ct-route" aria-labelledby="ct-name" key={r.id}>
          <h2 id="ct-name">{r.name}</h2>
          <p className="ct-for">{r.for}</p>
          <div className="ct-prog" role="status">
            <span className="ct-bar" aria-hidden="true"><i style={{ width: `${(100 * count) / r.steps.length}%` }} /></span>
            <span>{count === r.steps.length ? <W real="Every step is ticked." cozy="Every step ticked. Well done, you." /> : `${count} of ${r.steps.length} done`}</span>
          </div>
          {!saved && <p className="ct-warn">This browser isn't saving your ticks. Use "Save a file" below before you leave.</p>}

          <ol className="ct-steps">
            {r.steps.map((s, i) => <Step key={s.id} step={s} n={i + 1} st={st} set={set} isNext={s.id === next?.id} open={isOpen(s)} onOpen={onOpen} />)}
          </ol>

          <div className="ct-folds">
            <Fold icon="clock" title="How long, and what it lets you do" preview={r.time} level={3}>
              <p><b>You can:</b> {r.can}</p>
              <p><b>You can't:</b> {r.cannot}</p>
              <p><b>Time:</b> {r.time}</p>
            </Fold>
            <Fold icon="list" title="What it costs" preview="Official fees, and what we couldn't find" level={3}>
              <dl className="ct-costs">
                {r.costs.map(([what, much, k]) => <div key={what}><dt>{what}</dt><dd>{much}{k && <> <SourceLink k={k}>Source</SourceLink></>}</dd></div>)}
              </dl>
              <p>Read on {nice(r.checked || CHECKED)}. Fees change, so check before you pay.</p>
            </Fold>
            <Fold icon="info" title="What we couldn't check" preview="Gaps, and where official pages disagree" level={3}>
              <ul>{r.gaps.map((g) => <li key={g}>{g}</li>)}</ul>
              <p>This checklist helps you plan. The official body for each route has the final word.</p>
            </Fold>
            <Fold icon="download" title="Keep or move your checklist" preview="It lives in this browser" level={3}>
              <Keep state={state} setState={setState} />
            </Fold>
          </div>
        </section>
        <p className="ct-more">Five countries are here: the United States, the United Kingdom, India, Australia and Ireland. Canada is held back: the bodies that run it ask AI tools not to read their sites, so we did not.</p>
      </main>
    </div>
  );
}
