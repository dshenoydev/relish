// Shopping for one action: the reader's shopping day (asked once, changeable), a reminder for their own calendar, where
// each thing usually sits, and what the step says to leave behind.
import { useState } from "react";
import Icon from "../../ui/Icon.jsx";
import { download } from "../../lib/clip";
import { DAYS, shopIcs } from "./remind.js";
import AISLES from "./data/aisles.json";

const KEY = "relish.act.shopday";
const readDay = () => { try { const v = localStorage.getItem(KEY); return v === null ? null : Number(v); } catch { return null; } };

export default function ShopPanel({ slug, i, act, note }) {
  const [day, setDay] = useState(readDay);
  const [msg, setMsg] = useState("");
  const pick = (v) => { const d = v === "" ? null : Number(v); setDay(d); setMsg(""); try { if (d === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(d)); } catch { /* storage blocked */ } };
  const title = act.remind || `Buy ${act.items.join(", ")}`;
  const remind = () => {
    download(`relish-${slug}-shop.ics`, shopIcs({ slug, i, title, note, day }), "text/calendar");
    setMsg("Downloaded. Open the file to add it to your calendar.");
  };
  return (
    <div className="act-panel act-shop">
      <ul className="act-items">
        {act.items.map((x) => (
          <li key={x}><b>{x}</b>
            {AISLES[x] && <span><em>Supermarket:</em> usually {AISLES[x].super}<br /><em>South Asian grocery:</em> usually {AISLES[x].desi}</span>}
          </li>
        ))}
      </ul>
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
