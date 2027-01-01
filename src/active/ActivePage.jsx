// /active: active mode (docs/active-mode-plan.md). Talk it through, confirm "here's what I heard", then a batch of
// small missions with a weekly "enough" that says done and means it. No ranks, nothing that resets, nothing about bodies.
// Works signed out (this device only); signed in it syncs through store.js and shows crews, a calendar feed and agent
// keys. Both worlds: words via <W>, styles via --rl-* tokens (active.css). First viewport: at most 6 entities.
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import Icon from "../ui/Icon.jsx";
import { W, WorldIcon, useWorld } from "../ui/world.jsx";
import { weekKey } from "./core/schema.js";
import {
  useActive, useSync, pageOpened, clearToast, isOn, counts, batchMissions, entryFor, MISSION,
  confirmPrefs, setMode, setGoal, newBatch, done, skip, undo,
} from "./store.js";
import { TalkThrough, Heard } from "./Talk.jsx";
import Crews, { CommunityJar } from "./Crews.jsx";
import Connect from "./Connect.jsx";
import { KIND_WORDS, KIND_ICON, niceDate } from "./labels.js";
import { feelFor, setFeel, ROUGH_STEPS, CARE_LINE, RESCUE } from "./checkin.js";
import "./active.css";
import Info from "../ui/Info.jsx";

const ActiveArticles = lazy(() => import("./ActiveArticles.jsx"));

