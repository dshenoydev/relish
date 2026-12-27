// Drawn kitchen objects for the picture steps (src/articles/pics). One style: flat, soft-shaded, no outlines, unbranded.
// Every object is drawn with its foot at (0, 0) and grows upward, about 60 wide and up to 95 tall, so a frame can stand
// any of them on the counter with translate + scale. Labels on packets are plain words ("Milk"), never a brand.
// Data picks an object by name: { o: "carton", label: "Milk" }. Add an object here, then use it from any article.

export const LIQ = { milk: "#FFFFFF", buttermilk: "#FFF9E3", lemon: "#F1DF6B", vinegar: "#F0E4B8", curd: "#FFFDF2", water: "#BFE3F2", dahi: "#FFFFFF", oil: "#E9B93A", dal: "#E3B23C", tomato: "#D9482F" };
export const POW = { flour: "#FBF6EA", cornstarch: "#FFFFFF", besan: "#E9C25A", amchur: "#C9A871", hing: "#E2C65A", ginger: "#D9BC85", lemon: "#F1DF6B", vinegar: "#F0E4B8", water: "#BFE3F2", salt: "#FFFFFF", sugar: "#FFFFFF", tamarind: "#6B3F26", dahi: "#FFFFFF" };
import { OBJECTS2 } from "./objects2.jsx";
import { OBJECTS3 } from "./objects3.jsx";

const STEEL = "#C9CED3", STEEL_D = "#AEB5BC", INK = "#2C2A26";

const Sh = ({ rx = 30 }) => <ellipse cx="0" cy="1.5" rx={rx} ry="4.5" fill="#5B4630" opacity=".17" />;

/** A packet label: one or two lines ("Corn|starch"), sized to fit `w`. */
function Label({ text = "", y = 0, w = 40, max = 12, fill = INK }) {
  const lines = String(text).split("|");
  const longest = Math.max(...lines.map((l) => l.length), 1);
  const fs = Math.min(max, w / (longest * 0.6));
  const top = y - ((lines.length - 1) * fs * 1.05) / 2;
  return lines.map((l, i) => (
    <text key={i} x="0" y={top + i * fs * 1.05} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight="800" fill={fill} style={{ letterSpacing: ".02em" }}>{l}</text>
  ));
}

function Carton({ label = "Milk", band = "#3E7CB1" }) {
  return (
    <g>
      <Sh rx={30} />
      <path d="M-25 -66 L25 -66 L25 0 L-25 0Z" fill="#FFFDF7" />
      <path d="M-25 -66 L-15 -84 L15 -84 L25 -66Z" fill="#ECE5D6" />
      <rect x="-15" y="-92" width="30" height="9" rx="1.5" fill="#DCD3C0" />
      <rect x="-25" y="-50" width="50" height="30" fill={band} />
      <path d="M13 -66 L25 -66 L25 0 L13 0Z" fill="#000" opacity=".07" />
      <Label text={label} y={-35} w={46} max={13} fill="#fff" />
    </g>
  );
}

function Lemon({ cut = false }) {
  return (
    <g>
      <Sh rx={cut ? 34 : 26} />
      <g transform={cut ? "translate(-12 0)" : undefined}>
        <path d="M-27 -19 C-27 -35 -13 -40 1 -40 C15 -40 24 -33 27 -25 L33 -20 L27 -15 C23 -5 13 0 0 0 C-14 0 -27 -5 -27 -19Z" fill="#F4CF3A" />
        <path d="M-19 -25 C-13 -33 -3 -35 6 -34" stroke="#FBEB96" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="-26.5" cy="-20" r="2.4" fill="#B9A12B" />
      </g>
      {cut && (
        <g transform="translate(24 -1)">
          <ellipse cx="0" cy="-15" rx="16" ry="15" fill="#F4CF3A" />
          <ellipse cx="0" cy="-15" rx="13" ry="12" fill="#FBF3B4" />
          {[0, 45, 90, 135].map((a) => <line key={a} x1="-11" x2="11" y1="-15" y2="-15" transform={`rotate(${a} 0 -15)`} stroke="#F4CF3A" strokeWidth="1.6" />)}
          <circle cx="0" cy="-15" r="2" fill="#F4CF3A" />
        </g>
      )}
    </g>
  );
}

