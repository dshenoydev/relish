// One mini-article at /articles/:slug, v2 "calm reader" (docs/v2-plan.md). The body is plain JSON
// (src/articles/content/<slug>.json, schema in docs/articles-plan.md) plus its voice overlays
// (src/articles/voices/<slug>.json), both lazy-loaded.
// Order: title, one-line dek, the 10-second version, then every section as a closed fold with a one-line preview
// (a section holding a safety line starts open). Inside a section: the trimmed text for the reader's world and a
// "Full version" button for the original. Then: when to call a pro (always visible), check yourself, take it with
// you, what agents can't do, Diya, read next, every source.
// Two worlds: both worlds' words are rendered and CSS picks one (<W>), so the UV lens works. Grounded reads Quick
// (Easy read on sensitive topics), Approachable reads Playful where the locks allow it, else Didi (voices.js
// worldVoice). A voice the reader picks in the "Aa" menu overrides both worlds.
// Nothing is lost by trimming: a step whose original carries a safety line, a helpline, a doctor referral, the
// lapse-not-relapse script, or a number the trimmed text dropped is always shown in its original words.
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { GAMES, gameFor } from "./games";
import { DEFAULT_VOICE, useVoice, voiceOk, applyVoice, worldVoice } from "./voices";
import SectionText, { Src } from "./ReadScrolly";
import ReaderMenu from "./ReaderMenu";
import Checkpoint from "./Checkpoint";
import Takeaway from "./Takeaway";
import BookView, { BOOK_SLUGS, LAYOUTS } from "./BookView.jsx";
import KitchenBar from "../verbs/KitchenBar.jsx";
import { AgentsCant, DiyaBlock } from "./CommunityBlocks";
import ArticleNudge from "../active/ArticleNudge.jsx";
import { ArticleCard } from "./ArticleCard";
import { BY_SLUG, KIND_LABEL, KIND_ICON } from "./meta";
import { artScene, artReal } from "./art";
import { beatsOf } from "./beats";
import { Fold } from "../ui/Fold.jsx";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { W, WorldIcon, WorldImage } from "../ui/world.jsx";
import Arc from "./Arc.jsx";
import { glossify } from "../glossary/glossify";
import "./reader.css";

// a section holding a safety, referral or lapse-not-relapse line never starts folded (docs/ui-mobile.md rule 3)
const SAFETY_RE = /\b(988|helpline|crisis|ANAD|NEDA|Tele-MANAS|eating disorder|ED check|relapse|lapse|see your doctor|call your doctor)\b/i;
const sectionOpen = (s) => (s.steps || []).some((st) => SAFETY_RE.test(st.text || ""));
// a step whose original words must survive trimming word for word
const STEP_SAFE_RE = /\b(988|911|14416|helpline|crisis|ANAD|NEDA|Tele-MANAS|eating disorders?|purg\w*|emergency|poison|doctor|GP|clinician|lapse|slip is not)\b/i;
const NUM_RE = /\d+(?:[.,]\d+)*/g;
const keepsNumbers = (orig, short) => (String(orig).match(NUM_RE) || []).every((n) => String(short).includes(n));
const mustKeep = (orig, short) => STEP_SAFE_RE.test(orig) || !keepsNumbers(orig, short);

const BODIES = import.meta.glob("./content/*.json", { import: "default" });
const VOICE_BODIES = import.meta.glob("./voices/*.json", { import: "default" });
const LEN_KEY = "relish-length";
const readFull = () => { try { return new URLSearchParams(window.location.search).get("text") === "1" || localStorage.getItem(LEN_KEY) === "full"; } catch { return false; } };

