// "Take it with you", v2: the article's checklist, shopping list, reminders and AI-coach prompt as tabs (one panel at a
// time), each with export buttons that work right now (runExport from the story's export core). Calm: the two most
// useful buttons show, the rest sit under "More ways". No springs, confetti or garden.
import { useState } from "react";
import { EXPORT_TARGETS, canShare, runExport } from "../story/exportCore";
import { checklistPayload, shopPayload, calendarPayload, promptPayload, repeatLabel } from "./articleExports";
import Icon from "../ui/Icon.jsx";
import { W } from "../ui/world.jsx";

const LIST_TARGETS = ["share", "copy", "notion", "notes", "reminders", "print", "md"];
const SHOP = ["share", "copy", "notes", "reminders", "keep", "anylist", "alexa", "amazon", "instacart"];
const CAL = ["ics", "gcal"];
const COACH = ["chatgpt", "claude", "gemini", "copy"];
const ICON = { share: "share", copy: "copy", print: "print", md: "download", ics: "calendar", gcal: "calendar", chatgpt: "external", claude: "external", gemini: "external" };

export function ExportButtons({ ids, getPayload, labels = {}, first = 2 }) {
  const [note, setNote] = useState("");
  const share = canShare();
  const shown = ids.filter((id) => EXPORT_TARGETS[id] && !(EXPORT_TARGETS[id].needsShare && !share));
  const btn = (id) => {
    const t = EXPORT_TARGETS[id];
    return (
      <button key={id} type="button" className="ar2-ex" onClick={async () => setNote(await runExport(id, getPayload(id)))}
        title={t.caution ? "No official import: this copies the list and opens the site" : undefined}>
        {ICON[id] && <Icon name={ICON[id]} size={15} />}{labels[id] || t.label}
      </button>
    );
  };
  const rest = shown.slice(first);
  return (
    <div className="ar2-exports">
      <div className="ar2-ex-row">
        {shown.slice(0, first).map(btn)}
        {rest.length > 0 && (
          <details className="ar2-ex-more">
            <summary className="ar2-ex">More ways ({rest.length}) <Icon name="chevron" size={14} /></summary>
            <div className="ar2-ex-row">{rest.map(btn)}</div>
          </details>
        )}
      </div>
      <p className="ar2-ex-note" role="status" aria-live="polite">{note}</p>
    </div>
  );
}

export default function Takeaway({ a }) {
  const tk = a.takeaway || {};
  const tabs = [
    tk.checklist?.length ? ["list", "Checklist", "check"] : null,
    tk.shop?.length ? ["shop", "Shopping list", "cart"] : null,
    tk.calendar?.length ? ["cal", "Reminders", "calendar"] : null,
    tk.prompt ? ["coach", "AI coach", "chat"] : null,
  ].filter(Boolean);
  const [tab, setTab] = useState(tabs[0]?.[0]);
  const [checked, setChecked] = useState({});
  if (!tabs.length) return null;

  return (
    <div className="ar2-take">
      {tabs.length > 1 && (
        <div className="rl-tabs ar2-tabs" role="tablist" aria-label="What to take with you" data-group="take-tabs">
          {tabs.map(([id, label, ic]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}><Icon name={ic} size={15} /> {label}</button>
          ))}
        </div>
      )}
      {tab === "list" && (
        <div role="tabpanel">
          <ul className="ar2-check">
            {tk.checklist.map((x, i) => (
              <li key={i}><label><input type="checkbox" checked={!!checked[i]} onChange={() => setChecked((c) => ({ ...c, [i]: !c[i] }))} /> <span>{x}</span></label></li>
            ))}
          </ul>
          <ExportButtons ids={LIST_TARGETS} getPayload={() => checklistPayload(a)} labels={{ share: "Share…", copy: "Copy the list" }} />
        </div>
      )}
      {tab === "shop" && (
        <div role="tabpanel">
          <ul className="ar2-rows">{tk.shop.map((x) => <li key={x}>{x}</li>)}</ul>
          <ExportButtons ids={SHOP} getPayload={() => shopPayload(a)} labels={{ copy: "Copy the list" }} />
          <p className="ar2-fine">Alexa and Amazon don't let other sites add to your list or cart, so those buttons copy the list and open the site. Instacart opens a ready-made list when Relish has its Instacart key; until then it copies and opens.</p>
        </div>
      )}
      {tab === "cal" && (
        <div role="tabpanel">
          <ul className="ar2-rows">
            {tk.calendar.map((ev, i) => (
              <li key={i}><b>{ev.time}</b> {ev.title} <span className="ar2-muted">· {repeatLabel(ev)}{ev.repeat !== "once" && ev.count ? ` × ${ev.count}` : ""}</span>{ev.note && <small>{ev.note}</small>}</li>
            ))}
          </ul>
          <ExportButtons ids={CAL} getPayload={() => calendarPayload(a)} labels={{ ics: "Add to calendar (.ics)", gcal: "Google Calendar" }} />
        </div>
      )}
      {tab === "coach" && (
        <div role="tabpanel">
          <p className="ar2-fine"><W real="The prompt below opens in the assistant you pick. Read it before you press Enter." cozy="Your AI coach, already briefed. It opens with this typed in; read it, then press Enter." /></p>
          <pre className="ar2-prompt">{promptPayload(a).text}</pre>
          <ExportButtons ids={COACH} getPayload={() => promptPayload(a)} first={3} />
        </div>
      )}
    </div>
  );
}
