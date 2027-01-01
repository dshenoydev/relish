// /plate/build — "Build your plate" (docs/plate-builder.md). Two modes:
//   One plate: type or say foods ("1 cup rice, 2 tbsp black beans"), drag them onto the plate, adjust cups/spoons/
//     pieces, and watch an estimate for this one plate, each food with its source record. Save and share it as a link,
//     a card image, a recipe and a shopping list.
//   Plan 4 weeks (Rotation.jsx, lazy): days of breakfast/lunch/dinner plates in prep batches, and the 4-week insights.
// Health rules (CLAUDE.md): energy is per plate, never summed into a day; no targets, "left today", streaks or food
// log; saved plates are recipes; energy can be hidden.
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../../ui/TopBar.jsx";
import { PageHead, Fold } from "../../ui/Fold.jsx";
import SiteFooter from "../../ui/SiteFooter.jsx";
import Icon from "../../ui/Icon.jsx";
import { W, useWorld } from "../../ui/world.jsx";
import { zoneFill, sideFill, totals, shoppingList, recipe, encodePlate, decodePlate, loadStore, saveStore, uid } from "./lib.js";
import { Workbench, photoFor } from "./Workbench.jsx";
import PortionBar from "./PortionBar.jsx";
import { Nutrition, Recipe, Shopping, Saved, How } from "./Folds.jsx";
import { drawCard } from "./card.js";
import RollingPlate from "../meals/RollingPlate.jsx";
import ShowMe from "../meals/ShowMe.jsx";
import { loadPrefs } from "../meals/store.js";
import { barred, unchecked } from "../meals/rules.js";
import { food as foodOf, onRegister, registryVersion, zoneOf } from "./lib.js";
import Servings from "./Servings.jsx";
import TabIntro from "../../alive/TabIntro.jsx";
import "./build.css";
import "./duo.css";
import { usePlateHistory } from "./history.js";
import PlateTools from "./PlateTools.jsx";
import { useSpotlight, usePhone, Dock } from "./Spotlight.jsx";
import "./spot.css";

const Rotation = lazy(() => import("./Rotation.jsx"));
const ChooseForMe = lazy(() => import("../meals/ChooseForMe.jsx"));

const ENERGY_KEY = "relish-plate-energy";
const MODE_KEY = "relish-plate-mode";
const fmt = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: 0 }) : "—");
export const emptyPlate = () => ({ id: uid(), name: "", serves: 1, items: [] });

export function useShowEnergy() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem(ENERGY_KEY) !== "off"; } catch { return true; } });
  const set = (v) => { setOn(v); try { localStorage.setItem(ENERGY_KEY, v ? "on" : "off"); } catch { /* blocked */ } };
  return [on, set];
}

