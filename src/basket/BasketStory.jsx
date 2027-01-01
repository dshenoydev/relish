// The basket story on the home page (Amit, 29 Dec): one story. Each item of the usual week drops into a cart that sinks
// heavier and heavier while its bill ticks up; the healthier cart beside it fills on the same beats, stays higher and ends
// cheaper. Both carts sink by the same number of pixels per dollar, so depth is the bill and nothing else. Every number
// comes from src/basket/numbers.json, built from relish-basket basket.json; nothing is typed here. Caveats live behind the
// (i). No calorie, weight or body figure. No food is called bad. Reduced motion shows the finished carts.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../story/motion.js";
import N from "./numbers.json";
import { Glossed, GlossaryScope } from "../glossary/glossify.jsx";
import "./basket.css";

// Prose goes through the glossary so every term of art opens its own card in place.
const G = ({ t, k }) => <Glossed text={t} k={k} />;
const money = (x) => `$${Math.round(x)}`;

const BEATS = N.carts.usual.length;
const BEAT_MS = 650;
const SINK_PX = 68; // how far the dearer cart sinks in the end
const DEAREST = N.week_cost_usd.usual.mid;
// Where each beat lands in the basket (left, top in px of a 160 x 150 cart): bottom row first, then heaped above the rim.
const SLOTS = [[24, 66], [50, 68], [78, 66], [102, 67], [34, 45], [64, 43], [94, 45], [44, 23], [78, 22], [61, 3]];

function CartBack() {
  return (
    <svg className="bs-wire bs-back" viewBox="0 0 160 150" aria-hidden="true">
      <path d="M22 50 H150 L134 100 H36 Z" className="bs-inner" />
      <path d="M38 50 L48 100 M60 50 L66 100 M84 50 V100 M108 50 L102 100 M130 50 L120 100" />
    </svg>
  );
}

function CartFront() {
  return (
    <svg className="bs-wire bs-front" viewBox="0 0 160 150" aria-hidden="true">
      <path d="M2 40 L14 46 L32 112 H134" className="bs-rail" />
      <path d="M16 58 H148 L134 108 H30 Z" className="bs-face" />
      <path d="M20 74 H144 M25 91 H139 M40 58 L48 108 M64 58 L68 108 M90 58 V108 M116 58 L112 108" />
      <path d="M14 58 H150" className="bs-rail" />
      <path d="M36 112 L40 126 M128 112 L126 126" className="bs-rail" />
      <circle cx="42" cy="134" r="9" className="bs-wheel" /><circle cx="124" cy="134" r="9" className="bs-wheel" />
      <circle cx="42" cy="134" r="2.5" className="bs-hub" /><circle cx="124" cy="134" r="2.5" className="bs-hub" />
    </svg>
  );
}

function Cart({ kind, title, rows, step, less }) {
  const spent = rows.slice(0, step).reduce((a, r) => a + r.usd, 0);
  const sink = (spent / DEAREST) * SINK_PX;
  return (
    <div className={`bs-side bs-${kind}`}>
      <p className="bs-name">{title}</p>
      <p className="bs-tag" aria-hidden="true">{money(spent)}<small>a week</small></p>
      {less && step >= BEATS && <p className="bs-less">{less}</p>}
      <div className="bs-bay" style={{ "--bs-sink": `${sink}px`, "--bs-tilt": `${(sink / SINK_PX) * -4}deg` }} aria-hidden="true">
        <div className="bs-cart">
          <div key={step} className={step ? "bs-thud" : ""}>
            <CartBack />
            <CartFront />
          </div>
          {rows.slice(0, step).map((r, i) => (
            <span key={r.label} className="bs-item" style={{ left: SLOTS[i][0], top: SLOTS[i][1] }}>
              {r.pics.slice(0, 3).map((src, j) => <img key={src} src={src} alt="" className={`bs-p${j}`} />)}
            </span>
          ))}
        </div>
        <div className="bs-spring" />
        <div className="bs-floor" />
      </div>
      <p className="bs-now" aria-hidden="true" data-no-gloss>{step ? rows[step - 1].label : "\u00a0"}</p>
      <p className="bs-sr">{title}: {rows.map((r) => r.label).join(", ")}. About {money(rows.reduce((a, r) => a + r.usd, 0))} a week.</p>
    </div>
  );
}

// Starts once the element is really on screen (not merely under an overlay).
function useSeen(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const t = setInterval(() => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const y = r.top + r.height * 0.6;
      if (y > 0 && y < window.innerHeight && el.contains(document.elementFromPoint(r.left + r.width * 0.25, y))) { setSeen(true); clearInterval(t); }
    }, 300);
    return () => clearInterval(t);
  }, [ref]);
  return seen;
}

function Carts({ onReplay }) {
  const calm = useReducedMotion();
  const [step, setStep] = useState(0);
  const ref = useRef(null);
  const seen = useSeen(ref);
  useEffect(() => {
    if (calm || !seen || step >= BEATS) return undefined;
    const t = setTimeout(() => setStep((x) => x + 1), BEAT_MS);
    return () => clearTimeout(t);
  }, [calm, seen, step]);
  const at = calm ? BEATS : step;
  return (
    <div className="bs-carts" ref={ref}>
      <Cart kind="usual" title="Usual week" rows={N.carts.usual} step={at} />
      <Cart kind="new" title="Healthier week" rows={N.carts.new} step={at} less={`${money(N.saving_week_mid_usd)} less`} />
      {!calm && step >= BEATS && <button type="button" className="bs-replay" onClick={() => { setStep(0); onReplay(); }} aria-label="Play the carts again">↻</button>}
    </div>
  );
}

