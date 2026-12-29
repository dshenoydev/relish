// Extra objects for the picture steps. Same style as food.jsx: flat, soft-shaded, unbranded,
// foot at (0, 0), growing upward, about 60 wide and at most 95 tall.

const STEEL = "#C9CED3", STEEL_D = "#AEB5BC", DARK = "#4A4744", INK = "#2C2A26", WOOD = "#D9A86C";

const Sh = ({ rx = 30 }) => <ellipse cx="0" cy="1.5" rx={rx} ry="4.5" fill="#5B4630" opacity=".17" />;
const Line = ({ d, c, w = 2, o = 1 }) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
const Plate = () => (
  <>
    <ellipse cx="0" cy="-8" rx="34" ry="10" fill="#D5CDBB" />
    <ellipse cx="0" cy="-10.5" rx="34" ry="10" fill="#FFFDF7" />
  </>
);

/* ---------- travel, people, science ---------- */

function Car({ color = "#E07A5F" }) {
  return (
    <g>
      <Sh rx={36} />
      <path d="M-19 -28 L-11 -46 Q-9 -49 -5 -49 L12 -49 Q16 -49 18 -46 L27 -28Z" fill={color} />
      <path d="M-13 -29 L-7 -43 L2 -43 L2 -29Z M7 -29 L7 -43 L12 -43 L20 -29Z" fill="#CFE6EA" />
      <rect x="-35" y="-31" width="70" height="21" rx="9" fill={color} />
      <rect x="27" y="-25" width="8" height="6" rx="3" fill="#FBE88E" />
      <Line d="M-28 -24 L20 -24" c="#fff" w={2.5} o={0.35} />
      {[-19, 19].map((x) => <g key={x}><circle cx={x} cy="-10" r="10" fill="#33312E" /><circle cx={x} cy="-10" r="4" fill={STEEL} /></g>)}
    </g>
  );
}

function Suitcase({ color = "#3E9C8F" }) {
  return (
    <g>
      <Sh rx={30} />
      <Line d="M-10 -55 L-10 -68 Q-10 -71 -7 -71 L7 -71 Q10 -71 10 -68 L10 -55" c={DARK} w={4.5} />
      <rect x="-27" y="-57" width="54" height="52" rx="8" fill={color} />
      <Line d="M-15 -48 L-15 -14 M0 -48 L0 -14 M15 -48 L15 -14" c="#000" w={4} o={0.14} />
      <Line d="M-21 -46 L-21 -22" c="#fff" w={3} o={0.45} />
      <circle cx="-17" cy="-3" r="4" fill="#33312E" /><circle cx="17" cy="-3" r="4" fill="#33312E" />
    </g>
  );
}

function AirPlane() {
  return (
    <g>
      <Sh rx={28} />
      <g transform="translate(0 -40) rotate(-14)">
        <path d="M-2 -4 L-14 -29 L-5 -29 L14 -4Z" fill="#7FA7C9" />
        <path d="M-25 -4 L-34 -21 L-27 -21 L-14 -4Z" fill="#4F86A6" />
        <path d="M-30 -7 L22 -7 C38 -6 38 7 22 8 L-20 8 C-28 6 -30 0 -30 -7Z" fill="#E8EEF2" />
        {[-14, -5, 4, 13].map((x) => <circle key={x} cx={x} cy="-1" r="2.4" fill="#3B4650" />)}
        <path d="M22 -5 C28 -5 31 -3 32 0 L22 0Z" fill="#3B4650" />
        <path d="M-6 3 L-18 27 L-9 27 L14 3Z" fill="#72A9C4" />
      </g>
    </g>
  );
}

function Child({ shirt = "#E8A33D" }) {
  return (
    <g>
      <Sh rx={18} />
      <Line d="M-6 -23 L-7 -3 M6 -23 L7 -3" c="#4B5A73" w={8} />
      <Line d="M-12 -42 L-19 -27 M12 -42 L19 -27" c="#C98D66" w={5.5} />
      <path d="M-13 -22 L-12 -39 Q-11 -47 0 -47 Q11 -47 12 -39 L13 -22Z" fill={shirt} />
      <circle cx="0" cy="-60" r="13" fill="#C98D66" />
      <path d="M-13 -60 C-15 -79 15 -79 13 -60 C8 -69 -7 -65 -13 -60Z" fill="#4A3326" />
      <circle cx="-4.5" cy="-59" r="1.5" fill={INK} /><circle cx="4.5" cy="-59" r="1.5" fill={INK} />
      <Line d="M-4 -53 Q0 -50 4 -53" c={INK} w={1.5} />
    </g>
  );
}

