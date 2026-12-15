// /demo/chat: a messaging-app style demo of what working with a Relish coach could feel like (Amit, 2026-12-15).
// A preview test feature. Everything in it is made up for illustration and says so on screen; it names no client and
// puts no words in Diya's mouth ("your coach") until they have agreed to their name and photo being used here.
// Money and nutrient figures come from src/alive/data.json -> chat (USDA amounts, dated prices). No weights, no
// calories, no promise of a result. Not built on, or named after, any messaging company.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../ui/TopBar.jsx";
import SiteFooter from "../ui/SiteFooter.jsx";
import Icon from "../ui/Icon.jsx";
import { PageHead, Fold } from "../ui/Fold.jsx";
import { W } from "../ui/world.jsx";
import { useReducedMotion } from "../alive/kit.jsx";
import DATA from "../alive/data.json";
import "./chat.css";

const C = DATA.chat;
const DP = ({ real, cozy }) => <W real={real} cozy={cozy} />;

function Money() {
  const max = C.beforeUsd;
  return (
    <figure className="cd-fig">
      <figcaption>This week's food money, worked out</figcaption>
      {[["Last week", C.beforeUsd, "b"], ["This week", C.afterUsd, "a"]].map(([l, v, k]) => (
        <div key={k} className="cd-money"><span>{l}</span><span className="cd-track"><i className={"is-" + k} style={{ "--w": v / max }} /></span><b>${v}</b></div>
      ))}
      <p className="cd-big">${C.saved} back in your pocket</p>
    </figure>
  );
}
function Coverage() {
  return (
    <figure className="cd-fig">
      <figcaption>Share of one day's need (Daily Value)</figcaption>
      <p className="cd-key"><span className="is-b">Chips and a cola</span><span className="is-a">One dal-chawal box</span></p>
      {C.coverage.map((x) => (
        <div key={x.k} className="cd-cov"><span>{x.label}</span>
          <span className="cd-pair">
            <span className="cd-track"><i className="is-b" style={{ "--w": x.before / 100 }} /></span>
            <span className="cd-track"><i className="is-a" style={{ "--w": Math.min(1, x.after / 100) }} /></span>
          </span>
          <b>{x.before}% → {x.after}%</b></div>
      ))}
    </figure>
  );
}
const FEEL = [
  ["Strength", "bowl", "Protein helps muscles grow when you also lift. On its own it adds little.", "49 trials, Morton 2018", "https://doi.org/10.1136/bjsports-2017-097608"],
  ["Alertness", "bolt", "Within an hour of sugar, people felt more tired and less alert, with no lift in mood.", "31 studies, Mantantzis 2019", "https://pubmed.ncbi.nlm.nih.gov/30951762/"],
  ["Energy", "leaf", "Iron helps tiredness if you are actually low. A blood test tells you; a chat can't.", "198 women with low iron stores, Vaucher 2012 (summary read)", "https://doi.org/10.1503/cmaj.110950"],
];
const Feelings = () => (
  <div className="cd-feel">{FEEL.map(([t, i, d, s, u]) => (
    <p key={t}><b><Icon name={i} size={17} /> {t}</b>{d} <a href={u} target="_blank" rel="noopener noreferrer">{s}</a></p>
  ))}</div>
);
const Call = () => (
  <div className="cd-call"><Icon name="calendar" size={22} /><span><b>Catch-up call</b>Thursday, 6:30 pm · 20 minutes</span><em>Sample invite</em></div>
);

// who: "me" = the visitor's side, "co" = the coach
const SCRIPT = [
  { who: "me", t: { real: "Long week. I ordered in three nights and lived on chips at my desk.", cozy: "ugh. three takeaway nights and chips at my desk all week" } },
  { who: "co", t: { real: "That sounds like a busy week, not a bad one. What was the hardest hour?", cozy: "that's a busy week, not a bad one 💛 what was the hardest hour?" } },
  { who: "me", t: { real: "About 4 pm. And I'm too tired to cook by 8.", cozy: "4 pm. and by 8 I'm too tired to cook 😩" } },
  { who: "co", t: { real: "Then we plan for those two hours only. One pot of dal and rice on Sunday makes seven boxes. Keep one takeaway night, and skip the extra rice: you have some.", cozy: "ok so we only fix those two hours. one Sunday pot of dal-chawal = 7 boxes. keep your Friday takeaway! just skip the extra rice, you've got rice at home 😄" } },
  { who: "gap", t: { real: "One week later", cozy: "One week later" } },
  { who: "me", t: { real: "I did five lunches and two dinners. Still ordered on Friday.", cozy: "5 lunches + 2 dinners done!! still got my Friday takeaway 😌" } },
  { who: "co", t: { real: "That was the plan. Here is what the week cost.", cozy: "that WAS the plan 🎉 look at your week:" }, card: <Money /> },
  { who: "co", t: { real: "And here is what the 4 pm swap did for your day.", cozy: "and your 4 pm swap, wow:" }, card: <Coverage /> },
  { who: "me", t: { real: "Will I feel different?", cozy: "will I actually feel different tho" } },
  { who: "co", t: { real: "Honestly: perhaps. Here is what studies support.", cozy: "honest answer: maybe! here's what the studies say:" }, card: <Feelings /> },
  { who: "co", t: { real: "Shall we talk it through on Thursday?", cozy: "chai and a catch-up Thursday? ☕" }, card: <Call /> },
  { who: "me", t: { real: "Yes, please.", cozy: "yesss see you then" } },
];
const wait = (m) => (m.who === "gap" ? 900 : m.who === "me" ? 1500 : m.card ? 2400 : 2000);

