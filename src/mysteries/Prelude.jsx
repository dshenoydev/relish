// Why this page exists, in about four seconds: a path is drawn across a map until the known part runs out.
// The words are the site's own, unchanged, from the article "Unsolved: what nutrition can't answer" (unsolved-nutrition.json).
// Plays once per device, can be skipped, and shows its last frame at once under reduced motion or any calm level.
import { useEffect, useState } from "react";
import { isStill } from "../ui/Windows.jsx";

const KEY = "relish.mysteries.prelude", MS = 4200;
const seen = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const mark = () => { try { localStorage.setItem(KEY, "1"); } catch { /* private mode: it plays again next time */ } };

export default function Prelude() {
  const [run, setRun] = useState(() => (seen() || isStill() ? 0 : 1));   // 0 = last frame; any other number = playing
  useEffect(() => {
    if (!run) return undefined;
    const t = setTimeout(() => { mark(); setRun(0); }, MS);
    return () => clearTimeout(t);
  }, [run]);
  return (
    <section className={"my-pre" + (run ? " is-playing" : "")} aria-label="Why this page exists" data-win-home>
      <svg key={run} viewBox="0 0 360 120" aria-hidden="true">
        <path className="my-pre-land" d="M-900 0H196C210 22 186 40 202 62S190 98 204 120H-900Z" />
        <path className="my-pre-known" pathLength="1" d="M18 92C52 40 84 104 118 64S172 40 196 62" />
        <path className="my-pre-un" d="M196 62C224 88 246 30 276 52S318 74 334 40" />
        {[[18, 92], [118, 64], [196, 62]].map(([x, y]) => <circle key={x} className="my-pre-dot" cx={x} cy={y} r="5" />)}
        <text className="my-pre-q" x="334" y="34" textAnchor="middle">?</text>
      </svg>
      <p>Knowing where the map ends is how you trust the middle.</p>
      {run
        ? <button type="button" className="my-link" onClick={() => { mark(); setRun(0); }}>Skip</button>
        : !isStill() && <button type="button" className="my-link" onClick={() => setRun(Date.now())}>Replay</button>}
    </section>
  );
}