function Coin() {
  return (
    <g>
      <Sh rx={24} />
      <circle cx="2" cy="-25" r="25" fill="#B9872A" />
      <circle cx="-1" cy="-26" r="25" fill="#F2C24B" />
      <circle cx="-1" cy="-26" r="18" fill="none" stroke="#C9952E" strokeWidth="2.5" />
      <path d="M-1 -37 L2 -29 L10 -29 L4 -23 L6 -15 L-1 -20 L-8 -15 L-6 -23 L-12 -29 L-4 -29Z" fill="#C9952E" />
      <Line d="M-18 -34 C-14 -43 -7 -46 -1 -46" c="#FFF0B8" w={3} />
    </g>
  );
}

/** A glucose meter with a strip in it. The screen shows a drop, never a reading. */
function Meter() {
  return (
    <g>
      <Sh rx={22} />
      <rect x="-5" y="-76" width="10" height="20" rx="2" fill="#F3EAD6" />
      <circle cx="0" cy="-77" r="3.5" fill="#B5322C" />
      <rect x="-22" y="-62" width="44" height="62" rx="13" fill="#4F86A6" />
      <rect x="-16" y="-52" width="32" height="28" rx="4" fill="#DCE9D8" />
      <path d="M0 -47 C5 -40 8 -37 8 -34 C8 -24 -8 -24 -8 -34 C-8 -37 -5 -40 0 -47Z" fill="#7D8F7A" />
      <circle cx="-8" cy="-12" r="4.5" fill="#E8EEF2" /><circle cx="8" cy="-12" r="4.5" fill="#E8EEF2" />
      <Line d="M-17 -54 L-17 -12" c="#fff" w={2} o={0.35} />
    </g>
  );
}

function Magnifier() {
  return (
    <g>
      <Sh rx={28} />
      <Line d="M8 -30 L28 -6" c="#8A5A34" w={10} />
      <circle cx="-7" cy="-47" r="23" fill="#DDF0F4" opacity=".85" />
      <circle cx="-7" cy="-47" r="23" fill="none" stroke={DARK} strokeWidth="6" />
      <Line d="M-22 -51 C-20 -59 -14 -63 -8 -63" c="#fff" w={3.5} />
    </g>
  );
}

function Dna() {
  const x = (y) => 17 * Math.sin((y / 56) * Math.PI * 2);
  const strand = (s) => Array.from({ length: 29 }, (_, i) => { const y = i * 3; return `${i ? "L" : "M"}${(s * x(y)).toFixed(1)} ${y - 87}`; }).join(" ");
  return (
    <g>
      <Sh rx={22} />
      {[4, 11, 18, 32, 39, 46, 60, 67, 74].map((y, i) => <Line key={y} d={`M${-x(y)} ${y - 87} L${x(y)} ${y - 87}`} c={["#E5533D", "#F6C445", "#5E9B43"][i % 3]} w={3.5} />)}
      <Line d={strand(1)} c="#4F86A6" w={5.5} />
      <Line d={strand(-1)} c="#8A6BB0" w={5.5} />
    </g>
  );
}

/** A plain bar chart: a title, unlabeled axes. bars are relative heights; hi is the index to colour. */
function Chart({ title = "", bars = [2, 4, 3], hi }) {
  const top = Math.max(...bars, 1), n = bars.length || 1, step = 48 / n;
  const fs = Math.min(10, 60 / (Math.max(String(title).length, 1) * 0.55));
  return (
    <g>
      <Sh rx={34} />
      <rect x="-34" y="-82" width="68" height="82" rx="6" fill="#FFFDF7" stroke="#D5CDBB" strokeWidth="2" />
      <text x="0" y="-70" textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight="800" fill={INK}>{title}</text>
      {bars.map((v, i) => {
        const h = (Math.max(v, 0) / top) * 46;
        return <rect key={i} x={-23 + i * step + step * 0.15} y={-10 - h} width={step * 0.7} height={h} rx="2" fill={i === hi ? "#E07A5F" : "#7FA7C9"} />;
      })}
      <Line d="M-26 -60 L-26 -10 L28 -10" c={DARK} w={2} />
    </g>
  );
}

/* ---------- drinks and vegetables ---------- */

