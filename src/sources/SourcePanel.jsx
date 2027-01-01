// The source panel: a source opens HERE first. Title, authors, journal and year, what kind of study it is and who was
// in it, our plain sentences on what it found and what it cannot show, the sentence on this page that rests on it,
// and how we read it. One clearly labelled button leaves the site. Words inside are glossary terms like anywhere else;
// their cards stack above the panel (z-index 1000+, the panel sits at 950).
// Nothing here is written from memory: every field comes from the record (PubMed, Europe PMC or Crossref) or from a
// summary that a second reader checked against the source. A summary that is not checked yet is not shown.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../ui/Icon.jsx";
import { glossify } from "../glossary/glossify.jsx";
import { closeSource, hostOf, loadRecord } from "./store.js";
import { paperHost } from "./intercept.js";

const READ = {
  FULL: ["We read the whole paper", "Methods, results and tables."],
  PART: ["We read part of the paper", "The parts that were free to open."],
  ABSTRACT: ["We read the abstract only", "The abstract is the short summary at the top of a paper. The full text was not free to open, so treat the detail with care."],
  "NOT READ": ["We could not open this one", "It is listed so you can check it yourself."],
};
const NOTICE = {
  retracted: ["Retracted", "The journal has withdrawn this paper. Do not rely on it."],
  concern: ["Expression of concern", "The journal has raised a concern about this paper."],
  corrected: ["Corrected after publication", "The journal published a correction to this paper."],
  updated: ["Updated", "A newer version of this paper exists."],
};
const AGE = { "Infant, Newborn": "newborns", Infant: "babies", "Child, Preschool": "young children", Child: "children", Adolescent: "teenagers", "Young Adult": "young adults",
  Adult: "adults", "Middle Aged": "middle-aged adults", Aged: "older adults", "Aged, 80 and over": "people over 80", Pregnancy: "pregnant women" };
const SPECIES = { Mice: "mice", Rats: "rats", Swine: "pigs", Dogs: "dogs", Rabbits: "rabbits" };

function people(a = []) {
  const name = (x) => x.group || `${x.family}${x.initials ? " " + x.initials : ""}`;
  if (a.length <= 6) return a.map(name).join(", ");
  return `${a.slice(0, 5).map(name).join(", ")} and ${a.length - 5} others`;
}

// The tapped percentage (src/sources/Pct.jsx): what it counts, in whom, when, and whether we found it in the source.
function Figure({ f }) {
  const ok = f.status === "verified";
  const row = (label, v) => v && <div><dt>{label}</dt><dd>{v}</dd></div>;
  return (
    <section className="src-fig" aria-label="The number you tapped">
      <p className="src-fig-n">{f.fig}{!ok && <span className="src-unv">Unverified</span>}</p>
      {f.means && <p className="src-fig-means">{f.means}</p>}
      {!ok && <p className="src-pending">We could not find this figure in the source below, so treat it as unconfirmed.</p>}
      <dl className="src-facts">
        {row("Who", f.population)}
        {row("When", f.year)}
        {row("Measured by", f.measured)}
        {f.sum ? row("The sum", f.sum) : ok && row("The source says", f.quote && <q>{f.quote}</q>)}
        {f.also && row("Daily amount from", <a href={f.also.url} target="_blank" rel="noopener noreferrer">{f.also.title}</a>)}
        {row("Note", f.note)}
      </dl>
    </section>
  );
}

/** "Women and men; adults, older adults", from the index tags only. */
function whoLine(w) {
  if (!w) return "";
  if (w.animals) return `Animals${w.species ? ` (${SPECIES[w.species] || w.species.toLowerCase()})` : ""}, not people`;
  if (!w.humans) return "";
  const sex = w.female && w.male ? "Women and men" : w.female ? "Women only" : w.male ? "Men only" : "People (sex not tagged)";
  const ages = [...new Set((w.ages || []).map((x) => AGE[x]).filter(Boolean))];
  return ages.length ? `${sex}; ${ages.join(", ")}` : sex;
}

const READ_ALIAS = { "full text": "FULL", full: "FULL", abstract: "ABSTRACT", "abstract only": "ABSTRACT" };

