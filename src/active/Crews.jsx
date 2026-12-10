// Crews and the community jar (docs/active-mode-plan.md): no ranking anywhere. A crew is an invite code and a jar it
// fills together; members show only as generated food-animal names, in the order the server gives (by name).
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { authedFetch, publicFetch } from "./store.js";

const ERR = {
  bad_goal: "Pick a crew goal between 5 and 200.", too_many_crews: "You're in three crews already; leave one first.",
  not_found: "No crew has that code. Check the letters?", crew_full: "That crew is full (12 people).", bad_code: "Codes are 6 letters and numbers.",
  try_again: "That didn't work. Try again?", sign_in: "Please sign in again.",
};
const errText = (res) => (res.status === 0 ? "No connection right now." : ERR[res.data?.error] || "Something went wrong. Try again?");

export function Jar({ total, goal, size = 64 }) {
  const f = goal > 0 ? Math.min(1, total / goal) : 0;
  const h = 46 * f;
  return (
    <svg className="am-jar" width={size} height={size * 1.15} viewBox="0 0 56 64" aria-hidden="true">
      <rect x="16" y="2" width="24" height="7" rx="2" className="am-jar-lid" />
      <path d="M12 12h32v4c4 2 6 6 6 10v30a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6V26c0-4 2-8 6-10Z" className="am-jar-glass" />
      <clipPath id={`jar-${goal}-${total}`}><path d="M12 12h32v4c4 2 6 6 6 10v30a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6V26c0-4 2-8 6-10Z" /></clipPath>
      <rect x="0" y={62 - h} width="56" height={h} className="am-jar-fill" clipPath={`url(#jar-${goal}-${total})`} />
    </svg>
  );
}

export function CommunityJar() {
  const [jar, setJar] = useState(null);
  useEffect(() => {
    let live = true;
    publicFetch("/api/jar").then((r) => { if (live && r.ok && Number.isFinite(Number(r.data?.done))) setJar(Number(r.data.done)); });
    return () => { live = false; };
  }, []);
  if (jar == null) return null;
  return <p className="am-jarline">Relish readers did <b>{jar}</b> {jar === 1 ? "mission" : "missions"} this week.</p>;
}

export default function Crews({ signedIn }) {
  const [crews, setCrews] = useState(null);
  const [goal, setGoal] = useState(20);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = await authedFetch("/api/crews/mine");
    if (r.ok) setCrews(Array.isArray(r.data) ? r.data : r.data?.crews || []);
    else setMsg(errText(r));
  }, []);
  useEffect(() => { if (signedIn) load(); }, [signedIn, load]);

  if (!signedIn) return <><p className="am-soft"><Link to="/account">Sign in to make a crew.</Link></p><CommunityJar /></>;

  const act = async (path, body, ok) => {
    setBusy(true); setMsg(null);
    const r = await authedFetch(path, { method: "POST", body });
    setBusy(false);
    if (!r.ok) { setMsg(errText(r)); return; }
    if (ok) setMsg(ok(r.data));
    load();
  };
  return (
    <div className="am-crews">
      <p className="am-soft">A crew fills one jar together each week. No ranks: everyone shows up as a made-up name, and each person counts up to their own enough.</p>
      {msg && <p className="am-msg" role="status">{msg}</p>}
      {(crews || []).map((c) => (
        <div key={c.code} className="am-crew">
          <Jar total={c.total} goal={c.goal} />
          <div className="am-crew-b">
            <p className="am-crew-t">Crew <b className="am-code">{c.code}</b></p>
            <p className="am-soft">{c.total} of {c.goal} together this week{c.full || c.total >= c.goal ? ". The jar is full." : "."}</p>
            <ul className="am-members">
              {(c.members || []).map((m) => (
                <li key={m.name}>{m.name}{m.you ? " (you)" : ""}{(m.reached || (m.enough && m.week >= m.enough)) ? <span className="am-reached"> · reached their enough</span> : null}</li>
              ))}
            </ul>
            <button type="button" className="am-link" disabled={busy} onClick={() => act("/api/crews/leave", { code: c.code }, () => "You left the crew.")}>Leave this crew</button>
          </div>
        </div>
      ))}
      <form className="am-inline" onSubmit={(e) => { e.preventDefault(); act("/api/crews", { goal: Number(goal) }, (d) => `Made it. Share the code ${d?.code || ""} with your people.`); }}>
        <label>Crew goal this week <input className="am-input am-num" type="number" min={5} max={200} value={goal} onChange={(e) => setGoal(e.target.value)} /></label>
        <button type="submit" className="rl-btn" disabled={busy}>Make a crew</button>
      </form>
      <form className="am-inline" onSubmit={(e) => { e.preventDefault(); act("/api/crews/join", { code: code.trim().toUpperCase() }, () => "You're in."); setCode(""); }}>
        <label>Join with a code <input className="am-input" value={code} onChange={(e) => setCode(e.target.value)} maxLength={8} autoCapitalize="characters" placeholder="ABC234" /></label>
        <button type="submit" className="rl-btn is-ghost" disabled={busy || code.trim().length < 6}>Join</button>
      </form>
      <CommunityJar />
    </div>
  );
}
