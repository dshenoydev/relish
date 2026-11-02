// Kitchen Garden (seasons / management). One garden year in four beds, a week at a time, at your own pace.
// Which crop grows when comes from Penn State Extension (src/play/data/sources.json "psu-cool-warm"): cool-season crops
// are sown first, before the last frost, and many again in the fall; warm-season crops are always planted after the last
// frost. Every crop here is named in that page's cool or warm list. A crop sown out of its season simply waits (the
// page says when to plant, not what fails, so nothing withers). Harvests add the crop's per-100 g numbers from the food
// deck (USDA FDC + IFCT 2017). Weeks per season and weeks to harvest are game pacing, not growing times.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../story/motion";
import { FOOD, fmt, value, UNITS, NUTRIENT_LABEL, DECK_SOURCE } from "../kit/food";
import FoodSprite from "../kit/FoodSprite";
import { burstAt, pop } from "../kit/fx";
import { sfx } from "../kit/sfx";
import { W } from "../../ui/world.jsx";
import Sources, { SRC, fromSources, photoCredits } from "../kit/Sources";
import "./KitchenGarden.css";

const Q = SRC["psu-cool-warm"].quotes;
const listed = (word, list) => Q[list].toLowerCase().includes(word);
// crop -> deck food, and the word that must appear in the PSU list
const CROPS = [
  { id: "ifct:C033", word: "spinach", kind: "cool" },
  { id: "ifct:D061", word: "peas", kind: "cool" },
  { id: "usda:170379", word: "broccoli", kind: "cool" },
  { id: "ifct:D036", word: "cauliflower", kind: "cool" },
  { id: "usda:168421", word: "kale", kind: "cool" },
  { id: "ifct:D076", word: "tomato", kind: "warm" },
  { id: "ifct:F014", word: "sweet potato", kind: "warm" },
].filter((c) => FOOD[c.id] && listed(c.word, c.kind === "cool" ? "cool-list" : "warm-list"));
const CROP = Object.fromEntries(CROPS.map((c) => [c.id, c]));

const SEASONS = [
  { id: "early", name: "Early spring", grows: "cool", quote: Q["cool-when"] },
  { id: "after", name: "After the last frost", grows: "warm", quote: Q["warm-when"] },
  { id: "fall", name: "Fall", grows: "cool", quote: Q["cool-twice"] },
  { id: "winter", name: "Winter", grows: null, quote: null },
];
const WEEKS = 3;               // game weeks per season (pacing)
const GROW = 2;                // game weeks of growth to harvest (pacing)
const BEDS = 4;
const NUTS = ["protein", "fiber", "iron", "calcium", "vitaminC", "potassium"];

