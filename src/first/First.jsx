// The first visit (Amit, 2026-12-17: "still too overwhelming ... 3D things fly in; fewer choices, having a choice
// pre-selected, or revealing other choices"). Replaces the welcome + five tour cards + six question screens.
// Why it is shaped like this (evidence and before/after counts: devdash/curated/changelog.md, 2026-12-17):
// - one question per screen, 3 at most, then one answer (GOV.UK practice; research/23-design/raw/w3-teardowns.md);
// - three options first, the rest behind a button that names what it hides (small set first, larger later:
//   Levav 2010 via Misuraca 2024; overload when taste is unsure: Chernev 2015; research/23-design/raw/n3-systems.md);
// - a suggested answer only for everyday topics. NEVER for health, body, diet or consent (HEALTHY is the guard);
// - the safety check (weight path) shows every option at once: a safety answer must not be hidden behind a button;
// - Skip is always in view, Back undoes, nothing leaves the device.
// Words and paths: src/start/flow.json (generated; scripts/start/check-flow.mjs and scripts/start/check-first.mjs).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import flow from "../start/flow.json";
import safety from "../content/safety.json";
import FinderBox from "../articles/FinderBox.jsx";
import { W, useWorld } from "../ui/world.jsx";
import { save } from "../start/want.js";
import { SHOW, SUGGEST, MORE_LABEL, SHORT, OBJECTS } from "./plan.js";
import "./first.css";

const all = flow.reasons;
const byId = (id) => all.find((r) => r.id === id);
const FIRST = SHOW.reasons.map(byId);
const REST = all.filter((r) => !r.hidden && !SHOW.reasons.includes(r.id));

// a Blender turntable (public/tour/<name>.webp, 24 frames) that flies in once, then stands still
function Flyer({ name, side }) {
  return <span className={"fv-fly fv-fly-" + side} aria-hidden="true" style={{ "--fv-img": `url(/tour/${name}.webp)` }}><i /></span>;
}

function Options({ list, suggest, onPick }) {
  return list.map((o) => (
    <button key={o.id} type="button" className={"fv-opt" + (o.id === suggest ? " is-on" : "")} onClick={() => onPick(o)}>
      <span>{SHORT[o.id] || o.label}{o.adultOnly && <small> 18+</small>}</span>
      {o.id === suggest && <em>Not sure? Start here</em>}
    </button>
  ));
}

