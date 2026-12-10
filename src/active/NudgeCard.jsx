// The one mission card at the end of an article (lazy; see ArticleNudge.jsx). The batch mission whose `article` is
// this article, else the next not-done one. Done is inline; the card then says so and links to /active.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { W } from "../ui/world.jsx";
import Icon from "../ui/Icon.jsx";
import { useActive, batchMissions, entryFor, done, undo, startSync, counts } from "./store.js";
import "./nudge.css";

export default function NudgeCard({ slug }) {
  const s = useActive();
  useEffect(() => { startSync(); }, []);
  const list = batchMissions(s);
  if (!list.length) return null;
  const open = list.filter((m) => !entryFor(m.id, s));
  const m = list.find((x) => x.article === slug && (!entryFor(x.id, s) || entryFor(x.id, s).kind === "done")) || open[0];
  if (!m) return null;
  const e = entryFor(m.id, s);
  const t = counts(s);
  return (
    <aside className="an-card" aria-label="A mission from active mode" data-entity="nudge">
      <p className="an-k"><Icon name="bolt" size={16} /> <W real="Active mode" cozy="Today's little quest" /></p>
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
        <Link to="/active" className="an-link">All my missions</Link>
      </div>
    </aside>
  );
}