export default function BuildPage() {
  const [mode, setModeState] = useState(() => { try { return localStorage.getItem(MODE_KEY) === "plan" ? "plan" : "one"; } catch { return "one"; } });
  const setMode = (m) => { setModeState(m); try { localStorage.setItem(MODE_KEY, m); } catch { /* blocked */ } };
  const [showEnergy, setShowEnergy] = useShowEnergy();
  const phone = usePhone();   // on a phone the one-plate page carries the footer inside its "More" window
  // a shared plate link always opens the single plate
  useEffect(() => { if (/[#&]s=/.test(location.hash)) setModeState("one"); }, []);

  return (
    <div className="rl-page bp-page">
      <TopBar here="/plate" />
      <PageHead icon="bowl" kicker={{ real: "Plate", cozy: "Plate" }} title={{ real: "Build your plate", cozy: "Build your plate!" }}
        lede={{ real: "Type or say what's on it, in cups and spoons. Every number comes from a public food table.", cozy: "Tell me what you're eating, drag it on, and watch it add up. Real lab numbers." }} />
      <main className="rl-wrap bp-main">
        <div className="rl-tabs bp-mode" role="tablist" aria-label="Mode" data-group="mode">
          <button type="button" role="tab" aria-selected={mode === "one"} onClick={() => setMode("one")}><W real="One plate" cozy="One plate" /></button>
          <button type="button" role="tab" aria-selected={mode === "plan"} onClick={() => setMode("plan")}><W real="Plan 4 weeks" cozy="Plan my month" /></button>
        </div>
        {mode === "one" && <p className="bp-scan"><Link to="/plate/scan" className="rl-btn is-ghost">Scan your plate with a photo</Link></p>}
        {mode === "one" ? <OnePlate showEnergy={showEnergy} setShowEnergy={setShowEnergy} openPlan={() => setMode("plan")} /> : (
          <Suspense fallback={<p className="bp-note" aria-busy="true">Opening the planner…</p>}>
            <ChooseForMe onOpenMonth={() => { setMode("one"); setTimeout(() => window.dispatchEvent(new Event("relish-showme")), 350); }} />
            <h2 className="rt-h2 bp-own"><W real="Or design your own" cozy="Or plan it yourself" /></h2>
            <Rotation showEnergy={showEnergy} setShowEnergy={setShowEnergy} />
          </Suspense>
        )}
      </main>
      {!(mode === "one" && phone) && <SiteFooter />}
    </div>
  );
}

// how many parts of the plate have enough, for the plate's tile
function fullCount(items) {
  const a = zoneFill(items, 1), b = sideFill(items);
  return [...Object.values(a.enough), ...Object.values(b.enough)].filter(Boolean).length;
}

function OnePlate({ showEnergy, setShowEnergy, openPlan }) {
  const [world] = useWorld();
  const [store, setStore] = useState(loadStore);
  const [plate, setPlate] = useState(() => store.draft || emptyPlate());
  const [banner, setBanner] = useState("");
  const [shareMsg, setShareMsg] = useState("");
  const [editing, setEditing] = useState(null);   // a meal from "Show me" opened on the plate
  const saveRef = useRef(null);
  const [editMsg, setEditMsg] = useState("");
  const steps = usePlateHistory(plate, setPlate, emptyPlate);
  const { root, spot, go, show, phone } = useSpotlight();
  useEffect(() => { if (editing) show("plate"); }, [editing, show]);
  const [meal, setMeal] = useState(null);
  // world foods and recipe dishes load after the plate does: check again when they arrive
  const [foodsAt, setFoodsAt] = useState(registryVersion);
  useEffect(() => { setFoodsAt(registryVersion()); return onRegister(setFoodsAt); }, []);
  // a food the reader said to leave out (Show me answers) is flagged, never silently kept on the plate
  const leftOut = useMemo(() => { const o = loadPrefs().out; return plate.items.filter((it) => barred({ ing: [[it.k, 1]] }, o)).map((it) => foodOf(it.k)?.name || it.k); }, [plate.items, foodsAt]);

  // foods outside the checked list cannot be cleared: say so whenever the reader leaves an allergen out
  const notChecked = useMemo(() => (loadPrefs().out?.allergens?.length ? plate.items.filter((it) => unchecked(it.k)).map((it) => foodOf(it.k)?.name || it.k) : []), [plate.items, foodsAt]);

  // a shared plate in the URL hash (#s=…) opens as a new, unsaved plate
  useEffect(() => {
    const open = () => {
      const m = /[#&]s=([A-Za-z0-9_-]+)/.exec(location.hash);
      if (!m) return;
      const p = decodePlate(m[1]);
      if (p) {
        const { dishes = {}, ...rest } = p;
        setPlate({ ...rest, id: uid() });
        // dishes in the link carry their ingredients: rebuild them (from USDA/IFCT numbers) and point the items at them
        if (Object.keys(dishes).length) {
          import("./dish.js").then(async (m) => {
            const remap = {};
            for (const [k, code] of Object.entries(dishes)) { const rec = await m.decodeDish(code); if (rec && rec.k !== k) remap[k] = rec.k; }
            if (Object.keys(remap).length) setPlate((q) => ({ ...q, items: q.items.map((it) => (remap[it.k] ? { ...it, k: remap[it.k] } : it)) }));
          }).catch(() => {});
        }
        setBanner(p.name ? `Opened “${p.name}”, shared with you. Save it to keep a copy.` : "Opened a shared plate. Save it to keep a copy.");
      }
      window.history.replaceState(window.history.state, "", location.pathname + location.search);
    };
    open();
    window.addEventListener("hashchange", open);   // a shared link opened while already on this page
    return () => window.removeEventListener("hashchange", open);
  }, []);
  // keep the draft between visits
  useEffect(() => { setStore((s) => { const n = { ...s, draft: plate }; saveStore(n); return n; }); }, [plate]);

  const t = useMemo(() => totals(plate.items), [plate.items]);
  const savedHere = store.saved.find((s) => s.id === plate.id);
  const dirty = !savedHere || JSON.stringify(savedHere.items) !== JSON.stringify(plate.items) || savedHere.name !== plate.name || savedHere.serves !== plate.serves;
  const save = () => {
    const name = plate.name.trim() || `Plate ${store.saved.length + 1}`;
    const copy = { ...plate, name, at: Date.now() };
    setPlate(copy);
    setStore((s) => { const saved = [copy, ...s.saved.filter((x) => x.id !== copy.id)].slice(0, 40); const n = { ...s, saved, draft: copy }; saveStore(n); return n; });
    setBanner(`Saved “${name}”.`);
  };
  const shareUrl = () => `${location.origin}/plate/build#s=${encodePlate(plate)}`;
  const copyLink = async () => { try { await navigator.clipboard.writeText(shareUrl()); setShareMsg("Link copied."); } catch { setShareMsg(shareUrl()); } };
  const nativeShare = async () => { try { await navigator.share({ title: plate.name || "My Relish plate", text: "A plate I built on Relish", url: shareUrl() }); } catch { /* cancelled */ } };
  const saveImage = async () => {
    const blob = await drawCard({ plate, t, world, showEnergy, photoFor });
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (plate.name || "relish-plate").replace(/[^a-z0-9]+/gi, "-").toLowerCase() + ".png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setShareMsg("Card saved as an image.");
  };
  const clear = () => { setPlate(emptyPlate()); setBanner(""); };
  const openSaved = (p) => { setPlate(p); setBanner(`Opened “${p.name}”.`); show("plate"); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const deleteSaved = (id) => setStore((s) => { const n = { ...s, saved: s.saved.filter((x) => x.id !== id) }; saveStore(n); return n; });

  const shop = useMemo(() => shoppingList(plate.items, plate.serves), [plate.items, plate.serves]);
  const rec = useMemo(() => recipe(plate.items, plate.serves), [plate.items, plate.serves]);
  const has = plate.items.length > 0;
  const shopText = () => [plate.name || "Relish plate", `Shopping list for ${plate.serves}`, ...shop.flatMap((g) => [`\n${g.title}`, ...g.lines.map((l) => `- ${l.name}: ${l.label}`)])].join("\n");

  return (
    <div className="bp-shell" ref={root} data-spot={spot}>
    <div className="bp-spot-body">
      {banner && <p className="bp-banner" role="status">{banner} <button type="button" className="bp-link" onClick={() => setBanner("")}>OK</button></p>}
      {editing && (
        <p id="rp-edit" className="bp-banner" role="status">Editing {editing.date} ({editing.slot === "b" ? "breakfast" : editing.slot === "l" ? "lunch" : editing.slot === "d" ? "dinner" : editing.slot === "s" ? "snack" : "drink"}). Swap any food below; its numbers, recipe and shopping list follow.{" "}
          <button type="button" className="bp-link" onClick={() => setEditMsg(saveRef.current?.() || "")}>Save to my month</button>{" "}
          <button type="button" className="bp-link" onClick={() => { setEditing(null); setEditMsg(""); }}>Cancel</button>{editMsg && <> <b>{editMsg}</b></>}</p>)}
      <Workbench plate={plate} setPlate={setPlate} showEnergy={showEnergy} setShowEnergy={setShowEnergy}
        studio={<RollingPlate plate={plate} setPlate={setPlate} onMeal={setMeal} />} under={<PortionBar />}
        tools={<><button type="button" className="bp-mini-open" onClick={() => go("plate")} aria-label="Show your plate" /><PlateTools history={steps} count={plate.items.length} /></>}
        /* the allergen warnings sit right above where food is added */
        warn={<>
        {leftOut.length > 0 && <p className="bp-banner" role="status">You said to leave out: {[...new Set(leftOut)].join(", ")}. It is on this plate; remove it or keep it, your call.</p>}
        {notChecked.length > 0 && <p className="bp-banner" role="status">Not checked for allergens: {[...new Set(notChecked)].join(", ")}. Check the label or recipe.</p>}
        </>}>
        <div className="bp-actions" data-group="actions">
          <button type="button" className="rl-btn" onClick={save} disabled={!has || !dirty}>
            <Icon name="check" size={18} /> {savedHere && !dirty ? "Saved" : "Save plate"}
          </button>
          <details className="bp-share">
            <summary className="rl-btn is-ghost" aria-disabled={!has}><Icon name="share" size={18} /> Share</summary>
            <div className="bp-share-pop">
              <button type="button" onClick={copyLink} disabled={!has}>Copy link</button>
              {typeof navigator !== "undefined" && navigator.share && <button type="button" onClick={nativeShare} disabled={!has}>Share to…</button>}
              <button type="button" onClick={saveImage} disabled={!has}>Save card image</button>
              <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(shopText()); setShareMsg("Shopping list copied."); } catch { /* blocked */ } }} disabled={!has}>Copy shopping list</button>
              {shareMsg && <p className="bp-share-msg" role="status">{shareMsg}</p>}
            </div>
          </details>
          {has && <button type="button" className="rl-btn is-ghost" onClick={clear}>New plate</button>}
        </div>
      </Workbench>
      <div className="bp-spot-more">
      <button type="button" className="rl-btn is-ghost bp-plan-go" onClick={openPlan}>Plan 4 weeks</button>
      <ShowMe plate={plate} setPlate={setPlate} editing={editing} setEditing={setEditing} saveRef={saveRef} />

      <div className="bp-intro-replay"><TabIntro id="/plate/build" /></div>
      <div className="bp-folds">
        <Fold id="nutrition" icon="leaf" title={{ real: "Nutrition", cozy: "What's in it" }}
          preview={has ? { real: `${fmt(t.protein)} g protein, ${fmt(t.fiber, 1)} g fibre, ${fmt(t.iron, 1)} mg iron, and more, from ${plate.items.length} foods.`, cozy: `${fmt(t.protein)} g protein, ${fmt(t.fiber, 1)} g fibre and lots more!` } : null}>
          <Nutrition plate={plate} t={t} showEnergy={showEnergy} />
        </Fold>
        <Fold id="recipe" icon="bowl" title={{ real: "Recipe", cozy: "How to make it" }}
          preview={has ? { real: `${rec.ingredients.length} ingredients, ${rec.steps.length} steps, for ${plate.serves}.`, cozy: `${rec.steps.length} easy steps!` } : undefined}>
          <Recipe rec={rec} name={plate.name || "Relish plate"} serves={plate.serves} setServes={(serves) => setPlate((p) => ({ ...p, serves }))} />
        </Fold>
        <Fold id="shopping" icon="cart" title={{ real: "Shopping list", cozy: "Shopping list" }}
          preview={has ? { real: `${shop.reduce((a, g) => a + g.lines.length, 0)} things to buy, by shop, for ${plate.serves}.`, cozy: `${shop.reduce((a, g) => a + g.lines.length, 0)} things for the basket!` } : undefined}>
          <Shopping shop={shop} serves={plate.serves} title={`${plate.name || "Relish plate"}: shopping list for ${plate.serves}`} />
        </Fold>
        <Fold id="saved" icon="heart" title={{ real: "Saved plates", cozy: "My plates" }}
          preview={store.saved.length ? `${store.saved.length} saved on this device.` : undefined}>
          <Saved list={store.saved} onOpen={openSaved} onDelete={deleteSaved} />
        </Fold>
        <Fold id="servings" icon="bowl" title={{ real: "How much is a serving?", cozy: "What does one serving look like?" }}>
          <Servings onPlate={[...new Set(plate.items.map((it) => zoneOf(foodOf(it.k))))]} />
        </Fold>
        <Fold id="how" icon="info" title={{ real: "Where the numbers come from", cozy: "Where the numbers come from" }}>
          <How />
        </Fold>
      </div>
      {phone && <SiteFooter />}
      </div>
    </div>
    <Dock spot={spot} go={go} items={plate.items} totals={t} showEnergy={showEnergy} meal={meal} full={fullCount(plate.items)} />
    </div>
  );
}
