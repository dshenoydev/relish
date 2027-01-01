// The insights basket in the top bar. A count, one citrus slice that drops in when something is collected (none in calm
// or reduced motion), a panel of cards, and a quick check of up to three questions from the shared format.
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { load, remove, clearAll, EVENT } from "./store.js";
import { earn } from "./nourish.js";
import { Dabba, NourishSection, tinsFilled, useNourish } from "./Nourish.jsx";
import { T } from "./strings.js";
import QUESTIONS from "./questions.json";
import { problems } from "./format.js";
import { langOf } from "../i18n/lang.js";
import { copyText } from "../lib/clip";
import { W } from "../ui/world.jsx";
import { shareParts, insightSlug } from "./share.js";
import UnlockSprite from "../unlock/UnlockSprite.jsx";
import "./insights.css";

// The unlock rule (hand-off from relish-intros, 22 Dec): at most one unlock every 45 s; earned insights that arrive
// close together become one unlock, shown when the window opens. Calm and reduced motion: no sprite, the count simply changes.
const GAP_MS = 45000;
const EDGE = 8;                               // px kept clear on every side of the screen
const Words = lazy(() => import("./Words.jsx"));
const G = ({ text, term }) => <Suspense fallback={text}><Words text={text} term={term} /></Suspense>;