function Bottle({ label = "Vinegar", liquid = "#F0E4B8", cap = "#C8553D" }) {
  return (
    <g>
      <Sh rx={24} />
      <path d="M-19 0 L-19 -52 C-19 -63 -8 -64 -8 -74 L-8 -84 L8 -84 L8 -74 C8 -64 19 -63 19 -52 L19 0Z" fill={liquid} />
      <path d="M-19 0 L-19 -52 C-19 -63 -8 -64 -8 -74 L-8 -84 L8 -84 L8 -74 C8 -64 19 -63 19 -52 L19 0Z" fill="#DDEBE8" opacity=".45" />
      <path d="M-13 -6 L-13 -50" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <rect x="-9" y="-93" width="18" height="10" rx="2.5" fill={cap} />
      <rect x="-19" y="-44" width="38" height="26" fill="#FFFDF7" />
      <Label text={label} y={-31} w={35} max={11} />
    </g>
  );
}

function Tub({ label = "Dahi", empty = false, band = "#5C9BD1" }) {
  return (
    <g>
      <Sh rx={28} />
      <path d="M-29 -46 L29 -46 L23 0 L-23 0Z" fill="#FFFDF7" />
      <path d="M-27.7 -36 L27.7 -36 L24.6 -12 L-24.6 -12Z" fill={band} />
      <path d="M14 -46 L29 -46 L23 0 L11 0Z" fill="#000" opacity=".06" />
      <ellipse cx="0" cy="-46" rx="29" ry="8" fill="#E7DFCE" />
      <ellipse cx="0" cy="-45.5" rx="25.5" ry="6" fill={empty ? "#B9AF9C" : "#FFFFFF"} />
      {empty ? <path d="M-14 -44 C-6 -41 8 -41 16 -45" stroke="#FFFDF7" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8" />
        : <path d="M-12 -46 C-6 -49 4 -43 12 -46" stroke="#E9E4D6" strokeWidth="1.6" fill="none" strokeLinecap="round" />}
      <Label text={label} y={-24} w={44} max={13} fill="#fff" />
    </g>
  );
}

/** A glass measuring cup. `level` 1 = up to the marked line; `from` (0..level) is where the liquid starts when it plays. */
function Cup({ level = 1, from, liquid = "milk", mark = "1 cup", flecks = false, thick = false, markRight = false }) {
  const h = 62 * Math.max(0, Math.min(1.1, level));
  const start = from === undefined || !level ? 1 : Math.max(0.001, from / level);
  return (
    <g>
      <Sh rx={34} />
      <path d="M-27 -82 L-26 -4 Q-26 0 -22 0 L22 0 Q26 0 26 -4 L27 -82Z" fill="#EAF3F4" opacity=".75" />
      {h > 0 && (
        <g className="pic-liq" style={{ "--from": start }}>
          <path d={`M-25.6 ${-3 - h} L25.6 ${-3 - h} L25.4 -5 Q25 -2 22 -2 L-22 -2 Q-25 -2 -25.4 -5Z`} fill={LIQ[liquid] || liquid} />
          <path d={`M-25.6 ${-3 - h} L25.6 ${-3 - h}`} stroke="#000" strokeWidth="1.2" opacity=".12" />
          {(flecks || thick) && <g className="pic-late">{[[-14, .25], [6, .4], [-4, .62], [14, .78], [-16, .7], [10, .15]].map(([x, f], i) => (
            <ellipse key={i} cx={x} cy={-3 - h * f} rx="5.5" ry="3" fill="#EFE8CF" />
          ))}</g>}
        </g>
      )}
      <path d="M-27 -82 L-26 -4 Q-26 0 -22 0 L22 0 Q26 0 26 -4 L27 -82" fill="none" stroke="#7E9BA8" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M27 -64 C45 -64 45 -24 26.5 -24" fill="none" stroke="#7E9BA8" strokeWidth="5" strokeLinecap="round" />
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="-25" x2="-15" y1={-3 - 62 * f} y2={-3 - 62 * f} stroke="#7E9BA8" strokeWidth="1.5" />)}
      {mark && <>
        <line x1="-25" x2="25" y1="-65" y2="-65" stroke="#B4442C" strokeWidth="2" strokeDasharray="4 3" />
        <text x={markRight ? 33 : -31} y={markRight ? -76 : -65} textAnchor={markRight ? "start" : "end"} dominantBaseline="central" fontSize="11" fontWeight="800" fill="#B4442C">{mark}</text>
      </>}
    </g>
  );
}

