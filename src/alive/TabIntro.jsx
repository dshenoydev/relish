// A short animated intro for every tab (Amit, 2026-12-15): plays the first time a device opens the tab, then folds to a
// "Replay the intro" button. Never blocks the page, never moves it while it plays, ends as a still summary.
//   <TabIntro id="/plate" />      by route; TopBar renders this for every page (RouteIntro)
//   <TabIntro id="nutrients-minerals" />   sub-tabs; <TabIntro id="nutrient" n={data} /> one nutrient
// ?intros=0 keeps them folded (screenshots), ?intros=1 plays them again. Sources are listed under each intro.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import { W } from "../ui/world.jsx";
import { useSeen } from "./kit.jsx";
import { PlateScene, BowlScene, BallScene, VITAMINS, MINERALS, FillScene, fillData, ReadScene, DiyaScene, TrioScene, ClipTrioScene, FACTS } from "./scenes.jsx";
import DATA from "./data.json";

const C = DATA.counts;
const FDA = ["FDA label guide: 5% of the Daily Value or less is low, 20% or more is high", "https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels"];
const USDA = ["Food amounts: USDA FoodData Central, SR Legacy", "https://fdc.nal.usda.gov/"];
const t = (obj, pal, real, cozy) => ({ obj, pal, text: { real, cozy } });
const trio = (...items) => ({ Scene: TrioScene, props: { items } });

export const INTROS = {
  "/articles": { Scene: ReadScene, props: { size: "intro" }, src: FACTS.map((f) => [f.src, f.to]) },
  "/plate": { Scene: PlateScene, props: { size: "intro" }, src: [["Half vegetables and fruit, a quarter protein, a quarter grains: Healthy Eating Plate, Harvard T.H. Chan School of Public Health", "https://nutritionsource.hsph.harvard.edu/healthy-eating-plate/"]] },
  "/plate/build": { Scene: BowlScene, props: { size: "intro" }, src: [["The bowl: 1 cup rice, 1 cup dal, ½ cup cooked spinach, 1 orange, as shares of the Daily Value", "https://fdc.nal.usda.gov/"], FDA] },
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
  "/atlas": trio(t("vitc", "lemon", `${C.nutrients} nutrients in one place`, `${C.nutrients} nutrients in one big garden`), t("greens", "carrot", "Foods, regions and pathways", "Foods, places and journeys"), t("book", "mango", "Every entry sourced", "Sources on everything")),
  // routes newer than 15 Dec: same style, same objects (25 Dec)
  "/certified": trio(t("book", "mango", "Routes to a nutrition credential", "Ways to get certified"), t("lens", "lemon", "Every step checked", "Each step checked"), t("chai", "dal", "Tick off as you go", "Tick as you go")),
  "/deep/niacin": trio(t("vitc", "lemon", "Niacin, one layer at a time", "Niacin, layer by layer"), t("lens", "lemon", "Word origin and puzzles", "Where the word comes from"), t("book", "mango", "Each claim sourced", "Every claim sourced")),
  "/strength": trio(t("thali", "dal", "Protein math, by bodyweight", "Protein, worked out"), t("greens", "carrot", "Carbs are the fuel", "Carbs fuel you"), t("chai", "mango", "Recovery is when you grow", "Growing happens at rest")),
  "/longevity": trio(t("greens", "carrot", "Thirty plants a week", "Thirty plants a week"), t("lens", "lemon", "Polyphenols, simply explained", "Polyphenols, made simple"), t("chai", "mango", "Sleep, movement, sunlight", "Sleep, moving, sunlight")),
  "/glossary": trio(t("lens", "lemon", `${C.terms} terms in plain words`, `${C.terms} tricky words, made easy`), t("book", "mango", "Tap any underlined word in an article", "Tap any underlined word while you read"), t("chai", "dal", "Then carry on reading", "Then back to your chai")),
  "/for": trio(t("chai", "dal", "Pick the page that sounds like you", "Find the page that sounds like you"), t("book", "mango", "Reads chosen for that life", "Reads picked for your days"), t("thali", "carrot", "Start with one", "Start with just one")),
  "/play": trio(t("chilli", "carrot", `${C.games} short games`, `${C.games} little games`), t("lens", "lemon", "Facts you can check", "Real facts hiding inside"), t("mango", "mango", "Ungraded, no streaks", "Play once or a hundred times")),
  "/you": trio(t("chilli", "carrot", "Pick an ability you want", "Pick a power to grow"), t("greens", "dal", "See the habits behind it", "See what feeds it"), t("chai", "mango", "Abilities, never a body", "It's about what you can do")),
  "/active": trio(t("chilli", "carrot", "One small mission", "One tiny mission"), t("thali", "dal", "Do it in your real day", "Do it in real life"), t("chai", "mango", "Come back when you like", "Come back whenever")),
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
  const it = n ? (fillData(n) ? { Scene: FillScene, props: { n }, src: [["The day's need: US figure for women 19 to 50, from this page. Other ages and men are under \u201cHow much\u201d below.", null], USDA, ...fillData(n).foods.map((f) => [`${f.food}: ${f.g} g, ${f.pct}%`, `https://fdc.nal.usda.gov/food-details/${f.fdc}/nutrients`])] } : null) : INTROS[id];
  const [open, setOpen] = useState(() => first(key));
  const [run, setRun] = useState(0);
  const [ref, seen] = useSeen();
  const [hold, setHold] = useState(false);   // true after 1.6 s of playing, until the reader scrolls (scroll-to-continue)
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
  // scroll-to-continue: it plays on its own for 1.6 s, then waits; any scroll lets it run on
  useEffect(() => {
    if (!open) return undefined;
    setHold(false);
    const t = setTimeout(() => setHold(true), 1600);
    const k = () => { clearTimeout(t); setHold(false); };
    window.addEventListener("scroll", k, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener("scroll", k); };
  }, [open, run]);
  if (!it) return null;
  const { Scene, props, src, tall } = it;
  return (
    <section className="al-strip" ref={ref} aria-label="Intro" data-group="intro">
      {open && <div className={"al-strip-stage" + (tall ? " is-tall" : "")}><Scene key={run} {...props} on={seen && !hold} run={run} /></div>}
      <div className="al-strip-bar">
        <button type="button" onClick={() => { setOpen(true); setRun((x) => x + 1); }}><Icon name="play" size={16} /> <W real="Replay the intro" cozy="Play it again" /></button>
        {open && <button type="button" onClick={() => { setOpen(false); done(); }}><W real="Hide" cozy="Tuck it away" /></button>}
        {open && hold && <span className="al-hold" aria-live="polite"><W real="Scroll to keep going" cozy="Scroll on, it's waiting" /></span>}
        {open && src && (
          <details className="al-strip-src"><summary>Where this comes from</summary>
            <ul>{src.map(([x, u]) => <li key={x}>{u ? <a href={u} {...(u.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{x}</a> : x}</li>)}</ul>
          </details>
        )}
      </div>
    </section>
  );
}

/** Rendered by TopBar: the intro for this exact route, if it has one (nutrient pages place their own). */
export function RouteIntro() {
  const { pathname } = useLocation();
  const p = pathname.replace(/\/$/, "") || "/";
  const id = p.startsWith("/for/") ? "/for" : p;
  return INTROS[id] ? <TabIntro key={id} id={id} /> : null;
}
