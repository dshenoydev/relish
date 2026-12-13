// /icons: today's Relish mark, how to put Relish on your home screen, and the year of daily marks (catalogue.js).
// One month at a time (31 marks at most), so the page never shows 365 things at once.
// Honest about the install icon: on most phones it is taken once at install and stays the brand mark; the daily
// mark lives here and in the browser tab. What each platform does: devdash/curated/pwa.md (main repo).
import { useEffect, useMemo, useState } from "react";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { DAYS, MONTH_LEN, dayIndex } from "./catalogue.js";
import { markSvg } from "./daily.js";
import "./icons.css";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function Mark({ day, size, label = true }) {
  const html = useMemo(() => markSvg(day, { tile: true, label }), [day, label]);
  return <span className="ic-mark" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: html }} />;
}

function useInstall() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setPrompt(e); };
    const onDone = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onDone);
    if (window.matchMedia?.("(display-mode: standalone)").matches) setInstalled(true);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onDone); };
  }, []);
  return { prompt, installed, install: async () => { if (!prompt) return; prompt.prompt(); await prompt.userChoice.catch(() => {}); setPrompt(null); } };
}

export default function IconsPage() {
  const t = dayIndex();
  const [month, setMonth] = useState(DAYS[t].month);
  const [pick, setPick] = useState(t);
  const { prompt, installed, install } = useInstall();
  const ios = typeof navigator !== "undefined" && /iPhone|iPad|iPod/.test(navigator.userAgent);
  useEffect(() => { const prev = document.title; document.title = "Today's mark · Relish"; return () => { document.title = prev; }; }, []);
  const start = MONTH_LEN.slice(0, month).reduce((a, b) => a + b, 0);
  const days = Array.from({ length: MONTH_LEN[month] }, (_, k) => start + k);
  const p = DAYS[pick];

  return (
    <div className="rl-page ic">
      <TopBar here="/icons" />
      <main className="rl-wrap">
        <header className="ic-hero">
          <Mark day={pick} size={168} />
          <div>
            <p className="ic-kicker">{pick === t ? "Today's mark" : `${MONTHS[p.month]} ${pick - MONTH_LEN.slice(0, p.month).reduce((a, b) => a + b, 0) + 1}`}</p>
            <h1 className="ic-h1">{p.name}</h1>
            <p className="ic-lede">The same Relish plate every day, painted in one food's colours. Day {pick + 1} of 365.</p>
            {pick !== t && <button type="button" className="ic-btn is-quiet" onClick={() => { setPick(t); setMonth(DAYS[t].month); }}>Back to today</button>}
          </div>
        </header>

        <section className="ic-install" aria-labelledby="ic-install-t">
          <h2 id="ic-install-t" className="ic-h2">Put Relish on your home screen</h2>
          {installed ? <p>Relish is installed. Open it from your home screen like any app.</p>
            : prompt ? <button type="button" className="ic-btn" onClick={install}>Install Relish</button>
            : ios ? <p>In Safari, tap the Share button, then <b>Add to Home Screen</b>.</p>
            : <p>In your browser's menu, choose <b>Install app</b> or <b>Add to Home screen</b>.</p>}
          <p className="ic-note">Your phone keeps the icon it was given when you installed, so the home-screen icon stays the Relish plate. The daily mark lives here and in your browser tab.</p>
        </section>

        <section aria-labelledby="ic-year-t">
          <h2 id="ic-year-t" className="ic-h2">A year of marks</h2>
          <div className="ic-months" role="tablist" aria-label="Month">
            {MONTHS.map((m, i) => (
              <button key={m} type="button" role="tab" aria-selected={i === month} className={"ic-month" + (i === month ? " is-on" : "")} onClick={() => setMonth(i)}>{m.slice(0, 3)}</button>
            ))}
          </div>
          <ol className="ic-grid" start={start + 1}>
            {days.map((d) => (
              <li key={d}>
                <button type="button" className={"ic-cell" + (d === pick ? " is-on" : "") + (d === t ? " is-today" : "")} onClick={() => { setPick(d); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                  <Mark day={d} size={64} label={false} />
                  <span>{d - start + 1}. {DAYS[d].name}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