/** A measuring spoon from above, lying on the counter, centred on (0, 0). size: tbsp | tsp | half (a ½ tsp spoon). */
export function Spoon({ size = "tbsp", fill = "flour", label }) {
  const r = size === "tbsp" ? 14 : size === "tsp" ? 10 : 7.5;
  const words = label || (size === "tbsp" ? "1 Tbsp" : size === "tsp" ? "1 tsp" : "½ tsp");
  return (
    <g>
      <ellipse cx="2" cy={r + 5} rx="44" ry="3.5" fill="#5B4630" opacity=".13" />
      <rect x="-14" y="-7.5" width="60" height="15" rx="7.5" fill={STEEL} />
      <circle cx="-24" cy="0" r={r + 3} fill={STEEL_D} />
      <circle cx="-24" cy="0" r={r} fill={POW[fill] || fill} />
      <path d={`M${-24 - r * 0.55} ${-r * 0.35} A ${r * 0.7} ${r * 0.7} 0 0 1 ${-24 + r * 0.2} ${-r * 0.7}`} stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".7" />
      <text x="17" y="0.5" textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="800" fill="#30363B">{words}</text>
    </g>
  );
}

/** A measuring spoon from the side, tipping. The lip of the bowl is at (0, 0); the handle runs up and to the left. */
export function SpoonSide({ fill = "lemon", size = "tbsp" }) {
  const k = size === "tbsp" ? 1 : 0.72;
  return (
    <g transform={`rotate(28) scale(${k})`}>
      <rect x="-78" y="-5" width="52" height="6" rx="3" fill={STEEL} />
      <path d="M-30 -5 L0 -5 C0 9 -30 9 -30 -5Z" fill={STEEL_D} />
      <path d="M-27.5 -5 L-2.5 -5 C-3 -1 -27 -1 -27.5 -5Z" fill={POW[fill] || LIQ[fill] || fill} />
    </g>
  );
}

function Tin({ label = "Corn|starch", color = "#F2C14E", lid = "#3E7CB1" }) {
  return (
    <g>
      <Sh rx={28} />
      <rect x="-24" y="-66" width="48" height="66" rx="4" fill={color} />
      <rect x="12" y="-66" width="12" height="66" rx="4" fill="#000" opacity=".07" />
      <rect x="-26" y="-75" width="52" height="11" rx="3.5" fill={lid} />
      <rect x="-24" y="-50" width="48" height="32" fill="#FFFDF7" />
      <Label text={label} y={-34} w={44} max={12} />
    </g>
  );
}

function Bag({ label = "Flour", color = "#EDE0C6" }) {
  return (
    <g>
      <Sh rx={30} />
      <path d="M-27 0 L-25 -66 L25 -66 L27 0Z" fill={color} />
      <path d="M12 -66 L25 -66 L27 0 L15 0Z" fill="#000" opacity=".06" />
      <path d="M-25 -66 L-21 -80 L21 -80 L25 -66Z" fill="#D9C8A4" />
      <path d="M-23.5 -72 L23.5 -72" stroke="#C4B08A" strokeWidth="1.5" />
      <rect x="-20" y="-52" width="40" height="30" rx="2.5" fill="#FFFDF7" />
      <Label text={label} y={-37} w={36} max={13} />
    </g>
  );
}

function Jar({ label = "Hing", color = "#E2C65A", lid = "#C8553D" }) {
  return (
    <g>
      <Sh rx={22} />
      <rect x="-18" y="-50" width="36" height="50" rx="6" fill={color} />
      <rect x="-18" y="-50" width="36" height="50" rx="6" fill="#fff" opacity=".18" />
      <rect x="9" y="-50" width="9" height="50" rx="5" fill="#000" opacity=".07" />
      <rect x="-16" y="-60" width="32" height="12" rx="3" fill={lid} />
      <rect x="-18" y="-38" width="36" height="24" fill="#FFFDF7" />
      <Label text={label} y={-26} w={33} max={11} />
    </g>
  );
}

