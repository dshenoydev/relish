// Calendar time for one or more blocks: a small week view the reader can drag in, exact controls under it, and two
// ways out with no sign-in: Google's filled-in event link, and one calendar file for Apple, Outlook and the rest.
// A website cannot ring a reminder by itself in every browser, so the reminder is the calendar event's own alert.
import { useMemo, useRef, useState } from "react";
import Icon from "../../ui/Icon.jsx";
import { download } from "../../lib/clip";
import { KIND, blocksIcs, gcalLink, dayLabel, timeLabel, fromMin, toMin, addDays, dayKey, dayStart } from "./when.js";
import { useGo, save, setPlanned } from "./store.js";

const H0 = 6, H1 = 22, ROW = 22; // week view: 6 am to 10 pm, 22 px an hour
const ALERTS = [[0, "At the start"], [10, "10 minutes before"], [30, "30 minutes before"], [60, "1 hour before"], [-1, "No alert"]];
const LENGTHS = [5, 10, 15, 20, 30, 45, 60, 90, 120];

/** Blocks saved on this device keep a real date, so a plan made on Monday still shows on Thursday. */
export function fromSaved(p, now = new Date()) {
  const day = Math.round((dayStart(new Date(`${p.date}T00:00:00`)) - dayStart(now)) / 86400000);
  return day >= 0 && day < 7 ? { ...p, day } : null;
}
export const toSaved = (b, now = new Date()) => ({ ...b, date: dayKey(addDays(now, b.day)) });

