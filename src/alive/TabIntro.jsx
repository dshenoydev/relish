// A short animated intro for every tab (2026-12-15): plays the first time a device opens the tab, then folds to a
// "Replay the intro" button. Never blocks the page, never moves it while it plays, ends as a still summary.
//   <TabIntro id="/plate" />      by route; TopBar renders this for every page (RouteIntro)
//   <TabIntro id="nutrients-minerals" />   sub-tabs; <TabIntro id="nutrient" n={data} /> one nutrient
// ?intros=0 keeps them folded (screenshots), ?intros=1 plays them again. Sources are listed under each intro.
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import { W } from "../ui/world.jsx";
import { useSeen, IntroCtx, useReducedMotion } from "./kit.jsx";
import { PlateScene, BowlScene, BallScene, VITAMINS, MINERALS, FillScene, fillData, ReadScene, DiyaScene, TrioScene, ClipTrioScene, FACTS } from "./scenes.jsx";
import DATA from "./data.json";
import { whoFor } from "./checked.js";

const C = DATA.counts;
const FDA = ["FDA label guide: 5% of the Daily Value or less is low, 20% or more is high", "https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels"];
const USDA = ["Food amounts: USDA FoodData Central, SR Legacy", "https://fdc.nal.usda.gov/"];
const t = (obj, pal, real, cozy) => ({ obj, pal, text: { real, cozy } });
const trio = (...items) => ({ Scene: TrioScene, props: { items } });

