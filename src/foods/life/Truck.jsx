// Diesel for one refrigerated truck: fuel to drive the distance plus fuel to run the cooling unit for the hours on the road.
import { useState } from "react";
import { arr, num } from "./data.js";
import { Cites } from "./Sources.jsx";
import { Assumptions } from "./Grow.jsx";
import { Rich } from "./Text.jsx";

const KM_PER_MILE = 1.609344, L_PER_GAL = 3.785411784;
const NEED = ["distance_km", "load_t", "mpg", "reefer_lph", "speed_kmh"];

export default function Truck({ truck }) {
  const inputs = arr(truck.inputs);
  const [v, setV] = useState(() => Object.fromEntries(inputs.map((i) => [i.id, i.value])));
  const [both, setBoth] = useState(false);
  const ok = NEED.every((k) => num(v[k]) !== null) && v.mpg > 0 && v.speed_kmh > 0 && v.load_t > 0;
  if (!inputs.length) return null;
  const ways = both ? 2 : 1;
  const drive = ok ? (v.distance_km / KM_PER_MILE / v.mpg) * L_PER_GAL * ways : 0;
  const hours = ok ? v.distance_km / v.speed_kmh : 0;
  const cool = ok ? v.reefer_lph * hours : 0; // the cooling unit runs on the loaded leg
  const total = drive + cool;
  return (
    <div className="lf-panel lf-truck">
      <h3 className="lf-h3">How much fuel does the truck burn?</h3>
      {ok && (
        <>
          <p className="lf-big" aria-live="polite"><b>{Math.round(total).toLocaleString("en-US")}</b> litres of diesel <span>({Math.round(total / L_PER_GAL)} US gallons)</span></p>
          <svg viewBox="0 0 320 56" className="lf-svg" aria-hidden="true">
            <path d="M4 48H316" className="lf-grid" />
            <g className="lf-lorry"><rect x="96" y="10" width="92" height="30" rx="3" /><path d="M192 20h18l12 12v8h-30z" /><circle cx="116" cy="43" r="6" /><circle cx="134" cy="43" r="6" /><circle cx="208" cy="43" r="6" /></g>
          </svg>
          <div className="lf-stack" role="img" data-no-zoom aria-label={`Driving ${Math.round(drive)} litres, cooling ${Math.round(cool)} litres`}>
            <span style={{ flexGrow: drive }} /><span style={{ flexGrow: cool }} />
          </div>
          <p className="lf-small"><span className="lf-key is-drive">driving {Math.round(drive)} L</span> <span className="lf-key is-cool">cooling {Math.round(cool)} L</span>{" "}
            <span><b>{(total / v.load_t).toFixed(1)} L</b> for each tonne of {truck.load_word || "apples"}, over {hours.toFixed(0)} hours each way</span></p>
        </>
      )}
      <div className="lf-sliders">
        {inputs.map((i) => (
          <div key={i.id}>
            <label>
              <span><Rich text={i.label} /><b>{v[i.id]} {i.unit}</b></span>
              <input type="range" min={i.min} max={i.max} step={(i.max - i.min) > 50 ? 1 : 0.1} value={v[i.id] ?? i.min} onChange={(e) => setV({ ...v, [i.id]: +e.target.value })} />
            </label>
            <Cites ids={[].concat(i.src || [])} />
          </div>
        ))}
      </div>
      <label className="lf-check"><input type="checkbox" checked={both} onChange={(e) => setBoth(e.target.checked)} /> Count the empty drive back</label>
      <details className="lf-drop">
        <summary>The sum, and what it assumes</summary>
        {truck.formula && <p><Rich text={truck.formula} /></p>}
        {ok && <p><code>driving: {v.distance_km} km ÷ {KM_PER_MILE} ÷ {v.mpg} miles per gallon × {L_PER_GAL.toFixed(3)}{both ? " × 2" : ""} = {drive.toFixed(0)} L<br />
          cooling: {v.reefer_lph} L per hour × ({v.distance_km} ÷ {v.speed_kmh}) hours = {cool.toFixed(0)} L</code></p>}
        <Assumptions list={truck.assumptions} />
      </details>
    </div>
  );
}