function Can({ label = "Chana", color = "#C8553D" }) {
  return (
    <g>
      <Sh rx={26} />
      <rect x="-22" y="-56" width="44" height="56" rx="3" fill={color} />
      <rect x="11" y="-56" width="11" height="56" fill="#000" opacity=".08" />
      <rect x="-23" y="-60" width="46" height="7" rx="2.5" fill={STEEL} />
      <rect x="-23" y="-5" width="46" height="6" rx="2.5" fill={STEEL_D} />
      <rect x="-22" y="-44" width="44" height="28" fill="#FFFDF7" />
      <Label text={label} y={-30} w={40} max={11.5} />
    </g>
  );
}

/** A steel katori. fill: a powder or liquid colour key; heap: a mound (powders) or flat (liquids, dahi). big: a mixing bowl. */
function Bowl({ fill = "besan", heap = true, big = false }) {
  const c = POW[fill] || LIQ[fill] || fill;
  return (
    <g transform={big ? "scale(1.25)" : undefined}>
      <Sh rx={28} />
      <ellipse cx="0" cy="-26" rx="30" ry="8.5" fill={STEEL_D} />
      <ellipse cx="0" cy="-25" rx="26.5" ry="6.5" fill={c} />
      {heap && <path d="M-23 -26 C-15 -43 15 -43 23 -26 C12 -22 -12 -22 -23 -26Z" fill={c} />}
      {heap && <path d="M-12 -33 C-6 -38 4 -38 9 -35" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".45" />}
      <path d="M-30 -26 C-30 -8 -17 0 0 0 C17 0 30 -8 30 -26 C20 -18.5 -20 -18.5 -30 -26Z" fill={STEEL} />
      <path d="M-22 -14 C-17 -7 -8 -4 0 -4" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".6" />
    </g>
  );
}

function Tomato() {
  return (
    <g>
      <Sh rx={24} />
      <path d="M0 -44 C17 -47 27 -36 27 -22 C27 -8 15 0 0 0 C-15 0 -27 -8 -27 -22 C-27 -36 -17 -47 0 -44Z" fill="#D9482F" />
      <path d="M-18 -28 C-15 -36 -9 -39 -3 -39" stroke="#F08A6E" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M0 -43 L-10 -47 L-4 -41 L-11 -36 L-1 -39 L4 -33 L4 -40 L12 -39 L6 -44 L10 -50Z" fill="#4E8B3A" />
    </g>
  );
}

