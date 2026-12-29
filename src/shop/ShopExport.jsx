// The shopping-list export, one component for every place a shopping list shows (plate builder, rotation planner,
// atlas plan builder). Rules: research/14-active/affiliate.md "Rules for Relish"; docs/active-mode-plan.md.
//   - Copy / Share / .txt / .csv carry the plain list only: no links, no tags.
//   - "Shop at…" gives one store search link per item. A link is tagged only when its env tag is set, the reader is not
//     in the high-school band, and it sits on this page; then the store's disclosure shows directly above the links and
//     the link gets rel="sponsored noopener" target="_blank".
//   - "Send to Instacart" posts food names and amounts to /api/instacart (Instacart adds its own tracking). Hidden for
//     the high-school band, outside the US, and once the endpoint answers 503 (not configured).
//   - No prices, ever.
// props: items [{ name, qty, unit, label?, query? }], title,
//   check: the dishes' "check the label" reasons (added to what the item names themselves raise)
//   quiet: the page already shows the line beside this list, so only the exported text carries it
import { useMemo, useState } from "react";
import RETAILERS from "../content/retailers.json";
import Icon from "../ui/Icon.jsx";
import { copyText, download } from "../lib/clip";
import { labelChecks, checkLine } from "../lib/labelCheck.js";
import { REGIONS, retailersFor, searchLink, disclosureFor, instacartState, listText, listCsv, csvField, instacartItems, region as guessRegion, searchTerm, isMinor } from "./links.js";
import "./shop.css";

const ENV = import.meta.env || {};
const LIST = RETAILERS.retailers || [];
const PREFS_KEY = "relish-shop-v1";
const FIRST = 12;

function readPrefs() {
  try { const p = JSON.parse(localStorage.getItem(PREFS_KEY) || "null"); return p && typeof p === "object" ? p : {}; } catch { return {}; }
}
function writePrefs(p) {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch { /* storage blocked */ }
}
/** Active-mode band, read defensively (no import from src/active). */
function readBand() {
  try { const s = JSON.parse(localStorage.getItem("relish-active-v1") || "null"); return typeof s?.prefs?.band === "string" ? s.prefs.band : ""; } catch { return ""; }
}
const slugOf = (t) => (String(t || "relish-shopping-list").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "relish-shopping-list");