function Beer() {
  return (
    <g>
      <Sh rx={28} />
      <Line d="M16 -50 C34 -50 34 -18 16 -18" c="#9DB7BF" w={6} />
      <path d="M-22 -62 L18 -62 L16 -6 Q16 0 10 0 L-14 0 Q-20 0 -20 -6Z" fill="#EAF3F4" />
      <path d="M-18 -60 L14 -60 L12.5 -7 L-16.5 -7Z" fill="#E9A72E" />
      <Line d="M-10 -52 L-9 -13 M4 -52 L3.5 -13" c="#F8CD6A" w={3.5} />
      <path d="M-23 -60 C-30 -72 -16 -76 -11 -71 C-8 -81 8 -80 8 -71 C18 -76 27 -66 19 -60 C8 -55 -12 -56 -23 -60Z" fill="#FFFBEF" />
    </g>
  );
}

function Mushroom() {
  return (
    <g>
      <Sh rx={28} />
      <path d="M-10 -28 C-9 -14 -15 -4 -9 -1 C-3 1 6 1 11 -1 C16 -5 9 -15 11 -28Z" fill="#F3E8D2" />
      <path d="M-31 -30 C-30 -68 30 -68 31 -30 C31 -23 -31 -23 -31 -30Z" fill="#B98660" />
      <path d="M-28 -28 C-14 -34 14 -34 28 -28 C14 -23 -14 -23 -28 -28Z" fill="#8A5E42" />
      <Line d="M-19 -39 C-15 -50 -7 -55 1 -55" c="#D7AC87" w={4} />
    </g>
  );
}

function Cauliflower() {
  return (
    <g>
      <Sh rx={32} />
      {[[-22, -34, 13], [-8, -45, 15], [10, -44, 15], [23, -32, 13], [1, -31, 17], [-13, -26, 12], [15, -24, 12]].map(([x, y, r], i) => (
        <g key={i}><circle cx={x} cy={y} r={r} fill="#E9DEBF" /><circle cx={x - 1.5} cy={y - 2} r={r - 2.5} fill="#FBF5E2" /></g>
      ))}
      <path d="M-33 -35 C-32 -14 -20 0 0 0 C20 0 32 -14 33 -35 C24 -22 14 -16 0 -16 C-14 -16 -24 -22 -33 -35Z" fill="#6FA544" />
      <Line d="M-1 -3 C-10 -8 -20 -17 -27 -26 M1 -3 C10 -8 20 -17 27 -26" c="#B5D98F" w={1.8} />
    </g>
  );
}

function SweetPotato() {
  return (
    <g>
      <Sh rx={34} />
      <path d="M-37 -10 C-24 -20 -14 -38 6 -38 C24 -38 34 -28 37 -19 C26 -15 20 -2 -2 -1 C-18 0 -26 -7 -37 -10Z" fill="#A4483F" />
      <Line d="M-18 -21 C-10 -31 0 -33 9 -32" c="#C9736A" w={4} />
      <Line d="M-8 -12 L-2 -13 M10 -18 L17 -19 M2 -6 L8 -6 M-22 -12 L-18 -13" c="#70291F" w={2} />
    </g>
  );
}

function Squash() {
  return (
    <g>
      <Sh rx={34} />
      <ellipse cx="0" cy="-25" rx="35" ry="24" fill="#D9751E" />
      <ellipse cx="-13" cy="-25" rx="17" ry="24" fill="#EB8A2F" />
      <ellipse cx="13" cy="-25" rx="17" ry="24" fill="#EB8A2F" />
      <ellipse cx="0" cy="-25" rx="14" ry="25" fill="#F59C40" />
      <Line d="M-7 -39 C-10 -30 -10 -20 -7 -12" c="#FBC277" w={3} />
      <path d="M-5 -49 L-3 -61 L5 -63 L5 -49Z" fill="#5E7A2C" />
    </g>
  );
}

function Okra() {
  const pod = (t, k) => (
    <g key={k} transform={t}>
      <path d="M-8 -50 C-9 -30 -6 -12 1 0 C7 -13 10 -31 8 -50Z" fill={k ? "#6FA544" : "#4E8B3A"} />
      <Line d="M-2 -46 C-2 -30 -1 -18 1 -8 M4 -46 C4 -34 3 -24 2 -18" c="#A8D281" w={1.4} />
      <path d="M-9 -49 L-5 -56 L-2 -56 L-1 -63 L4 -62 L3 -56 L6 -55 L9 -49Z" fill="#8A9A3E" />
    </g>
  );
  return (
    <g>
      <Sh rx={28} />
      {pod("translate(-14 -1) rotate(-20)", 0)}
      {pod("translate(14 -1) rotate(20)", 0)}
      {pod("translate(0 0)", 1)}
    </g>
  );
}

/* ---------- snacks, breakfast, sweets ---------- */

