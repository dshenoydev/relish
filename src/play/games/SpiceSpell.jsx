// Spice Spell (word game). The clue is what a spice does in the pot, copied from the Relish kitchen atlas
// (src/atlas/data/kitchen.json `pantry[].why`, with the answer word blanked out); after you spell it, the card shows how
// long it keeps (`pantry[].keeps`, refs: McCormick, Ohio State Extension). The answer word is a short form of the
// atlas name (e.g. "Black mustard seeds" -> MUSTARD) chosen so it appears in that name; nothing else is added.
// Ungraded: asking for a letter is free; "show me" fills the word in.
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "../../story/motion";
import { burstAt } from "../kit/fx";
import { sfx } from "../kit/sfx";
import { W } from "../../ui/world.jsx";
import Sources, { fromRef, photoCredits } from "../kit/Sources";
import KITCHEN from "../data/atlas-kitchen.json";
import "./SpiceSpell.css";

const P = Object.fromEntries(KITCHEN.pantry.map((p) => [p.id, p]));
const REF = Object.fromEntries(KITCHEN.refs.map((r) => [r.id, r]));
// pantry id -> answer word (must occur in the atlas name)
const WORDS = { cumin: "CUMIN", turmeric: "TURMERIC", coriander: "CORIANDER", "mustard-seeds": "MUSTARD", "fenugreek-seeds": "FENUGREEK",
  "black-pepper": "PEPPER", paprika: "PAPRIKA", oregano: "OREGANO", asafoetida: "HING", "sumac-zaatar": "SUMAC" };
const POOL = Object.entries(WORDS).filter(([id, w]) => P[id] && P[id].name.toUpperCase().includes(w)).map(([id, word]) => ({ id, word, ...P[id] }));
const ROUNDS = 6;
const ABC = "ABCDEFGHIJKLMNOPRSTUVWY";

const blank = (text, word) => text.replace(new RegExp(word, "gi"), "____");
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function makeRound(sp) {
  const extra = shuffle(ABC.split("").filter((c) => !sp.word.includes(c))).slice(0, 3);
  return shuffle([...sp.word.split(""), ...extra]).map((ch, i) => ({ ch, k: i }));
}

