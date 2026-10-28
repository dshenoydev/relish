// A chibi voxel character built from CSS 3D cubes (six faces each). The same person now and later: only gear changes.
// No body shape options on purpose (no weight, no before/after). Reduced motion: no spin, no gear drop.
import { motion } from "framer-motion";
import { useReducedMotion } from "../story/motion";

export const SKINS = ["#3b2219", "#57351f", "#74462b", "#95603d", "#b47c52", "#cf9a6e", "#e3b68e", "#f2d2b3"];
export const HAIR_COLORS = [
  { id: "black", c: "#1b1612" }, { id: "dark brown", c: "#3a2516" }, { id: "brown", c: "#6b4226" },
  { id: "auburn", c: "#8a3b1f" }, { id: "grey", c: "#9a968e" }, { id: "indigo", c: "#3e4a6d" },
];
export const HAIR_STYLES = [
  { id: "short", label: "Short" }, { id: "curly", label: "Curly" }, { id: "bun", label: "Bun" },
  { id: "long", label: "Long" }, { id: "braid", label: "Braid" }, { id: "wrap", label: "Head wrap" }, { id: "buzz", label: "Buzz" },
];
export const OUTFITS = ["#c9452e", "#e3a33b", "#86a24c", "#3e4a6d", "#1f3d2e", "#dc7a2e", "#7b5ea7", "#fbf7ee", "#2a2a26"];

export const GEAR = {
  shoes: { label: "Running shoes", emoji: "👟" },
  chalk: { label: "Chalk bag", emoji: "🧗" },
  gloves: { label: "Boxing gloves", emoji: "🥊" },
  dumbbell: { label: "Dumbbell", emoji: "🏋️" },
  headband: { label: "Sweatband", emoji: "🎽" },
  mat: { label: "Yoga mat", emoji: "🧘" },
  goggles: { label: "Swim goggles", emoji: "🥽" },
  helmet: { label: "Bike helmet", emoji: "🚴" },
  ball: { label: "Ball", emoji: "⚽" },
  backpack: { label: "Day pack", emoji: "🎒" },
  apron: { label: "Chef's apron", emoji: "🧑‍🍳" },
  mask: { label: "Sleep mask", emoji: "😴" },
};

/** One box: x/y/z is the top-centre of the box, in px, y down. */
function Cube({ x = 0, y = 0, z = 0, w, h, d, c, className = "", front, top, rot }) {
  const style = { "--w": w, "--h": h, "--d": d, "--x": x, "--y": y, "--z": z, "--c": c };
  if (rot) style["--rot"] = rot;
  return (
    <div className={`yu-cube ${className}`} style={style}>
      <i className="yu-f fr">{front}</i>
      <i className="yu-f bk" />
      <i className="yu-f rt" />
      <i className="yu-f lt" />
      <i className="yu-f tp">{top}</i>
      <i className="yu-f bt" />
    </div>
  );
}

function Hair({ style, c }) {
  const cap = <Cube y={20} w={50} h={13} d={44} c={c} />;
  switch (style) {
    case "buzz": return <Cube y={22} w={48} h={5} d={42} c={c} />;
    case "curly": return (<>
      <Cube y={14} w={54} h={18} d={48} c={c} />
      <Cube x={-14} y={6} w={14} h={10} d={14} c={c} /><Cube x={10} y={4} w={16} h={12} d={16} c={c} />
      <Cube y={28} z={-20} w={54} h={24} d={10} c={c} />
    </>);
    case "bun": return (<>{cap}<Cube y={4} z={-6} w={18} h={16} d={18} c={c} /><Cube y={30} z={-20} w={50} h={14} d={6} c={c} /></>);
    case "long": return (<>{cap}<Cube y={26} z={-21} w={52} h={56} d={8} c={c} /><Cube x={-24} y={30} w={6} h={36} d={30} c={c} /><Cube x={24} y={30} w={6} h={36} d={30} c={c} /></>);
    case "braid": return (<>{cap}<Cube y={30} z={-20} w={50} h={20} d={6} c={c} />
      {[50, 62, 74, 86].map((yy, i) => <Cube key={yy} y={yy} z={-24} w={12 - i} h={12} d={10 - i} c={c} />)}</>);
    case "wrap": return (<>
      <Cube y={10} w={54} h={24} d={48} c={c} className="is-cloth" />
      <Cube y={4} z={6} w={20} h={10} d={20} c={c} className="is-cloth" />
      <Cube y={30} z={-22} w={40} h={26} d={6} c={c} className="is-cloth" />
    </>);
    default: return (<>{cap}<Cube y={30} z={-20} w={50} h={18} d={6} c={c} /></>);
  }
}

const HEADWEAR = ["helmet", "goggles", "headband", "mask"];

