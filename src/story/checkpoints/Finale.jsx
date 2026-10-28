// finale: the basket of everything collected (re-exportable), Ask Relish (the atlas chat, mounted on this page),
// and doors into the atlas plates every chapter pointed at.
// Copy shape: { basketTitle, basketIntro, basketEmpty, atlasLine, atlasCta, chatLine, chatCta, signoff }
import { Link } from "react-router-dom";
import { CheckpointCard } from "../bits";
import { BasketList } from "../Basket";
import { Fold } from "../../ui/Fold.jsx";

const openChat = () => document.querySelector(".st-chat .ar-launch")?.click();

export default function Finale({ cp, ui, chapters = [] }) {
  const doors = [];
  const seen = new Set();
  for (const ch of chapters) for (const [pid, label] of ch.nerdOut || []) {
    if (seen.has(pid) || ch.id === "finale" || ch.id === "cover") continue;
    seen.add(pid);
    doors.push([pid, label]);
  }
  return (
    <CheckpointCard title={cp.basketTitle || ui?.basket?.title} intro={cp.basketIntro} className="st-cp-finale">
      <BasketList ui={ui} empty={cp.basketEmpty} />
      <div className="st-finale-cta">
        {cp.chatLine && <p>{cp.chatLine}</p>}
        <button type="button" className="st-btn st-btn-big" onClick={openChat}>{cp.chatCta || "Ask Relish"}</button>
      </div>
      <div className="st-finale-cta">
        {cp.atlasLine && <p>{cp.atlasLine}</p>}
        <Link to="/atlas" className="st-btn st-btn-big st-btn-ink">{cp.atlasCta || "Open the atlas"} →</Link>
      </div>
      {doors.length > 0 && (
        <Fold icon="map" title={cp.doorsTitle || "Every atlas page this story points to"} preview={`${doors.length} pages: ${doors.slice(0, 3).map((d) => d[1]).join(", ")}…`} className="st-fold" level={4}>
          <ul className="st-doors">
            {doors.map(([pid, label]) => <li key={pid}><Link to={`/atlas#${pid}`}>{label}</Link></li>)}
          </ul>
        </Fold>
      )}
      {cp.signoff && <p className="st-signoff">{cp.signoff}</p>}
    </CheckpointCard>
  );
}
