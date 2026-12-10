// Chunky low-poly 3D stations for From Scratch (three.js, all procedural; see engine.js / kitchen.js / farm.js).
//
//   <Station3D tool="pot" contents={["🍚","💧"]} phase="idle|working|done|burnt|spoiled" heat={null|"low"|"med"|"high"}
//              progress={0..1} size={120} label="Pot" />
//   <Garden3D crop="tomato" stage={0..1} watered={bool} compost={bool} size={120} />
//
// Extra props (optional): stage / watered / compost / crop on any farm tool ("bed", "tree", "greenhouse", "beehive",
// "henhouse", "dairy", "boat", "mushroomlog", "sproutjar"); animate={true|false} to force or stop motion; className,
// style. Game ids alias onto models (warm -> proving bowl, hens -> henhouse, hive -> beehive; tools.js ALIAS).
//
// This file is light: three.js and the models load in their own chunk (dynamic import) on first mount. Until then,
// and wherever WebGL is missing, the emoji fallback shows. The whole thing is aria-hidden; the caller supplies the
// accessible name (as before, `label` is printed only under the emoji fallback). The world (Grounded/Approachable) is
// read from the nearest [data-world] and its --rl-* colour tokens.
import { useEffect, useRef, useState } from "react";
import { useWorld } from "../../../ui/world.jsx";
import { ICON, resolveTool, ALL } from "./tools.js";

let enginePromise = null;
const loadEngine = () => (enginePromise ||= import("./engine.js"));
const DPR_CAP = 2;
export const STATIONS = ALL;
export const PHASES = ["idle", "working", "done", "burnt", "spoiled"];
// start fetching the 3D chunk early (e.g. when the game screen opens)
export const preload3D = () => loadEngine().catch(() => null);

function nearestWorld(el, fallback) {
  const w = el?.closest?.("[data-world]")?.getAttribute("data-world");
  return w === "cozy" || w === "real" ? w : fallback;
}

export function Station3D({
  tool, contents = [], phase = "idle", heat = null, progress = 0, size = 120, label,
  stage, watered, compost, crop, animate, className = "", style,
}) {
  const wrap = useRef(null), canvas = useRef(null), handle = useRef(null);
  const [mode, setMode] = useState("pending");            // pending | 3d | fallback
  const [globalWorld] = useWorld();
  const [world, setLocalWorld] = useState(globalWorld);
  const dpr = typeof window !== "undefined" ? Math.min(DPR_CAP, window.devicePixelRatio || 1) : 1;
  const px = Math.max(16, Math.round(size * dpr));
  const cKey = (contents || []).join("");
  const props = { tool, contents, phase, heat, progress, stage, watered, compost, crop, animate, world };
  const latest = useRef(props);
  latest.current = props;

  // the nearest data-world wins (the page, a panel, or the UV lens)
  useEffect(() => { setLocalWorld(nearestWorld(wrap.current, globalWorld)); }, [globalWorld]);

  useEffect(() => {
    let dead = false;
    loadEngine().then((eng) => {
      if (dead || !canvas.current) return;
      if (!eng.isSupported()) { setMode("fallback"); return; }
      handle.current = eng.mount(canvas.current, { ...latest.current, world: nearestWorld(wrap.current, latest.current.world) });
      setMode(handle.current ? "3d" : "fallback");
    }).catch(() => { if (!dead) setMode("fallback"); });
    return () => { dead = true; handle.current?.dispose(); handle.current = null; };
  }, []);

  useEffect(() => { handle.current?.set(latest.current); },
    [tool, cKey, phase, heat, progress, stage, watered, compost, crop, animate, world, mode]);
  useEffect(() => { handle.current?.redraw(); }, [px]);

  const is3d = mode === "3d";
  const t = resolveTool(tool);
  return (
    <span ref={wrap} className={`s3d is-${phase} ${className}`.trim()} data-tool={tool} aria-hidden="true"
      style={{ display: "inline-block", position: "relative", width: size, height: size, verticalAlign: "middle", ...style }}>
      <canvas ref={canvas} width={px} height={px} aria-hidden="true"
        style={{ display: "block", width: size, height: size, visibility: is3d ? "visible" : "hidden", position: "absolute", inset: 0 }} />
      {!is3d ? (
        <span className={"s3d-fallback is-" + phase} data-tool={tool} aria-hidden="true"
          style={{ width: size, height: size, position: "absolute", inset: 0, display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: Math.round(size * 0.3), lineHeight: 1 }}>
          <span className="s3d-fallback-c">{contents.length ? contents.slice(0, 4).join("") : ICON[t] || "🍽️"}</span>
          {label ? <small style={{ fontSize: 12, marginTop: 4 }}>{label}</small> : null}
        </span>
      ) : null}
    </span>
  );
}

export function Garden3D({ crop, stage = 0, watered = false, compost = false, size = 120, phase = "idle", ...rest }) {
  return <Station3D tool="bed" crop={crop} stage={stage} watered={watered} compost={compost} size={size} phase={phase} {...rest} />;
}

export default Station3D;