export default function Basket() {
  const { pathname } = useLocation();
  const lang = langOf(pathname);
  const t = T[lang] || T.en;
  const [items, setItems] = useState(() => load());
  const [open, setOpen] = useState(false);
  const [unlock, setUnlock] = useState(false);
  const [quiz, setQuiz] = useState(null);     // { list, i, picked }
  const lastAt = useRef(0), pending = useRef(null);
  const panel = useRef(null);
  // The panel hangs from a small button in the middle of the bar, so on a phone its left side ran off the screen
  // (reported 25 Dec 2026). Measure it and slide it back inside; keep its foot on screen too.
  useLayoutEffect(() => {
    if (!open) return undefined;
    const fit = () => {
      const el = panel.current; if (!el) return;
      el.style.translate = "none"; el.style.maxHeight = "";
      const b = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.visualViewport?.height || window.innerHeight;
      const dx = b.left < EDGE ? EDGE - b.left : b.right > vw - EDGE ? vw - EDGE - b.right : 0;
      if (dx) el.style.translate = `${dx}px 0`;
      el.style.maxHeight = `${Math.max(200, vh - b.top - EDGE)}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    window.visualViewport?.addEventListener("resize", fit);
    return () => { window.removeEventListener("resize", fit); window.visualViewport?.removeEventListener("resize", fit); };
  }, [open]);
  const doneUnlock = useCallback(() => setUnlock(false), []);

  // Share one insight (C164): navigator.share, else copy with a "Copied" line, else the text selected in a box.
  // Article titles load when the panel opens, so the share call itself stays inside the tap (Safari needs that).
  const titles = useRef(null);
  const [titlesReady, setTitlesReady] = useState(false); // Share waits for titles, so a card never goes out without its page
  const [shared, setShared] = useState(null);  // { id, state: "copied" | "box", text }
  const box = useRef(null);
  useEffect(() => {
    if (!open || titles.current) return;
    import("../articles/catalog-lite.json").then((m) => { titles.current = new Map((m.default || m).map((a) => [a.slug, a.title])); setTitlesReady(true); }).catch(() => setTitlesReady(true));
  }, [open]);
  useEffect(() => { if (shared?.state === "box") { box.current?.focus(); box.current?.select(); } }, [shared]);
  const share = async (x) => {
    const slug = insightSlug(x);
    const p = shareParts(x, slug ? titles.current?.get(slug) || "" : "Glossary");
    setShared(null);
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try { await navigator.share({ title: p.title, text: p.text, url: p.url }); return; }
      catch (e) { if (e?.name === "AbortError") return; }     // the reader closed the share sheet
    }
    setShared({ id: x.id, state: (await copyText(p.full)) ? "copied" : "box", text: p.full });
  };

  useEffect(() => {
    const sync = () => setItems(load());
    const fire = () => { lastAt.current = Date.now(); setUnlock(true); };
    const added = () => {
      sync();
      const calm = Number(document.documentElement.dataset.calm || 0) >= 1 || document.documentElement.dataset.still !== undefined;
      if (calm || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      if (pending.current) return;                       // already queued: this one joins that unlock
      const wait = lastAt.current + GAP_MS - Date.now();
      if (wait <= 0) fire();
      else pending.current = setTimeout(() => { pending.current = null; fire(); }, wait);
    };
    window.addEventListener(EVENT, sync);
    window.addEventListener("relish-insight-added", added);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("relish-insight-added", added);
      clearTimeout(pending.current);
    };
  }, []);

  // questions that test something in the basket, at most three at a time
  const startQuiz = async () => {
    const ids = new Set(items.map((x) => `${x.kind}:${x.ref}`));
    const list = QUESTIONS.filter((q) => ids.has(q.about) && problems(q).length === 0).slice(0, 3);   // unchecked questions never show
    // then questions made from the collected words' own definitions (English cards only)
    const made = lang === "en" ? await import("./autoQuiz.js").then((m) => m.termQuestions(items.filter((x) => x.kind === "term").map((x) => x.ref), 3 - list.length)).catch(() => []) : [];
    setQuiz({ list: [...list, ...made], i: 0, picked: null });
  };

  const q = quiz && quiz.list[quiz.i];
  const nr = useNourish();
  return (
    <div className="ib">
      <button type="button" className={"ib-btn" + (nr.bump ? " is-bump" : "")} aria-expanded={open} aria-controls="ib-panel"
        aria-label={nr.hidden ? `${t.basket}: ${t.count(items.length)}` : `${t.basket}: ${t.count(items.length)}; nourishment points: ${nr.n}`} onClick={() => setOpen((o) => !o)}>
        {nr.hidden ? <span className="ib-n" aria-hidden="true">{items.length}</span>
          : <><Dabba filled={tinsFilled(nr.n)} /><span className="ib-n" aria-hidden="true">{nr.n}</span></>}
      </button>
      <span className="rl-sr" aria-live="polite">{nr.bump && !nr.hidden ? `Nourishment points: ${nr.n}` : ""}</span>
      {unlock && <UnlockSprite className="ib-unlock" onDone={doneUnlock} />}
      {open && (
        <section ref={panel} id="ib-panel" className="ib-panel" aria-label={t.basket}>
          <div className="ib-head">
            <h2>{t.basket}</h2>
            <button type="button" className="ib-x" onClick={() => setOpen(false)}>{t.close}</button>
          </div>
          <NourishSection n={nr.n} hidden={nr.hidden} />
          {items.length === 0 ? <p className="ib-empty">{t.empty}</p> : (
            <>
              <p className="ib-today">{t.today}: {t.count(items.length)}</p>
              <ul className="ib-cards">
                {items.map((x) => (
                  <li key={x.id} className="ib-card">
                    <span className="ib-title"><G text={x.title} term={x.kind === "term" ? x.ref : undefined} /></span>
                    <Link className="ib-go" to={x.kind === "article" ? `/articles/${x.ref}` : x.kind === "line" ? `/articles/${x.ref.split("#")[0]}#${x.ref.split("#")[1]}` : `/glossary#${x.ref}`}>{t.read}<span className="rl-sr">: {x.title}</span></Link>
                    <button type="button" className="ib-share" disabled={!!insightSlug(x) && !titlesReady} onClick={() => share(x)}><W real={t.share} cozy={t.shareCozy} /><span className="rl-sr">: {x.title}</span></button>
                    <button type="button" className="ib-rm" onClick={() => remove(x.id)}>{t.remove}<span className="rl-sr"> {x.title}</span></button>
                    <span className="ib-note" role="status">{shared?.id === x.id ? (shared.state === "copied" ? t.copied : t.noCopy) : ""}</span>
                    {shared?.id === x.id && shared.state === "box" && (
                      <textarea ref={box} className="ib-box" readOnly rows={5} aria-label={t.shareBox} value={shared.text} />
                    )}
                  </li>
                ))}
              </ul>
              <div className="ib-actions">
                <button type="button" className="rl-btn" onClick={startQuiz}>{t.check}</button>
                <button type="button" className="rl-btn is-ghost" onClick={() => { clearAll(); setQuiz(null); }}>{t.clear}</button>
              </div>
            </>
          )}
          {quiz && (
            <div className="ib-quiz" aria-live="polite">
              {quiz.list.length === 0 ? <p>{t.noCheck}</p> : quiz.i >= quiz.list.length ? (
                <p>{t.done}</p>
              ) : (
                <>
                  <p className="ib-q"><G text={q.q} /></p>
                  <ul className="ib-choices">
                    {q.choices.map((c, i) => (
                      <li key={i}>
                        <button type="button" className="ib-opt" disabled={quiz.picked !== null} onClick={() => setQuiz({ ...quiz, picked: i })}>{c.t}</button>
                        {quiz.picked !== null && (
                          <p className={"ib-why" + (c.right ? " is-right" : "")}><b>{c.right ? t.right : t.wrong}</b> <G text={c.why} /></p>
                        )}
                      </li>
                    ))}
                  </ul>
                  {quiz.picked !== null && (
                    <button type="button" className="rl-btn" onClick={() => { if (quiz.i + 1 >= quiz.list.length) earn("check", quiz.list.map((x) => x.id || x.about).sort().join("+")); setQuiz({ ...quiz, i: quiz.i + 1, picked: null }); }}>{t.next}</button>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
