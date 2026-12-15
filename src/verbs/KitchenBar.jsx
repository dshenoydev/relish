// The four cooking verbs on an article (Amit, 2026-12-15): salt = highlight, season = add a note, mix = put two reads
// side by side and say what connects them, batch = keep for later. Each first use shows one true kitchen fact about the
// verb, with its source (src/content/kitchen-verbs.json). The professional look has the same tools under plain names.
// Evidence for which of these helps learning: research/23-design. Nothing here counts, scores or nags.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { W } from "../ui/world.jsx";
import { BY_SLUG } from "../articles/meta";
import LESSONS from "../content/kitchen-verbs.json";
import Checkpoint from "../articles/Checkpoint.jsx";
import { VerbArt, VerbPlain } from "./VerbIcon.jsx";
import { useVerbs, batch, mix, wipe } from "./store.js";
import "./verbs.css";

const VERBS = [
  { id: "salt", real: "Highlight", cozy: "Salt", how: { real: "Tap a paragraph to highlight it. Tap again to remove it.", cozy: "Tap a paragraph to salt it. Go easy: a pinch makes the rest taste." } },
  { id: "season", real: "Add a note", cozy: "Season", how: { real: "Tap a paragraph and write what it means for you.", cozy: "Tap a paragraph and add your own flavour: what does it mean in your kitchen?" } },
  { id: "mix", real: "Compare", cozy: "Mix", how: null },
  { id: "batch", real: "Save", cozy: "Batch", how: null },
];

/** One fact per verb per visit, the next one each time it is used. */
function Lesson({ id }) {
  const [k] = useState(() => { let n = 0; try { n = +(sessionStorage.getItem("relish.verb." + id) || 0); sessionStorage.setItem("relish.verb." + id, n + 1); } catch { /* private mode */ } return n; });
  const list = LESSONS[id] || []; if (!list.length) return null;
  const x = list[k % list.length];
  return (
    <div className="vb-lesson"><VerbArt id={id} size={30} />
      <div><b><W real="In the kitchen: " cozy="In a real kitchen: " /></b><W real={x.real} cozy={x.cozy} /> <a href={x.src.url} target="_blank" rel="noopener noreferrer">{x.src.title}</a>
        {x.why && <details><summary>Why it works</summary>{x.why}</details>}</div></div>
  );
}

function Mixer({ slug, related, skim }) {
  const s = useVerbs();
  const [b, setB] = useState(related[0]?.slug);
  const [other, setOther] = useState(null);
  const saved = s.mixes.find((m) => m.a === slug && m.b === b)?.note || "";
  const [txt, setTxt] = useState(saved);
  useEffect(() => { setTxt(saved); }, [b]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { let on = true; setOther(null); if (b) import(`../articles/content/${b}.json`).then((m) => { const a = m.default; if (on) setOther((a.skim || a.takeaway?.checklist || []).slice(0, 3)); }).catch(() => on && setOther([])); return () => { on = false; }; }, [b]);
  if (!related.length) return <p>No related article to compare yet.</p>;
  return (
    <div className="vb-mix">
      <label><W real="Compare with" cozy="Mix it with" /> <select value={b} onChange={(e) => setB(e.target.value)}>{related.map((r) => <option key={r.slug} value={r.slug}>{r.title}</option>)}</select></label>
      <div className="vb-two">
        <div><b>{BY_SLUG[slug]?.title}</b><ul>{skim.map((x) => <li key={x}>{x}</li>)}</ul></div>
        <div><b>{BY_SLUG[b]?.title}</b>{other ? <ul>{other.map((x) => <li key={x}>{x}</li>)}</ul> : <p>Loading…</p>}</div>
      </div>
      <label className="vb-note"><W real="What connects them? One sentence, in your own words." cozy="What do they have in common? One sentence, your words." />
        <textarea rows={2} maxLength={400} value={txt} onChange={(e) => setTxt(e.target.value)} onBlur={() => mix(slug, b, txt)} /></label>
      <p className="vb-row"><button type="button" className="vb-do" onClick={() => mix(slug, b, txt)}>{txt.trim() && txt.trim() === saved ? "Saved" : "Save"}</button> <Link to={`/articles/${b}`}>Read the other one</Link></p>
    </div>
  );
}

/** A batched article comes back as one question, only when the reader asks. Testing yourself later beats saving or
 *  highlighting (research/23-design/raw/w1-learning.md, question 6). A different question each day; nothing is scored. */