export default function ChatDemo() {
  const calm = useReducedMotion();
  const [n, setN] = useState(0);
  const [run, setRun] = useState(0);
  const box = useRef(null);
  const all = n >= SCRIPT.length;
  useEffect(() => { document.title = "A sample chat with a coach · Relish"; }, []);
  useEffect(() => { if (calm) setN(SCRIPT.length); }, [calm, run]);
  useEffect(() => {
    if (all || calm) return undefined;
    const t = setTimeout(() => setN((x) => x + 1), n === 0 ? 700 : wait(SCRIPT[n]));
    return () => clearTimeout(t);
  }, [n, all, calm, run]);
  useEffect(() => { const b = box.current; if (b && !calm) b.scrollTo({ top: b.scrollHeight, behavior: n ? "smooth" : "auto" }); }, [n, calm]);
  const next = SCRIPT[n];
  return (
    <div className="rl-page">
      <TopBar />
      <PageHead icon="chat" kicker={{ real: "Demo", cozy: "Just a demo" }} title={{ real: "What working with a coach could look like", cozy: "Texting your older sister about dinner" }}
        lede={{ real: "A made-up conversation, to show the idea. Not a real client, and not a promised result.", cozy: "We made this chat up to show you the idea. Nobody real, no promises." }} />
      <main className="cd-wrap">
        <section className="cd-phone" aria-label="Sample conversation, made up for illustration">
          <div className="cd-bar"><span className="cd-ava" aria-hidden="true"><Icon name="leaf" size={20} /></span><span><b>Your Relish coach</b><small>Demo chat</small></span></div>
          <div className="cd-log" ref={box} tabIndex={0} role="log" aria-live="off">
            <p className="cd-note">Sample conversation. People, orders and dates are invented; prices and nutrients are real and listed below.</p>
            {SCRIPT.slice(0, n).map((m, i) => m.who === "gap"
              ? <p key={i} className="cd-gap">{DP(m.t)}</p>
              : <div key={i} className={"cd-msg is-" + m.who}><p>{DP(m.t)}</p>{m.card}</div>)}
            {!all && next.who === "co" && <div className="cd-msg is-co cd-typing" aria-hidden="true"><i /><i /><i /></div>}
          </div>
          <div className="cd-foot">
            {all ? <button type="button" onClick={() => { setN(0); setRun((x) => x + 1); }}><Icon name="play" size={16} /> Play it again</button>
              : <button type="button" onClick={() => setN(SCRIPT.length)}>Show the whole chat</button>}
          </div>
        </section>
        <div className="cd-more">
          <Fold id="sums" icon="book" title={{ real: "How the figures were worked out", cozy: "Show me the maths" }} preview={{ real: "One invented week, real prices, with dates.", cozy: "One pretend week, real prices." }}>
            <div className="cd-sums">
              <p>An invented working week in Boston. Your own prices and portions will differ.</p>
              <table><tbody>
                {C.before.map(([l, v]) => <tr key={l}><td>Before: {l}</td><td>${v.toFixed(2)}</td></tr>)}
                {C.after.map(([l, v]) => <tr key={l}><td>After: {l}</td><td>${v.toFixed(2)}</td></tr>)}
                <tr><td>One box: {C.box.map((b) => b.what).join(", ")}</td><td>${C.boxUsd.toFixed(2)}</td></tr>
              </tbody></table>
              <p>Not counted: oil, spices, fuel, your time, and the groceries you would have bought anyway.</p>
              <ul>{C.prices.map((p) => <li key={p.what}>{p.what}: {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">{p.where}</a> : p.where}, {p.date}.</li>)}
                <li>Nutrients: USDA FoodData Central, SR Legacy, as shares of the <a href="https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels" target="_blank" rel="noopener noreferrer">FDA Daily Values</a>. The bars stop at 100%.</li></ul>
            </div>
          </Fold>
          <p className="cd-fine">Coaching is general education about food. It does not diagnose or treat; for medical questions, see your doctor.</p>
          <p><Link className="rl-btn" to="/diya"><W real="Work with Diya" cozy="Meet Diya" /></Link></p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