export function WeekView({ blocks, active, onMove, onPick, now = new Date() }) {
  const grid = useRef(null);
  const drag = useRef(null);
  const hours = H1 - H0;
  const place = (e) => {
    const r = grid.current.getBoundingClientRect();
    const col = Math.min(6, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 7)));
    const min = Math.round((H0 * 60 + ((e.clientY - r.top - drag.current.dy) / ROW) * 60) / 15) * 15;
    return { day: col, start: Math.min(H1 * 60 - drag.current.minutes, Math.max(H0 * 60, min)) };
  };
  const down = (e, b) => {
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = { id: b.id, dy: e.clientY - r.top, minutes: b.minutes };
    e.currentTarget.setPointerCapture(e.pointerId);
    onPick?.(b.id);
  };
  const move = (e) => { if (drag.current) onMove(drag.current.id, place(e)); };
  const up = () => { drag.current = null; };
  return (
    <div className="go-week" role="group" aria-label="Your week. Drag a block to move it, or use the day and time boxes below.">
      <div className="go-week-head" aria-hidden="true">
        <span />
        {[0, 1, 2, 3, 4, 5, 6].map((d) => { const x = addDays(now, d); return <span key={d} className={d === 0 ? "is-today" : ""}><b>{x.toLocaleDateString(undefined, { weekday: "narrow" })}</b>{x.getDate()}</span>; })}
      </div>
      <div className="go-week-body">
        <div className="go-week-hours" aria-hidden="true">{Array.from({ length: hours / 2 }, (_, i) => <span key={i} style={{ height: ROW * 2 }}>{timeLabel((H0 + i * 2) * 60).replace(" ", "")}</span>)}</div>
        <div className="go-week-grid" ref={grid} style={{ height: hours * ROW }}>
          {blocks.map((b) => (
            <button key={b.id} type="button" className={`go-blk is-${b.kind}${b.id === active ? " is-on" : ""}${b.ghost ? " is-ghost" : ""}`}
              style={{ left: `${(b.day / 7) * 100}%`, top: ((b.start - H0 * 60) / 60) * ROW, height: Math.max(18, (b.minutes / 60) * ROW) }}
              onPointerDown={b.ghost ? undefined : (e) => down(e, b)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
              aria-label={`${KIND[b.kind]?.label || "Block"}: ${dayLabel(b.day, now)} ${timeLabel(b.start)}, ${b.minutes} minutes`} tabIndex={-1}>
              <Icon name={KIND[b.kind]?.icon || "clock"} size={12} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * props: blocks [{ id, kind, title, note, day, start, minutes, repeat?, place? }], onChange(blocks), url, slug
 * The reader's "after work" time and alert choice live in the device store and apply to every article.
 */
export default function Remind({ blocks, onChange, url, slug, others = [] }) {
  const go = useGo();
  const [active, setActive] = useState(blocks[0]?.id);
  const [msg, setMsg] = useState("");
  const now = new Date(); // not memoised: a sheet left open past midnight relabels "Today" on the next interaction
  const patch = (id, p) => onChange(blocks.map((b) => (b.id === id ? { ...b, ...p } : b)));
  const out = blocks.map((b) => ({ ...b, alert: go.alert }));
  const keep = () => { blocks.forEach((b) => setPlanned(b.id, toSaved(b, now))); };
  const file = () => { download(`relish-${slug}.ics`, blocksIcs(out, { url, now }), "text/calendar"); keep(); setMsg(`Downloaded. Open the file and your calendar offers to add ${blocks.length > 1 ? `all ${blocks.length} blocks` : "the block"}${go.alert >= 0 ? ", each with its alert" : ""}.`); };
  return (
    <div className="go-remind">
      <WeekView blocks={[...others.map((b) => ({ ...b, ghost: true })), ...blocks]} active={active} onMove={patch} onPick={setActive} now={now} />
      <ul className="go-blocks">
        {blocks.map((b) => (
          <li key={b.id} className={`go-brow is-${b.kind}${b.id === active ? " is-on" : ""}`} onFocus={() => setActive(b.id)}>
            <p className="go-brow-t"><span className="go-chip"><Icon name={KIND[b.kind]?.icon || "clock"} size={13} /> {KIND[b.kind]?.label}</span> {b.title}</p>
            <div className="go-brow-c">
              <label><span>Day</span>
                <select value={b.day} onChange={(e) => patch(b.id, { day: Number(e.target.value) })}>{[0, 1, 2, 3, 4, 5, 6].map((d) => <option key={d} value={d}>{dayLabel(d, now)}</option>)}</select></label>
              <label><span>Starts</span><input type="time" step="300" value={fromMin(b.start)} onChange={(e) => e.target.value && patch(b.id, { start: Math.min(toMin(e.target.value), H1 * 60 - b.minutes) })} /></label>
              <label><span>For</span>
                <select value={b.minutes} onChange={(e) => patch(b.id, { minutes: Number(e.target.value) })}>{[...new Set([...LENGTHS, b.minutes])].sort((x, y) => x - y).map((m) => <option key={m} value={m}>{m} min</option>)}</select></label>
            </div>
            <a className="go-gcal" href={gcalLink({ ...b, alert: go.alert }, { url, now })} target="_blank" rel="noopener noreferrer" onClick={keep}>
              <Icon name="calendar" size={15} /> Add to Google Calendar <Icon name="external" size={13} />
            </a>
          </li>
        ))}
      </ul>
      <div className="go-remind-set">
        <label><span>I finish work at</span><input type="time" step="900" value={go.afterWork} onChange={(e) => e.target.value && save({ afterWork: e.target.value })} /></label>
        <label><span>Alert</span><select value={go.alert} onChange={(e) => save({ alert: Number(e.target.value) })}>{ALERTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      </div>
      <div className="go-actions">
        <button type="button" className="rl-btn" onClick={file}><Icon name="download" size={16} /> {blocks.length > 1 ? `Add all ${blocks.length} to my calendar` : "Add to my calendar"} (.ics)</button>
      </div>
      <p className="go-status" role="status" aria-live="polite">{msg}</p>
      <details className="go-how">
        <summary>How the reminder works</summary>
        <p><b>Your calendar rings it, not Relish.</b> A website can't reliably send reminders by itself, so each block carries its own alert, and your calendar app sounds it at the time you picked.</p>
        <p><b>The file</b> works with Apple Calendar, Outlook and most others, and holds every block with its alert. <b>The Google link</b> opens one filled-in event in a new tab; press Save there, and set the alert there if you want one.</p>
        <p><b>Nothing is sent.</b> No sign-in, and Relish never sees your calendar. Your times and your after-work time stay on this device.</p>
      </details>
    </div>
  );
}