function GearPiece({ id, look, i, drop }) {
  const reduced = useReducedMotion();
  const anim = drop && !reduced;
  const inner = (() => {
    switch (id) {
      case "shoes": return (<>
        <Cube x={-10} y={142} z={3} w={17} h={9} d={22} c="#e3a33b" front={<b className="yu-swoosh" />} />
        <Cube x={10} y={142} z={3} w={17} h={9} d={22} c="#e3a33b" front={<b className="yu-swoosh" />} />
        <Cube x={-10} y={150} z={3} w={18} h={3} d={23} c="#fbf7ee" /><Cube x={10} y={150} z={3} w={18} h={3} d={23} c="#fbf7ee" />
      </>);
      case "chalk": return <Cube x={-24} y={100} z={-8} w={12} h={13} d={12} c="#f1ece0" top={<b className="yu-chalk" />} />;
      case "gloves": return (<><Cube x={-28} y={102} z={4} w={17} h={17} d={18} c="#c9452e" /><Cube x={28} y={102} z={4} w={17} h={17} d={18} c="#c9452e" /></>);
      case "dumbbell": return (<>
        <Cube x={28} y={112} w={4} h={4} d={30} c="#3a3a33" />
        <Cube x={28} y={106} z={-13} w={12} h={16} d={6} c="#2a2a26" /><Cube x={28} y={106} z={13} w={12} h={16} d={6} c="#2a2a26" />
      </>);
      case "headband": return <Cube y={36} w={50} h={7} d={44} c="#c9452e" />;
      case "mask": return <Cube y={30} w={49} h={8} d={43} c="#9b8cd6" front={<b className="yu-zz">z</b>} />;
      case "goggles": return <Cube y={38} w={49} h={6} d={43} c="#1f6f8b" front={<><b className="yu-lens" /><b className="yu-lens" /></>} />;
      case "helmet": return (<><Cube y={8} w={54} h={18} d={50} c="#86a24c" top={<b className="yu-vents" />} /><Cube y={22} z={22} w={40} h={4} d={10} c="#2a2a26" /></>);
      case "ball": return <Cube x={40} y={130} z={10} w={20} h={20} d={20} c="#fbf7ee" className="is-ball" />;
      case "backpack": return (<><Cube y={72} z={-18} w={34} h={36} d={12} c="#1f3d2e" /><Cube y={92} z={-25} w={24} h={12} d={4} c="#2f5240" /></>);
      case "mat": return <Cube y={66} z={-20} w={56} h={12} d={12} c="#7b5ea7" className="is-roll" />;
      case "apron": return (<>
        <Cube y={74} z={12} w={32} h={44} d={2} c="#fbf7ee" front={<b className="yu-pocket" />} />
        <Cube y={70} z={4} w={26} h={3} d={18} c="#e9c84d" />
      </>);
      default: return null;
    }
  })();
  if (!inner) return null;
  return (
    <motion.div className="yu-gear" initial={anim ? { y: -160, scale: 0 } : false} animate={{ y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 14, delay: anim ? 0.5 + i * 0.28 : 0 }}>
      {inner}
    </motion.div>
  );
}

/**
 * <Avatar look={{ skin, hair, hairColor, top, bottom }} gear={["shoes", ...]} size={1} drop label="Future you" />
 */
export default function Avatar({ look = {}, gear = [], size = 1, drop = false, label = "Your character", glow = "#e3a33b", still = false }) {
  const reduced = useReducedMotion();
  const skin = SKINS[look.skin ?? 3] || SKINS[3];
  const hairC = look.hair === "wrap" ? (OUTFITS[look.hairColor ?? 0] || OUTFITS[0]) : (HAIR_COLORS[look.hairColor ?? 0] || HAIR_COLORS[0]).c;
  const top = OUTFITS[look.top ?? 0] || OUTFITS[0];
  const bottom = OUTFITS[look.bottom ?? 3] || OUTFITS[3];
  const head = HEADWEAR.find((g) => gear.includes(g));
  const body = gear.filter((g) => !HEADWEAR.includes(g) || g === head);
  const hideHair = head === "helmet" && look.hair !== "long" && look.hair !== "braid";
  const spin = !reduced && !still;
  return (
    <figure className="yu-av" style={{ "--sz": size, "--glow": glow }} aria-label={`${label}${gear.length ? `, wearing: ${gear.map((g) => GEAR[g]?.label).filter(Boolean).join(", ")}` : ""}`} role="img">
      <div className="yu-av-stage" aria-hidden="true">
        <div className="yu-pedestal"><i className="yu-ped-top" /><i className="yu-ped-glow" /></div>
        <div className={`yu-rig${spin ? " is-spin" : ""}`}>
          <div className="yu-bob">
            {/* legs + plain shoes */}
            <Cube x={-10} y={110} w={15} h={34} d={15} c={bottom} />
            <Cube x={10} y={110} w={15} h={34} d={15} c={bottom} />
            {!gear.includes("shoes") && (<><Cube x={-10} y={143} z={2} w={16} h={9} d={19} c="#2a2a26" /><Cube x={10} y={143} z={2} w={16} h={9} d={19} c="#2a2a26" /></>)}
            {/* torso */}
            <Cube y={68} w={42} h={44} d={24} c={top} front={<b className="yu-collar" style={{ background: skin }} />} />
            {/* arms: sleeve + hand */}
            <Cube x={-28} y={70} w={12} h={24} d={13} c={top} /><Cube x={28} y={70} w={12} h={24} d={13} c={top} />
            {!gear.includes("gloves") && (<><Cube x={-28} y={94} w={11} h={16} d={12} c={skin} /><Cube x={28} y={94} w={11} h={16} d={12} c={skin} /></>)}
            {/* head */}
            <Cube y={24} w={46} h={44} d={40} c={skin} front={<><b className="yu-eye" /><b className="yu-eye" /><b className="yu-blush" /><b className="yu-blush" /><b className="yu-smile" /></>} />
            {!hideHair && <Hair style={look.hair || "short"} c={hairC} />}
            {body.map((g, i) => <GearPiece key={g} id={g} look={look} i={i} drop={drop} />)}
          </div>
        </div>
      </div>
      {label && <figcaption className="yu-av-label">{label}</figcaption>}
    </figure>
  );
}