/** The article and its voice overlays, loaded together so the words never flash from one voice to another. */
function useArticle(slug) {
  const [state, setState] = useState({ slug, a: null, ov: null, missing: false });
  useEffect(() => {
    const load = BODIES[`./content/${slug}.json`];
    if (!load) { setState({ slug, a: null, ov: null, missing: true }); return undefined; }
    const loadV = VOICE_BODIES[`./voices/${slug}.json`];
    let live = true;
    Promise.all([load(), loadV ? loadV().catch(() => null) : null])
      .then(([a, f]) => { if (live) setState({ slug, a, ov: f?.voices || {}, missing: false }); })
      .catch(() => live && setState({ slug, a: null, ov: null, missing: true }));
    return () => { live = false; };
  }, [slug]);
  return state.slug === slug ? state : { slug, a: null, ov: null, missing: false };
}

/** Resolve "refId" strings to { title, url } so steps and checkpoint items can link their source. */
function resolve(a) {
  const R = a.refs || {};
  const src = (id) => (typeof id === "string" ? R[id] : id) || null;
  return {
    ...a,
    sections: (a.sections || []).map((s) => ({ ...s, steps: (s.steps || []).map((st) => ({ ...st, fact: st.fact ? { ...st.fact, src: src(st.fact.src) } : undefined })) })),
    checkpoint: a.checkpoint ? { ...a.checkpoint, items: (a.checkpoint.items || []).map((it) => ({ ...it, src: src(it.src) })) } : null,
  };
}

/** One world's trimmed words per section: { title, preview, texts } where texts is null when it equals the original. */
function worldWords(a, ov, voice) {
  const v = voice === DEFAULT_VOICE ? a : applyVoice(a, ov?.[voice]);
  return {
    dek: v.dek || a.dek,
    sections: a.sections.map((s, i) => {
      const vs = v.sections[i] || s;
      const texts = s.steps.map((st, j) => {
        const t = vs.steps?.[j]?.text;
        return !t || mustKeep(st.text, t) ? st.text : t;
      });
      const same = texts.every((t, j) => t === s.steps[j].text);
      const first = texts[0] === s.steps[0]?.text ? s.steps[0] : vs.steps?.[0];
      return { title: vs.title || s.title, preview: beatsOf(first || {})[0] || "", texts: same ? null : texts };
    }),
  };
}

