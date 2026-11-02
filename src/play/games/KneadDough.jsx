// Knead the Dough (rhythm). A cooking-skill game: knead atta on a steady beat, let it rest, roll it out.
// Facts on screen: wheat's two proteins form gluten with water and kneading, and resting makes dough less elastic and
// easier to roll (IFST, src/play/data/sources.json "ifst-gluten"); atta's per-100 g numbers (food deck, IFCT 2017);
// "knead leftover dal into atta instead of water" (Relish article kal-ka-khana-remix). The gluten strands, the beat and
// the rolling spring-back are illustrations of those statements, not measurements, and are labelled so.
// Ungraded: an off-beat stroke still kneads; there is no fail state. Relaxed mode drops the beat.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../story/motion";
import { FOOD, fmt, DECK_SOURCE } from "../kit/food";
import { burstAt, pop } from "../kit/fx";
import { sfx } from "../kit/sfx";
import { W } from "../../ui/world.jsx";
import Sources, { SRC, fromSources, photoCredits } from "../kit/Sources";
import REMIX from "../../articles/content/kal-ka-khana-remix.json";
import "./KneadDough.css";

const STROKES = 24;
const ROLLS = 8;
const BEAT = 750;          // ms per beat (80 bpm); a game tempo, not a cooking instruction
const WINDOW = 190;        // ms either side of the beat that counts as "on the beat"
const MOVES = ["Push", "Fold", "Turn"];
const ATTA = FOOD["ifct:A019"];
const Q = SRC["ifst-gluten"].quotes;
// the article's own words for the dal-paratha tip (copied from its JSON, never retyped)
const TIP = (() => {
  const flat = JSON.stringify(REMIX).match(/Dal paratha:[^"]*/);
  return flat ? flat[0] : null;
})();

// gluten strands drawn between dots: more strands as you knead (illustration)
const DOTS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2 + (i % 2) * 0.4;
  const r = 28 + (i % 3) * 9;
  return [60 + Math.cos(a) * r, 46 + Math.sin(a) * r * 0.62];
});
const LINKS = [];
for (let i = 0; i < DOTS.length; i++) for (let j = i + 1; j < DOTS.length; j++) {
  const d = Math.hypot(DOTS[i][0] - DOTS[j][0], DOTS[i][1] - DOTS[j][1]);
  if (d < 34) LINKS.push([i, j, d]);
}
LINKS.sort((a, b) => ((a[0] * 7 + a[1] * 13) % 11) - ((b[0] * 7 + b[1] * 13) % 11));