export default function ShopExport({ items = [], title = "Relish shopping list", check = [], quiet = false }) {
  const list = useMemo(() => items.filter((it) => it && String(it.name || "").trim()), [items]);
  const [prefs, setPrefs] = useState(readPrefs);
  const [band] = useState(readBand);
  const minor = isMinor({ band });
  const reg = REGIONS.some((r) => r.id === prefs.region) ? prefs.region : guessRegion();
  const stores = useMemo(() => retailersFor({ region: reg, band, list: LIST }), [reg, band]);
  const store = stores.find((r) => r.id === prefs.store) || stores[0] || null;
  const insta = LIST.find((r) => r.id === "instacart");
  const ic = instacartState(insta, ENV, { minor });
  const [icDown, setIcDown] = useState(false);
  const showIc = ic.show && !icDown && insta?.regions?.includes(reg);
  const [all, setAll] = useState(false);
  const [msg, setMsg] = useState("");

  if (!list.length) return null;

  const save = (patch) => { const n = { ...prefs, ...patch }; setPrefs(n); writePrefs(n); };
  const checks = [...new Set([...check, ...list.flatMap((it) => labelChecks(it.name))])];
  const label = checkLine(checks);
  const text = () => [listText(list, title), label].filter(Boolean).join("\n\n");

  const doCopy = async () => setMsg((await copyText(text())) ? "Shopping list copied." : "Couldn't reach the clipboard; try Download .txt.");
  const doShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try { await navigator.share({ title, text: text() }); setMsg("Shared."); return; } catch (e) { if (e?.name === "AbortError") return; }
    }
    await doCopy();
  };
  const doTxt = () => { download(`${slugOf(title)}.txt`, text()); setMsg("Downloaded."); };
  // Prints the list alone (a hidden frame), not the whole page around it.
  const doPrint = () => {
    const f = document.createElement("iframe");
    f.title = "Shopping list to print";
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(f);
    const pre = f.contentDocument.createElement("pre");
    pre.style.cssText = "font:14px/1.6 sans-serif;white-space:pre-wrap";
    pre.textContent = text();
    f.contentDocument.body.appendChild(pre);
    f.contentWindow.focus();
    f.contentWindow.print();
    setTimeout(() => f.remove(), 60000);
  };
  const doCsv = () => { download(`${slugOf(title)}.csv`, listCsv(list) + (label ? `${csvField(label)},,\r\n` : ""), "text/csv"); setMsg("Downloaded."); };
  const doInstacart = async () => {
    // Open the tab inside the click so pop-up blockers allow it, then point it at the list once it exists.
    const w = window.open("about:blank", "_blank");
    try {
      const res = await fetch(insta.listApi.endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ title: String(title).slice(0, 100), items: instacartItems(list) }) });
      if (res.status === 503) {
        if (w) w.close();
        setIcDown(true);
        const ok = await copyText(text());
        setMsg(ok ? "Instacart isn't connected yet. The list is copied; use the store links below." : "Instacart isn't connected yet; use the store links below.");
        return;
      }
      const d = res.ok ? await res.json() : null;
      if (d?.url && /^https:\/\//.test(d.url)) {
        if (w) { w.opener = null; w.location.href = d.url; } else window.open(d.url, "_blank", "noopener,noreferrer");
        setMsg("Your list is open on Instacart. Pick a store and check the matches.");
        return;
      }
    } catch { /* fall back */ }
    const ok = await copyText(text());
    if (w) { w.opener = null; w.location.href = "https://www.instacart.com/"; } else window.open("https://www.instacart.com/", "_blank", "noopener,noreferrer");
    setMsg(ok ? "List copied. Instacart is open; search or paste items from the list." : "Instacart is open. Copy the list first if you want it handy.");
  };

  const links = store ? list.map((it) => ({ it, ...searchLink(store, searchTerm(it), ENV, { context: "page", minor }) })) : [];
  const anyTagged = links.some((l) => l.tagged);
  const disclosure = anyTagged ? disclosureFor(store, { tagged: true, region: reg }) : "";
  const shown = all ? links : links.slice(0, FIRST);

  return (
    <div className="shx">
      {label && !quiet && <p className="shx-note">{label}</p>}
      <div className="shx-row" role="group" aria-label="Take the shopping list with you">
        <button type="button" className="shx-btn" onClick={doCopy}><Icon name="copy" size={16} /> Copy list</button>
        <button type="button" className="shx-btn" onClick={doShare}><Icon name="share" size={16} /> Share</button>
        <button type="button" className="shx-btn" onClick={doPrint}><Icon name="print" size={16} /> Print</button>
        <button type="button" className="shx-btn" onClick={doTxt}><Icon name="download" size={16} /> .txt</button>
        <button type="button" className="shx-btn" onClick={doCsv}><Icon name="download" size={16} /> .csv</button>
      </div>
      {showIc && (
        <div className="shx-ic">
          {ic.tagged && <p className="shx-disc">{reg === "UK" ? "Ad: " : ""}{insta.disclosure}</p>}
          <button type="button" className="shx-btn is-main" onClick={doInstacart}><Icon name="cart" size={16} /> Send to Instacart</button>
        </div>
      )}
      <details className="shx-shop">
        <summary><Icon name="search" size={16} /> Shop at… <Icon name="chevron" size={14} /></summary>
        <div className="shx-pick">
          <label>Country
            <select value={reg} onChange={(e) => save({ region: e.target.value, store: "" })}>
              {REGIONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
          </label>
          {stores.length > 0 && (
            <label>Store
              <select value={store?.id || ""} onChange={(e) => save({ store: e.target.value })}>
                {stores.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </label>
          )}
        </div>
        {!stores.length && <p className="shx-note">No store search links are checked for this country yet. Copy the list instead.</p>}
        {store && (
          <>
            {disclosure && <p className="shx-disc">{disclosure}</p>}
            <ul className="shx-links">
              {shown.map(({ it, href, tagged, rel }, i) => (
                <li key={`${it.name}-${i}`}>
                  <a href={href} target="_blank" rel={tagged ? rel : "noopener noreferrer"} aria-label={`Search ${store.name} for ${searchTerm(it)} (opens in a new tab)`}>
                    {it.name}<Icon name="external" size={14} />
                  </a>
                </li>
              ))}
            </ul>
            {links.length > FIRST && (
              <button type="button" className="shx-more" onClick={() => setAll((v) => !v)}>
                {all ? "Show fewer" : `Show all (${links.length - FIRST} more)`}
              </button>
            )}
            <p className="shx-note">Check each match. No prices shown.</p>
          </>
        )}
      </details>
      {msg && <p className="shx-msg" role="status">{msg}</p>}
    </div>
  );
}
