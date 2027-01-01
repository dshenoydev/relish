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
import { Fragment, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { GAMES, gameFor } from "./games";
import { DEFAULT_VOICE, useVoice, voiceOk, applyVoice, worldVoice } from "./voices";
import SectionText, { Src } from "./ReadScrolly";
import { FigRecords, Figs } from "./Figs.jsx";
import ReaderMenu, { usePageStyle, pullQuote } from "./ReaderMenu";
import Checkpoint from "./Checkpoint";
import Takeaway from "./Takeaway";
import { AgentsCant, DiyaBlock } from "./CommunityBlocks";
import ArticleNudge from "../active/ArticleNudge.jsx";
import { ArticleCard } from "./ArticleCard";
import ReadControl from "../read/ReadControl.jsx";
import LaterButton from "../read/LaterButton.jsx";
import Finale from "./Finale.jsx";
import MoodRow from "./Mood.jsx";
import { load as wantLoad, save as wantSave } from "../start/want.js";
import { BY_SLUG, KIND_LABEL, KIND_ICON } from "./meta";
import { artScene, artReal, ARTICLE_CLIP } from "./art";
import ArticleArt from "./ArticleArt";
import { useTailorPick } from "../tailor/useTailor.js";
import { beatsOf } from "./beats";
import { halves } from "./halves.js";
import { Fold } from "../ui/Fold.jsx";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { FocusToggle, NextPart } from "../read/FocusMode.jsx";
import KitchenShelf from "../ui/Kitchen.jsx";
import { W, WorldIcon, WorldImage } from "../ui/world.jsx";
import Arc from "./Arc.jsx";
import { TalkEnd } from "./go/Talk.jsx";
import { isQuiet } from "../guide/quiet.js";
import { usePics } from "./pics/index.js";
import { glossWithRecipes } from "../recipes/glossWithRecipes.jsx";
import { RecipeWinContext, RecipeWindow, hasRecipe, recipeIdFor } from "../recipes/RecipeLink.jsx";
import { RECIPE_SOURCE, RECIPE_FLAGS } from "../recipes/aliases.js";
import { DishLink, DishWindow, useDishIndex } from "./DishCard.jsx";
import { findDishes, splitDishes, isDishWin, dishOfWin } from "./dishes.js";
import Windows, { useWindows } from "../ui/Windows.jsx";
import "./reader.css";

// a section holding a safety, referral or lapse-not-relapse line never starts folded (docs/ui-mobile.md rule 3)
const SAFETY_RE = /\b(988|helpline|crisis|ANAD|NEDA|Tele-MANAS|eating disorder|ED check|relapse|lapse|see your doctor|call your doctor)\b/i;
const sectionOpen = (s) => (s.steps || []).some((st) => SAFETY_RE.test(st.text || ""));
// a step whose original words must survive trimming word for word
const STEP_SAFE_RE = /\b(988|911|14416|helpline|crisis|ANAD|NEDA|Tele-MANAS|eating disorders?|purg\w*|emergency|poison|doctor|GP|clinician|lapse|slip is not)\b/i;
const NUM_RE = /\d+(?:[.,]\d+)*/g;
const keepsNumbers = (orig, short) => (String(orig).match(NUM_RE) || []).every((n) => String(short).includes(n));
const mustKeep = (orig, short) => STEP_SAFE_RE.test(orig) || !keepsNumbers(orig, short);
// names the private recipe bank links (src/recipes/aliases.js, only when its file is present): a dish link never takes those
const BANK_RE = new RegExp(RECIPE_SOURCE, RECIPE_FLAGS);
const bankSpans = (text) => [...text.matchAll(BANK_RE)].filter((m) => hasRecipe(recipeIdFor(m[0]))).map((m) => [m.index, m.index + m[0].length]);
// the section a piece of text belongs to, from its key ("real:s2.1-0" -> "real:s2", "arc-p1" -> "arc-p"): one dish link per section
const sectionOf = (key) => { const k = String(key || ""); return k.startsWith("arc-") ? k.slice(0, 5) : k.split(".")[0]; };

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

/** Every sentence on the page that rests on one source (for the source panel opened from the list at the end). */
function restOn(a, url) {
  const R = a.refs || {}, out = [];
  const is = (x) => ((typeof x === "string" ? R[x] : x) || {}).url === url;
  for (const k of ["proof", "why", "women"]) if ((a.arc?.[k]?.src || []).some(is)) out.push(a.arc[k].text);
  for (const s of a.sections || []) for (const st of s.steps || []) if (st.fact && is(st.fact.src)) out.push(st.text);
  for (const it of a.checkpoint?.items || []) if (is(it.src)) out.push(it.why);
  return [...new Set(out.filter(Boolean))];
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

// a closed part's teaser: its first sentence, and only a short one (a long one repeated the text below it in the heading)
const teaser = (t, title = "") => { const s = (String(t).match(/^.*?[.!?]['"’”]?(?=\s|$)/) || [t])[0]; return s.split(/\s+/).length + String(title).split(/\s+/).length <= 10 ? s : ""; };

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
      return { title: vs.title || s.title, preview: teaser(beatsOf(first || {})[0] || "", vs.title || s.title), texts: same ? null : texts };
    }),
  };
}

function Game({ game, slug }) {
  const G = GAMES[game.type];
  if (!G) return null;
  return (
    <Fold title={game.title || "Try it"} preview="Ungraded." icon={<WorldIcon name="play" size={20} />} className="ar2-game" level={3}>
      <Suspense fallback={<p className="ar2-fine">Loading…</p>}><div className="ar2-gm"><G id={`${game.type}-${slug}`} {...game} /></div></Suspense>
    </Fold>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();
  const { a: raw, ov, missing } = useArticle(slug);
  const { explicit, setVoice } = useVoice();
  const pageStyle = usePageStyle();
  const [fullAll, setFullAllState] = useState(readFull);
  const [fullSec, setFullSec] = useState({});
  // recipes open as zooming windows on this page (ui/Windows.jsx): ?open=<recipe id>, Back closes them
  const win = useWindows({ valid: (id) => hasRecipe(id) || isDishWin(id) });
  // dish names in the text open their recipe card from go/data/recipes.json (dishes.js); plain words until it loads
  const dishIx = useDishIndex();
  const meta = BY_SLUG[slug];
  // picture strips: never on quiet pages (eating disorders, crisis)
  const pics = usePics(slug, !raw || isQuiet(raw));

  const a = useMemo(() => (raw ? resolve(raw) : null), [raw]);
  const has = (id) => !!ov?.[id];
  const sensitive = !!a?.sensitive, tags = a?.tags || [];
  const pickedOk = explicit && voiceOk(explicit, sensitive, tags) && (explicit === DEFAULT_VOICE || has(explicit)) ? explicit : null;
  const realV = a ? pickedOk || worldVoice("real", a, has) : DEFAULT_VOICE;
  const cozyV = a ? pickedOk || worldVoice("cozy", a, has) : DEFAULT_VOICE;
  const words = useMemo(() => (a ? { real: worldWords(a, ov, realV), cozy: worldWords(a, ov, cozyV) } : null), [a, ov, realV, cozyV]);
  // the reader's situation picks the opening line (dek) when the article has a variant; no situation = the world words below
  const tailorPick = useTailorPick(slug);

  // glossary: first occurrence per page, counted separately for each set of words (Grounded, Approachable, original)
  const gl = useRef(null);
  const glKey = `${slug}:${realV}:${cozyV}`;
  if (!gl.current || gl.current.key !== glKey) gl.current = { key: glKey, real: new Map(), cozy: new Map(), full: new Map(), dish: new Map() };
  const gloss = (variant, text, key) => {
    const seen = gl.current[variant];
    if (!dishIx || typeof text !== "string" || !text) return glossWithRecipes(text, { seen, key });
    const sec = `${variant}|${sectionOf(key)}`;
    if (!gl.current.dish.has(sec)) gl.current.dish.set(sec, new Map());
    const hits = findDishes(text, dishIx, { first: gl.current.dish.get(sec), where: String(key), blocked: bankSpans(text) });
    if (!hits.length) return glossWithRecipes(text, { seen, key });
    return splitDishes(text, hits).map((p, i) => (typeof p === "string"
      ? <Fragment key={`g${i}`}>{glossWithRecipes(p, { seen, key: `${key}-g${i}` })}</Fragment>
      : <DishLink key={`d${i}`} id={p.id}>{p.text}</DishLink>));
  };

  useEffect(() => {
    const prev = document.title;
    document.title = `${(a || meta)?.title || "Article"} · Relish`;
    return () => { document.title = prev; };
  }, [a, meta]);
  useEffect(() => { if (!location.hash) window.scrollTo(0, 0); setFullSec({}); }, [slug]);
  const setFullAll = (v) => { setFullAllState(v); setFullSec({}); try { localStorage.setItem(LEN_KEY, v ? "full" : "short"); } catch { /* private mode */ } };

  const shell = (children) => (
    <RecipeWinContext.Provider value={win}>
      <div className="rl-page ar2">
        <a className="ar2-skip" href="#ar-main">Skip to the article</a>
        <TopBar here="/articles" extra={a && (
          <ReaderMenu explicit={pickedOk} setVoice={setVoice} sensitive={sensitive} tags={tags} has={has} full={fullAll} setFull={setFullAll} />
        )} />
        <FigRecords slug={slug}><div data-win-home>{children}</div></FigRecords>
        <SiteFooter />
        <Windows win={win} layers={[{ strip: "the article" }, ...win.stack.map((id) => ({
          id, label: "Recipe", strip: "the recipe",
          body: isDishWin(id) ? <DishWindow id={dishOfWin(id)} onClose={() => win.closeTo(win.stack.length - 1)} />
            : <RecipeWindow id={id} onClose={() => win.closeTo(win.stack.length - 1)} />,
        }))]} />
      </div>
    </RecipeWinContext.Provider>
  );

  const first = useMemo(() => { const was = wantLoad().firstRead; if (!was) wantSave({ firstRead: slug }); return !was || was === slug; }, [slug]);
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
  const clip = ARTICLE_CLIP[slug];
  const n = a.sections.length;
  const cpCount = a.checkpoint?.items?.length || 0;

  return shell(
    <main id="ar-main" className="ar2-main" data-page-style={pageStyle}>
      <header className="ar2-head">
        <p className="ar2-kicker"><WorldIcon name={KIND_ICON[a.kind] || "leaf"} size={15} /> {KIND_LABEL[a.kind] || a.kind}</p>
        <h1 className="ar2-title">{a.title}</h1>
        <p className="ar2-dek">{tailorPick("dek", null).situation ? <Figs text={tailorPick("dek", null).text} /> : <W real={<Figs text={words.real.dek} />} cozy={<Figs text={words.cozy.dek} />} />}</p>
        <p className="ar2-meta">{a.minutes || 3} min read{refs.length > 0 && <> · {refs.length} sources</>}<LaterButton slug={slug} /></p>
        <MoodRow explicit={pickedOk} full={fullAll} setVoice={setVoice} setFull={setFullAll} has={has} sensitive={sensitive} tags={tags} />
      </header>
      {clip ? (
        // Approachable plays the article's clip; Grounded keeps its photo (the still where there is none)
        <figure className="rl-figure rl-wimg ar2-fig is-top">
          <W real={(photo || art) && <><img src={(photo || art).src} alt={(photo || art).alt || ""} width={(photo || art).w} height={(photo || art).h} />
            {(photo || art).credit && <figcaption><span className="rl-credit">{(photo || art).credit}</span></figcaption>}</>}
            cozy={<ArticleArt key={clip} name={clip} className="ar2-clip" alt={art?.alt} />} />
        </figure>
      ) : (art || photo) && <WorldImage real={photo || art} cozy={art || photo} className="ar2-fig is-top" />}

      {a.arc ? <Arc a={a} arc={a.arc} refs={a.refs || {}} gloss={gloss} pics={pics} /> : skim.length > 0 && (
        <section className="ar2-skim" aria-labelledby="ar2-skim-t">
          <h2 id="ar2-skim-t">The 10-second version</h2>
          <ul>{skim.map((x, i) => <li key={i}><Figs text={x} /></li>)}</ul>
        </section>
      )}

      <div className="ar2-secs" data-pull={pageStyle === "newspaper" ? pullQuote(a, isQuiet(a)) : undefined}>
        <KitchenShelf a={a} />
        <FocusToggle />
        {a.sections.map((s, i) => {
          const full = fullSec[i] ?? fullAll;
          return (
            <Fold key={`${slug}-${i}-${fullAll ? "f" : "s"}`} id={`part-${i + 1}`} className="ar2-sec" readKey={`${slug}:${i}`}
              title={{ real: words.real.sections[i].title || `Part ${i + 1}`, cozy: words.cozy.sections[i].title || `Part ${i + 1}` }}
              preview={{ real: words.real.sections[i].preview, cozy: words.cozy.sections[i].preview }}
              meta={`${i + 1}/${n}`} defaultOpen={sectionOpen(s) || fullAll}>
              <SectionText steps={s.steps} real={words.real.sections[i].texts} cozy={words.cozy.sections[i].texts} k={`s${i}`}
                full={full} onFull={(v) => setFullSec((x) => ({ ...x, [i]: v }))} gloss={gloss} pics={pics} slug={slug} />
              {game && (game.after ?? 0) === i && <Game game={game} slug={a.slug} />}
              <NextPart i={i} n={n} />
            </Fold>
          );
        })}
      </div>

      <div className="ar2-end">
        {a.careLine && (
          <aside className="ar2-care" aria-label="When to call in a pro">
            {halves(a.careLine).map((t, i) => <p key={i}>{i === 0 && <><b><W real="When to see a professional." cozy="When to call in a pro." /></b>{" "}</>}{t}</p>)}
          </aside>
        )}
        <Finale key={slug} a={a} quiet={isQuiet(a)} first={first} />
        <details className="fin-more">
          <summary>More from this article</summary>
        {cpCount > 0 && (
          <Fold id="check" icon={<WorldIcon name="check" size={20} />} title={a.checkpoint.title || "Check yourself"}
            preview={{ real: `${cpCount} questions`, cozy: `${cpCount} quick ones` }}>
            <Checkpoint cp={a.checkpoint} />
          </Fold>
        )}
        <Fold id="ar-take" icon={<WorldIcon name="list" size={20} />} title="Take it with you" preview={a.takeaway?.title || "Checklist, shopping list and reminders."}>
          <Takeaway a={a} />
        </Fold>
        <TalkEnd a={a} />
        {refs.length > 0 && (
          <Fold id="sources" icon={<WorldIcon name="source" size={20} />} title={`Sources (${refs.length})`}>
            <ol className="ar2-sources">{refs.map(([id, r]) => <li key={id}><Src src={r} rest={restOn(a, r.url)} /></li>)}</ol>
          </Fold>
        )}
        </details>
        <ReadControl key={slug} slug={slug} title={sensitive ? undefined : a.title} noPoints={isQuiet(a)} words={JSON.stringify(a.sections).split(" ").length} />
        <ArticleNudge slug={slug} />
        <AgentsCant />
        <DiyaBlock sensitive={sensitive} />
        <p className="ar2-fine ar2-disclaim">Relish explains food; it doesn't diagnose or treat. If something here doesn't fit your body or your medicines, your doctor wins.</p>
      </div>
    </main>,
  );
}
