// Shopping for one action: the reader's shopping day (asked once, changeable), a reminder for their own calendar, where
// each thing usually sits, and what the step says to leave behind.
import { useState, useSyncExternalStore } from "react";
import Icon from "../../ui/Icon.jsx";
import { download } from "../../lib/clip";
import { DAYS, shopIcs } from "./remind.js";
import AISLES from "./data/aisles.json";
import StoreWalk from "./StoreWalk.jsx";

const KEY = "relish.act.shopday";
// One shopping day for the whole page: every open panel reads and follows the same value.
const readDay = () => { try { const v = localStorage.getItem(KEY); return /^[0-6]$/.test(v) ? Number(v) : null; } catch { return null; } };
let shopDay; // undefined until first read; kept here so it still works when storage is blocked
const listeners = new Set();
const getDay = () => (shopDay === undefined ? (shopDay = readDay()) : shopDay);
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
const saveDay = (d) => {
  shopDay = d;
  try { if (d === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(d)); } catch { /* storage blocked */ }
  listeners.forEach((f) => f());
};

export default function ShopPanel({ slug, i, act, note }) {
  const day = useSyncExternalStore(subscribe, getDay, () => null);
  const [msg, setMsg] = useState("");
  const pick = (v) => { saveDay(v === "" ? null : Number(v)); setMsg(""); };
  const title = act.remind || `Buy ${act.items.join(", ")}`;
  const remind = () => {
    download(`relish-${slug}-shop.ics`, shopIcs({ slug, i, title, note, day }), "text/calendar");
    setMsg("Downloaded. Open the file to add it to your calendar.");
  };
  return (
    <div className="act-panel act-shop">
      <p className="act-where">Where it usually is</p>
      <ul className="act-items">
        {act.items.map((x) => (
          <li key={x}><b>{x}</b>
            {AISLES[x] && <span><em>Supermarket:</em> {AISLES[x].super}<br /><em>South Asian grocery:</em> {AISLES[x].desi}</span>}
          </li>
        ))}
      </ul>
      <StoreWalk items={act.items} />
      {act.avoid && <p className="act-avoid"><Icon name="close" size={15} /> Skip: <b>{act.avoid}</b></p>}
      <div className="act-row">
        <label className="act-day">I usually shop on
          <select value={day ?? ""} onChange={(e) => pick(e.target.value)}>
            <option value="">pick a day</option>
            {DAYS.map((d, n) => <option key={d} value={n}>{d}</option>)}
          </select>
        </label>
        <button type="button" className="act-btn is-main" disabled={day === null} onClick={remind}><Icon name="calendar" size={15} /> Remind me</button>
      </div>
      <p className="act-note" role="status" aria-live="polite">{msg}</p>
    </div>
  );
}