export default function SpiceSpell({ onFinish }) {
  const reduced = useReducedMotion();
  const [deck] = useState(() => shuffle(POOL).slice(0, ROUNDS));
  const [n, setN] = useState(0);
  const sp = deck[n];
  const [tiles, setTiles] = useState(() => makeRound(deck[0]));
  const [slots, setSlots] = useState([]); // tile keys in order
  const [given, setGiven] = useState(0);  // letters given this round
  const [givenTotal, setGivenTotal] = useState(0);
  const [solved, setSolved] = useState([]); // { id, word, given }
  const [state, setState] = useState("spell"); // spell | solved
  const [extraClue, setExtraClue] = useState(false);
  const [say, setSay] = useState("Read the clue and spell the spice.");
  const wordRef = useRef(null);
  const done = useRef(false);

  const used = new Set(slots);
  const spelled = slots.map((k) => tiles.find((t) => t.k === k)?.ch).join("");

  const check = (next, g = given) => {
    const word = next.map((k) => tiles.find((t) => t.k === k)?.ch).join("");
    if (word.length < sp.word.length) return;
    if (word === sp.word) {
      setState("solved"); sfx.good();
      if (!reduced && wordRef.current) burstAt(wordRef.current, { n: 18, colors: ["#e9c84d", "#c9452e", "#fff3c4"] });
      setSay(`${sp.name}. Keeps: ${sp.keeps}`);
      setSolved((s) => [...s, { id: sp.id, word: sp.word, given: g }]);
    } else {
      sfx.tap();
      setSay("Not that one. Tap a letter in the word to take it back.");
    }
  };
  const add = (k) => { if (state !== "spell" || used.has(k) || slots.length >= sp.word.length) return; const next = [...slots, k]; setSlots(next); sfx.pop(slots.length % 6); check(next); };
  const back = (i = slots.length - 1) => { if (state !== "spell" || i < 0) return; setSlots(slots.filter((_, j) => j !== i)); };
  const hint = () => {
    if (state !== "spell") return;
    // keep the correct prefix, then add the next right letter
    let keep = 0;
    while (keep < slots.length && tiles.find((t) => t.k === slots[keep])?.ch === sp.word[keep]) keep++;
    const base = slots.slice(0, keep);
    const want = sp.word[keep];
    const t = tiles.find((x) => x.ch === want && !base.includes(x.k));
    if (!t) return;
    const next = [...base, t.k];
    setSlots(next); setGiven((g) => g + 1); setGivenTotal((g) => g + 1); sfx.tap();
    check(next, given + 1);
  };
  const showMe = () => {
    if (state !== "spell") return;
    const left = sp.word.length - slots.filter((k, i) => tiles.find((t) => t.k === k)?.ch === sp.word[i]).length;
    const keys = []; const pool = tiles.slice();
    for (const ch of sp.word) { const i = pool.findIndex((t) => t.ch === ch); keys.push(pool[i].k); pool.splice(i, 1); }
    setSlots(keys); setGiven((g) => g + left); setGivenTotal((g) => g + left);
    setState("solved");
    setSay(`${sp.name}. Keeps: ${sp.keeps}`);
    setSolved((s) => [...s, { id: sp.id, word: sp.word, given: given + left }]);
  };
  const next = () => {
    if (n + 1 >= deck.length) {
      if (done.current) return;
      done.current = true;
      const clean = solved.filter((s) => s.given < s.word.length).length;
      const picks = solved.slice(0, 3).map((s) => `${P[s.id].name}: ${P[s.id].keeps}`);
      const cmpLine = P.cumin && P["ground-cumin"] ? `${P.cumin.name}: ${P.cumin.keeps} ${P["ground-cumin"].name}: ${P["ground-cumin"].keeps}` : null;
      onFinish({ score: clean, shiny: clean >= 5 && givenTotal <= 3, learned: [...picks, cmpLine].filter(Boolean).slice(0, 4) });
      return;
    }
    const nn = n + 1;
    setN(nn); setTiles(makeRound(deck[nn])); setSlots([]); setGiven(0); setState("spell"); setExtraClue(false);
    setSay("Next jar.");
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest && e.target.closest("input,textarea,select")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (state === "solved" && e.key === "Enter") { e.preventDefault(); next(); return; }
      if (e.key === "Backspace") { e.preventDefault(); back(); return; }
      const ch = e.key.length === 1 ? e.key.toUpperCase() : "";
      if (ch >= "A" && ch <= "Z") {
        const t = tiles.find((x) => x.ch === ch && !used.has(x.k));
        if (t) { e.preventDefault(); add(t.k); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const clue = useMemo(() => blank(sp.why, sp.word), [sp]);
  const refs = [...new Set(deck.flatMap((d) => d.refs || []))].map((id) => fromRef(REF[id]));
  // a whole-vs-ground comparison only if both rows exist (cumin seeds vs ground cumin)
  const cmp = P.cumin && P["ground-cumin"] ? [P.cumin, P["ground-cumin"]] : null;

  return (
    <section className="pk-game pk-g-spice-spell" aria-label="Spice Spell">
      <div className="pk-hud">
        <span className="pk-chip">Jar <b>{n + 1}/{deck.length}</b></span>
        <span className="pk-chip">Letters given <b>{givenTotal}</b></span>
      </div>

      <div className="ss-card pk-panel">
        <h3><W real="Clue" cozy="What it does in the pot" /></h3>
        <p className="ss-clue">“{clue}”</p>
        {extraClue && <p className="ss-clue2"><b>Keeps:</b> {blank(sp.keeps, sp.word)}</p>}
        {!extraClue && state === "spell" && <button type="button" className="pk-btn is-ghost ss-more" onClick={() => setExtraClue(true)}>Another clue</button>}
      </div>

      <div ref={wordRef} className={`ss-word${state === "solved" ? " is-solved" : ""}`} aria-label={`Your word: ${spelled || "empty"}, ${sp.word.length} letters`}>
        {sp.word.split("").map((_, i) => (
          <button key={i} type="button" className="ss-slot" onClick={() => back(i)} disabled={state !== "spell" || i >= slots.length}
            aria-label={slots[i] != null ? `Letter ${i + 1}: ${spelled[i]}. Take it back` : `Letter ${i + 1}: empty`}>
            {spelled[i] || ""}
          </button>
        ))}
      </div>

      <div className="ss-tiles" role="group" aria-label="Letters">
        {tiles.map((t) => (
          <button key={t.k} type="button" className="pk-tile ss-tile" disabled={used.has(t.k) || state !== "spell"} onClick={() => add(t.k)} aria-label={`Letter ${t.ch}`}>{t.ch}</button>
        ))}
      </div>

      <div className="pk-row ss-actions">
        {state === "spell" ? (
          <>
            <button type="button" className="pk-btn is-ghost" onClick={hint}>Give me a letter</button>
            <button type="button" className="pk-btn is-ghost" onClick={showMe}>Show me</button>
            <button type="button" className="pk-btn is-ghost" onClick={() => back()} disabled={!slots.length}>Undo</button>
          </>
        ) : (
          <button type="button" className="pk-btn" onClick={next}>{n + 1 >= deck.length ? "Finish" : "Next jar"}</button>
        )}
        <span className="pk-kbd">Or type the letters; Backspace undoes.</span>
      </div>

      <p className="pk-say" aria-live="polite">{say}</p>

      {solved.length > 0 && (
        <div className="pk-panel ss-shelf">
          <h3>Your spice shelf</h3>
          <table className="pk-ledger">
            <thead><tr><th>Spice</th><th>Keeps (from the source)</th></tr></thead>
            <tbody>{solved.map((s) => <tr key={s.id}><td>{P[s.id].name}</td><td>{P[s.id].keeps}</td></tr>)}</tbody>
          </table>
          {cmp && <p className="ss-note">Compare: {cmp[0].name} — {cmp[0].keeps} {cmp[1].name} — {cmp[1].keeps}</p>}
        </div>
      )}

      <Sources items={[
        ...refs,
        { label: "Relish kitchen atlas: pantry list, what each spice does (src/atlas/data/kitchen.json)", url: "/atlas" },
        ...photoCredits(["Curry tree"]),
      ]} intro="The clues are the kitchen atlas's own words. Keeping times are for flavour, as the sources state them." />
    </section>
  );
}