export default function KitchenGarden({ onFinish }) {
  const reduced = useReducedMotion();
  const [week, setWeek] = useState(0);                     // 0 .. 12
  const [beds, setBeds] = useState(() => Array(BEDS).fill(null)); // { id, g }
  const [seed, setSeed] = useState(CROPS[0].id);
  const [harvests, setHarvests] = useState([]);            // { id, season }
  const [auto, setAuto] = useState(false);
  const [say, setSay] = useState("Pick a seed, then a bed. Press “Next week” when you're ready.");
  const bedRefs = useRef([]);
  const done = useRef(false);
  const end = SEASONS.length * WEEKS;
  const si = Math.min(SEASONS.length - 1, Math.floor(week / WEEKS));
  const season = SEASONS[si];

  const advance = () => {
    if (week >= end) return;
    const nw = week + 1;
    const ns = SEASONS[Math.min(SEASONS.length - 1, Math.floor(week / WEEKS))]; // the week that just passed
    setBeds((bs) => bs.map((b) => (b && b.g < GROW && ns.grows === CROP[b.id].kind ? { ...b, g: b.g + 1 } : b)));
    setWeek(nw);
    sfx.pop(1);
    if (nw % WEEKS === 0 && nw < end) {
      const s = SEASONS[nw / WEEKS];
      setSay(s.grows ? `${s.name}. ${s.grows === "cool" ? "Cool" : "Warm"}-season crops grow now. Penn State: “${s.quote}”` : "Winter. In this game the beds rest until spring.");
    } else if (nw >= end) setSay("The year is done. Close it when you're ready.");
  };

  useEffect(() => {
    if (!auto || week >= end) return undefined;
    const id = setTimeout(advance, 1600);
    return () => clearTimeout(id);
  });

  const tapBed = (i) => {
    const b = beds[i];
    if (b && b.g >= GROW) {
      const f = FOOD[b.id];
      setHarvests((h) => [...h, { id: b.id, season: si }]);
      setBeds((bs) => bs.map((x, j) => (j === i ? null : x)));
      sfx.good();
      const el = bedRefs.current[i];
      if (el) { const r = el.getBoundingClientRect(); pop(r.left + r.width / 2, r.top + 10, `+100 g ${f.name.split(" (")[0]}`, "#86a24c"); if (!reduced) burstAt(el, { n: 12, colors: ["#86a24c", "#e9c84d", "#fff3c4"] }); }
      setSay(`${f.name} into the pantry: ${fmt(f, "vitaminC")} vitamin C and ${fmt(f, "fiber")} fibre per 100 g.`);
      return;
    }
    if (b) {
      const c = CROP[b.id];
      setSay(season.grows === c.kind ? `${FOOD[b.id].name} is growing.` : `${FOOD[b.id].name} is a ${c.kind}-season crop; it waits for ${c.kind === "cool" ? "early spring or fall" : "the weeks after the last frost"}.`);
      return;
    }
    if (si === 3) { setSay("Winter: in this game the beds rest. Sow again in spring (a new year)."); return; }
    setBeds((bs) => bs.map((x, j) => (j === i ? { id: seed, g: 0 } : x)));
    sfx.tap();
    const c = CROP[seed];
    setSay(season.grows === c.kind
      ? `Sown: ${FOOD[seed].name}. It's a ${c.kind}-season crop, so it grows now.`
      : `Sown: ${FOOD[seed].name}. It's a ${c.kind}-season crop; it will wait for its season. Penn State: “${c.kind === "cool" ? Q["cool-first"] : Q["warm-when"]}”`);
  };

  const finish = () => {
    if (done.current) return;
    done.current = true;
    const inSeason = (s, k) => harvests.some((h) => h.season === s && CROP[h.id].kind === k);
    const shiny = inSeason(0, "cool") && inSeason(1, "warm") && inSeason(2, "cool");
    const tot = (n) => Math.round(harvests.reduce((a, h) => a + value(FOOD[h.id], n), 0) * 10) / 10;
    const learned = [
      `Penn State Extension: “${Q["cool-twice"]}”`,
      `Penn State Extension: warm-season vegetables “${Q["warm-when"].replace("[Warm-season vegetables] ", "")}”`,
      harvests.length ? `Your ${harvests.length} harvests (100 g each) held ${tot("vitaminC")} mg vitamin C and ${tot("fiber")} g fibre.` : null,
    ].filter(Boolean);
    onFinish({ score: harvests.length, shiny, learned });
  };

  const tot = (n) => Math.round(harvests.reduce((a, h) => a + value(FOOD[h.id], n), 0) * 10) / 10;

  return (
    <section className={`pk-game pk-g-kitchen-garden is-${season.id}`} aria-label="Kitchen Garden">
      <div className="pk-hud">
        <span className="pk-chip">{season.name} <b>{week >= end ? "end" : `wk ${(week % WEEKS) + 1}/${WEEKS}`}</b></span>
        <span className="pk-chip">Harvests <b>{harvests.length}</b></span>
        <button type="button" className="pk-btn kg-next" onClick={advance} disabled={week >= end}>Next week</button>
        <label className="kg-auto"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} disabled={week >= end} /> Let the weeks pass</label>
      </div>

      <ol className="kg-year" aria-label="The garden year">
        {SEASONS.map((s, i) => (
          <li key={s.id} className={i === si ? "is-now" : i < si ? "is-past" : ""}>
            <span>{s.name}</span>
            <small>{s.grows ? `${s.grows} crops` : "rest"}</small>
          </li>
        ))}
      </ol>

      <div className="kg-plot">
        <div className="kg-beds" role="group" aria-label="Four beds">
          {beds.map((b, i) => {
            const c = b && CROP[b.id];
            const ready = b && b.g >= GROW;
            const waiting = b && !ready && season.grows !== c.kind;
            return (
              <button key={i} ref={(el) => { bedRefs.current[i] = el; }} type="button" className={`kg-bed${ready ? " is-ready" : ""}${waiting ? " is-wait" : ""}`} onClick={() => tapBed(i)}
                aria-label={b ? `Bed ${i + 1}: ${FOOD[b.id].name}, ${ready ? "ready to harvest" : waiting ? "waiting for its season" : `growing, ${b.g} of ${GROW}`}` : `Bed ${i + 1}: empty. Sow ${FOOD[seed].name}`}>
                {b ? (
                  <span className={`kg-crop is-g${Math.min(b.g, GROW)}`}>
                    {ready ? <FoodSprite id={b.id} size={64} decorative /> : <span className="kg-sprout" aria-hidden="true"><W real={null} cozy={<span className="kg-sprout-face">‿</span>} /></span>}
                    <span className="kg-crop-name">{FOOD[b.id].name.split(" (")[0]}</span>
                    <span className="kg-crop-state">{ready ? "Harvest" : waiting ? "Waiting" : `Growing ${b.g}/${GROW}`}</span>
                  </span>
                ) : <span className="kg-empty">{si === 3 ? "Resting" : "Sow here"}</span>}
              </button>
            );
          })}
        </div>

        <div className="kg-side">
          <div className="pk-panel">
            <h3>Seeds</h3>
            <div className="kg-seeds" role="radiogroup" aria-label="Seed to sow">
              {CROPS.map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={seed === c.id} className={`pk-tile kg-seed is-${c.kind}${seed === c.id ? " is-sel" : ""}`} onClick={() => setSeed(c.id)}>
                  <FoodSprite id={c.id} size={28} decorative />
                  <span>{FOOD[c.id].name.split(" (")[0]}</span>
                  <small>{c.kind}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="pk-panel">
            <h3>Pantry, from {harvests.length} harvests of 100 g</h3>
            <table className="pk-ledger">
              <tbody>{NUTS.map((n) => <tr key={n}><td>{NUTRIENT_LABEL[n]}</td><td className="n">{tot(n)} {UNITS[n]}</td></tr>)}</tbody>
            </table>
          </div>
          {week >= end && <button type="button" className="pk-btn" onClick={finish}>Close the year</button>}
        </div>
      </div>

      <p className="pk-say" aria-live="polite">{say}</p>

      <Sources items={[
        fromSources("psu-cool-warm", ["cool-first", "cool-when", "cool-twice", "warm-when", "cool-list", "warm-list"]),
        { label: DECK_SOURCE.text, url: DECK_SOURCE.links[0].url },
        { label: "IFCT 2017", url: DECK_SOURCE.links[1].url },
        ...photoCredits(["Tomato", "Sweet potato"]),
      ]} intro="Weeks per season and weeks to harvest are game pacing, not growing times. Frost dates vary by place." />
    </section>
  );
}