export const INTROS = {
  "/articles": { Scene: ClipTrioScene, props: { clip: "/intros/articles-depth.webp", still: "/intros/articles-depth-still.webp", alt: "A domed cover sits over a plate with an apple; it lifts away to show the food underneath.", items: [t("lens", "lemon", "Lift the cover", "Lift the cover"), t("tomato", "carrot", "Look at what is under it", "See what is under it"), t("book", "mango", "Read it in plain words", "Read it in plain words")] }, src: FACTS.map((f) => [f.src, f.to]) },
  "/plate": { Scene: PlateScene, props: { size: "intro" }, src: [["Half vegetables and fruit, a quarter protein, a quarter grains: Healthy Eating Plate, Harvard T.H. Chan School of Public Health", "https://nutritionsource.hsph.harvard.edu/healthy-eating-plate/"]] },
  "/plate/build": { Scene: ClipTrioScene, props: { clip: "/intros/plate-build.webp", still: "/intros/plate-build-still.webp", alt: "An empty plate on a warm floor; three foods drop onto it one at a time.", items: [t("lens", "lemon", "Start with an empty plate", "Start with an empty plate"), t("tomato", "carrot", "Add the parts one at a time", "Add the parts one at a time"), t("mango", "dal", "See what fills it", "See what fills it")] }, src: [["The bowl: 1 cup rice, 1 cup dal, ½ cup cooked spinach, 1 orange, as shares of the Daily Value", "https://fdc.nal.usda.gov/"], FDA] },
  "/diya": { Scene: DiyaScene, props: { size: "intro" }, src: [["An illustration of what the work is about. Not a client, a quote or a promised result.", null]] },
  "nutrients-vitamins": { Scene: BallScene, props: { set: VITAMINS }, tall: true, src: [
    ["Amounts: US requirement for women 19 to 50 (RDA, or Adequate Intake for B5, B7 and K). Each figure is in that vitamin's own article below.", null],
    ["Scale: the volume of each ball follows its weight in milligrams. Vitamin C (75 mg) is about 31,000 times B12 (2.4 µg).", null],
    ["Who runs short: Reider 2020, 26,282 US adults, food only. Skin also makes vitamin D in sunlight, which intake figures leave out.", "https://doi.org/10.3390/nu12061735"], USDA] },
  "nutrients-minerals": { Scene: BallScene, props: { set: MINERALS }, tall: true, src: [
    ["Amounts: US requirement for women 19 to 50 (RDA, or Adequate Intake for potassium, sodium and manganese). Eleven minerals with a set requirement are drawn.", null],
    ["Magnesium: 48% of Americans, from food and drink (NHANES 2013 to 2016), NIH fact sheet", "https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/"],
    ["Calcium: 39% of people aged 4 and over, counting supplements (NHANES 2007 to 2010), NIH fact sheet", "https://ods.od.nih.gov/factsheets/Calcium-HealthProfessional/"], USDA] },
  "nutrients-macros": trio(t("thali", "dal", "Fats, fibre and protein parts", "The big stuff: fats, fibre, protein bits"), t("lens", "lemon", "What each one does", "What each one does for you"), t("book", "mango", "A short article each", "One little read each")),
  "nutrients-bioactives": trio(t("chilli", "carrot", "Compounds plants make", "Colourful extras plants make"), t("lens", "lemon", "How strong the evidence is", "How sure the science is"), t("book", "mango", "A short article each", "One little read each")),
  "/foods": { Scene: ClipTrioScene, props: { clip: "/intros/foods-depth.webp", still: "/intros/foods-depth-still.webp", alt: "A tomato, a magnifier lens and a vitamin C molecule arrive one at a time on a plain beige floor.", items: [t("tomato", "carrot", `${C.anatomy} foods, taken apart`, `${C.anatomy} foods, opened up`), t("lens", "lemon", "See what each part holds", "Peek inside each bit"), t("vitc", "mango", "Down to the nutrients", "All the way to the nutrients")] } },
  "/body": { Scene: ClipTrioScene, props: { clip: "/intros/body-depth.webp", still: "/intros/body-depth-still.webp", alt: "A tomato, a magnifier lens and a mango arrive one at a time on a plain beige floor.", items: [t("tomato", "dal", "Pick a meal", "Pick something to eat"), t("lens", "lemon", "Follow it through the gut", "Ride along on its trip"), t("vitc", "mango", "See where nutrients go in", "See where the good bits hop off")] } },
  "/atlas": trio(t("vitc", "lemon", `${C.nutrients} nutrients in one place`, `${C.nutrients} nutrients in one big garden`), t("greens", "carrot", "Foods, regions and pathways", "Foods, places and journeys"), t("book", "mango", "A plan, already built", "A plan made for you")),
  // routes newer than 15 Dec: same style, same objects (25 Dec)
  "/certified": trio(t("book", "mango", "Routes to a nutrition credential", "Ways to get certified"), t("lens", "lemon", "What each route costs", "What each one costs"), t("chai", "dal", "Tick off as you go", "Tick as you go")),
  "/deep/niacin": trio(t("vitc", "lemon", "Niacin, one layer at a time", "Niacin, layer by layer"), t("lens", "lemon", "Word origin and puzzles", "Where the word comes from"), t("book", "mango", "The electron transport chain", "Where the electrons go")),
  "/strength": trio(t("thali", "dal", "Protein math, by bodyweight", "Protein, worked out"), t("greens", "carrot", "Carbs are the fuel", "Carbs fuel you"), t("chai", "mango", "Recovery is when you grow", "Growing happens at rest")),
  "/longevity": trio(t("greens", "carrot", "Thirty plants a week", "Thirty plants a week"), t("lens", "lemon", "Polyphenols, simply explained", "Polyphenols, made simple"), t("chai", "mango", "Sleep, movement, sunlight", "Sleep, moving, sunlight")),
  "/glossary": trio(t("lens", "lemon", `${C.terms} terms in plain words`, `${C.terms} tricky words, made easy`), t("book", "mango", "Words from the articles", "Words from your reading"), t("chai", "dal", "Search, or filter by kind", "Search or sort the words")),
  "/for": trio(t("chai", "dal", "Pages by reader", "Your corner"), t("book", "mango", "Reads chosen for that life", "Reads picked for your days"), t("thali", "carrot", "Start with one", "Start with just one")),
  "/play": trio(t("chilli", "carrot", `${C.games} short games`, `${C.games} little games`), t("lens", "lemon", "Read more after each game", "A read after each one"), t("mango", "mango", "A sticker for each game", "Stickers to collect")),
  "/you": trio(t("chilli", "carrot", "Pick an ability you want", "Pick a power to grow"), t("greens", "dal", "See the habits behind it", "See what feeds it"), t("chai", "mango", "A week, planned", "Your week, planned")),
  "/active": trio(t("chilli", "carrot", "One small mission", "One tiny mission"), t("thali", "dal", "Do it in your real day", "Do it in real life"), t("chai", "mango", "Crews and a community jar", "Your crew's jar")),
  "/festivities": trio(t("thali", "dal", "One page per festival", "A page for each festival"), t("lens", "lemon", "What the food means", "Why it is on the table"), t("greens", "carrot", "A lighter version beside it", "A lighter take next to it")),
  "/fields": trio(t("book", "mango", "Fields of nutrition science", "The fields behind your food"), t("lens", "lemon", "The resources that hold each one", "Where the knowledge lives"), t("chai", "dal", "Who asked what", "Who was curious, and why")),
  "/kitchen": trio(t("chai", "dal", "What's cooking, day by day", "What's cooking today?"), t("greens", "carrot", "Seasonal ingredients", "What's in season"), t("thali", "mango", "Ideas to borrow", "Steal an idea")),
};