function Onion() {
  return (
    <g>
      <Sh rx={24} />
      <path d="M0 -52 C4 -44 26 -40 26 -20 C26 -7 14 0 0 0 C-14 0 -26 -7 -26 -20 C-26 -40 -4 -44 0 -52Z" fill="#A24A7A" />
      <path d="M0 -50 C-2 -40 -14 -32 -14 -18 C-14 -9 -8 -3 -2 -1" stroke="#C57BA2" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M1 -50 C3 -40 13 -32 13 -18 C13 -10 9 -4 4 -1" stroke="#873A64" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M-5 0 L-3 4 M0 0 L0 5 M5 0 L3 4" stroke="#B99B6B" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function Garlic() {
  return (
    <g>
      <Sh rx={22} />
      <path d="M0 -48 C2 -38 23 -34 23 -17 C23 -6 13 0 0 0 C-13 0 -23 -6 -23 -17 C-23 -34 -2 -38 0 -48Z" fill="#F6F0E2" />
      <path d="M0 -46 L2 -56 L-3 -56Z" fill="#D8CDB4" />
      <path d="M-8 -34 C-13 -24 -12 -10 -6 -2 M6 -34 C12 -24 11 -10 5 -2 M0 -38 L0 -1" stroke="#D5C9AE" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Ginger() {
  return (
    <g>
      <Sh rx={30} />
      <ellipse cx="-4" cy="-14" rx="22" ry="12" fill="#D6B37A" />
      <ellipse cx="17" cy="-22" rx="12" ry="9" fill="#D6B37A" transform="rotate(-25 17 -22)" />
      <ellipse cx="-22" cy="-24" rx="10" ry="8" fill="#D6B37A" transform="rotate(30 -22 -24)" />
      <ellipse cx="2" cy="-30" rx="9" ry="8" fill="#D6B37A" />
      <path d="M-16 -12 C-10 -9 0 -9 8 -12 M12 -24 C16 -22 20 -22 23 -25" stroke="#B8935A" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <ellipse cx="2" cy="-35" rx="5" ry="2.5" fill="#EBD9A6" />
    </g>
  );
}

function Tamarind() {
  return (
    <g>
      <Sh rx={30} />
      <path d="M-30 -8 C-24 -30 -8 -34 4 -28 C14 -23 24 -26 30 -34 C32 -20 22 -8 8 -9 C-4 -10 -12 -2 -30 -8Z" fill="#7A4A2B" />
      <path d="M-22 -14 C-16 -26 -6 -27 2 -22 C10 -17 20 -19 26 -25" stroke="#9A6A45" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M-13 -23 L-11 -9 M2 -27 L3 -12 M16 -22 L15 -11" stroke="#5C341B" strokeWidth="1.4" strokeLinecap="round" opacity=".7" />
    </g>
  );
}

function Eggs() {
  return (
    <g>
      <Sh rx={30} />
      <ellipse cx="-13" cy="-19" rx="15" ry="19" fill="#F3E3CC" />
      <ellipse cx="15" cy="-17" rx="14" ry="17" fill="#EAD3B4" />
      <path d="M-20 -26 C-18 -32 -14 -34 -10 -34" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
    </g>
  );
}

/** A cooking pot on a burner. fill: what is in it. flame: "on" | "off" | undefined (no burner drawn). */
function Pot({ fill = "dal", flame }) {
  const up = flame ? -16 : 0;
  return (
    <g>
      <Sh rx={42} />
      {flame && <>
        <rect x="-34" y="-5" width="68" height="5" rx="2" fill="#4A4744" />
        <path d="M-26 -5 L-26 -13 M0 -5 L0 -13 M26 -5 L26 -13" stroke="#4A4744" strokeWidth="3" strokeLinecap="round" />
        {flame === "on" && <g className="pic-flame">{[-14, 0, 14].map((x) => (
          <g key={x}><path d={`M${x} -5 C${x - 7} -11 ${x - 2} -15 ${x} -20 C${x + 2} -15 ${x + 7} -11 ${x} -5Z`} fill="#F08A2E" /><path d={`M${x} -5 C${x - 3} -9 ${x - 1} -11 ${x} -14 C${x + 1} -11 ${x + 3} -9 ${x} -5Z`} fill="#FBD65A" /></g>
        ))}</g>}
      </>}
      <g transform={`translate(0 ${up})`}>
        <rect x="-46" y="-36" width="12" height="6" rx="3" fill="#6B7178" />
        <rect x="34" y="-36" width="12" height="6" rx="3" fill="#6B7178" />
        <path d="M-36 -42 L36 -42 L32 -4 Q31 0 26 0 L-26 0 Q-31 0 -32 -4Z" fill="#8E969E" />
        <path d="M20 -42 L36 -42 L32 -4 Q31 0 26 0 L17 0Z" fill="#000" opacity=".1" />
        <ellipse cx="0" cy="-42" rx="36" ry="8" fill="#A9B0B7" />
        <ellipse cx="0" cy="-41" rx="32" ry="6" fill={LIQ[fill] || POW[fill] || fill} />
        <path d="M-18 -42 C-10 -45 2 -39 14 -42" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".5" />
      </g>
    </g>
  );
}

/** A small tadka pan with oil, on a burner. */
function Pan({ fill = "oil", flame = "on" }) {
  return (
    <g>
      <Sh rx={40} />
      <rect x="-30" y="-5" width="60" height="5" rx="2" fill="#4A4744" />
      <path d="M-22 -5 L-22 -13 M0 -5 L0 -13 M22 -5 L22 -13" stroke="#4A4744" strokeWidth="3" strokeLinecap="round" />
      {flame === "on" && <g className="pic-flame">{[-12, 0, 12].map((x) => (
        <g key={x}><path d={`M${x} -5 C${x - 7} -11 ${x - 2} -15 ${x} -20 C${x + 2} -15 ${x + 7} -11 ${x} -5Z`} fill="#F08A2E" /><path d={`M${x} -5 C${x - 3} -9 ${x - 1} -11 ${x} -14 C${x + 1} -11 ${x + 3} -9 ${x} -5Z`} fill="#FBD65A" /></g>
      ))}</g>}
      <rect x="26" y="-31" width="40" height="6" rx="3" fill="#3B3936" />
      <path d="M-30 -34 L30 -34 L25 -19 Q24 -16 20 -16 L-20 -16 Q-24 -16 -25 -19Z" fill="#55524E" />
      <ellipse cx="0" cy="-34" rx="30" ry="6" fill="#6C6964" />
      <ellipse cx="0" cy="-33.5" rx="26" ry="4.4" fill={LIQ[fill] || fill} />
    </g>
  );
}

function Keys() {
  return (
    <g>
      <Sh rx={26} />
      <circle cx="-6" cy="-44" r="11" fill="none" stroke={STEEL_D} strokeWidth="3.5" />
      <g transform="rotate(18 -6 -34)"><circle cx="-6" cy="-24" r="8" fill="#D9A93A" /><circle cx="-6" cy="-25" r="2.6" fill="#F7E9D2" /><path d="M-9 -17 L-3 -17 L-3 4 L-6 7 L-9 4 L-9 0 L-13 -2 L-9 -4 L-9 -8 L-12 -10 L-9 -12Z" fill="#D9A93A" /></g>
      <g transform="rotate(-24 -6 -34)"><circle cx="-6" cy="-24" r="8" fill={STEEL} /><circle cx="-6" cy="-25" r="2.6" fill="#F7E9D2" /><path d="M-9 -17 L-3 -17 L-3 2 L-6 5 L-9 2 L-9 -3 L-13 -5 L-9 -7Z" fill={STEEL} /></g>
    </g>
  );
}

/** An index card taped up. lines: up to four short lines of words. */
function Card({ title = "Swaps", lines = ["", "", ""] }) {
  return (
    <g>
      <rect x="-30" y="-64" width="60" height="64" rx="3" fill="#FFFDF7" />
      <rect x="-30" y="-64" width="60" height="64" rx="3" fill="none" stroke="#DDD2BB" strokeWidth="1.2" />
      <text x="0" y="-52" textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="800" fill="#B4442C">{title}</text>
      {lines.slice(0, 4).map((l, i) => l
        ? <text key={i} x="-25" y={-38 + i * 11} dominantBaseline="central" fontSize="7.5" fontWeight="700" fill={INK}>{l}</text>
        : <line key={i} x1="-23" x2="23" y1={-38 + i * 11} y2={-38 + i * 11} stroke="#9FB7C9" strokeWidth="2" strokeLinecap="round" />)}
      <rect x="-12" y="-70" width="24" height="10" rx="1.5" fill="#F2D98C" opacity=".9" transform="rotate(-4 0 -65)" />
    </g>
  );
}

function Glass({ fill = "water", level = 0.8 }) {
  return (
    <g>
      <Sh rx={20} />
      <path d={`M-15.5 ${-4 - 50 * level} L15.5 ${-4 - 50 * level} L14 -3 L-14 -3Z`} fill={LIQ[fill] || fill} />
      <path d="M-17 -60 L-14 -3 Q-14 0 -11 0 L11 0 Q14 0 14 -3 L17 -60" fill="#EAF3F4" fillOpacity=".4" stroke="#7E9BA8" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}

const OBJECTS = { carton: Carton, lemon: Lemon, bottle: Bottle, tub: Tub, cup: Cup, tin: Tin, bag: Bag, jar: Jar, can: Can, bowl: Bowl, tomato: Tomato,
  onion: Onion, garlic: Garlic, ginger: Ginger, tamarind: Tamarind, eggs: Eggs, pot: Pot, pan: Pan, keys: Keys, card: Card, glass: Glass, ...OBJECTS2 };
Object.assign(OBJECTS, OBJECTS3);
export const OBJECT_NAMES = Object.keys(OBJECTS);

/** Draw one object from data: { o: "carton", label: "Milk", ... }. Unknown names draw nothing (the checker reports them). */
export default function Obj({ o, ...props }) {
  const C = OBJECTS[o];
  return C ? <C {...props} /> : null;
}