function Shell({ children, head }) {
  useEffect(() => {
    const prev = document.title; document.title = "Active mode · Relish";
    return () => { document.title = prev; };
  }, []);
  return (
    <div className="rl-page am-page">
      <TopBar here="/active" />
      <main className="rl-narrow am-main" id="am-main">
        {head}
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

function Toast() {
  const sy = useSync();
  useEffect(() => {
    if (!sy.toast) return undefined;
    const t = setTimeout(clearToast, 6000);
    return () => clearTimeout(t);
  }, [sy.toast]);
  if (!sy.toast) return null;
  return (
    <div className="am-toast" role="status">
      <Icon name="spark" size={16} /> <span>{sy.toast.text}</span>
      <button type="button" className="am-toast-x" onClick={clearToast} aria-label="Dismiss"><Icon name="close" size={16} /></button>
    </div>
  );
}

function Meter({ s }) {
  const t = counts(s);
  const filled = Math.min(t.week, t.perWeek);
  return (
    <section className="am-meter" aria-label="This week">
      <div className="am-meter-bar" role="img" aria-label={`${filled} of ${t.perWeek} this week`}>
        {Array.from({ length: t.perWeek }, (_, i) => <span key={i} className={"am-pip" + (i < filled ? " is-on" : "")} />)}
      </div>
      <p className="am-meter-t">
        {t.enough
          ? <b>That's enough for this week.</b>
          : <><b>{t.week} of {t.perWeek}</b> <W real="this week" cozy="this week, at your pace" /></>}
      </p>
      <p className="am-meter-s">{t.points} done since you started</p>
    </section>
  );
}

// This week beside your own earlier weeks, and nobody else's. Only weeks with something done are listed (a quiet week
// is not shown as a gap), and there is no verdict either way. Nothing renders until an earlier week exists.
function PastWeeks({ s }) {
  const now = weekKey(Date.now());
  const by = {};
  for (const e of s.log) if (e.kind === "done") { const k = weekKey(e.at); by[k] = (by[k] || 0) + 1; }
  const past = Object.keys(by).filter((k) => k < now).sort().reverse().slice(0, 6);
  if (!past.length) return null;
  const rows = [now, ...past];
  const top = Math.max(1, ...rows.map((k) => by[k] || 0));
  return (
    <Fold id="weeks" icon="list" title={{ real: "Your past weeks", cozy: "Your past weeks" }} preview="This week beside your own earlier ones.">
      <ul className="am-weeks">
        {rows.map((k) => (
          <li key={k}>
            <span>{k === now ? "This week so far" : `Week of ${niceDate(k)}`}</span>
            <i aria-hidden="true"><b style={{ width: `${((by[k] || 0) / top) * 100}%` }} /></i>
            <span>{by[k] || 0} done</span>
          </li>
        ))}
      </ul>
    </Fold>
  );
}

// Weekly check-in (A093): one tap on how the week went, then one next step. Rough weeks get the back-on-track script,
// word for word from that article (src/active/checkin.js), with its care line. Nothing is judged, nothing is lost.
// Sunday of next week, local time, as YYYY-MM-DD: "keep these" turns this week's batch into a two-week step.
function nextSunday(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (7 - (now.getDay() || 7)) + 7);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function CheckIn({ s }) {
  const [feel, setF] = useState(() => feelFor());
  const choose = (f) => { setFeel(f); setF(f); };
  const t = counts(s);
  return (
    <section className="am-weekly" aria-labelledby="am-weekly-h" data-group="checkin">
      <h2 id="am-weekly-h" className="am-weekly-h"><W real="Weekly check-in" cozy="How was your week?" /></h2>
      {!feel ? (
        <>
          <p className="am-soft">{t.week ? `${t.week} done so far this week.` : "Nothing ticked yet this week, and that's fine."} How did it go?</p>
          <div className="am-row" role="group" aria-label="How did this week go?">
            <button type="button" className="am-chip" onClick={() => choose("good")}><W real="Good week" cozy="Good week" /></button>
            <button type="button" className="am-chip" onClick={() => choose("mixed")}><W real="Mixed" cozy="Bit of both" /></button>
            <button type="button" className="am-chip" onClick={() => choose("rough")}><W real="Rough week" cozy="Rough week" /></button>
          </div>
        </>
      ) : feel === "good" ? (
        <div role="status">
          <p><b>Glad it worked.</b> Keep this batch for one more week, so the same small things get easier, or try a new batch.</p>
          {s.mode.until && <p className="am-soft">Active mode is on until {niceDate(s.mode.until)}.</p>}
          <div className="am-row">
            <button type="button" className="rl-btn" onClick={() => setMode(true, s.mode.until == null ? null : (s.mode.until > nextSunday() ? s.mode.until : nextSunday()))}>Keep these for next week</button>
            <button type="button" className="rl-btn is-ghost" onClick={() => newBatch(Date.now())}>New batch</button>
          </div>
        </div>
      ) : feel === "mixed" ? (
        <div role="status">
          <p><b>Some fit, some didn't.</b> Tap "Not today" on the ones that didn't, then get a new batch. Or make your enough one smaller for now.</p>
          <div className="am-row">
            <button type="button" className="rl-btn is-ghost" onClick={() => newBatch(Date.now())}>New batch</button>
            <button type="button" className="rl-btn is-ghost" onClick={() => setGoal(Math.max(2, s.goal.perWeek - 1))} disabled={s.goal.perWeek <= 2}>
              Make my enough {Math.max(2, s.goal.perWeek - 1)}
            </button>
          </div>
        </div>
      ) : (
        <div role="status" className="am-rough">
          <p><b>A rough week happens to everyone. A lapse is not a relapse.</b> Nothing here resets, and you don't need a fresh-start date. Three small steps:</p>
          <ol className="am-rough-steps">{ROUGH_STEPS.map((x) => <li key={x}>{x}</li>)}</ol>
          <div className="am-row">
            <Link className="rl-btn" to={`/articles/${RESCUE}`}>Off the rails? Start here</Link>
            <button type="button" className="rl-btn is-ghost" onClick={() => setGoal(Math.max(2, s.goal.perWeek - 1))} disabled={s.goal.perWeek <= 2}>
              Make my enough {Math.max(2, s.goal.perWeek - 1)}
            </button>
          </div>
          <p className="am-care">{CARE_LINE}</p>
        </div>
      )}
      {feel && <button type="button" className="am-link" onClick={() => choose(null)}>Change my answer</button>}
      <p className="am-soft am-weekly-note">Saved in this browser only.</p>
    </section>
  );
}

function MissionCard({ m, s }) {
  const e = entryFor(m.id, s);
  return (
    <article className={"am-card" + (e ? ` is-${e.kind}` : "")} data-entity="mission">
      <p className="am-card-k">
        <span className="am-kind"><WorldIcon name={KIND_ICON[m.kind] || "spark"} size={16} /> {KIND_WORDS[m.kind] || m.kind}</span>
        <span className="am-min">about {m.minutes} min</span>
      </p>
      <h3 className="am-card-t"><W real={m.title} cozy={m.cozy || m.title} /></h3>
      <p className="am-how">{m.how}</p>
      <div className="am-acts">
        {e ? (
          <>
            <span className="am-state">{e.kind === "done" ? <><Icon name="check" size={16} /> Done{e.by !== "me" ? ` (from ${e.by.slice(6)})` : ""}</> : "Not today."}</span>
            <button type="button" className="am-link" onClick={() => undo(e.id)}>Undo</button>
          </>
        ) : (
          <>
            <button type="button" className="rl-btn am-done" onClick={() => done(m.id)}><Icon name="check" size={16} /> Done</button>
            <button type="button" className="rl-btn is-ghost" onClick={() => skip(m.id)}>Not today</button>
          </>
        )}
        {m.article && <Link className="am-link am-why" to={`/articles/${m.article}`}>Why this helps</Link>}
      </div>
    </article>
  );
}

function ShareButton({ s }) {
  const [world] = useWorld();
  const [msg, setMsg] = useState("");
  const wk = weekKey(Date.now());
  const titles = [...new Set(s.log.filter((e) => e.kind === "done" && weekKey(e.at) === wk).map((e) => MISSION[e.m]).filter(Boolean)
    .map((m) => (world === "cozy" && m.cozy ? m.cozy : m.title)))];
  const go = async () => {
    const { shareWeek } = await import("./shareCard.js");
    const r = await shareWeek(titles);
    setMsg(r === "downloaded" ? "Saved the picture to your downloads." : r === "failed" ? "Couldn't make the picture on this browser." : "");
  };
  return (
    <>
      <button type="button" className="rl-btn is-ghost" onClick={go} disabled={!titles.length} title={titles.length ? "" : "Tick a mission first"}>
        <Icon name="share" size={16} /> Share my week
      </button>
      {msg && <span className="am-soft" role="status">{msg}</span>}
    </>
  );
}

function Missions({ s, onChange }) {
  const list = batchMissions(s);
  const on = isOn(s);
  const sy = useSync();
  const signedIn = sy.signedIn && sy.mode === "live";
  const recentSlugs = useMemo(() => s.log.filter((e) => e.kind === "done").slice(-4).map((e) => MISSION[e.m]?.article).filter(Boolean), [s.log]);
  return (
    <>
      <div className="am-status" data-group="status">
        {on ? (
          <>
            <p><Icon name="bolt" size={16} /> <b>On</b>{s.mode.until ? <> until {niceDate(s.mode.until)}</> : null}.</p>
            <button type="button" className="am-link" onClick={() => setMode(false)}>Turn off</button>
          </>
        ) : (
          <>
            <p><W real="Active mode is off." cozy="Active mode is resting." /></p>
            <button type="button" className="rl-btn" onClick={() => setMode(true, "week")}>Start for this week</button>
          </>
        )}
      </div>
      <Meter s={s} />
      <CheckIn s={s} />
      {list.length ? (
        <div className="am-list">{list.map((m) => <MissionCard key={m.id} m={m} s={s} />)}</div>
      ) : (
        <p className="am-soft">Nothing fits those answers yet. <button type="button" className="am-link" onClick={onChange}>Change them</button> and I'll look again.</p>
      )}
      <div className="am-row" data-group="batch-actions">
        <button type="button" className="rl-btn is-ghost" onClick={() => newBatch(Date.now())}><Icon name="spark" size={16} /> New batch</button>
        <ShareButton s={s} />
      </div>

      <PastWeeks s={s} />

      <Fold id="crews" icon="people" title={{ real: "Crews and the community jar", cozy: "Your crew's jar" }}>
        <Crews signedIn={signedIn} />
      </Fold>
      <Fold id="for-you" icon="book" title={{ real: "Articles for you", cozy: "Reads for you" }}>
        <Suspense fallback={<p className="am-soft" aria-busy="true">Finding a few…</p>}>
          <ActiveArticles prefs={s.prefs} recentSlugs={recentSlugs} />
        </Suspense>
      </Fold>
      <Fold id="connect" icon="calendar" title={{ real: "Calendar and agents", cozy: "Your calendar and helpers" }}>
        <Connect signedIn={signedIn} />
      </Fold>
      <Fold id="enough" icon="heart" title={{ real: "Your enough and your answers", cozy: "Your enough and your answers" }} preview={`${s.goal.perWeek} missions is a full week.`}>
        <div className="am-stepper">
          <button type="button" className="am-chip" onClick={() => setGoal(Math.max(2, s.goal.perWeek - 1))} aria-label="One fewer">−</button>
          <span><b>{s.goal.perWeek}</b> missions a week is enough</span>
          <button type="button" className="am-chip" onClick={() => setGoal(Math.min(10, s.goal.perWeek + 1))} aria-label="One more">+</button>
        </div>
        <div className="am-soft"><Info about="how points work">Points never go down and nothing resets if you miss a day. Rest and kindness missions count the same as moving.</Info></div>
        <button type="button" className="rl-btn is-ghost" onClick={onChange}>Change what I told you</button>
        <p className="am-soft">{signedIn ? "Saved to your account on Relish's server, so your agents and calendar see it." : "Saved in this browser only."} <Link to="/privacy">Privacy</Link></p>
      </Fold>
    </>
  );
}

export default function ActivePage() {
  const s = useActive();
  const [view, setView] = useState(() => (s.prefs ? "main" : "intro"));   // intro | talk | heard | main
  const [heard, setHeard] = useState(null);
  useEffect(() => pageOpened(), []);
  useEffect(() => { if (view !== "intro" && view !== "main") window.scrollTo(0, 0); }, [view]);

  // the intro head comes first in the source: scripts/seo/prerender.mjs reads the first <PageHead> for /active
  const head = view !== "main"
    ? <PageHead icon="run" kicker={{ real: "Active mode", cozy: "Active mode" }} title={{ real: "Little missions for real days", cozy: "Tiny quests for your week" }}
        lede={{ real: "Small missions to move, cook and rest, picked for your days. You decide what's enough.", cozy: "Tiny missions to move, cook and rest, made for your days. You pick what's enough." }} />
    : <PageHead icon="run" kicker={{ real: "Active mode", cozy: "Active mode" }} title={{ real: "Your missions this week", cozy: "This week's little quests" }}
        lede={{ real: "Small things to move, cook and rest. Tick what you do; stop when it's enough.", cozy: "Tiny things to move, cook and rest. Tick what you do, stop at enough." }} />;

  return (
    <Shell head={head}>
      {view === "intro" && (
        <section className="am-intro">
          <button type="button" className="rl-btn am-big" onClick={() => setView("talk")}><Icon name="chat" size={18} /> Tell me about your days</button>
          <p className="am-soft">Saved in this browser unless you sign in.</p>
          <CommunityJar />
        </section>
      )}
      {view === "talk" && (
        <TalkThrough start={s.prefs} onCancel={() => setView(s.prefs ? "main" : "intro")}
          onHeard={(prefs, h, picked) => { setHeard({ prefs, heard: h, picked }); setView("heard"); }} />
      )}
      {view === "heard" && heard && (
        <Heard prefs={heard.prefs} heard={heard.heard} picked={heard.picked} perWeek={s.goal.perWeek}
          onBack={() => setView("talk")}
          onStart={(prefs, opts) => { confirmPrefs(prefs, opts); setView("main"); window.scrollTo(0, 0); }} />
      )}
      {view === "main" && s.prefs && <Missions s={s} onChange={() => setView("talk")} />}
      <Toast />
    </Shell>
  );
}
