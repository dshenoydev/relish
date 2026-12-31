// The first hello. On a reader's first article the guide flies in, loops once with a trail of its own seeds, skids to a
// stop beside the title, waves, and only then opens "Hi, I'm your guide" from where it stands. About 2.5 seconds; any tap
// skips to the end; the page scrolls as usual; plays once. Later visits get a short hop in. Loaded after the article is
// on screen (Guide.jsx imports it lazily), and only where motion is welcome.
import { useEffect, useRef, useState } from "react";
import { getStage } from "./stage.js";
import { perform, letters, canPlay, WANT } from "./play.js";
import { mayPlayAlone, played, tapped } from "./memory.js";
import { burst } from "../moves.js";
import { contact } from "../contact.js";
import { CRUMBS, isStill } from "./support.js";
import FlatGreeting from "./FlatGreeting.jsx";
import { MET, get, set, clamp, homeBeside, flight, placeBubble, Bubble, Said, FLY, teaseSpot } from "./hello.jsx";

const TAPS = ["peek", "tug", "balance", "give"];
// presence teasing: short acts (each under 2 s) played on the stage's own names, in the guide's cell beside the title
const TEASE = {
  peek: { ms: 1900, acts: [[0, "peek"]] },                       // paws on the edge, one eye, then over it
  taunt: { ms: 1800, acts: [[0, "wave"], [0, "giggle"]] },       // a taunt wave with a wiggle at the same time
  stumble: { ms: 1400, acts: [[0, "skid", { cut: false }], [700, "hop"]] },   // a slip, then a hop back up to catch itself
};

