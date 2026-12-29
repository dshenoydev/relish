// The landing note. The first-visit path ends by opening the one page that fits the reader's answers; this strip, at
// the very top of that page and in its flow (it covers nothing), says what they said and why this page was picked.
// It carries everything the old "answer" screen carried: the help card for sensitive answers comes first, then the
// one idea, the "one meal is one meal" line and when to get help. "Change my answer" starts the questions again.
// It holds the page's turn (src/ui/turns.js) until it is dismissed or scrolled past, so nothing pops up beside it.
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import flow from "../start/flow.json";
import safety from "../content/safety.json";
import { getArrival, clearArrival } from "../start/want.js";
import { SHORT } from "./plan.js";
import { useTurn } from "../ui/turns.js";
import pieces from "./pieces.json";

// the same ring of pieces the questions showed, small and still: "this is where the pieces brought you"
function Ring() {
  const cv = useRef(null);
  useEffect(() => {
    const c = cv.current, g = c.getContext("2d"), img = new Image(), r = Math.min(window.devicePixelRatio || 1, 2), S = 64;
    c.width = S * r; c.height = S * r; g.setTransform(r, 0, 0, r, 0, 0);
    img.onload = () => {
      const P = pieces.pieces, R = S / 2 - 8;
      P.forEach(([ax, ay, aw, ah, , , w, h], i) => {
        const ang = -Math.PI / 2 + (2 * Math.PI * ((i * 19) % P.length)) / P.length, long = Math.max(w, h) / Math.min(w, h) > 1.7, k = (R * (long ? 0.56 : 0.4)) / Math.max(w, h);
        g.save(); g.translate(S / 2 + Math.cos(ang) * R, S / 2 + Math.sin(ang) * R); g.rotate(long ? (h > w ? ang : ang + Math.PI / 2) : ang * 0.15);
        g.drawImage(img, ax, ay, aw, ah, (-w * k) / 2, (-h * k) / 2, w * k, h * k); g.restore();
      });
    };
    img.src = "/story/fruit-pieces.webp";
  }, []);
  return <canvas ref={cv} className="fv-arrive-pic" aria-hidden="true" />;
}

export default function Arrival() {
  const { pathname } = useLocation();
  const [a, setA] = useState(() => { const got = getArrival(); return got && got.to === window.location.pathname ? got : null; });
  const gotIt = useRef(null), box = useRef(null);
  useEffect(() => { const got = getArrival(); setA(got && got.to === pathname ? got : null); if (got && got.to !== pathname && Date.now() - got.t > 6000) clearArrival(); }, [pathname]);
  useTurn("arrival", !!a);
  // a true modal: the page behind is blurred and cannot be used until "Got it" or "Change my answer"
  useEffect(() => {
    if (!a) return undefined;
    const root = document.documentElement, was = root.style.overflow;
    root.style.overflow = "hidden"; root.classList.add("fv-modal-open");
    gotIt.current?.focus();
    const key = (e) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !box.current) return;
      const f = [...box.current.querySelectorAll("button, a[href], summary")].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); root.style.overflow = was; root.classList.remove("fv-modal-open"); };
  }, [a]);
  if (!a) return null;
  const R = flow.reasons.find((r) => r.id === a.rid), H = R?.hard.find((h) => h.id === a.hid);
  if (!H) return null;
  const c = H.safety && safety[H.safety];
  const said = SHORT[H.id] || H.label;
  const close = () => { clearArrival(); setA(null); };
  // the food-feelings path also shows the two ways of eating side by side, and what moves a reader from one to the other
  const two = a.rid === "food-feelings" && H.safety !== "ed" ? flow.contrast : null;
  return (
    <div className="fv-arrive-scrim">
    <aside className="fv-arrive" role="dialog" aria-modal="true" aria-labelledby="fv-arrive-said" data-no-gloss ref={box}>
      <div className="fv-arrive-in">
        <Ring />
        <p className="fv-arrive-said" id="fv-arrive-said">You said <q>{said}</q>.{H.minutes ? ` A ${H.minutes}-minute read.` : ""}</p>
        <p className="fv-arrive-why">Why this one: <b>{H.aha}</b></p>
        {(c || a.care || H.lapse || H.referral || two) && (
          <div className="fv-arrive-more">
            {c && (
              <div className="fv-arrive-safe"><b>{c.title}</b><p>{c.body}</p>
                <ul>{(c.lines || []).map((l) => <li key={l.label}>{l.href ? <a href={l.href}>{l.label}</a> : l.label}</li>)}</ul></div>
            )}
            {a.care && <p className="fv-arrive-care">{a.care}</p>}
            {H.lapse && <p>{H.lapse}</p>}
            {two && (
              <details><summary>{two.kicker}</summary>
                <b>{two.fightLabel}</b><ul>{two.fight.map((x) => <li key={x}>{x}</li>)}</ul>
                <b>{two.homeLabel}</b><ul>{two.home.map((x) => <li key={x}>{x}</li>)}</ul>
                <p>{two.note} <a href={R.guess.source.url} target="_blank" rel="noreferrer">Source</a></p>
              </details>
            )}
            {H.referral && <details><summary>When to get help</summary><p>{H.referral}</p></details>}
          </div>
        )}
        <div className="fv-arrive-row">
          <button type="button" ref={gotIt} onClick={close}>Got it</button>
          <a href="/?start=1">Change my answer</a>
        </div>
      </div>
    </aside>
    </div>
  );
}
