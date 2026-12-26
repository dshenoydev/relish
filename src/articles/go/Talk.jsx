// "Talk with Diya after this": an optional choice at the start of an article (and in the Let's go sheet), and the
// contact step at the end for readers who chose it.
// ONE setting decides whether any of this exists: src/content/community.json -> diya.booking (an https link to her
// booking page or contact form). While it is empty, readers see nothing at all; a preview build shows a labelled
// placeholder so the flow can be reviewed. Nothing about the reader or the article is passed to the link.
// Articles that carry a crisis or eating-disorder helpline show the helpline card first, above the contact step.
import { useEffect, useRef, useState } from "react";
import COMMUNITY from "../../content/community.json";
import HelpCard from "../HelpCard.jsx";
import Icon from "../../ui/Icon.jsx";
import { useGo, setTalk } from "./store.js";

const D = COMMUNITY.diya || {};
export const BOOKING = /^https:\/\//.test(D.booking || "") ? D.booking : null;
const ENV = import.meta.env || {};
// ?talk=1 shows the labelled placeholder on a preview build; the public preview site must not show builders' notes
export const PREVIEW = (!!ENV.DEV || ENV.VITE_VERSION_SWITCH === "1") && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("talk") === "1";
export const talkOn = () => !!BOOKING || PREVIEW;
const first = (D.name || "Diya").split(" ")[0];

/** Which helpline card an article needs first, from its own words. */
export function helpKind(a) {
  const t = JSON.stringify([a.arc?.plan, a.careLine, a.sections?.map((s) => s.steps?.map((x) => x.text))]);
  if (/\b988\b|suicid|Tele-MANAS|14416/i.test(t)) return "crisis";
  if (/\bANAD\b|eating disorder|1-888-375-7767/i.test(t)) return "ed";
  return null;
}

const Placeholder = () => <p className="go-preview" data-preview>Preview only. Readers see nothing here until {first}'s booking link is set in <code>community.json → diya.booking</code>.</p>;

export function TalkChoice({ a, where = "start" }) {
  const go = useGo();
  if (!D.enabled || !talkOn()) return null;
  const on = !!go.talk[a.slug];
  return (
    <div className={`go-talk is-${where}`}>
      <label><input type="checkbox" checked={on} onChange={(e) => setTalk(a.slug, e.target.checked)} />
        <span><b>Talk with {first} after this</b><small>Optional. At the end of the article we'll point you to her. Nothing is sent now.</small></span></label>
      {!BOOKING && <Placeholder />}
    </div>
  );
}

export function TalkEnd({ a }) {
  const go = useGo();
  const card = useRef(null), mark = useRef(null);
  const [nudge, setNudge] = useState(false);
  const on = !!go.talk[a.slug] && D.enabled && talkOn();
  useEffect(() => {
    if (!on || !mark.current || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNudge(true); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(mark.current);
    return () => io.disconnect();
  }, [on, a.slug]);
  if (!D.enabled || !talkOn()) return null;
  const help = helpKind(a);
  const goThere = () => { setNudge(false); card.current?.scrollIntoView({ behavior: "smooth", block: "center" }); card.current?.focus({ preventScroll: true }); };
  return (
    <>
      <span ref={mark} className="go-talk-mark" aria-hidden="true" />
      {on && nudge && (
        <div className="go-talk-nudge" role="status">
          <span>You asked to talk with {first} after this.</span>
          <button type="button" className="rl-btn" onClick={goThere}>Take me there <Icon name="arrow" size={15} /></button>
          <button type="button" className="go-x" onClick={() => setNudge(false)} aria-label="Not now"><Icon name="close" size={16} /></button>
        </div>
      )}
      {on ? (
        <section ref={card} tabIndex={-1} className="go-talk-end" aria-labelledby="go-talk-t">
          {help ? <HelpCard kind={help} /> : a.sensitive && a.careLine ? <p className="go-talk-care"><b>First, if you need help now:</b> {a.careLine}</p> : null}
          <p className="go-kicker">You asked for this</p>
          <h2 id="go-talk-t" className="go-title">Talk with {first}</h2>
          {BOOKING
            ? <a className="rl-btn" href={BOOKING} target="_blank" rel="noopener noreferrer">Open {first}'s booking page <Icon name="external" size={15} /></a>
            : <><span className="rl-btn is-off" aria-disabled="true">Open {first}'s booking page</span><Placeholder /></>}
          <p className="go-fine"><b>What is sent:</b> nothing, unless you send it. The button opens {first}'s page in a new tab. Relish passes on no name, no note, and not which article you read.</p>
          {D.fineprint && <p className="go-fine">{D.fineprint}</p>}
          <button type="button" className="go-mini" onClick={() => setTalk(a.slug, false)}>Not now</button>
        </section>
      ) : <TalkChoice a={a} where="end" />}
    </>
  );
}