export default function First({ mode = "overlay", onClose }) {
  const nav = useNavigate();
  const [world, setWorld] = useWorld();
  const [at, setAt] = useState("why");            // why -> (check) -> hard -> answer
  const [rid, setRid] = useState(null);
  const [hid, setHid] = useState(null);
  const [care, setCare] = useState(null);
  const [more, setMore] = useState(false);
  const [trail, setTrail] = useState([]);
  const [out, setOut] = useState(false);
  const head = useRef(null), box = useRef(null);
  const R = useMemo(() => byId(rid), [rid]);
  const H = R && R.hard.find((h) => h.id === hid);

  const close = useCallback((how) => {
    save({ seen: how, reason: rid, hard: hid, t: Date.now() });
    if (mode === "page") { if (how !== "read") nav("/?start=0"); return; }
    setOut(true);
    setTimeout(() => onClose?.(), 260);
  }, [mode, nav, onClose, rid, hid]);
  const go = (step, patch = {}) => {
    setTrail((t) => [...t, { at, rid, hid, care, more }]);
    if ("rid" in patch) setRid(patch.rid);
    if ("hid" in patch) setHid(patch.hid);
    if ("care" in patch) setCare(patch.care);
    setMore(false); setAt(step);
  };
  const back = () => {
    const p = trail[trail.length - 1];
    if (!p) return;
    setTrail(trail.slice(0, -1)); setAt(p.at); setRid(p.rid); setHid(p.hid); setCare(p.care); setMore(p.more);
  };
  const pickReason = (r) => go(r.check ? "check" : "hard", { rid: r.id, hid: null, care: null });
  const pickHard = (h) => go("answer", { hid: h.id });

  useEffect(() => { head.current?.focus({ preventScroll: true }); box.current?.scrollTo?.(0, 0); }, [at]);
  useEffect(() => {
    if (mode !== "overlay") return undefined;
    const root = document.getElementById("root");
    const k = (e) => { if (e.key === "Escape") close("escaped"); };
    document.addEventListener("keydown", k);
    document.documentElement.classList.add("fv-open");
    if (root) root.inert = true;
    return () => { document.removeEventListener("keydown", k); document.documentElement.classList.remove("fv-open"); if (root) root.inert = false; };
  }, [mode, close]);

  const n = trail.length + 1;
  const [left, right] = OBJECTS[at === "why" ? "why" : at === "answer" ? "answer" : rid] || OBJECTS.why;
  let body;
  if (at === "why") {
    body = (<>
      <p className="fv-kicker"><W real="Welcome to Relish" cozy="Hello! You made it." /></p>
      <h1 ref={head} tabIndex={-1}>{flow.why.title}</h1>
      <div className="fv-opts">
        <Options list={FIRST} suggest={SUGGEST.why} onPick={pickReason} />
        {more && <Options list={REST} onPick={pickReason} />}
        {more && <button type="button" className="fv-opt" onClick={() => go("answer", { rid: "curious", hid: "c-how" })}><span>Just curious</span></button>}
      </div>
      {more
        ? <div className="fv-own"><p>Or say it your way</p><FinderBox remember={false} /></div>
        : <button type="button" className="fv-more" aria-expanded="false" onClick={() => setMore(true)}>{MORE_LABEL.why}</button>}
      {!more && <button type="button" className="fv-go" onClick={() => pickReason(byId(SUGGEST.why))}>Continue</button>}
    </>);
  } else if (at === "check") {
    body = (<>
      <h1 ref={head} tabIndex={-1}>{R.check.q}</h1>
      <p className="fv-lede">{R.check.lede}</p>
      <div className="fv-opts">
        {R.check.options.map((o) => (
          <button key={o.id} type="button" className="fv-opt" onClick={() => {
            if (o.go) go("answer", { rid: o.go[0], hid: o.go[1], care: null });
            else go("hard", { care: o.care || null });
          }}><span>{o.label}</span></button>
        ))}
      </div>
    </>);
  } else if (at === "hard") {
    const list = R.hard.filter((h) => !h.hidden);
    const s = SUGGEST[rid];
    if (s) list.sort((a, b) => (b.id === s) - (a.id === s));
    const rest = list.slice(SHOW.hard);
    body = (<>
      <h1 ref={head} tabIndex={-1}>{R.hardQ || flow.why.hardQ}</h1>
      <div className="fv-opts">
        <Options list={more ? list : list.slice(0, SHOW.hard)} suggest={s} onPick={pickHard} />
      </div>
      {more
        ? <div className="fv-own"><p>None of these? Say it your way</p><FinderBox remember={false} /></div>
        : <button type="button" className="fv-more" aria-expanded="false" onClick={() => setMore(true)}>{rest.length ? `Show ${rest.length} more` : "None of these"}</button>}
      {s && !more && <button type="button" className="fv-go" onClick={() => pickHard(list[0])}>Continue</button>}
    </>);
  } else if (H) {
    const c = H.safety && safety[H.safety];
    body = (<>
      {c && (
        <aside className="fv-safe" role="note"><b>{c.title}</b><p>{c.body}</p>
          <ul>{(c.lines || []).map((l) => <li key={l.label}>{l.href ? <a href={l.href}>{l.label}</a> : l.label}</li>)}</ul></aside>
      )}
      <p className="fv-kicker"><W real="One thing that helps" cozy="Here's your one thing" /></p>
      <h1 ref={head} tabIndex={-1} className="fv-aha">{H.aha}</h1>
      {care && <p className="fv-care" role="note">{care}</p>}
      {H.lapse && <p className="fv-lede">{H.lapse}</p>}
      <Link className="fv-go" to={"/articles/" + H.article} onClick={() => close("read")}>Read why{H.minutes ? ` (${H.minutes} min)` : ""}</Link>
      <button type="button" className="fv-more" onClick={() => close("done")}>Take me to Relish</button>
      {H.referral && <details className="fv-help"><summary>When to get help</summary><p>{H.referral}</p></details>}
    </>);
  }

  const ui = (
    <div className={"fv fv-" + mode + (out ? " is-out" : "")} ref={box} role={mode === "overlay" ? "dialog" : "main"} aria-modal={mode === "overlay" ? "true" : undefined} aria-label="Welcome to Relish">
      <div className="fv-bar">
        {trail.length ? <button type="button" onClick={back}>← Back</button> : <span />}
        <button type="button" onClick={() => close("skipped")}>Skip</button>
      </div>
      <div className="fv-stage" key={at + rid}>
        <Flyer name={left} side="l" /><Flyer name={right} side="r" />
        <section className="fv-core">{body}</section>
      </div>
      <div className="fv-foot">
        {at !== "answer" && <span>Question {n}, three at most. Your answers stay on this device.</span>}
        {at === "why" && <button type="button" onClick={(e) => setWorld(world === "cozy" ? "real" : "cozy", e)}>{world === "cozy" ? "Switch to a plainer look" : "Switch to a cutesy look"}</button>}
      </div>
    </div>
  );
  return mode === "overlay" ? createPortal(ui, document.body) : ui;
}
