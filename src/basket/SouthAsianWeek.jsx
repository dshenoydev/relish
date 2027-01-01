// A South Asian week (Amit, 1 Jan): where one example household's food money goes, and how much of it is binned.
// Every figure comes from sa.json (relish-basket round3/build_sa.py). No food or cuisine is called good or bad.
// Amounts are assumptions; waste shares are borrowed from a small Sri Lankan audit and a UK study, and the card says so.
import { useEffect, useRef, useState } from "react";
import D from "./sa.json";
import "./sa.css";

const money = (x) => `$${Math.round(x).toLocaleString("en-US")}`;
const small = (x) => (x > 0 && x < 10 ? `$${x.toFixed(2)}` : money(x));
const SIZES = [["low", "Lean week"], ["mid", "Middle week"], ["high", "Full week"]];
const FULL = D.week.high.layers["eating out"]; // one scale for every jar and every size

function jars(w) {
  const rice = w.binned["cooked rice"] || 0;
  return [
    { id: "out", label: "Takeaway", usd: w.layers["eating out"], pics: ["naan", "chicken-thigh", "rice"].map((n) => `/plate/foods/${n}.webp`), kind: "eaten" },
    { id: "snack", label: "Snacks and sweets", usd: w.layers["snacks and sweets"], pics: ["tea-biscuits-chai", "osmania-biscuits", "cheese-puffs"].map((n) => `/basket/${n}.jpg`), kind: "eaten" },
    { id: "spoil", label: "Other food binned", usd: w.binned_total - rice, pics: ["spinach", "coriander", "tomato"].map((n) => `/plate/foods/${n}.webp`), kind: "binned" },
    { id: "left", label: "Rice left over", usd: rice, pics: ["/plate/foods/rice.webp"], kind: "binned" },
  ];
}

const KEEPS = [
  { pic: "chicken-thigh", name: "Raw chicken", days: 2, text: "1–2 days", tip: "Freeze what you will not cook within two days.", src: "North Dakota State University Extension", url: "https://www.ndsu.edu/agriculture/extension/publications/food-storage-guide-answers-question" },
  { pic: "rice", name: "Cooked rice", days: 1, text: "1 day", tip: "Cool it fast, ideally within an hour, then fridge. Rice left out can carry toxins that reheating does not destroy. Reheat only once; eat takeaway rice soon after it arrives.", src: "UK Food Standards Agency", url: "https://www.gov.uk/government/publications/home-food-fact-checker/home-food-fact-checker" },
  { pic: "tomato", name: "Tomatoes, on the counter", days: 7, text: "7 days", tip: "After they are ripe. In the fridge they are at their best for 1–2 days. Soft ones can go in the freezer for curry.", src: "University of Nebraska Extension", url: "https://food.unl.edu/free-resource/food-storage/" },
  { pic: "coriander", name: "Coriander", days: 3, text: "2–3 days", tip: "This is the figure for parsley, the nearest herb listed. Freeze what you will cook with; it goes limp.", src: "North Dakota State University Extension", url: "https://www.ndsu.edu/agriculture/extension/publications/food-storage-guide-answers-question" },
  { pic: "lentils", name: "Cooked dal", days: 4, text: "3–4 days", tip: "Chill within two hours of cooking. Freezes for 6 months. UK advice for any leftover is stricter: eat within 2 days.", src: "UK Food Standards Agency", url: "https://www.gov.uk/government/publications/how-to-chill-freeze-and-defrost-food-safely/how-to-chill-freeze-and-defrost-food-safely" },
  { pic: "spinach", name: "Spinach", days: 7, text: "3–7 days", tip: "Blanched and frozen, it keeps for months.", src: "University of Nebraska Extension", url: "https://food.unl.edu/free-resource/food-storage/" },
  { pic: "yogurt", name: "Yogurt (dahi), shop-bought", days: 14, text: "1–2 weeks", tip: "Keep it cold. Throw it out if mouldy or off. Homemade dahi is not covered by this figure.", src: "University of Nebraska Extension", url: "https://food.unl.edu/free-resource/food-storage/" },
];

KEEPS.sort((a, b) => a.days - b.days);