function Toast() {
  return (
    <g>
      <Sh rx={30} />
      <path d="M-25 0 L-25 -37 C-35 -44 -32 -64 -14 -64 C-8 -68 8 -68 14 -64 C32 -64 35 -44 25 -37 L25 0Z" fill="#8E5524" />
      <path d="M-20 -5 L-20 -39 C-28 -45 -26 -59 -13 -59 C-7 -62 7 -62 13 -59 C26 -59 28 -45 20 -39 L20 -5Z" fill="#DDA052" />
      {[[-9, -44], [8, -50], [2, -24], [-11, -17], [11, -32], [-2, -36]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.2" fill="#B9762F" />)}
    </g>
  );
}

function Cracker() {
  return (
    <g>
      <Sh rx={30} />
      {[[9, -30, 12], [-5, -23, -8]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect x="-23" y="-22" width="46" height="44" rx="6" fill="#C9933F" />
          <rect x="-21" y="-21" width="42" height="40" rx="5" fill="#EDC878" />
          {[-11, 0, 11].map((a) => [-10, 9].map((b) => <circle key={`${a},${b}`} cx={a} cy={b} r="1.8" fill="#B57E2C" />))}
        </g>
      ))}
    </g>
  );
}

function Samosa() {
  const one = (x, s, k) => (
    <g key={k} transform={`translate(${x} -10) scale(${s})`}>
      <path d="M-24 0 Q-28 -2 -25 -8 L-4 -45 Q0 -50 4 -45 L25 -8 Q28 -2 24 0 Q0 6 -24 0Z" fill="#D9953F" />
      <path d="M0 -47 L25 -8 Q28 -2 24 0 Q14 3 6 3Z" fill="#B9742C" />
      <Line d="M-20 -3 Q0 3 20 -3" c="#F4C77A" w={3} />
      <Line d="M-17 -11 L-3 -37" c="#F4C77A" w={3} />
    </g>
  );
  return (
    <g>
      <Sh rx={36} />
      <Plate />
      {one(13, 0.8, 0)}
      {one(-9, 1, 1)}
    </g>
  );
}

/** A plate of sweets: two ladoos and two pieces of barfi. */
function Sweet() {
  const ladoo = (x, y) => (
    <g key={x}>
      <circle cx={x} cy={y} r="13" fill="#E8A424" />
      {[[-6, -3], [1, -7], [6, 1], [-2, 4], [4, 7], [-7, 5]].map(([a, b], i) => <circle key={i} cx={x + a} cy={y + b} r="1.7" fill={i % 2 ? "#F9CE62" : "#C68212"} />)}
    </g>
  );
  return (
    <g>
      <Sh rx={36} />
      <Plate />
      {ladoo(-17, -23)}
      {ladoo(-3, -20)}
      {[[11, -24], [15, -11]].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x - 10} ${y} L${x} ${y - 7} L${x + 14} ${y - 4} L${x + 4} ${y + 3}Z`} fill="#FBF0D4" />
          <path d={`M${x - 10} ${y} L${x + 4} ${y + 3} L${x + 4} ${y + 9} L${x - 10} ${y + 6}Z M${x + 4} ${y + 3} L${x + 14} ${y - 4} L${x + 14} ${y + 2} L${x + 4} ${y + 9}Z`} fill="#D9C38E" />
          <circle cx={x + 2} cy={y - 2} r="2" fill="#6FA544" />
        </g>
      ))}
    </g>
  );
}

function Idli() {
  return (
    <g>
      <Sh rx={36} />
      <Plate />
      {[[-14, -15], [15, -15], [0, -25]].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x - 18} ${y} C${x - 14} ${y - 20} ${x + 14} ${y - 20} ${x + 18} ${y} C${x + 10} ${y + 8} ${x - 10} ${y + 8} ${x - 18} ${y}Z`} fill="#FFFDF4" stroke="#D9D0B8" strokeWidth="1.8" />
          <circle cx={x - 5} cy={y - 6} r="1.1" fill="#DDD2B4" /><circle cx={x + 6} cy={y - 8} r="1.1" fill="#DDD2B4" />
        </g>
      ))}
    </g>
  );
}

