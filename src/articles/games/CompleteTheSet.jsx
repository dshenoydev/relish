// "Complete the set": mix a dal and a grain and watch the amino-acid bars cross the FAO adult line. Pulses run short
// on methionine + cysteine, grains on lysine; together they cover each other. Numbers: USDA FoodData Central amino
// acids per 100 g protein (research/17-audiences/f-fitness/raw/protein-quality-math.md); scoring pattern: FAO 2013
// (mg per g protein: lysine 48, Met+Cys 23, leucine 61). This is a chemical score before digestibility, our estimate,
// not a measured DIAAS. Ungraded; completing the set once plants a sprout.
import { useEffect, useState } from "react";
import { plant } from "../../story/gardenStore";

const PATTERN = { lys: 48, saa: 23, leu: 61 };
const NAMES = { lys: "Lysine", saa: "Methionine + cysteine", leu: "Leucine" };
const FDC = (id) => `https://fdc.nal.usda.gov/food-details/${id}/nutrients`;
// protein g per 100 g dry; amino acids as % of protein
const PULSES = {
  masoor: { name: "Masoor dal", fdc: 174284, p: 23.91, leu: 7.6, lys: 7.3, saa: 2.25 },
  moong: { name: "Moong", fdc: 174256, p: 23.86, leu: 7.7, lys: 7.0, saa: 2.08 },
  chana: { name: "Chana", fdc: 173756, p: 20.47, leu: 7.2, lys: 6.7, saa: 2.68 },
};
const GRAINS = {
  rice: { name: "White rice", fdc: 168877, p: 7.13, leu: 8.3, lys: 3.6, saa: 4.4 },
  oats: { name: "Oats", fdc: 173904, p: 13.15, leu: 7.5, lys: 4.8, saa: 5.03 },
};

function mix(a, b, gA, gB) {
  const pA = (a.p * gA) / 100, pB = (b.p * gB) / 100, p = pA + pB;
  if (!p) return null;
  const mg = (k) => ((pA * a[k] + pB * b[k]) * 10) / p; // mg of amino acid per g of protein
  return { p, lys: mg("lys"), saa: mg("saa"), leu: mg("leu") };
}

export default function CompleteTheSet({ id = "complete-the-set", title = "Complete the set", onFinish }) {
  const [pulse, setPulse] = useState("masoor");
  const [grain, setGrain] = useState("rice");
  const [dal, setDal] = useState(100); // grams dry; grain = 100 - dal... scaled to a 90 g plate
  const total = 90;
  const gDal = Math.round((dal / 100) * total), gGrain = total - gDal;
  const m = mix(PULSES[pulse], GRAINS[grain], gDal, gGrain);
  const scores = m ? Object.fromEntries(Object.keys(PATTERN).map((k) => [k, m[k] / PATTERN[k]])) : {};
  const done = m && Object.values(scores).every((s) => s >= 1);
  useEffect(() => { if (done) { plant(`game-${id}`, "sprout"); onFinish?.({ shiny: true }); } }, [done, id]); // eslint-disable-line react-hooks/exhaustive-deps
  const limiting = m ? Object.keys(scores).reduce((x, k) => (scores[k] < scores[x] ? k : x)) : null;

  return (
    <section className="gm cts" aria-labelledby={`cts-${id}`}>
      <span className="gm-kicker">Mini-game · protein puzzle</span>
      <h2 id={`cts-${id}`} className="gm-title">{title}</h2>
      <p className="gm-q">Your muscles build with a full lineup of amino acids, like a band that can't play without its drummer. Slide the mix until every bar clears the line.</p>
      <div className="cts-pick">
        <span>{Object.entries(PULSES).map(([k, v]) => <button key={k} type="button" aria-pressed={pulse === k} className={pulse === k ? "is-on" : ""} onClick={() => setPulse(k)}>{v.name}</button>)}</span>
        <span>{Object.entries(GRAINS).map(([k, v]) => <button key={k} type="button" aria-pressed={grain === k} className={grain === k ? "is-on" : ""} onClick={() => setGrain(k)}>{v.name}</button>)}</span>
      </div>
      <label className="bp-slider">
        <span>{PULSES[pulse].name} <b>{gDal} g</b> + {GRAINS[grain].name} <b>{gGrain} g</b> <small>(dry)</small></span>
        <input type="range" min="0" max="100" step="5" value={dal} onChange={(e) => setDal(Number(e.target.value))} aria-valuetext={`${gDal} grams ${PULSES[pulse].name}, ${gGrain} grams ${GRAINS[grain].name}`} />
      </label>
      {m && (
        <ul className="cts-bars">
          {Object.keys(PATTERN).map((k) => (
            <li key={k} className={scores[k] >= 1 ? "is-ok" : "is-short"}>
              <span className="cts-name">{NAMES[k]}</span>
              <span className="cts-track" aria-hidden="true"><span style={{ width: `${Math.min(100, (scores[k] / 1.6) * 100)}%` }} /><i style={{ left: `${100 / 1.6}%` }} /></span>
              <span className="cts-val">{Math.round(m[k])} mg/g · {Math.round(scores[k] * 100)}%</span>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="cts-msg">
        {done ? "Full set. That's why dal-chawal works: each covers the other's gap. 🌱 A sprout went into your garden."
          : limiting ? `Short on ${NAMES[limiting].toLowerCase()}. ${limiting === "lys" ? "Grains run low on lysine: add more dal." : limiting === "saa" ? "Pulses run low on methionine + cysteine: add more grain." : "Add a little more of either."}` : "Add some food."}
        {m ? ` This plate has about ${m.p.toFixed(1)} g protein.` : ""}
      </p>
      <p className="gm-src">Amino acids per gram of protein from USDA FoodData Central (
        {[PULSES[pulse], GRAINS[grain]].map((f, i) => <span key={f.fdc}>{i ? ", " : ""}<a href={FDC(f.fdc)} target="_blank" rel="noopener noreferrer">{f.name}</a></span>)}
        ), against the <a href="https://www.fao.org/ag/humannutrition/35978-02317b979a686a57aa4593304ffc17f06.pdf" target="_blank" rel="noopener noreferrer">FAO 2013</a> adult pattern. A chemical score before digestibility (cooked dal digests less fully than egg): our estimate, not a measured DIAAS.</p>
    </section>
  );
}
