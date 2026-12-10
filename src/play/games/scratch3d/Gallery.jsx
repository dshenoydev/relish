// Every 3D station in every phase, in both worlds, for checking the models by eye. Not routed: mount it from a
// throwaway Vite entry (import it plus src/ui/ui.css) or temporarily from a dev route.
//   <Scratch3DGallery size={120} worlds={["real","cozy"]} tools={[...]} />
import { Station3D, Garden3D, PHASES } from "./Station3D.jsx";
import { KITCHEN, FARM, SAMPLE } from "./tools.js";

const PROGRESS = { idle: 0, working: 0.55, done: 1, burnt: 1, spoiled: 0.6 };
const CROPS = ["tomato", "lettuce", "carrot", "corn", "watermelon", "broccoli", "potato", "beans"];
const STAGES = [0, 0.15, 0.45, 0.75, 1];

const cell = { display: "flex", flexDirection: "column", alignItems: "center", gap: 2, font: "11px/1.2 system-ui, sans-serif", color: "var(--rl-muted, #666)" };
const row = { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", padding: "4px 0", borderBottom: "1px solid var(--rl-line, #ddd)" };
const name = { width: 92, font: "600 13px/1.2 system-ui, sans-serif", color: "var(--rl-ink, #222)" };

export function Scratch3DGallery({ size = 120, worlds = ["real", "cozy"], tools, phases = PHASES, garden = true }) {
  const list = tools || [...KITCHEN, ...FARM];
  return (
    <div className="s3d-gallery">
      {worlds.map((w) => (
        <section key={w} data-world={w} style={{ background: "var(--rl-paper, #fff)", padding: 12, marginBottom: 16 }}>
          <h2 style={{ font: "600 18px/1.2 system-ui, sans-serif", color: "var(--rl-ink)", margin: "0 0 8px" }}>{w === "real" ? "Grounded" : "Approachable"}</h2>
          {list.map((t) => {
            const s = SAMPLE[t] || {};
            return (
              <div key={t} style={row} data-row={t}>
                <div style={name}>{t}</div>
                {phases.map((ph) => (
                  <div key={ph} style={cell}>
                    <Station3D tool={t} contents={s.contents || []} heat={s.heat || (ph === "working" || ph === "burnt" ? "med" : null)}
                      phase={ph} progress={PROGRESS[ph]} stage={ph === "idle" ? 0.2 : ph === "working" ? 0.6 : 1} crop={s.crop} size={size} label={t} />
                    <span>{ph}</span>
                  </div>
                ))}
              </div>
            );
          })}
          {garden ? CROPS.map((c) => (
            <div key={c} style={row} data-row={"bed-" + c}>
              <div style={name}>bed: {c}</div>
              {STAGES.map((st, i) => (
                <div key={st} style={cell}>
                  <Garden3D crop={c} stage={st} watered={i % 2 === 1} compost={i >= 3} size={size} />
                  <span>{st}{i % 2 ? " wet" : ""}{i >= 3 ? " +c" : ""}</span>
                </div>
              ))}
            </div>
          )) : null}
        </section>
      ))}
    </div>
  );
}

export default Scratch3DGallery;
