// "Which has more?" — a six-round higher/lower game on real numbers (per 100 g, from USDA FoodData Central and IFCT
// 2017 via games/foods-lite.json). Ungraded retrieval practice: no timer, no leaderboard, no streak. Finishing plants a
// sprout in the reader's garden (story/gardenStore), once per game.
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "../../story/motion";
import { plant } from "../../story/gardenStore";
import DATA from "./foods-lite.json";

const LABEL = { protein: "protein", fiber: "fibre", iron: "iron", calcium: "calcium", vitaminC: "vitamin C", potassium: "potassium" };
const ROUNDS = 6;
const FOODS = Object.entries(DATA.foods).map(([id, f]) => ({ id, ...f }));

function deal(nutrients) {
  const rounds = [];
  const used = new Set();
  for (let tries = 0; rounds.length < ROUNDS && tries < 500; tries++) {
    const n = nutrients[Math.floor(Math.random() * nutrients.length)];
    const pool = FOODS.filter((f) => (f.per100g[n] || 0) > 0 && !used.has(f.id));
    if (pool.length < 2) continue;
    const a = pool[Math.floor(Math.random() * pool.length)];
    const b = pool[Math.floor(Math.random() * pool.length)];
    if (a.id === b.id) continue;
    const ratio = Math.max(a.per100g[n], b.per100g[n]) / Math.min(a.per100g[n], b.per100g[n]);
    if (ratio < 1.4) continue;
    used.add(a.id); used.add(b.id);
    rounds.push({ n, foods: [a, b] });
  }
  return rounds;
}

export default function MoreOrLess({ id = "more-or-less", nutrients = Object.keys(LABEL), title = "Which has more?", onFinish }) {
  const reduced = useReducedMotion();
  const ns = nutrients.filter((n) => LABEL[n]);
  const [seed, setSeed] = useState(0);
  const rounds = useMemo(() => deal(ns.length ? ns : Object.keys(LABEL)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [right, setRight] = useState(0);
  const [surprise, setSurprise] = useState(null);
  const r = rounds[i];
  const done = i >= rounds.length;

  const choose = (k) => {
    if (pick !== null || !r) return;
    const win = r.foods[k].per100g[r.n] >= r.foods[1 - k].per100g[r.n];
    setPick(k);
    if (win) setRight((x) => x + 1);
    else if (!surprise) setSurprise(r);
  };
  const next = () => {
    setPick(null);
    const j = i + 1;
    setI(j);
    if (j >= rounds.length) { plant(`game-${id}`, "sprout"); onFinish?.({ score: right, total: rounds.length }); }
  };
  const again = () => { setSeed((s) => s + 1); setI(0); setPick(null); setRight(0); setSurprise(null); };
  const unit = (n) => DATA.units[n];

  return (
    <section className="gm gm-mol" aria-labelledby={`gm-${id}-t`}>
      <span className="gm-kicker">Mini-game · {done ? "done" : `${i + 1} of ${rounds.length}`}</span>
      <h2 id={`gm-${id}-t`} className="gm-title">{title}</h2>
      {!done && r && (
        <>
          <p className="gm-q">Per 100 grams, which has more <b>{LABEL[r.n]}</b>?</p>
          <div className="gm-pair">
            {r.foods.map((f, k) => {
              const max = Math.max(r.foods[0].per100g[r.n], r.foods[1].per100g[r.n]);
              const winner = f.per100g[r.n] === max;
              return (
                <button key={f.id} type="button" className={`gm-card${pick === null ? "" : winner ? " is-win" : " is-lose"}${pick === k ? " is-picked" : ""}`}
                  onClick={() => choose(k)} disabled={pick !== null} aria-pressed={pick === k}>
                  <span className="gm-name">{f.name}</span>
                  {pick !== null && (
                    <>
                      <span className="gm-bar" aria-hidden="true">
                        <motion.span initial={reduced ? false : { scaleX: 0 }} animate={{ scaleX: f.per100g[r.n] / max }} transition={{ type: "spring", stiffness: 120, damping: 18 }} />
                      </span>
                      <span className="gm-val">{f.per100g[r.n]} {unit(r.n)}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
          {pick !== null && (
            <div className="gm-after">
              <p role="status">{r.foods[pick].per100g[r.n] >= r.foods[1 - pick].per100g[r.n] ? "Yes." : "Not this time."} {r.foods[0].name}: {r.foods[0].per100g[r.n]} {unit(r.n)}; {r.foods[1].name}: {r.foods[1].per100g[r.n]} {unit(r.n)}.</p>
              <button type="button" className="gm-next" onClick={next}>{i + 1 < rounds.length ? "Next pair →" : "See how you did"}</button>
            </div>
          )}
        </>
      )}
      {done && (
        <div className="gm-end" role="status">
          <p className="gm-score">{right} of {rounds.length}.</p>
          {surprise && <p>The one that fooled you: per 100 g, {surprise.foods.map((f) => `${f.name} has ${f.per100g[surprise.n]} ${unit(surprise.n)}`).join(" and ")} of {LABEL[surprise.n]}.</p>}
          <p>A sprout went into your garden. 🌱</p>
          <button type="button" className="gm-next" onClick={again}>Deal new pairs</button>
        </div>
      )}
      <p className="gm-src">Numbers per 100 g as listed (dry dals and grains are weighed uncooked; cooking adds water), from{" "}
        <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener noreferrer">USDA FoodData Central</a> and{" "}
        <a href="https://www.nin.res.in/ebooks/IFCT2017.pdf" target="_blank" rel="noopener noreferrer">IFCT 2017 (ICMR-NIN)</a>.</p>
    </section>
  );
}
