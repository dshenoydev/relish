// The first visit, as ONE path (2026-12-26): the opening and the questions are the same screen.
//   1. the fruit pieces spell "Eat like you mean it", then "Know why" (src/first/pieces.js, one canvas);
//   2. the same pieces travel up and close into a ring: that ring is the picture of the question screen, and the first
//      question fades in under it. No cut, no second layer, nothing else on screen;
//   3. one question per screen, 3 at most; the ring turns a little at each one;
//   4. the last answer lands the reader on the one page that fits it, and that page says why (src/first/Arrival.jsx).
// Only after that may anything else appear on the page, one at a time (src/ui/turns.js). What was on screen before this
// change, moment by moment, and what is on screen now: docs/first-visit-path.md.
// Rules kept from 2026-12-17 (evidence: devdash/curated/changelog.md):
// - three options first, the rest behind a button that names what it hides;
// - a suggested answer only for everyday topics. NEVER for health, body, diet or consent (HEALTHY is the guard);
// - the safety check (weight path) shows every option at once: a safety answer must not be hidden behind a button;
// - Skip is always in view, Back undoes, nothing leaves the device.
// Words and paths: src/start/flow.json (generated; scripts/start/check-flow.mjs and scripts/start/check-first.mjs).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import flow from "../start/flow.json";
import FinderBox from "../articles/FinderBox.jsx";
import { W } from "../ui/world.jsx";
import { save, setArrival } from "../start/want.js";
import { SHOW, SUGGEST, MORE_LABEL, SHORT, CENTRE } from "./plan.js";
import { stage } from "./pieces.js";
import Peek from "./Peek.jsx";
import "./first.css";

