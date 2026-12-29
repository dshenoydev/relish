// Card-standard layers for a topic (data: deep.json, one entry per topic id, built from C:\Temp\relish-atlas\deep).
// Closed: one plain sentence + a how-it-works strip. Everything else folds, in the CARD-STANDARD order.
import { Fold } from "../ui/Fold.jsx";
import Info from "../ui/Info.jsx";

const LAYERS = [
  ["where", "Where it happens"],
  ["dials", "What turns it up and down"],
  ["wrong", "When it goes wrong, and for whom"],
  ["table", "At the table"],
  ["found", "How we found out"],
  ["open", "What is not settled"],
];

// Long paragraphs are split at sentence ends into pieces of about 35 words or fewer, so nothing is a wall of text.
function Paras({ text, children }) {
  const sent0 = String(text || "").match(/[^.!?;]+(?:[.!?;]+["')\]]*|$)\s*/g) || [text];
  const sent = sent0.flatMap((x) => { if (x.split(/\s+/).length <= 50) return [x]; const parts = x.split(/(?<=,)\s+/); const o = []; let c = ""; for (const q of parts) { if (c && (c + q).split(/\s+/).length > 35) { o.push(c); c = ""; } c += (c ? " " : "") + q; } if (c) o.push(c); return o; });
  const out = []; let cur = "";
  for (const x of sent) { if (cur && (cur + x).split(/\s+/).length > 35) { out.push(cur.trim()); cur = ""; } cur += x; }
  if (cur.trim()) out.push(cur.trim());
  return out.map((t, i) => <p key={i}>{t}{i === out.length - 1 ? children : null}</p>);
}

const brief = (t) => { const w = String(t || "").split(/\s+/); return w.length > 16 ? w.slice(0, 15).join(" ") + "…" : t; };

function Src({ ids, src }) {
  const list = [].concat(ids || []).map((i) => src.find((s) => s.id === i)).filter(Boolean);
  return list.length ? <span className="my-cite">{list.map((s) => <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" title={`${s.title} (read: ${s.readMethod})`}>[{s.id}]</a>)}</span> : null;
}

export default function Deep({ d }) {
  if (!d) return null;
  return (
    <div className="my-deep">
      {d.care && <p className="my-note"><b>Care:</b> {typeof d.care === "string" ? d.care : "General information only; talk to a clinician about your own situation."}</p>}
      <p className="my-deep-why"><b>Why people argue:</b> {d.why}</p>
      <div className="my-deep-plain"><strong><Paras text={d.plain} /></strong></div>
      {d.steps?.length > 0 && (
        <ol className="my-steps" aria-label="How it works, step by step">
          {d.steps.map((s, i) => <li key={i}><b>{s.t}</b><div><Paras text={s.d}> <Src ids={s.src} src={d.sources} /></Paras></div></li>)}
        </ol>
      )}
      {LAYERS.filter(([k]) => d[k]?.d).map(([k, title]) => (
        <Fold key={k} title={title} level={5}><Paras text={d[k].d}> <Src ids={d[k].src} src={d.sources} /></Paras></Fold>
      ))}
      {d.compare?.length > 0 && (
        <Fold title="Compare the look-alikes" level={5}>
          <ul>{d.compare.map((c, i) => <li key={i}><b>{c.name}:</b> {c.diff}</li>)}</ul>
        </Fold>
      )}
      {d.test && (
        <Fold title="Test yourself" level={5}><p>{d.test.q}</p><details><summary>Answer</summary><p>{d.test.a}</p></details></Fold>
      )}
      <Fold title={`Sources and how we read them (${d.sources.length})`} level={5}>
        <ul className="my-srclist">{d.sources.map((s) => <li key={s.id}><b>[{s.id}]</b> <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> {brief(s.org_or_journal)} {s.year} <i>read: {s.readMethod}{s.whyStillAbstract ? " (" + s.whyStillAbstract + ")" : ""}</i></li>)}</ul>
      </Fold>
      {d.omitted && Object.keys(d.omitted).some((k) => !/^(care|care line|wrong)$/.test(k)) && (
        <p className="my-note">{Object.entries(d.omitted).filter(([k]) => !/^(care|care line|wrong)$/.test(k)).map(([k, v]) => (k === "glossary_note" ? v : `Left out, ${k}: ${v}`)).join(" ")}</p>
      )}
    </div>
  );
}