export default function Greeting({ body, costume = "none", onWalk, onRead, stay = false, card = true }) {
  const [home, setHome] = useState(null);
  const [say, setSay] = useState(null);                  // bubble placement, once it has waved
  const [leaving, setLeaving] = useState(false);
  const [failed, setFailed] = useState(false);           // the model did not arrive: the pre-drawn guide says hello instead
  const host = useRef(null), bubble = useRef(null), stage = useRef(null), trick = useRef(null), busy = useRef(true), taps = useRef(0);
  const cardRef = useRef(card);                          // the bubble opens only when the card was offered
  cardRef.current = card;
  const first = useRef(get(MET) !== "1");
  const h1Ref = useRef(null), release = useRef(null), teaseT = useRef([]);
  const arriveNow = useRef(null), width = useRef(0), later2 = useRef(0), autoTimer = useRef(0), gone = useRef(false);

  /** the canvas round the guide where it stands */
  const rest = (h) => {
    const s = stage.current, b = { x: h.size * 0.14, top: h.size * 0.45, bottom: h.size * 0.08 };
    release.current = s.attach(host.current, host);
    Object.assign(host.current.style, { left: `${h.x}px`, top: `${h.y}px` });
    s.layout({ x: -b.x, y: -b.top, w: h.size + b.x * 2, h: h.size + b.top + b.bottom }, { x: b.x, y: b.top, size: h.size });
  };

  useEffect(() => {
    let live = true, timers = [], off = () => {};
    gone.current = false; width.current = document.documentElement.clientWidth;
    const later = (fn, ms) => timers.push(setTimeout(() => live && fn(), ms));
    (async () => {
      const h1 = document.querySelector("main h1");
      if (!h1) throw new Error("no title");
      await document.fonts?.ready;
      const s = await getStage(body, costume);
      if (!live) return;
      stage.current = s; h1Ref.current = h1;
      const h = homeBeside(h1);
      setHome(h);
      await new Promise((r) => requestAnimationFrame(r));
      if (!live) return;
      const c = h.size, unit = c / 3, vw = document.documentElement.clientWidth;
      const arrive = () => {
        if (!live) return;
        off(); arriveNow.current = null;
        const h = homeBeside(h1);                       // asked again: the window may have changed shape on the way
        setHome(h);
        s.frame(null); s.turn.x = s.turn.y = s.turn.z = 0; s.stop("fly");
        rest(h);
        s.play("wave");
        later(() => { busy.current = false; }, 1700);
        later(open, 260);
        set(MET, "1");
        // a first letter trick, once, if the reader is still just looking
        autoTimer.current = setTimeout(() => live && auto(), 6500);
      };
      if (!first.current || scrollY > h.y) { rest(h); s.play("hop"); later(() => { s.play("wave"); open(); }, 500); later(() => { busy.current = false; }, 2200); return; }

      // ---- the flight: across, one loop, round to the title, skid
      release.current = s.attach(host.current, host);
      const H = Math.min(innerHeight, 900);
      const { path, rest: rest0, top } = flight(h, vw, H);
      Object.assign(host.current.style, { left: "0px", top: `${top}px` });
      s.layout({ x: 0, y: 0, w: vw, h: H }, { x: vw + c, y: H, size: c });
      s.play("fly", { cut: true });
      s.free(true);                                     // it comes in from off the side of the screen
      let t = 0, puff = 0, spin = 0, prevA = null, skidding = 0;
      const setAt = (p, lean) => {
        const L = 1.08 * unit;
        s.moveCell(p.x + Math.sin(lean) * L - c / 2, p.y + Math.cos(lean) * L - c * 0.875);
        s.turn.z = lean;
      };
      s.frame((dt) => {
        if (skidding) {
          skidding += dt;
          const u = Math.min(1, (skidding - 1e-3) / 0.55), v = 1 - (1 - u) ** 3;
          s.moveCell(rest0.x - c * 0.35 * (1 - v) - c / 2, rest0.y - c * 0.52);
          s.turn.y = 0.35 * (1 - v); s.turn.z *= Math.max(0, 1 - dt * 14);
          if (u < 0.6 && (puff += dt) > 0.07) { puff = 0; burst(rest0.x - c * 0.35 * (1 - v) - c * 0.12, top + h.y - top + c * 0.86, body, false, "#d8cfae"); }
          if (skidding > 0.7) arrive();
          return;
        }
        t += dt;
        const u = Math.min(1, t / FLY), p = path(u), q = path(Math.max(0, u - 0.012));
        // head first along the way it is going; "heading" is unwrapped so the loop turns right over
        const a = Math.atan2(-(p.y - q.y), p.x - q.x);
        if (prevA !== null) spin += Math.atan2(Math.sin(a - prevA), Math.cos(a - prevA)); else spin = a;
        prevA = a;
        const inLoop = u >= 0.34 && u < 0.68;
        const lean = inLoop ? spin - Math.PI : clamp(Math.atan2(Math.sin(spin - Math.PI), Math.cos(spin - Math.PI)) * 0.55, -0.6, 0.6);
        setAt(p, lean);
        s.turn.y = inLoop ? -0.3 : -0.55 * Math.sign(q.x - p.x || 1);
        if ((puff += dt) > 0.09 && p.x < vw - 44) { puff = 0; burst(p.x - Math.cos(a) * c * 0.3, top + p.y + Math.sin(a) * c * 0.3, body, false, CRUMBS[body]); }
        if (u >= 1) {
          skidding = 1e-3; s.stop("fly"); s.free(false); s.play("skid", { cut: false });
          contact({ kind: "land", x: rest0.x - c * 0.35 + scrollX, y: top + rest0.y + c * 0.355, speed: 700, el: s.canvas });
        }
      });
      // any tap or key ends the entrance (the key still does whatever it does: nothing is swallowed)
      const skip = () => { if (s.owns(host)) { arrive(); skidding = 9; } };
      arriveNow.current = skip;
      window.addEventListener("pointerdown", skip, true); window.addEventListener("keydown", skip, true);
      off = () => { window.removeEventListener("pointerdown", skip, true); window.removeEventListener("keydown", skip, true); };
    })().catch((e) => { console.warn("greeting:", e.message); setFailed(true); });

    function open() { if (cardRef.current) setSay(placeBubble(homeBeside(h1Ref.current), h1Ref.current)); }
    function auto() {
      if (busy.current || !canPlay() || !mayPlayAlone() || document.hidden) return;
      const pick = letters(document.querySelector("main"), { want: WANT.tug }).filter((p) => p.el.closest("h1"));
      if (pick.length) { played(); run("tug", pick[pick.length - 1]); }
    }
    return () => {
      live = false; gone.current = true; timers.forEach(clearTimeout); clearTimeout(later2.current); clearTimeout(autoTimer.current); off(); arriveNow.current = null;
      trick.current?.stop(); trick.current = null; release.current?.();
    };
  }, [body, costume]);

  /** stop a letter game and put the guide back beside the title, at once */
  const cutTrick = () => {
    const t = trick.current;
    if (!t) return;
    trick.current = null; t.stop(); busy.current = false;
    rest(homeBeside(h1Ref.current));
  };

  // the window changed shape (a rotated phone): stand beside the title again and keep the greeting. A change of height
  // only (a phone's toolbar sliding) moves nothing.
  useEffect(() => {
    const again = () => {
      const w = document.documentElement.clientWidth;
      if (!h1Ref.current || w === width.current) return;
      width.current = w;
      if (arriveNow.current) { arriveNow.current(); return; }      // mid-flight: straight to the new spot
      cutTrick();
      const h = homeBeside(h1Ref.current);
      setHome(h); rest(h); setSay((old) => old && placeBubble(h, h1Ref.current));
    };
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, []);

  async function run(kind, pick) {
    const s = stage.current, h = homeBeside(h1Ref.current);
    if (busy.current || !s) return;
    busy.current = true;
    clearTimeout(autoTimer.current);     // one has played: the unprompted one must not start after it, cut short or not
    const other = kind === "juggle" ? letters(document.querySelector("main"), { want: WANT.juggle }).find((p) => p.el === pick.el && p.rect.left !== pick.rect.left) : null;
    const t = trick.current = perform(s, kind, pick, h, { body, other, onTap: tapped });
    await t.done;
    if (trick.current !== t || gone.current) return;      // already cut and put back, or the page has gone
    trick.current = null;
    rest(homeBeside(h1Ref.current));
    busy.current = false;
  }
  const poke = () => {
    tapped();
    const s = stage.current;
    if (!s || busy.current) return;
    clearTimeout(autoTimer.current);
    s.wake(); s.play("giggle");
    const kind = TAPS[taps.current++ % TAPS.length];
    const all = letters(document.querySelector("main"), { want: WANT[kind] });
    const pick = all.find((p) => p.el.closest("h1")) || all[0];
    clearTimeout(later2.current);
    if (pick && canPlay()) later2.current = setTimeout(() => run(kind, pick), 900);
  };

  // for the recorder (scripts/guide/three/record.mjs): play a named trick now; dev builds only
  useEffect(() => {
    if (!import.meta.env.DEV && !import.meta.env.VITE_VERSION_SWITCH) return undefined;
    window.__gdPlay = (kind) => {
      const all = letters(document.querySelector("main"), { want: WANT[kind] });
      const pick = all.find((p) => p.el.closest("h1")) || all[0];
      if (!pick) return "no letter";
      run(kind, pick); return `${kind}: ${pick.ch} of ${pick.word}`;
    };
    return () => { delete window.__gdPlay; };
  }, []);

  // presence (cutesy reader, card answered "read myself"): the same guide stays beside the title and does its idle acts,
  // never over a word, never while the card is up
  useEffect(() => {
    if (card || !home || !stay) return undefined;
    let t = 0;
    const tick = () => {
      const s = stage.current;
      if (s && !busy.current && !document.hidden && canPlay()) {
        const name = Math.random() < 0.4 && !isStill() && teaseSpot(h1Ref.current) ? ["peek", "taunt", "stumble"][Math.floor(Math.random() * 3)] : null;
        if (name) {
          const { ms, acts } = TEASE[name];
          s.wake(); busy.current = true;
          for (const [at, act, o] of acts) teaseT.current.push(setTimeout(() => { if (stage.current === s) s.play(act, o); }, at));
          teaseT.current.push(setTimeout(() => { busy.current = false; }, ms));
        } else { s.wake(); s.play(["hop", "giggle", "cheer"][Math.floor(Math.random() * 3)]); }
      }
      t = setTimeout(tick, 7000 + Math.random() * 5000);
    };
    t = setTimeout(tick, 2500);
    return () => { clearTimeout(t); teaseT.current.forEach(clearTimeout); teaseT.current = []; busy.current = false; };
  }, [card, !!home, stay]);  // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (walk) => {
    clearTimeout(later2.current); clearTimeout(autoTimer.current); cutTrick();
    const s = stage.current;
    if (!walk && stay) { setSay(null); s?.play("wave"); onRead(); return; }
    setLeaving(true);
    if (!walk || !s) { s?.play("wave"); setTimeout(onRead, 650); return; }
    s.play("cheer");
    setTimeout(onWalk, 700);
  };

  if (failed) return <FlatGreeting body={body} costume={costume} onWalk={onWalk} onRead={onRead} stay={stay} card={card} />;
  return (
    <>
      <div ref={host} className="gd-greeter" data-no-gloss aria-hidden="true" />
      <Said say={say && !leaving} first={first.current} />
      {home && !leaving && (
        <button type="button" className="gd-greeter-poke" onClick={poke} aria-label="Say hello to your guide"
          style={{ left: home.x + home.size * 0.25, top: home.y + home.size * 0.16, width: home.size * 0.5, height: home.size * 0.72 }} />
      )}
      {say && !leaving && <Bubble say={say} first={first.current} h1Ref={h1Ref} box={bubble} onWalk={() => answer(true)} onRead={() => answer(false)} />}
    </>
  );
}
