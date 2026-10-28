// One mini-article at /articles/:slug. The body is plain JSON (src/articles/content/<slug>.json, schema in
// docs/articles-plan.md), lazy-loaded; this file only lays it out with the story's scroll engine.
// Order: hero → sections (sticky scene + steps sliding in) → checkpoint → when to call a pro → take it with you →
// "agents can't" → Diya → related → every source. "Just the text" renders the same content linearly.
import { Suspense, useEffect, useMemo, useState } from "react";
import { GAMES, gameFor } from "./games";
import { Link, useParams } from "react-router-dom";
import { MotionConfig, motion, useScroll } from "framer-motion";
import { useReducedMotion, FORCE_MOTION } from "../story/motion";
import "../story/story.css";
import "./articles.css";
import HandTitle from "../story/HandTitle";
import { HandSprinkle } from "../story/scrollyCore";
import ReadScrolly from "./ReadScrolly";
import { VOICES, DEFAULT_VOICE, useVoice, voiceOk, applyVoice } from "./voices";
import { SourcePill } from "../story/bitsLite";
import VoxelCameo from "./VoxelCameo";
import Quiz from "../story/checkpoints/Quiz";
import Swipe from "../story/checkpoints/Swipe";
import ArticleScene, { Motif } from "./ArticleScene";
import ArticleArt from "./ArticleArt";
import Takeaway from "./Takeaway";
import { AgentsCant, DiyaBlock } from "./CommunityBlocks";
import { ArticleCard } from "./ArticleCard";
import { BY_SLUG, KIND_LABEL, KIND_ICON } from "./meta";
import { artReady, ARTICLE_CLIP } from "./art";
import { beatsOf } from "./beats";
import { Fold } from "../ui/Fold.jsx";
import Icon from "../ui/Icon.jsx";
import TopBar from "../ui/TopBar.jsx";
import { GlossaryScope, Glossed } from "../glossary/glossify";

// a section holding a safety, referral or lapse-not-relapse line never starts folded (docs/ui-mobile.md rule 3)
const SAFETY_RE = /\b(988|helpline|crisis|ANAD|NEDA|Tele-MANAS|eating disorder|ED check|relapse|lapse|see your doctor|call your doctor)\b/i;
const sectionOpen = (s, i) => i === 0 || (s.steps || []).some((st) => SAFETY_RE.test(st.text || ""));

const BODIES = import.meta.glob("./content/*.json", { import: "default" });
const VOICE_BODIES = import.meta.glob("./voices/*.json", { import: "default" });
const TEXT_KEY = "relish-text-mode";
const readText = () => { try { return new URLSearchParams(window.location.search).get("text") === "1" || localStorage.getItem(TEXT_KEY) === "1"; } catch { return false; } };
const glyphOf = (cue = "") => (String(cue).match(/^\p{Extended_Pictographic}️?/u) || [""])[0];
const CAMEOS = ["mango", "lemon", "dal", "carrot"];

function useArticle(slug) {
  const [state, setState] = useState({ slug, a: null, missing: false });
  useEffect(() => {
    const load = BODIES[`./content/${slug}.json`];
    if (!load) { setState({ slug, a: null, missing: true }); return; }
    let live = true;
    load().then((a) => { if (live) setState({ slug, a, missing: false }); }).catch(() => live && setState({ slug, a: null, missing: true }));
    return () => { live = false; };
  }, [slug]);
  return state.slug === slug ? state : { slug, a: null, missing: false };
}

/** The voice overlay for this article (null for the default voice or while it loads). */
function useVoiceOverlay(slug, voice) {
  const [state, setState] = useState({ key: "", ov: null });
  const key = `${slug}:${voice}`;
  useEffect(() => {
    const load = VOICE_BODIES[`./voices/${slug}.json`];
    if (voice === DEFAULT_VOICE || !load) { setState({ key, ov: null }); return; }
    let live = true;
    load().then((f) => live && setState({ key, ov: f?.voices?.[voice] || null })).catch(() => live && setState({ key, ov: null }));
    return () => { live = false; };
  }, [slug, voice, key]);
  return state.key === key ? state.ov : null;
}
const hasVoices = (slug) => !!VOICE_BODIES[`./voices/${slug}.json`];

