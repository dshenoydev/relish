// First-visit intro (Amit, 2026-12-10: "a cool animation for when the site first loads, which takes people into a
// new 'world' and builds credibility ... before and after relish ... 3D transitions and pop ups that get people
// excited to relish their food and improve their relationship with food").
// Rules it keeps: no invented people, quotes or results (the before/after is about a PLATE and how it feels, drawn
// and labelled "Illustration", never bodies or weight); only true claims about Relish; skippable at every moment
// (button, Esc, tap the last card); once per device (localStorage relish.intro); never shown when the reader asks
// for reduced motion. ?intro=1 forces it, ?intro=0 suppresses it. CSS 3D only: no WebGL, no new assets.
import { useEffect, useState } from "react";

const KEY = "relish.intro";
const SCENES = [
  { id: "door", ms: 1800 },
  { id: "before", ms: 2600 },
  { id: "after", ms: 2600 },
  { id: "proof", ms: 3200 },
];
const PROOF = [
  "Every claim links to the study it came from",
  "Food numbers from USDA FoodData Central",
  "No ads. No supplements. No calorie counting.",
];

function wanted() {
  try {
    const q = location.search;
    if (/[?&]intro=1\b/.test(q)) return true;
    if (/[?&]intro=0\b/.test(q)) return false;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    return !localStorage.getItem(KEY);
  } catch { return false; }
}

export default function IntroWorld() {
  const [on, setOn] = useState(wanted);
  const [i, setI] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const end = () => {
    try { localStorage.setItem(KEY, "seen"); } catch {}
    setLeaving(true);
    setTimeout(() => setOn(false), 650);
  };
  useEffect(() => {
    if (!on || leaving) return;
    if (i >= SCENES.length) { end(); return; }
    const t = setTimeout(() => setI(i + 1), SCENES[i].ms);
    return () => clearTimeout(t);
  }, [on, i, leaving]);
  useEffect(() => {
    if (!on) return;
    const k = (e) => { if (e.key === "Escape") end(); };
    document.addEventListener("keydown", k);
    document.documentElement.classList.add("rl-intro-open");
    return () => { document.removeEventListener("keydown", k); document.documentElement.classList.remove("rl-intro-open"); };
  }, [on]);
  if (!on) return null;
  const at = SCENES[Math.min(i, SCENES.length - 1)].id;
  return (
    <div className={"rli" + (leaving ? " is-leaving" : "")} role="dialog" aria-modal="true" aria-label="Welcome to Relish">
      <div className="rli-stage">
        <section className={"rli-door" + (at === "door" ? " is-on" : " is-past")} aria-hidden={at !== "door"}>
          <img src="/story/title-fruit.webp" alt="" className="rli-fruit" />
          <p className="rli-kicker">Step inside</p>
          <h2 className="rli-title">Welcome to Relish</h2>
        </section>

        <section className={"rli-card rli-before" + (at === "before" ? " is-on" : at === "door" ? "" : " is-past")} aria-hidden={at !== "before"}>
          <figure>
            <img src="/story/scene-hunger.webp" alt="Drawing of a thali with rice, roti and sabzi, and five empty bowl outlines" />
            <figcaption>Illustration</figcaption>
          </figure>
          <p className="rli-tag">Before</p>
          <h3>A plate with gaps, and guesswork about what’s missing</h3>
        </section>

        <section className={"rli-card rli-after" + (at === "after" ? " is-on" : at === "proof" ? " is-past" : "")} aria-hidden={at !== "after"}>
          <figure>
            <img src="/story/scene-meals.webp" alt="Paper-cut drawing of idli, dal with rice, and roti with vegetables under a rising sun" />
            <figcaption>Illustration</figcaption>
          </figure>
          <p className="rli-tag">After</p>
          <h3>Meals you enjoy, and know why they work</h3>
        </section>

        <section className={"rli-proof" + (at === "proof" ? " is-on" : "")} aria-hidden={at !== "proof"}>
          <h3 className="rli-proof-h">What you can count on here</h3>
          <ul>
            {PROOF.map((p, n) => <li key={p} style={{ "--n": n }}>{p}</li>)}
          </ul>
          <button type="button" className="rli-go" onClick={end}>Start relishing</button>
        </section>
      </div>
      <div className="rli-dots" aria-hidden="true">
        {SCENES.map((s, n) => <i key={s.id} className={n <= i ? "is-on" : ""} />)}
      </div>
      <button type="button" className="rli-skip" onClick={end}>Skip intro</button>
    </div>
  );
}
