// Thali Deck (deck builder). Deal a hand from your deck, lay four foods on the thali's quarters, serve, then add one
// card to the deck for the next plate. Balance is the Healthy Eating Plate's proportions (Harvard T.H. Chan School of
// Public Health; quotes in src/play/data/sources.json "hsph-plate"): half vegetables and fruit, a quarter whole grains,
// a quarter protein; potatoes don't count as vegetables; refined grains like white rice are "limit"; dairy is a side
// (1–2 servings a day), not a quarter. Card numbers are per 100 g from the food deck (USDA FDC + IFCT 2017).
// Card kinds come from the deck's plain food groups; the only judgments shown are the guide's own words.
// Ungraded: an off-balance plate is described, never failed.
import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "../../story/motion";
import { FOOD, FOODS, fmt, value, DECK_SOURCE } from "../kit/food";
import FoodSprite from "../kit/FoodSprite";
import { burstAt } from "../kit/fx";
import { sfx } from "../kit/sfx";
import { W } from "../../ui/world.jsx";
import Sources, { SRC, fromSources, photoCredits } from "../kit/Sources";
import "./ThaliDeck.css";

const Q = SRC["hsph-plate"].quotes;
const ROUNDS = 4;
const HAND = 6;
// HEP's own wording, used as card notes
const CHOOSE = new Set(["usda:171077", "usda:171955"]); // poultry, fish (legumes and nuts are added by group below)
const CHEESE = new Set(["ifct:L003", "usda:173414"]);   // paneer, cheddar
const WHOLE = new Set(["ifct:A010", "ifct:A019"]);      // ragi, atta (whole-wheat)
const REFINED = new Set(["ifct:A015"]);                 // white rice
const POTATO = "ifct:F006";
const SKIP = new Set(["ifct:F014", "ifct:H007", "ifct:A011"]); // sweet potato, fresh coconut, poha: the guide's quotes don't place them

function kindOf(f) {
  if (f.id === POTATO) return "potato";
  if (["greens", "veg", "fruit"].includes(f.group)) return "veg";
  if (f.group === "grain") return "grain";
  if (f.group === "dairy" && !CHEESE.has(f.id)) return "dairy";
  return "protein"; // legumes, nuts, egg, poultry, fish, cheese
}
const KIND_LABEL = { veg: "Vegetables & fruit", grain: "Grains", protein: "Protein", dairy: "Dairy (a side)", potato: "Potato" };
function noteOf(f) {
  if (f.id === POTATO) return Q.potatoes;
  if (REFINED.has(f.id)) return Q.refined;
  if (CHEESE.has(f.id)) return Q["protein-kinds"];
  if (kindOf(f) === "dairy") return Q.dairy;
  if (CHOOSE.has(f.id) || f.group === "legume" || f.group === "nut") return Q["protein-kinds"];
  if (WHOLE.has(f.id)) return Q["quarter-grain"];
  if (kindOf(f) === "veg") return Q["half-veg"];
  return null;
}
const CARDS = FOODS.filter((f) => !SKIP.has(f.id)).map((f) => ({ id: f.id, kind: kindOf(f) }));
const CARD = Object.fromEntries(CARDS.map((c) => [c.id, c]));

function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const pickKind = (k, n, not = new Set()) => shuffle(CARDS.filter((c) => c.kind === k && !not.has(c.id))).slice(0, n).map((c) => c.id);
// starting deck: 3 veg/fruit, 2 grains (one may be refined), 2 protein, 1 dairy, the potato
function startDeck() {
  return [...pickKind("veg", 3), ...pickKind("grain", 2), ...pickKind("protein", 2), ...pickKind("dairy", 1), POTATO];
}
function judge(slots) {
  const ids = slots.filter(Boolean);
  const k = (kind) => ids.filter((id) => CARD[id].kind === kind).length;
  const veg = k("veg"), grain = k("grain"), protein = k("protein"), dairy = k("dairy"), potato = k("potato");
  const whole = ids.filter((id) => WHOLE.has(id)).length;
  const refined = ids.filter((id) => REFINED.has(id)).length;
  const balanced = veg === 2 && grain === 1 && protein === 1 && whole === 1;
  const notes = [];
  if (veg < 2) notes.push(`Vegetables and fruit fill ${veg} of 4 quarters; the guide: “${Q["half-veg"]}”`);
  if (grain === 0) notes.push(`No grain quarter; the guide: “${Q["quarter-grain"]}”`);
  if (grain > 1) notes.push(`Grains fill ${grain} quarters; the guide gives them one.`);
  if (refined) notes.push(`White rice is a refined grain; the guide: “${Q.refined}”`);
  if (protein === 0) notes.push(`No protein quarter; the guide: “${Q["quarter-protein"]}”`);
  if (protein > 1) notes.push(`Protein fills ${protein} quarters; the guide gives it one.`);
  if (potato) notes.push(`The guide: “${Q.potatoes}”`);
  if (dairy) notes.push(`Dairy sits on the plate here; the guide puts it on the side: “${Q.dairy}”`);
  return { balanced, veg, grain, protein, dairy, potato, notes };
}

