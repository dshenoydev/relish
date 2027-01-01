// Holder counts on /certified/compare: one horizontal CSS bar per credential, ONLY where the official body publishes
// the count (atlas/counts.js). The number, its "as of" date and a link to the page are written as text on every row,
// so the bars are decoration (aria-hidden) and the list reads the same without them. Credentials with no published
// count are listed below by short name and country (so "Dietitian (RD)" in another country never reads as the US RD) with "No official count published": never zero, never estimated.
import { W } from "../../ui/world.jsx";
import { COUNTS, COUNT_BY_ID, SAME_REGISTER } from "./counts.js";
import { COUNTRIES } from "../routes.js";

const countryName = Object.fromEntries(COUNTRIES);

const fmt = (n) => n.toLocaleString("en-US");
const fmtDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default function HolderChart({ routes }) {
  const ids = new Set(routes.map((r) => r.id));
  const rows = COUNTS.filter((c) => ids.has(c.id)).sort((a, b) => b.count - a.count);
  const max = Math.max(1, ...rows.map((c) => c.count));
  const none = routes.filter((r) => !COUNT_BY_ID[r.id] && !SAME_REGISTER[r.id]);
  const shared = routes.filter((r) => SAME_REGISTER[r.id] && COUNT_BY_ID[SAME_REGISTER[r.id]]);

  return (
    <div className="cp-hold">
      {rows.length > 0 ? (
        <ul className="cp-bars">
          {rows.map((c) => (
            <li key={c.id} className="cp-bar-row">
              <span className="cp-bar-l">{c.label}</span>
              <span className="cp-bar-line">
                <span className="cp-bar" aria-hidden="true" style={{ "--cp-v": c.count / max }} />
                <strong className="cp-bar-v">{fmt(c.count)}</strong>
              </span>
              <span className="cp-bar-src">
                As of {fmtDate(c.asOf)}.{" "}
                <a href={c.url} target="_blank" rel="noopener noreferrer" data-no-gloss>{c.publisher}<span className="rl-sr"> (opens in a new tab)</span></a>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="cp-help">No credential in this view has an official count.</p>
      )}
      <p className="cp-help">
        <W real="Counts come from different countries, registers and dates, so they are not directly comparable. A bigger bar means more people hold that credential there, not that it is better."
           cozy="These numbers come from different countries and different days, so don't line them up too closely. A longer bar just means more people hold it, not that it's better." />
      </p>
      {shared.length > 0 && (
        <ul className="cp-none">
          {shared.map((r) => <li key={r.id}>{r.name}: <span data-no-gloss><W real={`counted in the ${COUNT_BY_ID[SAME_REGISTER[r.id]].publisher} figure above (same register)`} cozy={`already inside the ${COUNT_BY_ID[SAME_REGISTER[r.id]].publisher} number above`} /></span></li>)}
        </ul>
      )}
      {none.length > 0 && (
        <>
          <h3 className="cp-none-h"><W real="No official count published" cozy="No official count yet" /></h3>
          <ul className="cp-none">
            {none.map((r) => <li key={r.id}>{r.short}, {countryName[r.country] || r.name}: <span className="cp-np">No official count published</span></li>)}
          </ul>
        </>
      )}
    </div>
  );
}
