// Christmas layer (22 Dec 2026): a light snowfall and a "Cook for a party" card. It is OFF with the calm setting, with
// reduced motion (no snow, the card stays), when dismissed, and for good after 1 January 2027. aria-hidden decoration only.
import { useState } from "react";
import { useFree } from "../ui/turns.js";   // a corner card: it waits for a free moment, never holds the turn (src/ui/turns.js)
import "./christmas.css";

const ENDS = new Date(2027, 0, 1);            // removes itself from 1 January 2027, local time
const KEY = "relish.xmas.hide";
const PARTY = [                                // existing global recipes that suit sharing (src/atlas/data/recipes-global.json)
  "Mujaddara (lentils and rice with crisp onions) and cucumber yogurt",
  "Salade niçoise with tuna, anchovy and egg",
  "Bibimbap bowls with egg, tofu, namul and kimchi",
  "Jollof rice with black-eyed peas and vegetables",
  "Gado-gado with tempeh and peanut sauce",
  "Spinach and ricotta lasagne",
  "Gigantes plaki (baked giant beans) with feta",
  "Chicken and chickpea tagine with apricots and couscous",
];
const FLAKES = Array.from({ length: 18 }, (_, i) => ({ left: (i * 37) % 100, delay: (i * 1.3) % 9, dur: 9 + (i % 5) * 1.7, size: 4 + (i % 4) * 2 }));

function read(k) { try { return localStorage.getItem(k); } catch { return null; } }
function write(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }

export default function Christmas() {
  const [hidden, setHidden] = useState(() => read(KEY) === "1");
  const over = new Date() >= ENDS;
  const free = useFree();
  if (over || hidden) return null;
  const calm = Number(document.documentElement.dataset.calm || read("relish.calm") || 0) >= 1;
  const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const snow = !calm && !still;
  return (
    <>
      {snow && (
        <div className="xmas-snow" aria-hidden="true">
          {FLAKES.map((f, i) => (
            <span key={i} style={{ left: f.left + "%", width: f.size, height: f.size, animationDelay: -f.delay + "s", animationDuration: f.dur + "s" }} />
          ))}
        </div>
      )}
      {free && <aside className="xmas-card" aria-labelledby="xmas-t">
        <h2 id="xmas-t">Cook for a party</h2>
        <p className="xmas-sub">Eight dishes that feed a table. Recipe pages open here as the bank grows.</p>
        <ul>{PARTY.map((n) => <li key={n}>{n}</li>)}</ul>
        <button type="button" className="xmas-x" onClick={() => { write(KEY, "1"); setHidden(true); }}>Hide for now</button>
      </aside>}
    </>
  );
}