export default function KneadDough({ onFinish, relaxed }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState("knead"); // knead → rest → roll → done
  const [strokes, setStrokes] = useState(0);
  const [onBeat, setOnBeat] = useState(0);
  const [beat, setBeat] = useState(0);
  const [say, setSay] = useState(relaxed ? "Tap the dough, click it, or press Space to knead. Take your time." : "Knead on the beat: tap, click or press Space when the ring lights up.");
  const [rested, setRested] = useState(false);
  const [rest, setRest] = useState(0);         // 0..1
  const [rolls, setRolls] = useState(0);
  const [size, setSize] = useState(1);         // rolled diameter, as a multiple of the ball
  const [squash, setSquash] = useState(0);
  const t0 = useRef(performance.now());
  const done = useRef(false);
  const doughRef = useRef(null);

  // the metronome (also drives the ring under reduced motion: a colour change, no movement)
  useEffect(() => {
    if (relaxed || phase !== "knead") return undefined;
    t0.current = performance.now();
    const id = setInterval(() => { setBeat((b) => b + 1); }, BEAT);
    return () => clearInterval(id);
  }, [relaxed, phase]);
  useEffect(() => { if (beat && !relaxed && phase === "knead") sfx.tap(); }, [beat, relaxed, phase]);

  // resting fills by itself (a short game wait; the source gives no time and none is implied)
  useEffect(() => {
    if (phase !== "rest" || rested) return undefined;
    const id = setInterval(() => setRest((r) => {
      const n = Math.min(1, r + 0.05);
      if (n >= 1) { setRested(true); setSay(Q.resting); sfx.good(); }
      return n;
    }), 200);
    return () => clearInterval(id);
  }, [phase, rested]);

  const knead = () => {
    if (phase !== "knead") return;
    const now = performance.now();
    let hit = true;
    if (!relaxed) {
      const ph = (now - t0.current) % BEAT;
      const off = Math.min(ph, BEAT - ph);
      hit = off <= WINDOW;
    }
    const n = strokes + 1;
    const nb = onBeat + (hit && !relaxed ? 1 : 0);
    setStrokes(n); setOnBeat(nb);
    setSquash((s) => s + 1);
    sfx.pop(hit ? 2 : 0);
    if (!reduced && doughRef.current && n % 6 === 0) burstAt(doughRef.current, { n: 10, colors: ["#f1e3c4", "#d9c39a", "#fff7e6"], spread: 0.5 });
    const move = MOVES[(n - 1) % 3];
    if (n === 4) setSay(Q.water);
    else if (n === 12) setSay(Q.kneading);
    else if (n === 18) setSay(Q["two-proteins"]);
    else if (!relaxed && n % 3 === 0) setSay(hit ? `${move}. Right on the beat.` : `${move}. A touch off the beat; it still kneads.`);
    if (!relaxed && doughRef.current) {
      const r = doughRef.current.getBoundingClientRect();
      pop(r.left + r.width / 2, r.top + 10, hit ? move : "·", hit ? "#e9c84d" : "#b9b3a6");
    }
    if (n >= STROKES) {
      setPhase("rest");
      setSay("Smooth enough. Cover it and let it rest, or roll it now and see what happens.");
      sfx.whoosh();
    }
  };

  const roll = () => {
    if (phase !== "roll") return;
    const n = rolls + 1;
    // illustration of the IFST statement: rested dough rolls out and stays; unrested dough springs back part of the way
    const gain = rested ? 0.22 : 0.22 * 0.45;
    setRolls(n);
    setSize((s) => s + gain);
    sfx.pop(n % 4);
    if (!rested && n === 2) setSay("It keeps springing back. That's the elastic gluten. (Illustration.)");
    if (n >= ROLLS) finish(n);
  };

  const finish = () => {
    if (done.current) return;
    done.current = true;
    setPhase("done");
    const shiny = rested && (relaxed || onBeat >= 16);
    const learned = [
      `${ATTA.name}, per 100 g (IFCT 2017): ${fmt(ATTA, "protein")} protein, ${fmt(ATTA, "fiber")} fibre and ${fmt(ATTA, "iron")} iron.`,
      `IFST: “${Q.water}”`,
      `IFST: “${Q.resting}”`,
    ];
    if (TIP) learned.push(`From a Relish article: ${TIP}`);
    setTimeout(() => onFinish({ score: relaxed ? strokes : onBeat, shiny, learned }), 500);
  };

  const onKey = (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (e.repeat) return;
      if (phase === "knead") knead();
      else if (phase === "roll") roll();
    }
  };

  const formed = phase === "knead" ? strokes / STROKES : 1;
  const nLinks = Math.round(formed * LINKS.length);
  const beatOn = !relaxed && phase === "knead";
  const elastic = phase === "roll" && !rested;

  return (
    <section className={`pk-game pk-g-knead-the-dough${reduced ? " is-reduced" : ""}`} aria-label="Knead the Dough">
      <div className="pk-hud">
        <span className="pk-chip">Strokes <b>{strokes}/{STROKES}</b></span>
        {!relaxed && <span className="pk-chip">On the beat <b>{onBeat}</b></span>}
        <span className="pk-chip">{phase === "rest" || rested ? <>Rest <b>{Math.round(rest * 100)}%</b></> : <>Rolls <b>{rolls}/{ROLLS}</b></>}</span>
      </div>

      <div className="kd-board">
        <div className="kd-col">
          {beatOn && <span key={beat} className={`kd-ring${beat % 2 ? " is-odd" : ""}`} aria-hidden="true" />}
          <button ref={doughRef} type="button" className={`kd-dough is-${phase}${elastic ? " is-elastic" : ""}`}
            style={{ "--sq": squash % 2, "--size": phase === "roll" || phase === "done" ? size : 1 }}
            onPointerDown={(e) => { e.preventDefault(); phase === "roll" ? roll() : knead(); }} onKeyDown={onKey}
            disabled={phase === "rest" || phase === "done"}
            aria-label={phase === "roll" ? `Roll the dough. ${rolls} of ${ROLLS} rolls.` : `Knead the dough. ${strokes} of ${STROKES} strokes.`}>
            <span className="kd-mass" key={squash} aria-hidden="true">
              <W real={null} cozy={<span className="kd-face"><i /><i /><b /></span>} />
            </span>
            <svg className="kd-gluten" viewBox="0 0 120 92" aria-hidden="true">
              {LINKS.slice(0, nLinks).map(([i, j]) => <line key={`${i}-${j}`} x1={DOTS[i][0]} y1={DOTS[i][1]} x2={DOTS[j][0]} y2={DOTS[j][1]} />)}
            </svg>
          </button>
          <p className="kd-cap">
            {phase === "knead" && <>{MOVES[strokes % 3]} <span className="pk-kbd">· tap, click or Space</span></>}
            {phase === "rest" && (rested ? "Rested." : "Resting under a cloth…")}
            {phase === "roll" && <>Roll <span className="pk-kbd">· tap, click or Space</span></>}
            {phase === "done" && "Ready for the tawa."}
          </p>
        </div>

        <div className="kd-side">
          <div className="pk-panel">
            <h3>Gluten network <small>(illustration)</small></h3>
            <div className="kd-bar" role="img" aria-label={`Kneaded ${Math.round(formed * 100)} percent`}><i style={{ transform: `scaleX(${formed})` }} /></div>
            <p className="kd-small">More strands as you knead. Drawn to show the IFST statement, not measured.</p>
          </div>
          <div className="pk-panel">
            <h3>{ATTA.name}, per 100 g</h3>
            <table className="pk-ledger">
              <tbody>
                {["protein", "fiber", "iron"].map((n) => <tr key={n}><td>{n === "fiber" ? "fibre" : n}</td><td className="n">{fmt(ATTA, n)}</td></tr>)}
              </tbody>
            </table>
          </div>
          {phase === "rest" && (
            <div className="pk-row">
              {rested
                ? <button type="button" className="pk-btn" onClick={() => { setPhase("roll"); setSay("Roll it out: each tap is one pass of the belan."); }}>Roll it out</button>
                : <button type="button" className="pk-btn is-ghost" onClick={() => { setPhase("roll"); setSay("Rolling without a rest…"); }}>Skip the rest</button>}
            </div>
          )}
        </div>
      </div>

      <p className="pk-say" aria-live="polite">{say}</p>

      <Sources items={[
        fromSources("ifst-gluten", ["two-proteins", "water", "kneading", "resting"]),
        { label: `${ATTA.full || ATTA.name}: ${DECK_SOURCE.text}`, url: ATTA.url || DECK_SOURCE.links[1].url },
        TIP ? { label: "Relish article: Kal ka khana remix (the dal-paratha tip)", url: "/articles/kal-ka-khana-remix" } : null,
        ...photoCredits(["Paratha"]),
      ]} intro="The beat, the strands and the spring-back are illustrations of these statements. Tempo is a game setting." />
    </section>
  );
}