const WEEKS = 52;

// The headline: the yearly saving, built up from one week's saving, one mark per week.
function Year({ week, open, flip }) {
  return (
    <div className="bs-hero">
      <p className="bs-year">
        <span className="bs-lead">Eating healthier saves about</span>
        <b aria-hidden="true">{money(week >= WEEKS ? N.saving_year_mid_usd : N.saving_week_mid_usd * week)}</b>
        <span className="bs-sr">{money(N.saving_year_mid_usd)}</span>
        <span className="bs-unit">{week >= WEEKS ? "a year" : `after ${week} ${week === 1 ? "week" : "weeks"}`}</span>
      </p>
      <div className="bs-weeks" aria-hidden="true">
        {Array.from({ length: WEEKS }, (_, i) => <i key={i} className={i < week ? "on" : ""} />)}
      </div>
      <p className="bs-save">
        <button type="button" className="bs-num" onClick={flip} aria-expanded={open} aria-controls="bs-fine">{money(N.saving_week_mid_usd)} a week</button>, on average, for one adult. Middle of the amounts we assumed, US store prices 26 December 2026.
        <button type="button" className="bs-i" onClick={flip} aria-expanded={open} aria-controls="bs-fine" aria-label="How we got this, and what could erase it">i</button>
      </p>
    </div>
  );
}

function Fine() {
  const r = N.saving_week_range_usd;
  return (
    <div className="bs-fine" id="bs-fine">
      <p>Our estimate, not a measured average: one adult, the middle of the amounts we assumed, US store prices on 26 December 2026. ${N.saving_week_mid_usd.toFixed(2)} a week, times 52.</p>
      <p>Most mixes of amounts save {money(r[0])} to {money(r[1])} a week. A very lean usual week against a very full healthier one costs more instead.</p>
      <p><b>What could erase it</b></p>
      <ul>
        {N.erases_it.map((x) => <li key={x}><G t={x} k={"basket-erase-" + x.slice(0, 24)} /></li>)}
        <li>In the first week, buying whole packs, the healthier basket can cost more.</li>
        <li>Time, equipment and delivery fees are not counted.</li>
      </ul>
      <p>The carts sink with the bill, not with kilograms.</p>
      <div className="bs-nut">
        <div><span>Protein, grams a week</span><b>{N.protein_g_week.usual} → {N.protein_g_week.new}</b></div>
        <div><span>Fibre, grams a week</span><b>{N.fibre_g_week.usual} → {N.fibre_g_week.new}</b></div>
      </div>
      <p><b>Part of the usual receipt</b></p>
      <ul className="bs-receipt" data-no-gloss>
        {N.receipt.lines.map((l) => <li key={l.label}><a href={l.link} target="_blank" rel="noopener noreferrer">{l.label}</a><span>${l.price_usd.toFixed(2)}</span></li>)}
      </ul>
      <p><b>Photos</b>, Wikimedia Commons</p>
      <ul>
        {N.photo_credits.map((c) => <li key={c.page}><a href={c.page} target="_blank" rel="noopener noreferrer">{c.artist}</a>, {c.licence}</li>)}
      </ul>
    </div>
  );
}

function National() {
  const n = N.national;
  const why = N.why;
  return (
    <details className="bs-national">
      <summary>Most people eat a week like this</summary>
      <ul className="bs-figs">
        <li><b>{n.ultra_processed.headline}</b> came from ultra-processed foods. <a href={n.ultra_processed.link} target="_blank" rel="noopener noreferrer">{n.ultra_processed.source}</a></li>
        <li><b>{n.sleep_under_7h.headline}</b> slept under 7 hours. <span className="bs-src">{n.sleep_under_7h.source}</span></li>
        <li><b>{n.fruit_veg.headline}</b>. <span className="bs-src">{n.fruit_veg.source}</span></li>
        <li><b>{n.activity_both.headline}</b>. <span className="bs-src">{n.activity_both.source}</span></li>
        <li><b>{n.fibre_short.headline}</b>. <span className="bs-src">{n.fibre_short.source}</span></li>
      </ul>
      <p><b>Why it happens</b></p>
      <dl className="bs-why">
        <dt>Price</dt><dd><G t={why.price} k="basket-why-price" /></dd>
        <dt>Time</dt><dd><G t={why.time} k="basket-why-time" /></dd>
        <dt>Marketing</dt><dd><G t={why.marketing} k="basket-why-marketing" /></dd>
        <dt>Sleep</dt><dd><G t={why.sleep} k="basket-why-sleep" /></dd>
        <dt>Work hours</dt><dd><G t={why.work_hours} k="basket-why-work" /></dd>
      </dl>
    </details>
  );
}

function Story() {
  const [open, setOpen] = useState(false);
  const flip = () => setOpen((x) => !x);
  const calm = useReducedMotion();
  const ref = useRef(null);
  const seen = useSeen(ref);
  const [week, setWeek] = useState(1);
  useEffect(() => {
    if (calm || !seen || week >= WEEKS) return undefined;
    const t = setTimeout(() => setWeek((x) => x + 1), 45);
    return () => clearTimeout(t);
  }, [calm, seen, week]);
  return (
    <section className="rl-wrap bs-story" aria-label="The basket story">
      <h2>The usual week in one basket</h2>
      <div ref={ref}><Year week={calm ? WEEKS : week} open={open} flip={flip} /></div>
      {open && <Fine />}
      <Carts onReplay={() => setWeek(1)} />
      <National />
    </section>
  );
}

export default function BasketStory() {
  return <GlossaryScope resetKey="basket"><Story /></GlossaryScope>;
}