function useSeen() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current || !("IntersectionObserver" in window)) { setSeen(true); return undefined; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

function Fine({ at }) {
  return (
    <div className="sa-fine" id="sa-fine">
      <p>One example, not a survey: a household of four, amounts we assumed, prices read from Boston-area shop pages on 1 January 2027. Many Whole Foods items priced are organic and a few were on sale. A Cambridge Indian grocer listed tomatoes at the same price and coriander higher, with no pack sizes to compare; a discount shop may be cheaper, which we did not check. This example leans North Indian and has no fish; diets differ by region, faith and household. A year is the week times 52, before tax.</p>
      <p><b>What is binned</b> is borrowed. Low and middle shares come from a <a href="https://openknowledge.fao.org/bitstreams/f2a7097e-5d1b-4925-b5d1-3f560b86eae2/download" target="_blank" rel="noopener noreferrer">one-week weighed audit of 10 households in Colombo, Sri Lanka</a> (fieldwork 2020, during COVID-19; some households fed spare rice to animals). The audit priced cooked rice at the raw-rice price, so we divide its rice share by 3, the cooking yield the report uses elsewhere. Middle and full weeks count 7% of milk, dahi and paneer as binned, and the full week counts half of coriander, mint and spinach: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2935112/" target="_blank" rel="noopener noreferrer">UK figures for milk and salad leaves</a>, by weight, used here as stand-ins. The lean week counts no dairy waste. Dal, atta, eggs and snacks are counted as never binned, so the bin may be understated. The full week also doubles other produce waste, our own stress test. The halving in the savings list is a guess, not a measured effect. No weighed audit of South Asian homes in the US was found.</p>
      <p>Splitting the bin into "spoiled" and "left over" is our reading: rice counts as left over, the rest as spoiled.</p>
      <p>Allergens to check: milk (ghee too), wheat, egg, sesame, soy, mustard, and often peanuts, tree nuts or chickpea flour in namkeen, sweets and ready foods.</p>
      <table>
        <thead><tr><th>Bought ({SIZES[at][1].toLowerCase()})</th><th>Pack</th><th>Packs a week</th><th>A week</th></tr></thead>
        <tbody>
          {D.items.map((i) => (
            <tr key={i.label}><td><a href={i.url} target="_blank" rel="noopener noreferrer">{i.label}</a><small>{i.store}</small></td><td>{i.pack}, ${i.pack_usd.toFixed(2)}</td><td>{i.packs[at]}</td><td>${(i.pack_usd * i.packs[at]).toFixed(2)}</td></tr>
          ))}
          <tr><td><a href={D.takeaway.url} target="_blank" rel="noopener noreferrer">Takeaway entree</a><small>{D.takeaway.store}</small></td><td>${D.takeaway.usd.toFixed(2)}</td><td>{D.takeaway.a_week[at]}</td><td>${(D.takeaway.usd * D.takeaway.a_week[at]).toFixed(2)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}

export default function SouthAsianWeek() {
  const [size, setSize] = useState("mid");
  const [open, setOpen] = useState(false);
  const [keep, setKeep] = useState(null);
  const [on, setOn] = useState(() => new Set(["rice", "first"]));
  const [ref, seen] = useSeen();
  const w = D.week[size];
  const eaten = w.layers["eating out"] + w.layers["snacks and sweets"];
  const saved = D.changes.reduce((a, c) => a + (on.has(c.id) ? c.usd_year : 0), 0);
  const toggle = (id) => setOn((s) => { const n = new Set(s); if (!n.delete(id)) n.add(id); return n; });
  return (
    <section className="rl-wrap sa" aria-label="A South Asian week" data-no-gloss>
      <h2>A South Asian week: where the money goes</h2>
      <p className="sa-head"><span><b className="sa-bin">{money(w.binned_total * 52)}</b> a year binned</span><span><b>{money(eaten * 52)}</b> a year on takeaway, snacks and sweets</span></p>
      <div className="sa-sizes" role="group" aria-label="Size of the example week">
        {SIZES.map(([k, t]) => <button key={k} type="button" aria-pressed={size === k} onClick={() => setSize(k)}>{t}</button>)}
      </div>
      <div className={`sa-jars ${seen ? "on" : ""}`} ref={ref}>
        {jars(w).map((j) => (
          <figure key={j.id} className={`sa-jar sa-${j.kind}`}>
            <p className="sa-usd">{small(j.usd)}</p>
            <div className="sa-glass" aria-hidden="true">
              <div className="sa-fill" style={{ "--sa-h": `${Math.max(j.usd ? 1 : 0, (j.usd / FULL) * 100)}%` }}>
                {Array.from({ length: 12 }, (_, i) => <img key={i} src={j.pics[i % j.pics.length]} alt="" />)}
              </div>
            </div>
            <figcaption>{j.label}</figcaption>
          </figure>
        ))}
      </div>
      <p className="sa-note">Dollars a week, four people. The rest of this {money(w.total)} week is staples, dairy, eggs, meat and fresh produce. An example with assumed amounts, not a survey.
        <button type="button" className="sa-i" onClick={() => setOpen((x) => !x)} aria-expanded={open} aria-controls="sa-fine" aria-label="Where these numbers come from">i</button>
      </p>
      {open && <Fine at={SIZES.findIndex(([k]) => k === size)} />}

      <h3>Use first</h3>
      <ul className="sa-shelf">
        {KEEPS.map((k, i) => (
          <li key={k.name}>
            <button type="button" aria-expanded={keep === i} onClick={() => setKeep(keep === i ? null : i)}>
              <img src={`/plate/foods/${k.pic}.webp`} alt="" />
              <span className="sa-k"><span>{k.name}</span><span className="sa-bar"><i style={{ width: `${Math.max(7, (k.days / 14) * 100)}%` }} /></span></span>
              <b>{k.text}</b>
            </button>
            {keep === i && <p className="sa-tip">{k.tip} <a href={k.url} target="_blank" rel="noopener noreferrer">{k.src}</a></p>}
          </li>
        ))}
      </ul>

      <h3>What a change saves</h3>
      <p className="sa-saved" aria-live="polite">up to <b>{money(saved)}</b> a year<small>on the middle week</small></p>
      <ul className="sa-changes">
        {D.changes.map((c) => (
          <li key={c.id}>
            <label>
              <input type="checkbox" checked={on.has(c.id)} onChange={() => toggle(c.id)} />
              <span>{c.label}<small>Assumes {c.assume}.</small></span>
              <b>{money(c.usd_year)}</b>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