export default function ThaliDeck({ onFinish }) {
  const reduced = useReducedMotion();
  const [deck, setDeck] = useState(startDeck);
  const [round, setRound] = useState(0);
  const [hand, setHand] = useState(() => shuffle(deck).slice(0, HAND));
  const [slots, setSlots] = useState([null, null, null, null]);
  const [sel, setSel] = useState(null);
  const [stage, setStage] = useState("build"); // build | served | draft
  const [offers, setOffers] = useState([]);
  const [results, setResults] = useState([]);
  const [say, setSay] = useState("Pick a card, then a quarter of the thali. Four quarters, then serve.");
  const plateRef = useRef(null);
  const done = useRef(false);

  const verdict = useMemo(() => judge(slots), [slots]);
  const onPlate = new Set(slots.filter(Boolean));

  const pickCard = (id) => { if (stage !== "build") return; setSel(sel === id ? null : id); sfx.tap(); const f = FOOD[id]; setSay(`${f.name}: ${KIND_LABEL[CARD[id].kind].toLowerCase()}. Now pick a quarter.`); };
  const putIn = (q) => {
    if (stage !== "build") return;
    if (!sel) { if (slots[q]) { const s = slots.slice(); s[q] = null; setSlots(s); setSay("Back in your hand."); } else setSay("Pick a card first."); return; }
    const s = slots.map((x) => (x === sel ? null : x));
    s[q] = sel;
    setSlots(s); setSel(null); sfx.pop(q);
  };
  const serve = () => {
    if (slots.some((x) => !x)) { setSay("Fill all four quarters first."); return; }
    const v = judge(slots);
    setResults((r) => [...r, { slots, ...v }]);
    setStage("served");
    if (v.balanced) { sfx.good(); if (!reduced && plateRef.current) burstAt(plateRef.current, { n: 22, colors: ["#86a24c", "#e9c84d", "#fff3c4"] }); }
    else sfx.tap();
    setSay(v.balanced ? "Half vegetables and fruit, a quarter whole grain, a quarter protein: in Healthy Eating Plate proportions." : "Served. Here's how it lines up with the guide.");
  };
  const toDraft = () => {
    if (round + 1 >= ROUNDS) return finish();
    // offer three cards not yet in the deck, at least one vegetable or fruit
    const inDeck = new Set(deck);
    const veg = pickKind("veg", 1, inDeck);
    const rest = shuffle(CARDS.filter((c) => !inDeck.has(c.id) && !veg.includes(c.id))).slice(0, 2).map((c) => c.id);
    setOffers(shuffle([...veg, ...rest]));
    setStage("draft");
    setSay("Add one card to your deck for the next plate.");
  };
  const draft = (id) => {
    const d = id ? [...deck, id] : deck;
    setDeck(d);
    setRound(round + 1);
    setHand(shuffle(d).slice(0, HAND));
    setSlots([null, null, null, null]); setSel(null); setStage("build");
    setSay(`Plate ${round + 2} of ${ROUNDS}. Your deck has ${d.length} cards.`);
  };
  const finish = () => {
    if (done.current) return;
    done.current = true;
    const all = results;
    const bal = all.filter((r) => r.balanced).length;
    const learned = [
      `The Healthy Eating Plate: “${Q["half-veg"]}” “${Q["quarter-grain"]}” “${Q["quarter-protein"]}”`,
      `“${Q.potatoes}” (Healthy Eating Plate)`,
      `“${Q.dairy}” (Healthy Eating Plate)`,
    ];
    const best = all.find((r) => r.balanced);
    if (best) {
      const sum = (n) => Math.round(best.slots.reduce((a, id) => a + value(FOOD[id], n), 0) * 10) / 10;
      learned.push(`Your balanced plate, counting 100 g of each food: ${sum("protein")} g protein and ${sum("fiber")} g fibre.`);
    }
    onFinish({ score: bal, shiny: bal >= 3, learned });
  };

  const sumOf = (n) => Math.round(slots.filter(Boolean).reduce((a, id) => a + value(FOOD[id], n), 0) * 10) / 10;

  return (
    <section className="pk-game pk-g-thali-deck" aria-label="Thali Deck">
      <div className="pk-hud">
        <span className="pk-chip">Plate <b>{Math.min(round + 1, ROUNDS)}/{ROUNDS}</b></span>
        <span className="pk-chip">Deck <b>{deck.length}</b></span>
        <span className="pk-chip"><W real="In proportion" cozy="Balanced" /> <b>{results.filter((r) => r.balanced).length}</b></span>
      </div>

      <div className="td-table">
        <div ref={plateRef} className={`td-plate${stage === "served" ? (verdict.balanced ? " is-good" : " is-off") : ""}`} role="group" aria-label="The thali: four quarters">
          {slots.map((id, q) => (
            <button key={q} type="button" className={`td-q td-q${q}${id ? " has" : ""}`} onClick={() => putIn(q)} disabled={stage !== "build"}
              aria-label={id ? `Quarter ${q + 1}: ${FOOD[id].name}. Tap to take back` : `Quarter ${q + 1}: empty`}>
              {id ? <><FoodSprite id={id} size={52} decorative /><span className="td-qname">{FOOD[id].name}</span></> : <span className="td-qhint">{q < 2 ? <W real="Veg & fruit?" cozy="veggies?" /> : q === 2 ? <W real="Grain?" cozy="grain?" /> : <W real="Protein?" cozy="protein?" />}</span>}
            </button>
          ))}
          <span className="td-rim" aria-hidden="true" />
        </div>

        <div className="td-side">
          <div className="pk-panel">
            <h3>This plate vs the guide</h3>
            <table className="pk-ledger">
              <thead><tr><th>Part</th><th className="n">Yours</th><th className="n">Guide</th></tr></thead>
              <tbody>
                <tr><td>Vegetables & fruit</td><td className="n">{verdict.veg}/4</td><td className="n">2/4</td></tr>
                <tr><td>Grains (guide: whole)</td><td className="n">{verdict.grain}/4</td><td className="n">1/4</td></tr>
                <tr><td>Protein</td><td className="n">{verdict.protein}/4</td><td className="n">1/4</td></tr>
              </tbody>
            </table>
            <p className="td-sum">Per 100 g of each food on it: <b>{sumOf("protein")} g</b> protein · <b>{sumOf("fiber")} g</b> fibre · <b>{sumOf("iron")} mg</b> iron</p>
          </div>
          {stage === "build" && <button type="button" className="pk-btn" onClick={serve} disabled={slots.some((x) => !x)}>Serve</button>}
          {stage === "served" && (
            <div className="pk-panel td-notes" role="status">
              {verdict.balanced ? <p><b>In proportion.</b> {Q["half-veg"]} {Q["quarter-grain"]} {Q["quarter-protein"]}</p> : <ul>{verdict.notes.map((x) => <li key={x}>{x}</li>)}</ul>}
              <button type="button" className="pk-btn" onClick={toDraft}>{round + 1 >= ROUNDS ? "Finish" : "Next plate"}</button>
            </div>
          )}
        </div>
      </div>

      {stage === "draft" ? (
        <div className="td-hand" role="group" aria-label="Add one card to your deck">
          {offers.map((id) => <Card key={id} id={id} onClick={() => draft(id)} cta="Add to deck" />)}
          <button type="button" className="pk-btn is-ghost" onClick={() => draft(null)}>Keep my deck as it is</button>
        </div>
      ) : (
        <div className="td-hand" role="group" aria-label="Your hand">
          {hand.map((id) => <Card key={id} id={id} sel={sel === id} placed={onPlate.has(id)} onClick={() => pickCard(id)} disabled={stage !== "build"} />)}
        </div>
      )}

      <p className="pk-say" aria-live="polite">{say}</p>

      <Sources items={[
        fromSources("hsph-plate", ["half-veg", "quarter-grain", "quarter-protein", "potatoes", "refined", "protein-kinds", "dairy"]),
        { label: DECK_SOURCE.text, url: DECK_SOURCE.links[0].url },
        { label: "IFCT 2017", url: DECK_SOURCE.links[1].url },
        ...photoCredits(["Avial"]),
      ]} intro="Card kinds are plain food groups. Sweet potato, coconut and poha are left out of this deck because the guide's quoted lines don't place them." />
    </section>
  );
}

function Card({ id, sel, placed, onClick, disabled, cta }) {
  const f = FOOD[id];
  const c = CARD[id];
  const note = noteOf(f);
  return (
    <button type="button" className={`td-card is-${c.kind}${sel ? " is-sel" : ""}${placed ? " is-placed" : ""}`} onClick={onClick} disabled={disabled} aria-pressed={sel || undefined}
      aria-label={`${f.name}, ${KIND_LABEL[c.kind]}${placed ? ", on the plate" : ""}${cta ? `. ${cta}` : ""}`}>
      <span className="td-kind">{KIND_LABEL[c.kind]}</span>
      <FoodSprite id={id} size={56} decorative />
      <b className="td-name">{f.name}</b>
      <span className="td-nums"><span>{fmt(f, "protein")} protein</span><span>{fmt(f, "fiber")} fibre</span></span>
      <span className="td-per">per 100 g</span>
      {note && <span className="td-note">“{note}”</span>}
      {cta && <span className="td-cta">{cta}</span>}
    </button>
  );
}