export default function SourcePanel({ src, rest, quotes = [], figure }) {
  const [state, setState] = useState({ r: undefined, failed: false });
  const box = useRef(null);

  useEffect(() => {
    let on = true;
    loadRecord(src.url).then((r) => on && setState({ r, failed: false })).catch(() => on && setState({ r: null, failed: true }));
    return () => { on = false; };
  }, [src.url]);

  useEffect(() => { box.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const key = (ev) => {
      if (ev.key === "Escape") { ev.preventDefault(); closeSource(); return; }
      if (ev.key !== "Tab" || !box.current) return;
      if (document.activeElement?.closest?.(".gl-pop")) return; // a word card is open on top: it keeps its own focus
      const f = [...box.current.querySelectorAll("button, a[href], summary, [tabindex]:not([tabindex='-1'])")].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1], at = document.activeElement;
      if (ev.shiftKey && (at === first || at === box.current)) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && at === last) { ev.preventDefault(); first.focus(); }
      else if (!box.current.contains(at)) { ev.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);

  return createPortal(
    <div className="src-back" onPointerDown={(ev) => { if (ev.target === ev.currentTarget) closeSource(); }}>
      <SourceCard src={src} rest={rest} quotes={quotes} figure={figure} r={state.r} failed={state.failed} boxRef={box} />
    </div>,
    document.body,
  );
}

/** "Family I, Family I. Title. Journal. Year. Link": one line a reader can paste. Only what is known goes in. */
export function citationText(src, r) {
  const by = r?.authors?.length ? people(r.authors) : typeof src.authors === "string" ? src.authors : "";
  const title = r?.title || src.title || r?.ourTitle || "";
  const venue = r?.journalFull || r?.journal || src.venue || src.publisher || "", year = r?.year || src.year || "";
  const end = (x) => (/[.?!]$/.test(x) ? x : x + ".");
  return [by, title, venue, year].filter(Boolean).map((x) => end(String(x).trim())).concat(src.url).join(" ");
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* older browsers: the textarea route */ }
  try {
    const t = document.createElement("textarea");
    t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy"); t.remove(); return ok;
  } catch { return false; }
}

/**
 * The card itself, with no portal and no fetching, so it also renders on a server (scripts/sources/test-source-card.mjs).
 * r: undefined = still fetching, null = no record, object = the built record. It always ends with the external link.
 */
