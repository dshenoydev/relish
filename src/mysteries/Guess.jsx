// Guess, sign, reveal. The signed guess stays in this browser: { g: guess, by: initials, at: ms }. Nothing is sent, and
// the key is not on the account sync list (src/account/specs.js). Guesses saved before signing existed are plain strings.
import { useState } from "react";
import { Fold } from "../ui/Fold.jsx";

const KEY = "relish.mysteries.guesses";
const all = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { return {}; } };
export const signed = (id) => { const v = all()[id]; return !v ? null : typeof v === "string" ? { g: v, by: "" } : v; };
const keep = (id, v) => { const a = all(); a[id] = v; try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch { return false; } };

export function Guess({ id, chips, mine, onSign }) {
  const [edit, setEdit] = useState(!mine);
  const [g, setG] = useState(mine?.g || ""), [by, setBy] = useState(mine?.by || ""), [say, setSay] = useState("");
  const [kept, setKept] = useState(true);
  if (!edit && mine) return (
    <figure className="my-signed">
      <blockquote>{mine.g}</blockquote>
      <figcaption>
        {mine.by && <b className="my-sig">{mine.by}</b>}
        <span>{mine.at ? new Date(mine.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + " · " : ""}{kept ? "saved on this device only" : "this browser would not save it"}</span>
        <button type="button" className="my-link" onClick={() => setEdit(true)}>Change it</button>
      </figcaption>
    </figure>
  );
  const sign = (e) => {
    e.preventDefault();
    if (!g.trim()) return setSay("Pick or write a guess first.");
    if (!by.trim()) return setSay("Add your initials to sign it.");
    const v = { g: g.trim(), by: by.trim(), at: Date.now() };
    setKept(keep(id, v)); setSay(""); setEdit(false); onSign(v);
    return undefined;
  };
  return (
    <form className="my-guess" onSubmit={sign}>
      {/* a tap anywhere on a hypothesis picks it: its words open their cards in the evidence and the reveal instead */}
      <div className="my-chips" role="group" aria-label="Pick a hypothesis" data-no-gloss data-opens-skip>{chips.map((c) => <button type="button" key={c} className="my-chip" onClick={() => { setG(c); setSay(""); }} aria-pressed={g === c}>{c}</button>)}</div>
      <label>Or write your own<textarea rows={2} value={g} onChange={(e) => { setG(e.target.value); setSay(""); }} maxLength={400} /></label>
      <div className="my-signrow">
        <label>Initials<input className="my-sig" value={by} onChange={(e) => { setBy(e.target.value); setSay(""); }} maxLength={4} autoComplete="off" autoCapitalize="characters" spellCheck={false} /></label>
        <button className="my-go" type="submit">Sign and reveal</button>
      </div>
      <p className="my-note" role="status">{say || "Saved on this device only. Nothing is sent."}</p>
    </form>
  );
}

// A place in the design whose words are not written yet. Give it `items` ([{ title, text, cite }]) and it fills itself.
export function Slot({ title, items }) {
  const has = items?.length > 0;
  return (
    <Fold title={title} level={4} className={has ? "" : "my-slot"} preview={has ? undefined : "Content to come"}>
      {has ? <div className="my-cards">{items.map((x, i) => <div className="my-card" key={i}>{x.title && <b>{x.title}</b>}<p>{x.text} {x.cite}</p></div>)}</div>
        : <p className="my-note">Content to come. This part has not been written yet.</p>}
    </Fold>
  );
}
