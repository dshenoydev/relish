// The first-visit tour (Amit, 2026-12-15): a welcome scene where the food flies in, then five small cards that point
// at the real parts of the page, each with its own 3D object, then a choice. Skippable at every step (button or Esc),
// shown once per device (src/tour/want.js), never blocks the page: the cards leave the page usable underneath.
// 3D objects: scripts/tour/tour_kit.py (Blender). Reduced motion: same cards, no flying.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { W, useWorld } from "../ui/world.jsx";
import { Obj3D, useReducedMotion } from "../alive/kit.jsx";
import { doneTour } from "./want.js";
import "./tour.css";

const STOPS = [
  { at: "#finder", obj: "lens", t: { real: "Start with your reason", cozy: "Tell us why you're here" },
    d: { real: "Type what brought you here, in your own words. You get one read that fits, not a list of fifty.", cozy: "Type it how you'd text it. We'll find the one read that fits." } },
  { at: '#start-here [href="/articles"]', obj: "book", t: { real: "Three-minute reads", cozy: "Little reads for real days" },
    d: { real: "Each article opens with a 10-second version. Open a section when you want more; the sources are at the end.", cozy: "The 10-second version first. Tap open the rest only if you fancy it." } },
  { at: '#start-here [href="/nutrients"]', obj: "vitc", t: { real: "One nutrient at a time", cozy: "Meet the nutrients" },
    d: { real: "What each one does, how much you need and which foods hold it. This molecule is vitamin C.", cozy: "What each one does for you and where it hides in your kitchen. This is vitamin C, hi!" } },
  { at: '#start-here [href="/plate/build"]', obj: "thali", t: { real: "Build a plate", cozy: "Play with your plate" },
    d: { real: "Add foods and watch the nutrients change. Dal and roti are in there.", cozy: "Pop foods on, watch the nutrients grow. Yes, dal and roti too." } },
  { at: "#diya", obj: "chai", t: { real: "A person, when you want one", cozy: "And there's Diya" },
    d: { real: "Relish is run by Diya Shenoy. You can work with her one-to-one, starting with a free consultation.", cozy: "Your older sister, the one who reads. The first consultation is free." } },
];
const FLY = [["mango", -42, -30], ["tomato", 40, -32], ["greens", -44, 24], ["chilli", 43, 22], ["chai", 19, -36], ["vitc", -22, 40], ["book", 24, 41]];

export default function Tour({ onClose, onQuestions }) {
  const [i, setI] = useState(-1);                 // -1 welcome, 0..4 stops, 5 last card
  const [out, setOut] = useState(false);
  const [box, setBox] = useState(null);
  const [world, setWorld] = useWorld();
  const calm = useReducedMotion();
  const head = useRef(null);
  const last = STOPS.length;

  const end = useCallback((how, then) => { doneTour(how); setOut(true); setTimeout(() => (then || onClose)(), calm ? 0 : 380); }, [onClose, calm]);
  const go = (n) => { if (n >= last) window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); setI(n); };

  useEffect(() => { const k = (e) => e.key === "Escape" && end("escaped"); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [end]);
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, [i]);
  // bring the stop into view, then keep the ring on it while the reader scrolls
  useLayoutEffect(() => {
    if (i < 0 || i >= last) { setBox(null); return undefined; }
    const el = document.querySelector(STOPS[i].at);
    if (!el) { setBox(null); return undefined; }
    const r0 = el.getBoundingClientRect(), phone = innerWidth < 760;
    const room = phone ? innerHeight * 0.5 : innerHeight;
    window.scrollTo({ top: Math.max(0, r0.top + scrollY - Math.max(76, (room - Math.min(r0.height, room - 90)) / 2)), behavior: calm ? "auto" : "smooth" });
    let raf = 0;
    const put = () => { const r = el.getBoundingClientRect(); setBox({ x: r.left, y: r.top, w: r.width, h: r.height }); };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(put); };
    put(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, [i, last, calm]);

  if (i === -1) return createPortal(
    <div className={"tr-hello" + (out ? " is-out" : "")} role="dialog" aria-modal="true" aria-labelledby="tr-h">
      <div className="tr-sky" aria-hidden="true">
        {FLY.map(([o, x, y], n) => <span key={o} className="tr-fly" style={{ "--x": x, "--y": y, "--d": `${250 + n * 110}ms`, "--s": n % 2 ? 1 : -1 }}><Obj3D name={o} dur={7 + n % 3} /></span>)}
      </div>
      <div className="tr-core">
        <Obj3D name="thali" className="tr-thali" dur={14} />
        <h2 id="tr-h" ref={head} tabIndex={-1}><W real="Welcome to Relish" cozy="Hello! You made it." /></h2>
        <p><W real="Whole-food nutrition, with a source behind every claim. Nothing to sell you." cozy="Real food, real sources, nothing to sell you." /></p>
        <div className="tr-look" role="group" aria-label="How should Relish look?">
          <button type="button" aria-pressed={world === "cozy"} onClick={(e) => setWorld("cozy", e)}>Make it cutesy for me</button>
          <button type="button" aria-pressed={world === "real"} onClick={(e) => setWorld("real", e)}>Keep it professional</button>
        </div>
        <button type="button" className="tr-go" onClick={() => go(0)}><W real="Show me around" cozy="Show me around!" /></button>
        <button type="button" className="tr-skip" onClick={() => end("looked-around")}><W real="Skip, I'll look around myself" cozy="Skip, I'll wander" /></button>
      </div>
    </div>, document.body);

  const s = STOPS[i];
  return createPortal(
    <div className={"tr-layer" + (out ? " is-out" : "")}>
      {box && <span className="tr-ring" aria-hidden="true" style={{ transform: `translate(${box.x - 8}px, ${box.y - 8}px)`, width: box.w + 16, height: box.h + 16 }} />}
      <section className="tr-card" role="dialog" aria-labelledby="tr-t" key={i}>
        <span className="tr-card-o" aria-hidden="true"><Obj3D name={s ? s.obj : "mango"} dur={5} /></span>
        {s ? (<>
          <h2 id="tr-t" ref={head} tabIndex={-1}><W {...s.t} /></h2>
          <p><W {...s.d} /></p>
          <div className="tr-row">
            <button type="button" className="tr-skip" onClick={() => end("skipped-" + i)}>Skip</button>
            <span className="tr-dots" aria-label={`Step ${i + 1} of ${last}`}>{STOPS.map((x, n) => <i key={x.at} className={n <= i ? "is-on" : ""} />)}</span>
            {i > 0 && <button type="button" className="tr-skip" onClick={() => go(i - 1)}>Back</button>}
            <button type="button" className="tr-go" onClick={() => go(i + 1)}>Next</button>
          </div>
        </>) : (<>
          <h2 id="tr-t" ref={head} tabIndex={-1}><W real="Where would you like to begin?" cozy="So, what first?" /></h2>
          <p><W real="Answer a few quick questions and get one thing to do today, or look around." cozy="A few quick taps and you get one small thing for today. Or just wander." /></p>
          <div className="tr-row">
            <button type="button" className="tr-skip" onClick={() => end("finished")}>Look around</button>
            <button type="button" className="tr-go" onClick={() => end("finished", onQuestions)}>Find my one thing</button>
          </div>
        </>)}
      </section>
    </div>, document.body);
}
