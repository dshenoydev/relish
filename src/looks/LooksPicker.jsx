// "Looks" in the ☰ menu (asks A265 + A146): two rows of three buttons. Loading = which screen shows while a page loads;
// Headings = the style of page headings site-wide (html[data-heads]). Saved on this device (relish.looks.v1).
// The menu is mounted twice (wide "More" and phone "Menu"), so both copies listen for "relish:looks" to stay in step.
import { useEffect, useState } from "react";
import { LOADING, HEADS, readPicks, writePicks, effective } from "./store.js";
import { useWorld } from "../ui/world.jsx";

function Row({ legend, options, value, onPick }) {
  return (
    <fieldset className="rl-looks-row">
      <legend>{legend}</legend>
      <div className="rl-looks-opts">
        {options.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={value === id} onClick={() => onPick(id)}>{label}</button>
        ))}
      </div>
    </fieldset>
  );
}

export default function LooksPicker() {
  const [picks, setPicks] = useState(readPicks);
  const [world] = useWorld();
  useEffect(() => {
    const sync = () => setPicks(readPicks());
    window.addEventListener("relish:looks", sync);
    return () => window.removeEventListener("relish:looks", sync);
  }, []);
  const now = effective(picks, world);
  const pick = (key) => (id) => { const next = { ...readPicks(), [key]: id }; setPicks(next); writePicks(next); };
  return (
    <div className="rl-looks" role="group" aria-label="Looks">
      <div className="rl-menu-label">Looks</div>
      <Row legend="Loading screen" options={LOADING} value={now.loading} onPick={pick("loading")} />
      <Row legend="Headings" options={HEADS} value={now.heads} onPick={pick("heads")} />
    </div>
  );
}
