// The basket story on the home page (Amit, 25 Dec: "show the whole thing reorganizing"). Five scenes:
// 1 a usual week, 2 the same foods on a receipt, 3 the money moves to a second basket, 4 what it saves and what erases it,
// 5 the national picture with sources and why it happens. Every number comes from src/basket/numbers.json, which is copied
// from relish-basket basket.json. Photos are placeholders until each has a reuse licence and a credit. No calorie, weight
// or body figure. No food is called bad. Reduced motion shows the five scenes as still blocks, not a moving carousel.
import { useEffect, useState } from "react";
import { useReducedMotion } from "../story/motion.js";
import N from "./numbers.json";
import { Glossed, GlossaryScope } from "../glossary/glossify.jsx";
import "./basket.css";

// Prose goes through the glossary so every term of art opens its own card in place.
const G = ({ t, k }) => <Glossed text={t} k={k} />;

const money = (x) => `$${Math.round(x)}`;
const range = (a, b) => `${money(a)} to ${money(b)}`;

// Each tile is a licensed photo of the food itself (no packaging, no logos); credits are in public/basket/credits.json.
const FOODS = [
  { name: "Cheese puffs", src: "/basket/cheese-puffs.jpg", alt: "A pile of orange cheese puffs" },
  { name: "Soda crackers", src: "/basket/soda-crackers.jpg", alt: "Round soda crackers" },
  { name: "Tea biscuits with chai", src: "/basket/tea-biscuits-chai.jpg", alt: "Tea biscuits on a plate beside a cup of chai" },
  { name: "Masala chai", src: "/basket/masala-chai.jpg", alt: "A cup of masala chai" },
  { name: "Veg instant noodles", src: "/basket/noodle-bowl.jpg", alt: "A bowl of vegetable instant noodles with two wooden forks" },
  { name: "Frozen dinner", src: "/basket/frozen-dinner.jpg", alt: "A frozen dinner tray: a meat dish, corn and potato" },
  { name: "Fruit smoothie", src: "/basket/fruit-smoothie.jpg", alt: "A glass of fruit smoothie" },
  { name: "Osmania biscuits", src: "/basket/osmania-biscuits.jpg", alt: "Osmania biscuits stacked on a plate" },
];

const SCENES = [
  { id: "usual", kicker: "1 · A usual week", title: "A usual week, in one basket" },
  { id: "receipt", kicker: "2 · The same foods", title: "The same week, on a receipt" },
  { id: "move", kicker: "3 · The money moves", title: "Coin by coin, into a second basket" },
  { id: "result", kicker: "4 · What changes", title: "What is saved, and what could erase it" },
  { id: "national", kicker: "5 · You are not alone", title: "Most people eat a week like this" },
];

function Scene1() {
  return (
    <div className="bs-grid">
      {FOODS.map((f, i) => (
        <figure key={f.name} className="bs-tile" style={{ "--bs-i": i }}>
          <img className="bs-photo" src={f.src} alt={f.alt} loading="lazy" decoding="async" />
          <figcaption>{f.name}</figcaption>
        </figure>
      ))}
      <p className="bs-note"><G t="Snacks, biscuits with chai, a noodle bowl for lunch, a frozen meal. Real weeks look like this for many people. Photos are licensed from Wikimedia Commons; the credits are on the page." k="basket-s1" /></p>
    </div>
  );
}

function Scene2() {
  return (
    <div className="bs-receipt">
      <ul>
        {N.receipt.lines.map((r, i) => (
          <li key={r.label} style={{ "--bs-i": i }}><span>{r.label}</span><span className="bs-price">${r.price_usd.toFixed(2)}</span></li>
        ))}
        <li className="bs-more"><span>{N.receipt.other_items_count} more items</span><span className="bs-price">in the total</span></li>
      </ul>
      <p className="bs-total"><span>Usual week, middle amounts</span><b>about {money(N.week_cost_usd.usual.mid)}</b></p>
      <p className="bs-small">Range {range(N.week_cost_usd.usual.low, N.week_cost_usd.usual.high)}. Prices are as recorded on 26 December 2026 at one US store; the total is the sum of every item at its amount.</p>
    </div>
  );
}

function Scene3() {
  return (
    <div className="bs-move">
      <div className="bs-basket bs-from"><b>Usual</b><span>{money(N.week_cost_usd.usual.mid)}</span></div>
      <div className="bs-coins" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ "--bs-i": i }} />)}</div>
      <div className="bs-basket bs-to"><b>New</b><span>about {money(N.week_cost_usd.new.mid)}</span></div>
      <p className="bs-small"><G t="Same kind of week, built from fewer chips and more beans, lentils, eggs and frozen vegetables. The chai and the biscuits stay, in smaller amounts." k="basket-s3" /></p>
    </div>
  );
}

function Scene4() {
  return (
    <div className="bs-result">
      <p className="bs-big"><b>about {money(N.saving_week_mid_usd)}</b> a week, or about <b>{money(N.saving_month_mid_usd)}</b> a month, saved on groceries at middle amounts.</p>
      <p className="bs-small">Most weeks land between {range(N.saving_week_range_usd[0], N.saving_week_range_usd[1])} a week ({range(N.saving_month_range_usd[0], N.saving_month_range_usd[1])} a month). Some do not save at all.</p>
      <p><b>What could erase it:</b></p>
      <ul className="bs-erase">{N.erases_it.map((x) => <li key={x}><G t={x} k={"basket-erase-" + x.slice(0, 24)} /></li>)}</ul>
      <div className="bs-nut">
        <div><span>Protein, grams a week</span><b>{N.protein_g_week.usual} → {N.protein_g_week.new}</b><small>middle amounts; the range is wide</small></div>
        <div><span>Fibre, grams a week</span><b>{N.fibre_g_week.usual} → {N.fibre_g_week.new}</b><small>middle amounts; the range is wide</small></div>
      </div>
    </div>
  );
}

function Scene5() {
  const n = N.national;
  const why = N.why;
  return (
    <div className="bs-national">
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
    </div>
  );
}

const BODY = [Scene1, Scene2, Scene3, Scene4, Scene5];
const MS = 7000;

export default function BasketStory() {
  return <GlossaryScope resetKey="basket"><Story /></GlossaryScope>;
}

function Story() {
  const calm = useReducedMotion();
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (calm || paused) return undefined;
    const t = setTimeout(() => setAt((x) => (x + 1) % SCENES.length), MS);
    return () => clearTimeout(t);
  }, [at, calm, paused]);
  if (calm) {
    return (
      <section className="rl-wrap bs-still" aria-label="The basket story">
        {SCENES.map((s, i) => { const B = BODY[i]; return (
          <article key={s.id} className="bs-block">
            <p className="bs-kicker">{s.kicker}</p>
            <h2>{s.title}</h2>
            <B />
          </article>
        ); })}
      </section>
    );
  }
  const S = SCENES[at];
  const B = BODY[at];
  return (
    <section className="rl-wrap bs-story" aria-label="The basket story" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <p className="bs-kicker">{S.kicker}</p>
      <h2 aria-live="polite">{S.title}</h2>
      <div className="bs-stage" key={at}><B /></div>
      <div className="bs-bar">
        <div className="bs-dots" role="tablist" aria-label="Scenes">
          {SCENES.map((s, i) => (
            <button key={s.id} type="button" role="tab" aria-selected={i === at} aria-label={s.kicker} className={i === at ? "is-on" : ""} onClick={() => setAt(i)} />
          ))}
        </div>
        <button type="button" className="bs-next" onClick={() => setAt((x) => (x + 1) % SCENES.length)}>Next</button>
      </div>
    </section>
  );
}
