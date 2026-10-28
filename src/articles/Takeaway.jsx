// "Take it with you": the article's checklist, shopping list, calendar reminders and AI-coach prompt, each with
// export buttons that work right now (runExport from the story's export core).
import { useState } from "react";
import { CheckpointCard, ExportRow } from "../story/bitsLite";
import { EXPORT_TARGETS } from "../story/exportCore";
import { plant } from "../story/gardenStore";
import { checklistPayload, shopPayload, calendarPayload, promptPayload, repeatLabel } from "./articleExports";

const LIST_TARGETS = ["notion", "share", "notes", "reminders", "print", "md", "copy"];
const SHOP = ["share", "notes", "reminders", "keep", "anylist", "alexa", "amazon", "instacart", "copy"];
const CAL = ["ics", "gcal"];
const COACH = ["chatgpt", "claude", "gemini", "copy"];

function Tabs({ tabs, active, onPick }) {
  return (
    <div className="ar-tabs" role="tablist" aria-label="What to take with you">
      {tabs.map(([id, label]) => (
        <button key={id} type="button" role="tab" aria-selected={active === id} className={`ar-tab${active === id ? " is-on" : ""}`} onClick={() => onPick(id)}>{label}</button>
      ))}
    </div>
  );
}

export default function Takeaway({ a }) {
  const tk = a.takeaway || {};
  const tabs = [
    ["list", "✅ Checklist"],
    tk.shop?.length ? ["shop", "🛒 Shopping list"] : null,
    tk.calendar?.length ? ["cal", "📅 Reminders"] : null,
    tk.prompt ? ["coach", "🤖 AI coach"] : null,
  ].filter(Boolean);
  const [tab, setTab] = useState(tabs[0][0]);
  const [checked, setChecked] = useState({});
  const done = () => plant(`ar-${a.slug}`, "fruit");

  return (
    <CheckpointCard kicker="Take it with you" title={tk.title || "Your card"} className="ar-take">
      <Tabs tabs={tabs} active={tab} onPick={setTab} />
      {tab === "list" && (
        <div role="tabpanel">
          <ul className="ar-check">
            {(tk.checklist || []).map((x, i) => (
              <li key={i}>
                <label><input type="checkbox" checked={!!checked[i]} onChange={() => setChecked((c) => ({ ...c, [i]: !c[i] }))} /> <span>{x}</span></label>
              </li>
            ))}
          </ul>
          <ExportRow ids={LIST_TARGETS} getPayload={() => checklistPayload(a)} onDone={done} labels={{ notion: "Copy for Notion", share: "Share…" }} />
        </div>
      )}
      {tab === "shop" && (
        <div role="tabpanel">
          <ul className="ar-shop">
            {tk.shop.map((x) => (
              <li key={x}><span>{x}</span> <a className="ar-shop-az" href={EXPORT_TARGETS.amazon.search(x)} target="_blank" rel="noopener noreferrer">search Amazon ↗</a></li>
            ))}
          </ul>
          <ExportRow ids={SHOP} getPayload={() => shopPayload(a)} onDone={done} />
          <p className="st-cp-note">Alexa and Amazon don't let other sites add to your list or cart, so those buttons copy the list and open the site. Instacart opens a ready-made list when Relish has its Instacart key; until then it copies and opens.</p>
        </div>
      )}
      {tab === "cal" && (
        <div role="tabpanel">
          <ul className="ar-cal">
            {tk.calendar.map((ev, i) => (
              <li key={i}><b>{ev.time}</b> {ev.title} <span className="ar-cal-r">{repeatLabel(ev)}{ev.repeat !== "once" && ev.count ? ` × ${ev.count}` : ""}</span>{ev.note && <small>{ev.note}</small>}</li>
            ))}
          </ul>
          <ExportRow ids={CAL} getPayload={() => calendarPayload(a)} onDone={done} labels={{ ics: "Add to calendar (.ics)", gcal: "Google Calendar" }} />
        </div>
      )}
      {tab === "coach" && (
        <div role="tabpanel">
          <p className="st-cp-intro">Your AI coach, already briefed. It opens with this typed in; read it, then press Enter.</p>
          <pre className="ar-prompt">{promptPayload(a).text}</pre>
          <ExportRow ids={COACH} getPayload={() => promptPayload(a)} onDone={done} />
        </div>
      )}
    </CheckpointCard>
  );
}
