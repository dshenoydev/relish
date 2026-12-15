// The one mission card at the end of an article (lazy; see ArticleNudge.jsx). The batch mission whose `article` is
// this article, else the next not-done one. Done is inline; the card then says so and links to /active.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { W } from "../ui/world.jsx";
import Icon from "../ui/Icon.jsx";
import { useActive, batchMissions, entryFor, done, undo, startSync, counts } from "./store.js";
import "./nudge.css";

const NO = "relish.nudge-no";   // "Not for me" is remembered: the card does not come back under articles
export default function NudgeCard({ slug }) {
  const s = useActive();
  const [off, setOff] = useState(() => { try { return !!localStorage.getItem(NO); } catch { return false; } });
  const no = () => { try { localStorage.setItem(NO, "1"); } catch { /* private mode */ } setOff(true); };
  useEffect(() => { startSync(); }, []);
  const list = batchMissions(s);
  if (off || !list.length) return null;
  const open = list.filter((m) => !entryFor(m.id, s));
  const m = list.find((x) => x.article === slug && (!entryFor(x.id, s) || entryFor(x.id, s).kind === "done")) || open[0];
  if (!m) return null;
  const e = entryFor(m.id, s);
  const t = counts(s);
  return (
    <aside className="an-card" aria-label="A mission from active mode" data-entity="nudge">
      <p className="an-k"><Icon name="bolt" size={16} /> <W real="Active mode" cozy="A little quest, if you fancy one" /></p>
      <p className="an-t"><W real={m.title} cozy={m.cozy || m.title} /></p>
      <p className="an-how">{m.how} <span className="an-min">· about {m.minutes} min</span></p>
      <div className="an-row">
        {e?.kind === "done" ? (
          <>
            <span className="an-done"><Icon name="check" size={16} /> {t.enough ? "Done. That's enough for this week." : "Done. Nice."}</span>
            <button type="button" className="an-link" onClick={() => undo(e.id)}>Undo</button>
          </>
        ) : (
          <button type="button" className="rl-btn an-btn" onClick={() => done(m.id)}><Icon name="check" size={16} /> Done</button>
        )}
        {e?.kind !== "done" && <button type="button" className="an-link" onClick={no}>Not for me</button>}
        <Link to="/active" className="an-link">All my missions</Link>
      </div>
    </aside>
  );
}