function Game({ game, slug }) {
  const G = GAMES[game.type];
  if (!G) return null;
  return (
    <Fold title={game.title || "Try it"} preview="A short, ungraded game built on the food tables." icon={<WorldIcon name="play" size={20} />} className="ar2-game" level={3}>
      <Suspense fallback={<p className="ar2-fine">Loading…</p>}><div className="ar2-gm"><G id={`${game.type}-${slug}`} {...game} /></div></Suspense>
    </Fold>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();
  const { a: raw, ov, missing } = useArticle(slug);
  const { explicit, setVoice } = useVoice();
  const [fullAll, setFullAllState] = useState(readFull);
  const [fullSec, setFullSec] = useState({});
  const [layout, setLayout] = useState(() => { const v = new URLSearchParams(window.location.search).get("layout"); return LAYOUTS.some((l) => l[0] === v) ? v : "scroll"; });
  const [verb, setVerb] = useState(null);     // the cooking verb in hand (src/verbs/): salt, season, mix, batch
  const meta = BY_SLUG[slug];

  const a = useMemo(() => (raw ? resolve(raw) : null), [raw]);
  const has = (id) => !!ov?.[id];
  const sensitive = !!a?.sensitive, tags = a?.tags || [];
  const pickedOk = explicit && voiceOk(explicit, sensitive, tags) && (explicit === DEFAULT_VOICE || has(explicit)) ? explicit : null;
  const realV = a ? pickedOk || worldVoice("real", a, has) : DEFAULT_VOICE;
  const cozyV = a ? pickedOk || worldVoice("cozy", a, has) : DEFAULT_VOICE;
  const words = useMemo(() => (a ? { real: worldWords(a, ov, realV), cozy: worldWords(a, ov, cozyV) } : null), [a, ov, realV, cozyV]);

  // glossary: first occurrence per page, counted separately for each set of words (Grounded, Approachable, original)
  const gl = useRef(null);
  const glKey = `${slug}:${realV}:${cozyV}`;
  if (!gl.current || gl.current.key !== glKey) gl.current = { key: glKey, real: new Map(), cozy: new Map(), full: new Map() };
  const gloss = (variant, text, key) => glossify(text, { seen: gl.current[variant], key });

  useEffect(() => {
    const prev = document.title;
    document.title = `${(a || meta)?.title || "Article"} · Relish`;
    return () => { document.title = prev; };
  }, [a, meta]);
  useEffect(() => { if (!location.hash) window.scrollTo(0, 0); setFullSec({}); setVerb(null); }, [slug]);
  const setFullAll = (v) => { setFullAllState(v); setFullSec({}); try { localStorage.setItem(LEN_KEY, v ? "full" : "short"); } catch { /* private mode */ } };

  const shell = (children) => (
    <div className="rl-page ar2">
      <a className="ar2-skip" href="#ar-main">Skip to the article</a>
      <TopBar here="/articles" extra={a && (
        <ReaderMenu explicit={pickedOk} setVoice={setVoice} sensitive={sensitive} tags={tags} has={has} full={fullAll} setFull={setFullAll} />
      )} />
      {children}
      <SiteFooter />
    </div>
  );

  if (missing) return shell(
    <main id="ar-main" className="ar2-main ar2-missing">
      <h1 className="ar2-title"><W real="Article not found" cozy="Hmm, that one's not here." /></h1>
      <p><Link to="/articles">See every article</Link>.</p>
    </main>,
  );
  if (!a || !words) return shell(<main id="ar-main" className="ar2-main ar2-loading" aria-busy="true"><p><W real="Loading…" cozy="Plating it up…" /></p></main>);

  const related = (a.related || []).map((s) => BY_SLUG[s]).filter(Boolean);
  const refs = Object.entries(a.refs || {});
  const game = gameFor(a);
  const skim = (a.skim || a.takeaway?.checklist || []).slice(0, 3);
  const art = artScene(slug);
  // Grounded twin: an openly licensed photo, credited (author, licence) with a link to its Commons page
  const ph = artReal(slug);
  const photo = ph && { src: ph.src, alt: ph.alt, w: ph.w, h: ph.h,
    credit: ph.page ? <a href={ph.page} target="_blank" rel="noopener noreferrer">{ph.credit}</a> : ph.credit };
  const n = a.sections.length;
  const cpCount = a.checkpoint?.items?.length || 0;

  return shell(
    <main id="ar-main" className="ar2-main">
      <header className="ar2-head">
        <p className="ar2-kicker"><WorldIcon name={KIND_ICON[a.kind] || "leaf"} size={15} /> {KIND_LABEL[a.kind] || a.kind}</p>
        <h1 className="ar2-title">{a.title}</h1>
        <p className="ar2-dek"><W real={words.real.dek} cozy={words.cozy.dek} /></p>
        <p className="ar2-meta">{a.minutes || 3} min read{refs.length > 0 && <> · {refs.length} sources</>}</p>
      </header>
      {(art || photo) && <WorldImage real={photo || art} cozy={art || photo} className="ar2-fig is-top" />}

      {a.arc ? <><Arc arc={a.arc} refs={a.refs || {}} gloss={gloss} /><p className="ar2-more"><W real="The detail, with every source" cozy="Want the whole story? Open any part" /></p></> : skim.length > 0 && (
        <section className="ar2-skim" aria-labelledby="ar2-skim-t">
          <h2 id="ar2-skim-t">The 10-second version</h2>
          <ul>{skim.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </section>
      )}

      <KitchenBar key={slug} slug={slug} related={related} skim={skim} mode={verb} setMode={setVerb} />

      {BOOK_SLUGS.includes(slug) && (
        <div className="bk-pick" role="group" aria-label="How to read this article"><span><W real="Trial: read it as" cozy="Trying something: read it as" /></span>
          {LAYOUTS.map(([id, r, c]) => <button key={id} type="button" aria-pressed={layout === id} onClick={() => setLayout(id)}><W real={r} cozy={c} /></button>)}</div>
      )}
      {BOOK_SLUGS.includes(slug) && layout !== "scroll" ? <BookView a={a} words={words} art={art} photo={photo} layout={layout} gloss={gloss} slug={slug} mode={verb} /> : <div className="ar2-secs">
        {a.sections.map((s, i) => {
          const full = fullSec[i] ?? fullAll;
          return (
            <Fold key={`${slug}-${i}-${fullAll ? "f" : "s"}`} id={`part-${i + 1}`} className="ar2-sec"
              title={{ real: words.real.sections[i].title || `Part ${i + 1}`, cozy: words.cozy.sections[i].title || `Part ${i + 1}` }}
              preview={{ real: words.real.sections[i].preview, cozy: words.cozy.sections[i].preview }}
              meta={`${i + 1}/${n}`} defaultOpen={sectionOpen(s) || fullAll}>
              <SectionText steps={s.steps} real={words.real.sections[i].texts} cozy={words.cozy.sections[i].texts} k={`s${i}`}
                full={full} onFull={(v) => setFullSec((x) => ({ ...x, [i]: v }))} gloss={gloss} slug={slug} mode={verb} />
              {game && (game.after ?? 0) === i && <Game game={game} slug={a.slug} />}
            </Fold>
          );
        })}
      </div>}

      {/* a natural end, before anything is offered (research/23-design: endings built into the content are the ones people welcome) */}
      <p className="ar2-fin"><b><W real="That is the whole article." cozy="That's the whole plate." /></b> <W real="You can stop here. Everything below is optional." cozy="You can get up from the table now. The rest is seconds, if you want them." /></p>

      <div className="ar2-end">
        {a.careLine && (
          <aside className="ar2-care" aria-label="When to call in a pro">
            <p><b><W real="When to see a professional." cozy="When to call in a pro." /></b> {a.careLine}</p>
          </aside>
        )}
        {cpCount > 0 && (
          <Fold id="check" icon={<WorldIcon name="check" size={20} />} title={a.checkpoint.title || "Check yourself"}
            preview={{ real: `${cpCount} questions, with answers and sources.`, cozy: `${cpCount} quick ones. Answers and sources inside.` }}>
            <Checkpoint cp={a.checkpoint} />
          </Fold>
        )}
        <Fold id="ar-take" icon={<WorldIcon name="list" size={20} />} title="Take it with you" preview={a.takeaway?.title || "Checklist, shopping list and reminders."}>
          <Takeaway a={a} />
        </Fold>
        <ArticleNudge slug={slug} />
        <AgentsCant />
        <DiyaBlock sensitive={sensitive} />
        {related.length > 0 && (
          <Fold id="next" icon={<WorldIcon name="book" size={20} />} title="Read these next" preview={related.map((r) => r.title).join(" · ")}>
            <div className="ar2-related">{related.map((r) => <ArticleCard key={r.slug} a={r} />)}</div>
          </Fold>
        )}
        {refs.length > 0 && (
          <Fold id="sources" icon={<WorldIcon name="source" size={20} />} title={`Sources (${refs.length})`} preview="Every study and guideline this article cites.">
            <ol className="ar2-sources">{refs.map(([id, r]) => <li key={id}><Src src={r} /></li>)}</ol>
          </Fold>
        )}
        <p className="ar2-fine ar2-disclaim">Relish explains food; it doesn't diagnose or treat. If something here doesn't fit your body or your medicines, your doctor wins. Illustrations were made with Google Gemini from our own briefs; they decorate and claim nothing.</p>
      </div>
    </main>,
  );
}
