// Weight in lb or kg, height in ft/in or cm. Each is chosen on its own (some people say kilos and feet), kept on this
// device, and the same everywhere on the site. Everything is still stored and calculated in kg and cm.
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import "./units.css";

const KEY = "relish.units", EVT = "relish:units";
const LB = 0.45359237, IN = 2.54;
const guess = () => {
  let r = ""; try { r = new Intl.Locale(navigator.language).maximize().region; } catch { /* old browser: metric */ }
  return ["US", "LR", "MM"].includes(r) ? "lb ft" : r === "GB" ? "kg ft" : "kg cm";
};
let mem = null;
const read = () => {
  if (mem) return mem;
  try { const v = localStorage.getItem(KEY); if (/^(lb|kg) (ft|cm)$/.test(v || "")) return (mem = v); } catch { /* private mode */ }
  return (mem = typeof navigator === "undefined" ? "kg cm" : guess());
};
const write = (v) => { mem = v; try { localStorage.setItem(KEY, v); } catch { /* kept for this visit */ } window.dispatchEvent(new Event(EVT)); };
const listen = (f) => {
  const other = (e) => { if (e.key === KEY) { mem = null; f(); } };
  window.addEventListener(EVT, f); window.addEventListener("storage", other);
  return () => { window.removeEventListener(EVT, f); window.removeEventListener("storage", other); };
};
export function useUnits() {
  const [weight, height] = useSyncExternalStore(listen, read, () => "kg cm").split(" ");
  return { weight, height };
}
const setUnit = (kind, u) => { const [w, h] = read().split(" "); write(kind === "weight" ? `${u} ${h}` : `${w} ${u}`); };

const r1 = (x) => Math.round(x * 10) / 10;
export const kgToLb = (kg) => Math.round(kg / LB);
export const lbToKg = (lb) => r1(lb * LB);
export const cmToIn = (cm) => Math.round(cm / IN);
export const inToCm = (n) => r1(n * IN);
const feet = (n) => [Math.floor(n / 12), n % 12];
export const weightText = (kg, u = read().split(" ")[0]) => (u === "lb" ? `${kgToLb(kg)} lb` : `${Math.round(kg)} kg`);
export const heightText = (cm, u = read().split(" ")[1]) => { if (u === "cm") return `${Math.round(cm)} cm`; const [f, i] = feet(cmToIn(cm)); return `${f} ft ${i} in`; };

const OPTIONS = { weight: [["lb", "lb", "pounds"], ["kg", "kg", "kilograms"]], height: [["ft", "ft in", "feet and inches"], ["cm", "cm", "centimetres"]] };
function UnitPick({ kind }) {
  const u = useUnits()[kind];
  return (
    <span className="un-pick" role="group" aria-label={`Units for ${kind}`}>
      {OPTIONS[kind].map(([k, l, long]) => <button key={k} type="button" aria-pressed={u === k} aria-label={long} onClick={() => setUnit(kind, k)}>{l}</button>)}
    </span>
  );
}

/** A slider for weight (value in kg) or height (value in cm), in the reader's own units. */
export function BodySlider({ kind, value, min, max, onChange, className = "", labelClass }) {
  const u = useUnits()[kind], label = kind === "weight" ? "Weight" : "Height";
  const [to, from] = u === "lb" ? [kgToLb, lbToKg] : u === "ft" ? [cmToIn, inToCm] : [Math.round, (x) => x];
  const text = kind === "weight" ? weightText(value, u) : heightText(value, u);
  return (
    <div className={`${className} un-slider`}>
      <span className={labelClass}><span>{label}</span> <b>{text}</b> <UnitPick kind={kind} /></span>
      <input type="range" aria-label={label} aria-valuetext={text} min={to(min)} max={to(max)} value={to(value)}
        onChange={(e) => onChange(Math.min(max, Math.max(min, from(Number(e.target.value)))))} />
    </div>
  );
}

const clean = (t) => t.replace(/[^0-9.]/g, "").slice(0, 5);
const show = (kind, u, v) => {
  if (v === "" || v == null || !Number.isFinite(Number(v))) return ["", ""];
  if (u === "ft") return feet(cmToIn(Number(v))).map(String);
  return [String(u === "lb" ? kgToLb(Number(v)) : r1(Number(v))), ""];
};
const toMetric = (u, [a, b]) => {
  if (a === "" && b === "") return "";
  return u === "ft" ? inToCm((Number(a) || 0) * 12 + (Number(b) || 0)) : u === "lb" ? lbToKg(Number(a)) : Number(a);
};
/** Typed weight or height. `value` is kg or cm ("" = empty); onChange gets kg or cm as a number, or "". */
export function BodyType({ kind, value, onChange, className = "", inputClass = "", invalid }) {
  const u = useUnits()[kind], id = useId(), label = kind === "weight" ? "Weight" : "Height";
  const [box, setBox] = useState(() => show(kind, u, value));
  // follow the stored value (another control, "Forget these", a unit change) but never rewrite what is being typed
  useEffect(() => { setBox((b) => (String(toMetric(u, b)) === String(value ?? "") ? b : show(kind, u, value))); }, [kind, u, value]);
  const type = (i, t) => { const b = box.map((x, k) => (k === i ? clean(t) : x)); setBox(b); onChange(toMetric(u, b)); };
  const field = (i, unit, long) => (
    <span className="un-field"><input id={i ? undefined : id} className={inputClass} inputMode="decimal" autoComplete="off" aria-invalid={invalid || undefined} aria-label={`${label}, ${long}`} value={box[i]} onChange={(e) => type(i, e.target.value)} /> {unit}</span>
  );
  return (
    <div className={`${className} un-type`}>
      <span className="un-head"><label htmlFor={id}>{label}</label> <UnitPick kind={kind} /></span>
      <span className="un-fields">{u === "ft" ? <>{field(0, "ft", "feet")}{field(1, "in", "inches")}</> : field(0, u, u === "lb" ? "pounds" : u === "kg" ? "kilograms" : "centimetres")}</span>
    </div>
  );
}