function VoicePicker({ voice, setVoice, sensitive, tags, available }) {
  const [open, setOpen] = useState(false);
  const cur = VOICES.find((v) => v.id === voice) || VOICES[0];
  if (!available) return null;
  return (
    <span className="ar-voice">
      <button type="button" className="rl-key ar-textbtn" aria-haspopup="true" aria-expanded={open} aria-label={`Voice: ${cur.name}. Change voice`} onClick={() => setOpen(!open)}><Icon name="chat" size={16} /> <span>{cur.name}</span></button>
      {open && (
        <span className="ar-voice-menu" role="radiogroup" aria-label="Read this article in a different voice">
          {VOICES.map((v) => (
            <button key={v.id} type="button" role="radio" aria-checked={v.id === voice} disabled={!voiceOk(v.id, sensitive, tags)} className="ar-voice-opt"
              onClick={() => { setVoice(v.id); setOpen(false); }}>
              <b>{v.name}</b>
              <span>{voiceOk(v.id, sensitive, tags) ? v.blurb : "Not offered on this topic: it deserves a careful tone."}</span>
            </button>
          ))}
        </span>
      )}
    </span>
  );
}

function AskVoice({ voice, setVoice, dismiss }) {
  return (
    <aside className="ar-ask" aria-label="Pick how you like to read">
      <p><b>How do you like your advice?</b> Same facts, your way.</p>
      <div className="ar-ask-row">
        {VOICES.map((v) => <button key={v.id} type="button" className={v.id === voice ? "is-on" : ""} title={v.blurb} onClick={() => setVoice(v.id)}>{v.name}</button>)}
        <button type="button" onClick={dismiss}>Not now</button>
      </div>
      <small>Saved on this device only.</small>
    </aside>
  );
}

/** A mini-game between sections (pacing break + retrieval practice); lazy so articles without one pay nothing. */
function Game({ game, slug }) {
  const G = GAMES[game.type];
  if (!G) return null;
  return <Suspense fallback={null}><div className="gm-wrap"><G id={`${game.type}-${slug}`} {...game} /></div></Suspense>;
}

function Progress() {
  const { scrollYProgress } = useScroll();
  return <motion.div className="ar-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />;
}

/** Resolve "refId" strings to { title, url } so the story components can show source pills. */
function resolve(a) {
  const R = a.refs || {};
  const src = (id) => (typeof id === "string" ? R[id] : id) || null;
  return {
    ...a,
    sections: (a.sections || []).map((s) => ({ ...s, steps: (s.steps || []).map((st) => ({ ...st, fact: st.fact ? { ...st.fact, src: src(st.fact.src) } : undefined })) })),
    checkpoint: a.checkpoint ? { ...a.checkpoint, items: (a.checkpoint.items || []).map((it) => ({ ...it, src: src(it.src) })) } : null,
  };
}