function Reheat({ slug }) {
  const [cp, setCp] = useState(null);
  const open = () => import(`../articles/content/${slug}.json`).then((m) => {
    const a = m.default, it = a.checkpoint?.items || []; if (!it.length) return setCp(false);
    const x = it[Math.floor(Date.now() / 864e5) % it.length];
    return setCp({ ...a.checkpoint, items: [{ ...x, src: typeof x.src === "string" ? a.refs?.[x.src] : x.src }] });
  }).catch(() => setCp(false));
  if (cp === false) return <em>No question for this one.</em>;
  return cp ? <Checkpoint cp={cp} /> : <button type="button" className="vb-here" onClick={open}><W real="Test yourself" cozy="Reheat: one question" /></button>;
}

function Jar({ slug }) {
  const s = useVerbs();
  const title = (x) => BY_SLUG[x]?.title || x;
  const marks = Object.entries(s.marks), n = marks.reduce((t, [, m]) => t + Object.keys(m).length, 0) + s.mixes.length + s.batch.length;
  if (!n) return null;
  const text = [...marks.map(([a, m]) => `${title(a)}\n` + Object.values(m).map((x) => `- ${x.t}${x.note ? `\n  My note: ${x.note}` : ""}`).join("\n")), ...s.mixes.map((m) => `${title(m.a)} + ${title(m.b)}\n- ${m.note}`), s.batch.length ? "To read\n" + s.batch.map((x) => `- ${title(x)}`).join("\n") : ""].filter(Boolean).join("\n\n");
  return (
    <details className="vb-jar"><summary><W real="Your notebook" cozy="Your jar" /></summary>
      {marks.map(([a, m]) => <div key={a}><b>{a === slug ? title(a) : <Link to={`/articles/${a}`}>{title(a)}</Link>}</b><ul>{Object.entries(m).map(([k, x]) => <li key={k}>{x.t}{x.note && <em> {x.note}</em>}</li>)}</ul></div>)}
      {s.mixes.map((m) => <div key={m.a + m.b}><b>{title(m.a)} + {title(m.b)}</b><p>{m.note}</p></div>)}
      {s.batch.length > 0 && <div><b><W real="Saved to read" cozy="Batched for later" /></b><ul>{s.batch.map((x) => <li key={x}><Link to={`/articles/${x}`}>{title(x)}</Link> <Reheat slug={x} /></li>)}</ul></div>}
      <p className="vb-row"><button type="button" className="vb-do" onClick={() => navigator.clipboard?.writeText(text)}>Copy it all</button> <button type="button" className="vb-plain" onClick={wipe}>Empty it</button></p>
      <p className="vb-fine">Kept on this device only.</p>
    </details>
  );
}

export default function KitchenBar({ slug, related = [], skim = [], mode, setMode }) {
  const s = useVerbs();
  const [doing, setDoing] = useState(null);
  const has = s.batch.includes(slug);
  const press = (id) => {
    setDoing(id); setTimeout(() => setDoing(null), 900);
    if (id === "batch") { batch(slug); setMode(has ? null : "batch"); return; }
    setMode(mode === id ? null : id);
  };
  const v = VERBS.find((x) => x.id === mode);
  return (
    <section className="vb" aria-label="Reading tools" data-group="verbs">
      <div className="vb-bar">
        {VERBS.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === "batch" ? has : mode === x.id} className={"vb-btn" + (doing === x.id ? " is-doing" : "")} onClick={() => press(x.id)}>
            <W real={<span className="vb-in"><VerbPlain id={x.id} />{x.id === "batch" && has ? "Saved" : x.real}</span>} cozy={<span className="vb-in"><VerbArt id={x.id} />{x.id === "batch" && has ? "Batched" : x.cozy}</span>} />
          </button>
        ))}
      </div>
      {v && (
        <div className="vb-panel" aria-live="polite">
          {v.how && <p className="vb-how"><W {...v.how} /></p>}
          {v.id === "mix" && <Mixer slug={slug} related={related} skim={skim} />}
          {v.id === "batch" && has && <p className="vb-how"><W real="Saved to your notebook below, with a question to test yourself when you come back." cozy="In the batch! Come back another day and reheat it: one question, no score." /></p>}
          <Lesson key={v.id} id={v.id} />
        </div>
      )}
      <Jar slug={slug} />
    </section>
  );
}