function Poha() {
  return (
    <g>
      <Sh rx={36} />
      <Plate />
      <path d="M-28 -10 C-23 -45 23 -45 28 -10 C16 -3 -16 -3 -28 -10Z" fill="#F4D45C" />
      {[[-17, -17, 30], [-8, -27, -40], [4, -15, 10], [14, -22, -25], [-2, -32, 55], [9, -30, 40], [-13, -11, 0], [18, -12, 60]].map(([x, y, r], i) =>
        <ellipse key={i} cx={x} cy={y} rx="4" ry="1.7" fill="#FBE99C" transform={`rotate(${r} ${x} ${y})`} />)}
      {[[-10, -20], [6, -24], [12, -12]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.6" fill="#B9783C" />)}
      {[[-3, -13], [1, -26], [18, -17], [-19, -13]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="3.4" ry="1.8" fill="#4E8B3A" />)}
    </g>
  );
}

function Paratha() {
  return (
    <g>
      <Sh rx={38} />
      <Plate />
      <ellipse cx="0" cy="-15" rx="31" ry="13" fill="#B9813F" />
      <ellipse cx="0" cy="-18" rx="31" ry="13" fill="#E4B36A" />
      <Line d="M-20 -18 C-20 -28 18 -30 20 -20 C21 -11 -10 -9 -10 -18 C-10 -23 8 -24 8 -18" c="#C58B42" w={2} />
      {[[-19, -20], [-4, -12], [14, -23], [3, -28], [20, -14]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="4" ry="2.2" fill="#8E5524" opacity=".75" />)}
      <path d="M-5 -23 L6 -23 L8 -17 L-3 -17Z" fill="#FBE88E" />
    </g>
  );
}

/** A tall steel tumbler of lassi with froth and a straw. */
function Lassi() {
  return (
    <g>
      <Sh rx={24} />
      <Line d="M6 -60 L19 -89" c="#E07A5F" w={4.5} />
      <path d="M-22 -68 L22 -68 L16 -5 Q15 0 10 0 L-10 0 Q-15 0 -16 -5Z" fill={STEEL} />
      <Line d="M-13 -58 L-10 -10" c="#fff" w={4} o={0.65} />
      <ellipse cx="0" cy="-68" rx="22" ry="6.5" fill={STEEL_D} />
      <ellipse cx="0" cy="-68" rx="19" ry="4.8" fill="#FFF9E8" />
      <circle cx="-7" cy="-69" r="2.6" fill="#fff" /><circle cx="-1" cy="-67" r="2" fill="#fff" />
    </g>
  );
}

function Dates() {
  return (
    <g>
      <Sh rx={36} />
      <Plate />
      {[[-15, -17, -18], [14, -17, 20], [0, -28, -5], [1, -11, 6]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <ellipse rx="15" ry="8.5" fill="#6E3420" />
          <Line d="M-9 -3 C-4 -6 2 -6 7 -4" c="#B06A48" w={2.2} />
          <Line d="M-7 2 L5 3" c="#4A2012" w={1.3} />
        </g>
      ))}
    </g>
  );
}

/* ---------- tools ---------- */

function Whisk() {
  return (
    <g>
      <Sh rx={20} />
      <g transform="rotate(20 0 -46)">
        {[18, 11, 4].map((w) => <Line key={w} d={`M-3 -46 C${-w - 8} -30 ${-w} -3 0 -3 C${w} -3 ${w + 8} -30 3 -46`} c="#8E969E" w={2.2} />)}
        <rect x="-5.5" y="-90" width="11" height="42" rx="5.5" fill={WOOD} />
        <rect x="-6" y="-52" width="12" height="8" rx="2" fill={STEEL_D} />
      </g>
    </g>
  );
}

function Fork() {
  return (
    <g>
      <Sh rx={14} />
      {[-10.5, -3.5, 3.5, 10.5].map((x) => <rect key={x} x={x - 2.2} y="-88" width="4.4" height="30" rx="2.2" fill={STEEL_D} />)}
      <path d="M-12.7 -64 L12.7 -64 C12.7 -52 5 -50 4 -42 L6 -6 C6 2 -6 2 -6 -6 L-4 -42 C-5 -50 -12.7 -52 -12.7 -64Z" fill={STEEL_D} />
      <Line d="M-1 -42 L-2 -8" c="#fff" w={2} o={0.7} />
    </g>
  );
}

export default {
  car: Car, suitcase: Suitcase, plane: AirPlane, child: Child, coin: Coin, meter: Meter, magnifier: Magnifier,
  dna: Dna, chart: Chart, beer: Beer, mushroom: Mushroom, cauliflower: Cauliflower, sweetpotato: SweetPotato,
  squash: Squash, okra: Okra, toast: Toast, cracker: Cracker, samosa: Samosa, sweet: Sweet, idli: Idli,
  poha: Poha, paratha: Paratha, lassi: Lassi, dates: Dates, whisk: Whisk, fork: Fork,
};