const KEY = "relish.intros";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
const mark = (id) => { try { localStorage.setItem(KEY, JSON.stringify({ ...load(), [id]: 1 })); } catch { /* private mode */ } };
const first = (id) => {
  const m = /[?&]intros=([01])/.exec(location.search);
  return m ? m[1] === "1" : !load()[id];
};

export default function TabIntro({ id, n }) {
  const key = n ? "n-" + n.id : id;
  const it = n ? (fillData(n) ? { Scene: FillScene, props: { n }, src: [[`The day's need: US figure for women ${whoFor(n.id)}, from this page. Other ages and men are under \u201cHow much\u201d below.`, null], USDA, ...fillData(n).foods.map((f) => [`${f.food}: ${f.g} g, ${f.pct}%`, `https://fdc.nal.usda.gov/food-details/${f.fdc}/nutrients`])] } : null) : INTROS[id];
  const [open, setOpen] = useState(() => first(key));
  const [run, setRun] = useState(0);
  const [ref, seen] = useSeen();
  const [hold, setHold] = useState(false);   // true after 1.6 s of playing, until the reader scrolls (scroll-to-continue)
  const calm = useReducedMotion();
  // the caption the intro is on (999 = the last one: reduced motion starts at the end, as a still), how many captions the
  // scene has, and whether auto-play still runs (the reader's first step turns it off until the intro is replayed)
  const [stage, setStage] = useState(0);
  const [count, setCount] = useState(0);
  const [auto, setAuto] = useState(true);
  const cur = Math.max(0, Math.min(stage, count - 1));
  const curRef = useRef(cur);
  curRef.current = cur;
  const step = (d) => {
    const c = curRef.current;
    const to = Math.max(0, Math.min(c + d, count - 1));
    if (to === c) return;
    setStage(to);
    setAuto(false);
  };
  const stepRef = useRef(step);
  stepRef.current = step;
  const autoRef = useRef(auto);
  autoRef.current = auto;
  const countRef = useRef(count);
  countRef.current = count;
  const done = () => window.dispatchEvent(new CustomEvent("relish:tabintro-done", { detail: { key } }));   // the pointer tour waits for this
  useEffect(() => { if (open && it) mark(key); }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps
  // once per mount: a folded intro hands over to the tour at once; an open one after its first 9 s
  useEffect(() => {
    if (!open) { done(); return undefined; }
    const t = setTimeout(done, 9000);
    return () => clearTimeout(t);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  // the menu's "Replay this page's intro" (TopBar dispatches relish:tabintro-replay)
  useEffect(() => {
    const r = () => { setOpen(true); setRun((x) => x + 1); };
    window.addEventListener("relish:tabintro-replay", r);
    return () => window.removeEventListener("relish:tabintro-replay", r);
  }, []);
  // every (re)play starts at the first caption, or at the end when the reader asked for reduced motion, and auto-plays
  useEffect(() => { setStage(calm ? 999 : 0); setAuto(true); }, [run, calm]);
  // scroll-to-continue: it plays on its own for 1.6 s, then waits; any scroll lets it run on
  useEffect(() => {
    if (!open) return undefined;
    setHold(false);
    const t = setTimeout(() => setHold(true), 1600);
    const k = () => { clearTimeout(t); setHold(false); };
    window.addEventListener("scroll", k, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener("scroll", k); };
  }, [open, run]);
  // Rewind: while the intro is on screen at the top, a scroll UP (wheel up, a finger dragged down), the Up key or the
  // Back button runs it back one caption. Scrolling DOWN is unchanged. Once the first caption is reached, the page scrolls
  // as usual; at the top of the page, a drag down on the first caption is held so it does not pull the page to refresh.
  useEffect(() => {
    if (!open) return undefined;
    const inZone = () => {
      const r = ref.current && ref.current.getBoundingClientRect();
      return !!r && r.top > -60 && r.top < window.innerHeight * 0.5;
    };
    let lastStep = 0;
    const back = (d = -1) => {
      const now = Date.now();
      if (now - lastStep < 350) return;   // one caption per gesture, not one per trackpad event
      lastStep = now;
      stepRef.current(d);
    };
    let lastY = null;
    let acc = 0;
    // once the reader has taken over, scrolling down walks forward one caption at a time (the page scrolls on past the last)
    const canFwd = () => !autoRef.current && curRef.current < countRef.current - 1;
    const wheel = (e) => {
      if (!inZone()) return;
      if (e.deltaY < 0 && curRef.current > 0) { e.preventDefault(); back(); }
      else if (e.deltaY > 0 && canFwd()) { e.preventDefault(); back(1); }
    };
    const tStart = (e) => { lastY = e.touches.length ? e.touches[0].clientY : null; acc = 0; };
    const tMove = (e) => {
      if (lastY == null || !e.touches.length) return;
      const y = e.touches[0].clientY;
      const dy = y - lastY;
      lastY = y;
      if (!inZone()) return;
      if (dy > 0) {
        if (curRef.current > 0) { e.preventDefault(); acc += dy; if (acc > 28) { acc = 0; back(); } }
        else if (window.scrollY <= 0) e.preventDefault();
      } else if (dy < 0 && canFwd()) {
        e.preventDefault(); acc += dy; if (acc < -28) { acc = 0; back(1); }
      }
    };
    const tEnd = () => { lastY = null; };
    const onKey = (e) => {
      if (!inZone()) return;
      const t = e.target;
      if (t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable)) return;
      if (e.key === "ArrowUp" && curRef.current > 0) { e.preventDefault(); stepRef.current(-1); }
      else if (e.key === "ArrowDown" && canFwd()) { e.preventDefault(); stepRef.current(1); }
    };
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", tStart, { passive: true });
    window.addEventListener("touchmove", tMove, { passive: false });
    window.addEventListener("touchend", tEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", tStart);
      window.removeEventListener("touchmove", tMove);
      window.removeEventListener("touchend", tEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, ref]);
  if (!it) return null;
  const { Scene, props, src, tall } = it;
  const ctxValue = { stage, setStage, count, setCount, auto };
  return (
    <section className="al-strip" ref={ref} aria-label="Intro" data-group="intro">
      {open && <div className={"al-strip-stage" + (tall ? " is-tall" : "")}><IntroCtx.Provider value={ctxValue}><Scene key={run} {...props} on={seen && !hold} run={run} /></IntroCtx.Provider></div>}
      <div className="al-strip-bar">
        <button type="button" onClick={() => { setOpen(true); setRun((x) => x + 1); }}><Icon name="play" size={16} /> <W real="Replay the intro" cozy="Play it again" /></button>
        {open && <button type="button" className="al-back" disabled={cur <= 0} onClick={() => stepRef.current(-1)}><W real="Back a caption" cozy="Back a bit" /></button>}
        {open && <button type="button" onClick={() => { setOpen(false); done(); }}><W real="Hide" cozy="Tuck it away" /></button>}
        {open && src && (
          <details className="al-strip-src"><summary>Where this comes from</summary>
            <ul>{src.map(([x, u]) => <li key={x}>{u ? <a href={u} {...(u.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{x}</a> : x}</li>)}</ul>
          </details>
        )}
      </div>
    </section>
  );
}

const NO_INTRO_TOUR = ["/consult"]; // the other new pages have intro strips, whose "done" starts the tour

/** Rendered by TopBar: the intro for this exact route, if it has one (nutrient pages place their own). */
export function RouteIntro() {
  const { pathname } = useLocation();
  const p = pathname.replace(/\/$/, "") || "/";
  const id = p.startsWith("/for/") ? "/for" : p;
  // a page with no intro still gets the pointer tour: hand over once the lazily loaded tour is listening
  useEffect(() => {
    if (!NO_INTRO_TOUR.includes(p)) return undefined;
    const t = setTimeout(() => window.dispatchEvent(new CustomEvent("relish:tabintro-done", { detail: { key: p } })), 1500);
    return () => clearTimeout(t);
  }, [p]);
  if (id === "/plate/build") return null;   // the rolling plate is this page's first thing; the intro replays lower down (BuildPage)
  return INTROS[id] ? <TabIntro key={id} id={id} /> : null;
}