export function SourceCard({ src, rest = [], quotes = [], figure, r, failed = false, boxRef }) {
  const seen = useMemo(() => new Map(), [src.url]);
  const g = (text, k) => glossify(text, { seen, key: k, budget: { left: 6 } });
  const [copied, setCopied] = useState("");
  const title = r?.title || src.title || r?.ourTitle || "Source";
  const scholarly = r ? !!r.scholarly : !!(src.authors && src.venue);
  const host = hostOf(src.url);
  const readKey = r?.read || READ_ALIAS[String(src.read || "").toLowerCase()] || src.read;
  const read = readKey === "DATABASE" ? ["We opened the database record", "This is an entry in a public database, not a paper."] : READ[readKey];
  const byline = r?.authors?.length ? people(r.authors) : typeof src.authors === "string" ? src.authors : "";
  const venue = r?.journalFull || r?.journal || src.venue || src.publisher || "", year = r?.year || src.year || "";
  const notices = [...new Map((r?.notices || []).map((n) => [n.kind, n])).values()].sort((a, b) => Object.keys(NOTICE).indexOf(a.kind) - Object.keys(NOTICE).indexOf(b.kind));
  const s = r?.summary;
  const who = s?.who || whoLine(r?.who);
  const kind = s?.kindPlain || r?.studyKind;
  // a PubMed link is the catalogue page (abstract and links onward), so the button says that and not "full article"
  const leave = /(^|\.)pubmed\.ncbi\.nlm\.nih\.gov$/.test(host) ? "Open its PubMed page" : scholarly || paperHost(src.url) ? "Open at the publisher" : "Open the original page";
  const copy = () => copyText(citationText(src, r)).then((ok) => setCopied(ok ? "Citation copied." : "Copy did not work here. The citation is the title, authors and link above."));

  return (
      <div ref={boxRef} className="src-panel" role="dialog" aria-modal="true" aria-labelledby="src-title" tabIndex={-1}>
        <div className="src-head">
          <span className="src-chip"><Icon name="source" size={14} /> {scholarly ? "Study" : "Source"}</span>
          <button type="button" className="src-close" aria-label="Close and go back to the page" onClick={closeSource}><Icon name="close" size={20} /></button>
        </div>

        {notices.map((n) => (
          <p key={n.kind} className={`src-flag is-${n.kind}`} role={n.kind === "retracted" ? "alert" : undefined}>
            <b>{NOTICE[n.kind][0]}.</b> {NOTICE[n.kind][1]}{n.where ? <span className="src-flag-w"> Notice: {n.where}</span> : null}
          </p>
        ))}

        {figure && <Figure f={figure} />}
        <h2 id="src-title" className="src-title">{title}</h2>
        {r === undefined && <p className="src-wait" aria-busy="true">Fetching the record…</p>}
        {byline && <p className="src-by">{byline}</p>}
        {(venue || year || host) && (
          <p className="src-where">{venue ? <>Published in <i>{venue}</i>{year ? `, ${year}` : ""}</> : <>Published by <b>{host}</b>{year ? `, ${year}` : ""}</>}</p>
        )}

        {s?.found && (
          <section className="src-sum" aria-label="Our summary">
            <p><b className="src-lab is-found">What it found</b> {g(s.found, "found")}</p>
            {s.limits && <p><b className="src-lab is-limit">What it cannot show</b> {g(s.limits, "limits")}</p>}
          </section>
        )}
        {r && !s?.found && <p className="src-pending">Our summary is still being checked, so you see only the record.</p>}
        {r === null && !failed && !byline && !quotes.length && <p className="src-pending">No fuller record yet. The title is the one this page gives it.</p>}
        {failed && <p className="src-pending">The record did not load. The title above is the one this page gives it.</p>}

        {rest.length > 0 && (
          <section className="src-rest" aria-label="What on this page rests on it">
            <h3>The sentence on this page that rests on it</h3>
            {rest.map((t, i) => <blockquote key={i}>{g(t, `rest${i}`)}</blockquote>)}
          </section>
        )}

        {quotes.length > 0 && (
          <section className="src-rest is-quote" aria-label="The passage in the source">
            <h3>The passage in the source we relied on</h3>
            {quotes.map((q, i) => <blockquote key={i}>“{q.quote}”{q.loc ? <small> ({String(q.loc).replace("|", ", ")})</small> : null}</blockquote>)}
          </section>
        )}

        {(kind || who || read || src.usedFor) && (
          <dl className="src-facts">
            {src.usedFor && <div><dt>What Relish uses it for</dt><dd>{g(src.usedFor, "used")}</dd></div>}
            {kind && <div><dt>Kind of study</dt><dd>{g(kind, "kind")}</dd></div>}
            {who && <div><dt>Who was in it</dt><dd>{g(who, "who")}{!s?.who && <small> (from the index tags on PubMed, the public catalogue of medical papers)</small>}</dd></div>}
            {read && <div><dt>How we read it</dt><dd><b>{read[0]}.</b> {read[1]}</dd></div>}
          </dl>
        )}

        {r?.abstract ? (
          <details className="src-abs">
            <summary>Read the abstract <span className="src-abs-hint">(the authors' own summary)</span></summary>
            <p>{r.abstract}</p>
            <p className="src-credit">From: {people(r.authors)}. “{r.title}.” <i>{r.journalFull || r.journal}</i>, {r.year}. Shared by the authors under a Creative Commons {r.abstractLicence === "CC0" ? "CC0 dedication" : "Attribution (CC BY) licence"}; the licence version is on the article. Words reproduced unchanged; formatting removed.</p>
          </details>
        ) : r?.hasAbstract ? <p className="src-noabs">The abstract is on the publisher's page. Its licence does not let us copy it here.</p> : null}

        <div className="src-foot">
          <a className="src-leave" href={src.url} target="_blank" rel="noopener noreferrer">
            {leave} <Icon name="external" size={16} />
          </a>
          <p className="src-leave-note">Leaves Relish. Opens {host || "the publisher's site"} in a new tab.</p>
          <div className="src-row">
            <button type="button" className="src-copy" onClick={copy}><Icon name="copy" size={16} /> Copy citation</button>
            <button type="button" className="src-stay" onClick={closeSource}>Back to the page</button>
          </div>
          <p className="src-copied" role="status" aria-live="polite">{copied}</p>
        </div>
      </div>
  );
}
