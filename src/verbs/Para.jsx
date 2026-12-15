// One article paragraph that can be salted (highlighted) or seasoned (given a note). With no tool chosen it is an
// ordinary paragraph. The button makes it work from the keyboard; tapping the words does the same thing.
import { useState } from "react";
import { W } from "../ui/world.jsx";
import { useVerbs, salt, season } from "./store.js";

export default function Para({ slug, k, text, mode, children }) {
  const m = useVerbs().marks[slug]?.[k];
  const [edit, setEdit] = useState(false);
  const [val, setVal] = useState("");
  const [puff, setPuff] = useState(0);
  const on = mode === "salt" || mode === "season";
  const act = () => { if (mode === "salt") { salt(slug, k, text); setPuff((x) => x + 1); } else { setVal(m?.note || ""); setEdit(true); } };
  const save = () => { season(slug, k, text, val); setEdit(false); };
  return (
    <>
      <p className={(m?.salt ? "vb-salted " : "") + (on ? "vb-pick" : "")} onClick={on ? (e) => { if (!e.target.closest("a,button")) act(); } : undefined}>
        {m?.salt ? <mark>{children}</mark> : children}
        {m?.salt && puff > 0 && <span className="vb-puff" key={puff} aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</span>}
        {on && <> <button type="button" className="vb-here" onClick={act}>{mode === "salt" ? <W real={m?.salt ? "Remove" : "Highlight"} cozy={m?.salt ? "Brush it off" : "Salt this"} /> : <W real={m?.note ? "Edit note" : "Add note"} cozy={m?.note ? "Taste again" : "Season this"} />}</button></>}
      </p>
      {edit ? (
        <div className="vb-edit"><label><W real="Your note" cozy="Your seasoning" /><textarea autoFocus rows={2} maxLength={400} value={val} onChange={(e) => setVal(e.target.value)} /></label>
          <button type="button" className="vb-do" onClick={save}>Save</button> <button type="button" className="vb-plain" onClick={() => setEdit(false)}>Cancel</button></div>
      ) : m?.note && <p className="vb-mynote"><b><W real="Your note: " cozy="Your seasoning: " /></b>{m.note}</p>}
    </>
  );
}