const all = flow.reasons;
const byId = (id) => all.find((r) => r.id === id);
const FIRST = SHOW.reasons.map(byId);
const REST = all.filter((r) => !r.hidden && !SHOW.reasons.includes(r.id));
const SEEN = "rl-intro-v1";                       // the opening plays once per device
const query = () => new URLSearchParams(window.location.search);
const isStill = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function playOpening(mode) {
  if (mode !== "overlay" || isStill()) return false;
  if (query().has("at")) return true;             // tests: /?start=1&at=3000 holds one frame of the opening
  try { return !window.localStorage.getItem(SEEN); } catch { return false; }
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
  const [opening] = useState(() => playOpening(mode));
  const { pathname } = useLocation();
  const [phase, setPhase] = useState(opening ? "open" : "ask");   // open -> ask -> (land) -> out
  const [at, setAt] = useState("why");            // why -> (check) -> hard, then the reader lands on a page
  const [rid, setRid] = useState(null);
  const [care, setCare] = useState(null);
  const [more, setMore] = useState(false);
  const [trail, setTrail] = useState([]);
  const head = useRef(null), box = useRef(null), canvas = useRef(null), pic = useRef(null), st = useRef(null);
  const R = useMemo(() => byId(rid), [rid]);

  // the canvas: one for the whole path
  useEffect(() => {
    if (!canvas.current) return undefined;
    if (opening) { try { window.localStorage.setItem(SEEN, "1"); } catch { /* private mode: it plays again next time */ } }
    const s = stage(canvas.current, () => pic.current?.getBoundingClientRect(), { opening, hold: Number(query().get("at")) || 0, onAsk: () => setPhase((p) => (p === "open" ? "ask" : p)) });
    st.current = s;
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => s.redraw());
    if (ro && box.current) ro.observe(box.current);
    return () => { ro?.disconnect(); s.destroy(); st.current = null; };
  }, [opening]);

  const leave = useCallback((to) => {
    if (mode === "page") { nav(to || "/?start=0"); return; }
    const out = () => { setPhase("out"); setTimeout(() => onClose?.(), 420); };
    st.current?.leave(isStill());
    if (!to) { out(); return; }
    // landing: the pieces leave while the page loads underneath; the screen clears only when that page is there
    setPhase("land"); nav(to);
    const t0 = Date.now();
    const wait = () => {
      const since = Date.now() - t0, there = !document.querySelector("#root .home") && !!document.querySelector("#root main");
      if ((there && since > 380) || since > 2200) out(); else setTimeout(wait, 80);
    };
    wait();
  }, [mode, nav, onClose]);
  /** Skip or Esc: straight to the main page. */
  const close = useCallback((how) => { save({ seen: how, reason: rid, t: Date.now() }); leave(null); }, [leave, rid]);
  /** The last answer: land on the page that fits it. That page says why (Arrival.jsx). */
  const land = (reason, hard, careNote = care) => {
    const to = "/articles/" + hard.article;
    save({ seen: "read", reason: reason.id, hard: hard.id, t: Date.now() });
    setArrival({ to, rid: reason.id, hid: hard.id, care: careNote || null });
    leave(to);
  };
  const go = (step, patch = {}) => {
    setTrail((t) => [...t, { at, rid, care, more }]);
    if ("rid" in patch) setRid(patch.rid);
    if ("care" in patch) setCare(patch.care);
    setMore(false); setAt(step);
  };
  const back = () => {
    const p = trail[trail.length - 1];
    if (!p) return;
    setTrail(trail.slice(0, -1)); setAt(p.at); setRid(p.rid); setCare(p.care); setMore(p.more);
  };
  const pickReason = (r) => go(r.check ? "check" : "hard", { rid: r.id, care: null });
  const curious = () => { const c = byId("curious"); land(c, c.hard[0], null); };

  // the reader left by another door (the search box under "say it your way"): the path is over
  const startedAt = useRef(pathname);
  useEffect(() => {
    if (mode !== "overlay" || pathname === startedAt.current || phase === "land" || phase === "out") return;
    save({ seen: "found", t: Date.now() }); setPhase("out"); setTimeout(() => onClose?.(), 420);
  }, [pathname]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (phase === "ask") { head.current?.focus({ preventScroll: true }); box.current?.scrollTo?.(0, 0); } }, [at, phase]);
  useEffect(() => { st.current?.turnTo(trail.length, isStill()); }, [trail.length]);
  useEffect(() => { st.current?.redraw(); }, [more, phase]);
  useEffect(() => {
    if (mode !== "overlay") return undefined;
    const root = document.getElementById("root");
    // everything under the path is switched off, except the "I'm overstimulated" button, which must always work
    const under = root ? [...root.children].filter((el) => !el.classList.contains("calm")) : [];
    const k = (e) => { if (e.key !== "Escape") return; if (phase === "open") st.current?.skip(); else close("escaped"); };
    document.addEventListener("keydown", k);
    document.documentElement.classList.add("fv-open");
    under.forEach((el) => { el.inert = true; });
    return () => { document.removeEventListener("keydown", k); document.documentElement.classList.remove("fv-open"); under.forEach((el) => { el.inert = false; }); };
  }, [mode, close, phase]);

  const n = trail.length + 1;
  let body = null;
  if (phase !== "ask") body = null;
  else if (at === "why") {
    body = (<>
      <p className="fv-kicker"><W real="Welcome to Relish" cozy="Hello! You made it." /></p>
      <h1 ref={head} tabIndex={-1}>{flow.why.title}</h1>
      <div className="fv-opts">
        <Options list={FIRST} suggest={SUGGEST.why} onPick={pickReason} />
        {more && <Options list={REST} onPick={pickReason} />}
        {more && <button type="button" className="fv-opt" onClick={curious}><span>Just curious</span></button>}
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
            if (o.go) { const r = byId(o.go[0]); land(r, r.hard.find((h) => h.id === o.go[1]), null); }
            else go("hard", { care: o.care || null });
          }}><span>{o.label}</span></button>
        ))}
      </div>
    </>);
  } else if (R) {
    const list = R.hard.filter((h) => !h.hidden);
    const s = SUGGEST[rid];
    if (s) list.sort((a, b) => (b.id === s) - (a.id === s));
    const rest = list.slice(SHOW.hard);
    body = (<>
      <h1 ref={head} tabIndex={-1}>{R.hardQ || flow.why.hardQ}</h1>
      <div className="fv-opts">
        <Options list={more ? list : list.slice(0, SHOW.hard)} suggest={s} onPick={(h) => land(R, h)} />
      </div>
      {more
        ? <div className="fv-own"><p>None of these? Say it your way</p><FinderBox remember={false} /></div>
        : <button type="button" className="fv-more" aria-expanded="false" onClick={() => setMore(true)}>{rest.length ? `Show ${rest.length} more` : "None of these"}</button>}
      {s && !more && <button type="button" className="fv-go" onClick={() => land(R, list[0])}>Continue</button>}
      <p className="fv-next">Your answer opens one short page, and that page says why it was picked.</p>
    </>);
  }

  const obj = CENTRE[at === "why" ? "why" : rid] || CENTRE.why;
  const ui = (
    <div className={"fv fv-" + mode + " is-" + phase} ref={box} role={mode === "overlay" ? "dialog" : "main"} aria-modal={mode === "overlay" ? "true" : undefined}
      aria-label="Welcome to Relish" data-no-gloss onClick={phase === "open" ? () => st.current?.skip() : undefined}>
      <canvas ref={canvas} className="fv-cv" aria-hidden="true" />
      {phase === "ask" && <Peek key={trail.length} n={trail.length} />}
      {phase === "open" && <p className="fv-sr" role="status">Eat like you mean it. Know why.</p>}
      <div className="fv-bar">
        {phase === "ask" && trail.length ? <button type="button" onClick={back}>← Back</button> : <span />}
        {phase === "open" && <button type="button" onClick={(e) => { e.stopPropagation(); st.current?.skip(); }}>Skip intro</button>}
        {phase === "ask" && <button type="button" onClick={() => close("skipped")}>Skip</button>}
      </div>
      <div className="fv-stage">
        <section className="fv-core">
          {/* the picture: the ring of pieces is drawn here by the canvas; the 3D object sits inside it */}
          <div className="fv-pic" ref={pic} aria-hidden="true"><i key={obj} style={{ "--fv-img": `url(/tour/${obj}.webp)` }} /></div>
          <div className="fv-body" key={at + rid}>{body}</div>
        </section>
      </div>
      <div className="fv-foot">
        {phase === "ask" && <span>Question {n}, three at most. Your answers stay on this device.</span>}
      </div>
    </div>
  );
  return mode === "overlay" ? createPortal(ui, document.body) : ui;
}