function TextMode({ a }) {
  const cp = a.checkpoint;
  return (
    <article className="ar-text">
      {a.sections.map((s, i) => (
        <section key={i}>
          {s.title && <h2>{s.title}</h2>}
          {s.steps.map((st, j) => <p key={j}><Glossed text={st.text} k={`t${i}.${j}`} /> {st.fact?.src?.url && <a href={st.fact.src.url} target="_blank" rel="noopener noreferrer">[source]</a>}</p>)}
        </section>
      ))}
      {cp && (
        <section>
          <h2>{cp.title || "Check yourself"}</h2>
          <ol>
            {cp.items.map((it, i) => (
              <li key={i}>
                <p><b>{it.q || it.claim}</b></p>
                <p>Answer: {cp.type === "quiz" ? it.options[it.answer] : String(it.verdict === "kind of" ? "Kind of" : it.verdict ? "True" : "False")}. {it.why} {it.src?.url && <a href={it.src.url} target="_blank" rel="noopener noreferrer">[source]</a>}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();
  const { a: raw, missing } = useArticle(slug);
  const { voice: wanted, setVoice, asked, dismiss } = useVoice();
  const voice = raw && !voiceOk(wanted, !!raw.sensitive, raw.tags || []) ? DEFAULT_VOICE : wanted;
  const ov = useVoiceOverlay(slug, voice);
  const a = useMemo(() => (raw ? resolve(applyVoice(raw, ov)) : null), [raw, ov]);
  const voiced = hasVoices(slug);
  const reduced = useReducedMotion();
  const [text, setText] = useState(readText);
  const meta = BY_SLUG[slug];

  useEffect(() => {
    const prev = document.title;
    document.title = `${(a || meta)?.title || "Article"} · Relish`;
    window.scrollTo(0, 0);
    return () => { document.title = prev; };
  }, [slug, a, meta]);
  const toggleText = () => { const v = !text; setText(v); try { localStorage.setItem(TEXT_KEY, v ? "1" : "0"); } catch { /* private mode */ } };

  const shell = (children) => (
    <MotionConfig reducedMotion={FORCE_MOTION && !text ? "never" : text ? "always" : "user"}>
      <div className={`story ar ar-season-${(a || meta)?.season || "any"}${FORCE_MOTION ? " force-motion" : ""}${text ? " is-text" : ""}`}>
        <a className="st-skip" href="#ar-main">Skip to the article</a>
        <TopBar here="/articles" className="ar-nav ar-abar" extra={a && (
          <>
            <VoicePicker voice={voice} setVoice={setVoice} sensitive={!!a.sensitive} tags={a.tags || []} available={voiced} />
            <button type="button" className="rl-key ar-textbtn" aria-pressed={text} aria-label={text ? "Show the full experience" : "Show just the text"} onClick={toggleText}><Icon name={text ? "spark" : "text"} size={16} /> <span>{text ? "Full" : "Text"}</span></button>
          </>
        )} />
        {!text && <Progress />}
        {children}
      </div>
    </MotionConfig>
  );

  if (missing) return shell(
    <main id="ar-main" className="ar-missing">
      <h1 className="st-hand-title">Hmm, that one's not here.</h1>
      <p><Link to="/articles">See every article</Link>, or tell the finder what you're dealing with.</p>
    </main>,
  );
  if (!a) return shell(<main id="ar-main" className="ar-loading"><p>Plating it up…</p></main>);

  const kicker = KIND_LABEL[a.kind] || a.kind;
  const Cp = a.checkpoint?.type === "swipe" ? Swipe : a.checkpoint?.type === "quiz" ? Quiz : null;
  const related = (a.related || []).map((s) => BY_SLUG[s]).filter(Boolean);
  const refs = Object.entries(a.refs || {});
  const cameo = CAMEOS[a.slug.length % CAMEOS.length];
  const game = gameFor(a);
  const skim = (a.skim || a.takeaway?.checklist || []).slice(0, 3);

  return shell(
    <GlossaryScope resetKey={`${a.slug}:${voice}:${text ? "t" : "s"}`}>
      <header className="ar-hero">
        <Motif motif={a.motif} reduced={reduced || text} count={26} />
        <div className="ar-hero-inner">
          <span className="st-kicker ar-kicker"><Icon name={KIND_ICON[a.kind] || "leaf"} size={15} strokeWidth={2.2} /> {kicker}</span>
          <HandTitle as="h1" text={a.title} className="ar-title" />
          <HandSprinkle hand={a.hand} />
          <motion.p className="ar-dek" initial={reduced || text ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, type: "spring", stiffness: 160, damping: 20 }}>{a.dek}</motion.p>
          <p className="ar-meta"><Icon name="clock" size={14} strokeWidth={2.2} /> {a.minutes || 3} min{refs.length > 0 && <> · <a href="#sources" onClick={() => { const d = document.getElementById("sources"); if (d) d.open = true; }}><Icon name="source" size={14} strokeWidth={2.2} /> {refs.length} sources</a></>}</p>
        </div>
        {!text && (artReady(ARTICLE_CLIP[a.slug]) || artReady(a.art)) && (
          <motion.div className="ar-hero-art" initial={reduced ? false : { opacity: 0, scale: 0.9, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ delay: 0.25, type: "spring", stiffness: 110, damping: 16 }}>
            <ArticleArt name={artReady(ARTICLE_CLIP[a.slug]) ? ARTICLE_CLIP[a.slug] : a.art} eager />
          </motion.div>
        )}
        {!text && <VoxelCameo kind={cameo} from="right" className="ar-hero-cameo"size={84} />}
      </header>

      <main id="ar-main">
        {skim.length > 0 && (
          <aside className="ar-skim" aria-labelledby="ar-skim-t">
            <h2 id="ar-skim-t">The 10-second version</h2>
            <ul>{skim.map((x, i) => <li key={i}><Glossed text={x} k={`skim${i}`} /></li>)}</ul>
            <a href="#ar-take">Skip to your card ↓</a>
          </aside>
        )}
        {voiced && !asked && !a.sensitive && <AskVoice voice={voice} setVoice={setVoice} dismiss={dismiss} />}
        {text ? <TextMode a={a} /> : (
          <div className="ar-secs">
            {a.sections.map((s, i) => (
              <Fold key={`${voice}-${i}`} id={`part-${i + 1}`} className="ar-sec ar-secfold" title={s.title || `Part ${i + 1}`}
                meta={`${i + 1}/${a.sections.length}`} preview={beatsOf(s.steps?.[0] || {})[0] || ""} defaultOpen={sectionOpen(s, i)}>
                <ReadScrolly steps={s.steps} side={i % 2 ? "right" : "left"} Scene={ArticleScene} sceneProps={{ article: a }} icons={s.steps.map((st) => glyphOf(st.cue))} glossKey={`s${i}`} />
                {game && (game.after ?? 0) === i && <Game game={game} slug={a.slug} />}
              </Fold>
            ))}
          </div>
        )}

        <div className="ar-end">
          {!text && Cp && <Cp cp={{ kicker: "Checkpoint", ...a.checkpoint }} id={`ar-cp-${a.slug}`} ui={{}} />}
          {a.careLine && (
            <aside className="ar-care" aria-label="When to call in a pro">
              <span aria-hidden="true">🩺</span>
              <p><b>When to call in a pro.</b> {a.careLine}</p>
            </aside>
          )}
          <div id="ar-take"><Takeaway a={a} /></div>
          <AgentsCant folded />
          <DiyaBlock sensitive={!!a.sensitive} />

          {related.length > 0 && (
            <section className="ar-related" aria-labelledby="ar-rel-t">
              <h2 id="ar-rel-t" className="ar-block-title">Read these next</h2>
              <div className="ar-related-grid">{related.map((r) => <ArticleCard key={r.slug} a={r} />)}</div>
            </section>
          )}

          {refs.length > 0 && (
            <Fold id="sources" icon="source" title={`Sources (${refs.length})`} preview="Every study and guideline this article cites." className="ar-sources">
              <ol>{refs.map(([id, r]) => <li key={id}><SourcePill src={r} /></li>)}</ol>
            </Fold>
          )}
        </div>
      </main>

      <footer className="st-foot">
        <p>Relish explains food; it doesn't diagnose or treat. If something here doesn't fit your body or your medicines, your doctor wins.</p>
        <p className="st-foot-small">Illustrations made with Google Gemini and Flow from our own briefs; they decorate and claim nothing.</p>
        <p><Link to="/articles">All articles</Link> · <Link to="/story">The short version</Link> · <Link to="/atlas">The full atlas</Link></p>
      </footer>
    </GlossaryScope>,
  );
}
