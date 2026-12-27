// Food and kitchen tools for the picture steps. Same style as objects.jsx: flat, soft-shaded, unbranded,
// foot at (0, 0), growing upward, about 60 wide and at most 95 tall.
import { LIQ, POW } from "./objects.jsx";

const STEEL = "#C9CED3", STEEL_D = "#AEB5BC", DARK = "#4A4744", INK = "#2C2A26", WOOD = "#D9A86C", WOOD_D = "#B9854C";

const Sh = ({ rx = 30 }) => <ellipse cx="0" cy="1.5" rx={rx} ry="4.5" fill="#5B4630" opacity=".17" />;
const Line = ({ d, c, w = 2, o = 1 }) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

/* ---------- plate ---------- */

const PORTION = { greens: "#5E9B43", rice: "#F7F1E0", dal: "#E3B23C", roti: "#E4BC7C", protein: "#B9713F", fruit: "#F29B5B", veg: "#8DBA55", curd: "#FFFDF2" };

/** A few marks that make a portion read as its food, centred on (x, y). */
function Bit({ food, x, y, i }) {
  const turn = `translate(${x} ${y}) rotate(${(i * 67) % 180})`;
  switch (food) {
    case "greens": return <g transform={turn}><ellipse rx="5.5" ry="3" fill={i % 2 ? "#3F7D2F" : "#7DB955"} /><Line d="M-4 0 L4 0" c="#B5D98F" w=".8" /></g>;
    case "rice": return <g transform={turn}><ellipse cx="-2" cy="-1" rx="2.8" ry="1.3" fill="#fff" /><ellipse cx="2.5" cy="2" rx="2.8" ry="1.3" fill="#DDD2B4" /></g>;
    case "dal": return <g transform={turn}><circle cx="-2" r="1.8" fill="#F4D16A" /><circle cx="3" cy="2" r="1.6" fill="#C98F25" />{i % 3 === 0 && <ellipse cy="-3" rx="2.4" ry="1.2" fill="#4E8B3A" />}</g>;
    case "roti": return <g transform={turn}><ellipse rx="3.6" ry="2.6" fill="#B98344" opacity=".75" /></g>;
    case "protein": return <g transform={turn}><rect x="-5" y="-4" width="10" height="8" rx="2.5" fill={i % 2 ? "#D29257" : "#9A5A2E"} /><Line d="M-3 -1 L3 2" c="#6E3C1C" w="1.2" /></g>;
    case "fruit": return <g transform={turn}><path d="M-6 0 A6 6 0 0 0 6 0Z" fill={["#E5533D", "#F6C445", "#F28C38"][i % 3]} /></g>;
    case "veg": return <g transform={turn}>{i % 3 === 0 ? <circle r="4" fill="#EB8A2F" /> : i % 3 === 1 ? <rect x="-4" y="-3" width="8" height="6" rx="1.5" fill="#D9482F" /> : <circle r="3.6" fill="#5E9B43" />}</g>;
    case "curd": return <g transform={turn}><Line d="M-5 1 C-2 -3 2 3 5 -1" c="#DDD6C2" w="1.4" /></g>;
    default: return null;
  }
}

/** A plate tipped toward us, holding portions. frac is the share of the plate (0..1). */
function Plate({ parts = [{ food: "greens", frac: 0.5 }, { food: "rice", frac: 0.25 }, { food: "dal", frac: 0.25 }] }) {
  const total = Math.max(1, parts.reduce((s, p) => s + (p.frac || 0.25), 0));
  const R = 37;
  let at = 0;
  const pt = (t, r) => [Math.cos(t * 2 * Math.PI - Math.PI / 2) * r, Math.sin(t * 2 * Math.PI - Math.PI / 2) * r];
  return (
    <g>
      <Sh rx={46} />
      <ellipse cx="0" cy="-27" rx="47" ry="30" fill="#D5CDBB" />
      <ellipse cx="0" cy="-30" rx="47" ry="30" fill="#FFFDF7" />
      <g transform="translate(0 -30) scale(1 .62)">
        <circle r={R + 3} fill="#EFE9DB" />
        {parts.map((p, i) => {
          const f = (p.frac || 0.25) / total, a = at, b = at + f;
          at = b;
          const [x1, y1] = pt(a, R), [x2, y2] = pt(b, R);
          const n = Math.round(f * 20);
          return (
            <g key={i}>
              {f >= 0.999 ? <circle r={R} fill={PORTION[p.food] || PORTION.veg} />
                : <path d={`M0 0 L${x1} ${y1} A${R} ${R} 0 ${f > 0.5 ? 1 : 0} 1 ${x2} ${y2}Z`} fill={PORTION[p.food] || PORTION.veg} stroke="#FFFDF7" strokeWidth="2.5" strokeLinejoin="round" />}
              {Array.from({ length: n }, (_, j) => {
                const [x, y] = pt(a + f * (0.18 + 0.64 * ((j * 0.618) % 1)), R * (j % 2 ? 0.74 : 0.46));
                return <Bit key={j} food={p.food} x={x} y={y} i={j} />;
              })}
            </g>
          );
        })}
      </g>
    </g>
  );
}

/* ---------- food ---------- */

/** A katori of food: the contents sit behind the front of the bowl. */
function Katori({ children, color = STEEL }) {
  return (
    <g>
      <Sh rx={30} />
      <ellipse cx="0" cy="-26" rx="31" ry="8.5" fill="#97A0A8" />
      {children}
      <path d="M-31 -26 C-31 -8 -18 0 0 0 C18 0 31 -8 31 -26 C21 -18 -21 -18 -31 -26Z" fill={color} />
      <Line d="M-23 -13 C-18 -7 -9 -4 -1 -4" c="#fff" w={2.5} o={0.55} />
    </g>
  );
}

function Rice() {
  return (
    <Katori>
      <path d="M-27 -25 C-22 -52 22 -52 27 -25 C14 -19 -14 -19 -27 -25Z" fill="#FAF6EA" />
      {[[-15, -31, 30], [-6, -39, -40], [5, -33, 10], [14, -30, -25], [-2, -27, 55], [9, -41, 40], [-12, -40, 0], [1, -45, -10], [18, -35, 60]].map(([x, y, r], i) =>
        <ellipse key={i} cx={x} cy={y} rx="3.4" ry="1.4" fill="#D9CDAA" transform={`rotate(${r} ${x} ${y})`} />)}
    </Katori>
  );
}

function Roti() {
  return (
    <g>
      <Sh rx={38} />
      {[0, -7, -14].map((y, i) => (
        <g key={y} transform={`translate(${i % 2 ? 3 : -2} ${y})`}>
          <ellipse cx="0" cy="-11" rx="36" ry="12" fill="#C9995A" />
          <ellipse cx="0" cy="-13.5" rx="36" ry="12" fill="#E9C588" />
        </g>
      ))}
      {[[-18, -28, 5], [-3, -23, 4], [13, -31, 6], [2, -34, 3], [20, -24, 3], [-10, -31, 2.5]].map(([x, y, r], i) =>
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.5} fill="#A96F35" opacity=".75" />)}
    </g>
  );
}

const Slice = ({ fill = "#FBF0D4" }) => (
  <>
    <path d="M-23 0 L-23 -34 C-32 -40 -30 -58 -13 -58 C-7 -62 7 -62 13 -58 C30 -58 32 -40 23 -34 L23 0Z" fill="#B9783C" />
    <path d="M-19 -4 L-19 -36 C-26 -41 -24 -54 -12 -54 C-6 -57 6 -57 12 -54 C24 -54 26 -41 19 -36 L19 -4Z" fill={fill} />
  </>
);

function Bread() {
  return (
    <g>
      <Sh rx={32} />
      <g transform="translate(8 -6) rotate(7)"><Slice fill="#EFDDB4" /></g>
      <g transform="translate(-6 0)">
        <Slice />
        {[[-9, -40], [7, -46], [3, -22], [-11, -15], [11, -32]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#E3CC98" />)}
      </g>
    </g>
  );
}

function Greens() {
  const leaf = (r, c, s, k) => (
    <g key={k} transform={`rotate(${r} 0 -3) scale(${s})`}>
      <Line d="M0 -2 L0 -30" c="#8DB866" w={3.5} />
      <path d="M0 -18 C-20 -26 -20 -55 0 -68 C20 -55 20 -26 0 -18Z" fill={c} />
      <Line d="M0 -22 L0 -58 M0 -34 L-8 -43 M0 -34 L8 -43 M0 -45 L-6 -52 M0 -45 L6 -52" c="#A8D281" w={1.4} />
    </g>
  );
  return (
    <g>
      <Sh rx={28} />
      {[[-34, "#3F7D2F", 0.95], [34, "#3F7D2F", 0.95], [-13, "#5E9B43", 1.08], [15, "#4C8C36", 1]].map(([r, c, s], i) => leaf(r, c, s, i))}
      <rect x="-9" y="-13" width="18" height="6" rx="3" fill="#C8553D" />
    </g>
  );
}

function Carrot() {
  return (
    <g>
      <Sh rx={34} />
      <Line d="M22 -24 C28 -34 30 -46 27 -56 M22 -24 C32 -30 40 -38 40 -46 M22 -24 C24 -36 18 -44 14 -50" c="#4E8B3A" w={4.5} />
      <path d="M-36 -2 C-20 -14 4 -34 17 -33 C27 -32 30 -20 22 -15 C10 -8 -16 -3 -36 -2Z" fill="#EB8A2F" />
      <Line d="M-2 -20 L2 -15 M10 -27 L14 -22 M-17 -10 L-14 -7" c="#C56A18" w={1.6} />
      <Line d="M-12 -17 C-2 -24 6 -30 15 -30" c="#F9B368" w={3} />
    </g>
  );
}

function Banana() {
  return (
    <g>
      <Sh rx={32} />
      <path d="M-30 -30 C-24 -8 4 2 30 -20 C32 -24 33 -30 31 -36 L27 -34 C12 -16 -10 -18 -25 -34Z" fill="#F6CF3F" />
      <Line d="M-23 -22 C-10 -9 10 -10 25 -23" c="#D9AB1F" w={1.8} />
      <Line d="M-22 -28 C-10 -16 6 -15 19 -23" c="#FBE88E" w={3} />
      <path d="M31 -36 L30 -45 L25 -44 L27 -34Z" fill="#8A7A2E" />
      <circle cx="-28" cy="-31" r="3" fill="#5E4A22" />
    </g>
  );
}

function Apple() {
  return (
    <g>
      <Sh rx={23} />
      <path d="M0 -40 C10 -49 27 -43 26 -26 C25 -10 14 1 6 -1 C3 -3 -3 -3 -6 -1 C-14 1 -25 -10 -26 -26 C-27 -43 -10 -49 0 -40Z" fill="#CE3B34" />
      <Line d="M-18 -27 C-16 -35 -11 -38 -6 -38" c="#EF8479" w={4} />
      <Line d="M0 -40 C0 -48 2 -52 5 -55" c="#6B4526" w={3} />
      <path d="M3 -48 C8 -58 18 -57 21 -52 C16 -45 8 -44 3 -48Z" fill="#5E9B43" />
    </g>
  );
}

function Orange() {
  return (
    <g>
      <Sh rx={25} />
      <circle cx="0" cy="-25" r="25" fill="#F28C28" />
      <Line d="M-17 -30 C-15 -39 -8 -43 -2 -43" c="#FBB968" w={4} />
      {[[-8, -18], [4, -12], [13, -23], [8, -34], [-14, -10], [0, -28], [15, -13]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1" fill="#C96A10" />)}
      <circle cx="2" cy="-47" r="2.4" fill="#5E7A2C" />
      <path d="M3 -48 C9 -57 18 -55 20 -50 C14 -45 8 -45 3 -48Z" fill="#4E8B3A" />
    </g>
  );
}

function Cucumber() {
  return (
    <g>
      <Sh rx={38} />
      <g transform="rotate(-10 -6 -14)">
        <rect x="-40" y="-27" width="60" height="22" rx="11" fill="#3F7D3A" />
        <Line d="M-32 -20 L10 -20" c="#79AE62" w={3} />
        <Line d="M-28 -12 L-22 -12 M-10 -10 L-4 -10 M6 -13 L12 -13" c="#2C5C28" w={2} />
      </g>
      <circle cx="24" cy="-15" r="15" fill="#3F7D3A" />
      <circle cx="24" cy="-15" r="12.5" fill="#D9EDB4" />
      <circle cx="24" cy="-15" r="6" fill="#C3DF93" />
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="24" cy="-21" rx="1.2" ry="2.2" fill="#F6F8DC" transform={`rotate(${a} 24 -15)`} />)}
    </g>
  );
}

function Potato() {
  return (
    <g>
      <Sh rx={29} />
      <path d="M-29 -18 C-30 -33 -12 -42 6 -39 C24 -37 32 -27 29 -16 C26 -4 8 1 -8 0 C-21 -1 -28 -7 -29 -18Z" fill="#C79A5F" />
      <Line d="M-20 -26 C-15 -33 -6 -35 2 -34" c="#DDB982" w={4} />
      {[[-10, -16], [9, -25], [16, -11], [-2, -6]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="3" ry="1.6" fill="#90683A" />)}
    </g>
  );
}

function Chili({ color = "#3F8B33" }) {
  return (
    <g>
      <Sh rx={30} />
      <path d="M-32 -2 C-14 -4 0 -12 12 -30 C16 -36 27 -30 23 -22 C12 -4 -12 4 -32 -2Z" fill={color} />
      <Line d="M-12 -5 C0 -9 9 -17 15 -27" c="#fff" w={2.5} o={0.4} />
      <path d="M11 -30 C14 -39 25 -34 23 -25 C19 -29 15 -31 11 -30Z" fill="#6E8B3A" />
      <Line d="M19 -33 C21 -40 26 -44 31 -44" c="#6E8B3A" w={3.5} />
    </g>
  );
}

function Herb() {
  const leaf = (x, y, k) => (
    <g key={k} transform={`translate(${x} ${y})`} fill={k % 2 ? "#4C9A3C" : "#66B04A"}>
      <circle cx="-5" cy="0" r="5.5" /><circle cx="5" cy="0" r="5.5" /><circle cx="0" cy="-6" r="6" />
    </g>
  );
  return (
    <g>
      <Sh rx={20} />
      <Line d="M-2 0 C-4 -18 -14 -30 -19 -40 M0 0 C0 -22 0 -40 1 -56 M2 0 C4 -18 14 -28 19 -38 M0 -18 C-4 -28 -8 -40 -9 -50 M1 -20 C6 -32 10 -40 12 -52" c="#6E9E3E" w={2.4} />
      {[[-20, -41], [-9, -52], [1, -59], [13, -53], [20, -39], [-6, -36], [8, -32]].map(([x, y], i) => leaf(x, y, i))}
    </g>
  );
}

function Beans({ color = "#9C4A34" }) {
  return (
    <Katori>
      <ellipse cx="0" cy="-26" rx="27" ry="7" fill="#7A3524" />
      {[[-19, -28, 20], [-8, -30, -30], [4, -28, 10], [16, -29, -20], [-13, -35, -15], [0, -36, 35], [11, -36, 5], [-4, -42, -5], [7, -43, 40], [-2, -23, 0], [13, -23, 25], [-16, -23, -40]].map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="6.5" ry="4.6" fill={color} />
          <Line d={`M${x - 3} ${y - 2} L${x + 1} ${y - 2.6}`} c="#fff" w={1.2} o={0.45} />
        </g>
      ))}
    </Katori>
  );
}

/** A cube in three faces, bottom-front-left corner at (x, y). */
const Cube = ({ x, y, s = 20, top, front, side }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="0" y={-s} width={s} height={s} fill={front} />
    <path d={`M0 ${-s} L8 ${-s - 7} L${s + 8} ${-s - 7} L${s} ${-s}Z`} fill={top} />
    <path d={`M${s} ${-s} L${s + 8} ${-s - 7} L${s + 8} -7 L${s} 0Z`} fill={side} />
  </g>
);

function Paneer() {
  const c = { top: "#FFFDF4", front: "#F8F0D8", side: "#E2D6B4" };
  return (
    <g>
      <Sh rx={34} />
      <Cube x={-30} y={0} {...c} />
      <Cube x={2} y={0} {...c} />
      <Cube x={-14} y={-24} {...c} />
      {[[-22, -9], [13, -12], [-5, -34], [20, -5]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="3" ry="2" fill="#E9DDB8" />)}
    </g>
  );
}

function Tofu() {
  return (
    <g>
      <Sh rx={34} />
      <rect x="-30" y="-30" width="50" height="30" fill="#F4EBCF" />
      <path d="M-30 -30 L-18 -42 L32 -42 L20 -30Z" fill="#FCF7E4" />
      <path d="M20 -30 L32 -42 L32 -12 L20 0Z" fill="#DCCFA8" />
      <Line d="M-13 -30 L-13 0 M4 -30 L4 0 M-13 -30 L-1 -42 M4 -30 L16 -42" c="#D3C49A" w={1.6} />
      {[[-23, -20], [-5, -10], [11, -19], [-21, -8], [2, -22]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.1" fill="#D8C99C" />)}
    </g>
  );
}

/** A cooked drumstick. */
function Chicken() {
  return (
    <g>
      <Sh rx={32} />
      <g transform="rotate(-22 0 -20)">
        <rect x="9" y="-24" width="24" height="9" rx="4" fill="#F3EAD6" />
        <circle cx="33" cy="-24" r="6" fill="#F3EAD6" />
        <circle cx="33" cy="-15" r="6" fill="#F3EAD6" />
        <path d="M14 -24 C6 -34 -10 -42 -23 -36 C-36 -29 -36 -10 -23 -4 C-9 3 6 -6 14 -15Z" fill="#B86B2E" />
        <Line d="M-25 -26 C-20 -33 -11 -35 -4 -32" c="#DE9A54" w={4.5} />
        <Line d="M-18 -12 L-10 -18 M-8 -8 L0 -14" c="#83451A" w={2.5} />
      </g>
    </g>
  );
}

function Fish() {
  return (
    <g>
      <Sh rx={36} />
      <path d="M18 -20 L36 -37 C32 -26 32 -14 36 -3Z" fill="#4F86A6" />
      <path d="M-14 -34 C-6 -46 8 -43 10 -33Z" fill="#4F86A6" />
      <path d="M-36 -20 C-24 -42 8 -40 22 -20 C8 0 -24 2 -36 -20Z" fill="#72A9C4" />
      <path d="M-34 -18 C-20 -2 8 -3 21 -20 C4 -11 -18 -9 -34 -18Z" fill="#D7E9EF" />
      <circle cx="-23" cy="-24" r="3.4" fill="#fff" /><circle cx="-23.5" cy="-24" r="1.9" fill={INK} />
      <Line d="M-13 -31 C-8 -24 -8 -16 -13 -10 M-1 -27 L3 -23 L-1 -19 M8 -25 L12 -21 L8 -17" c="#4F86A6" w={1.8} />
    </g>
  );
}

function Nuts() {
  return (
    <Katori color="#C98F63">
      <ellipse cx="0" cy="-26" rx="27" ry="7" fill="#8A5A34" />
      {[[-17, -30, -35], [-3, -30, 20], [12, -31, -15], [-9, -40, 50], [8, -40, -55], [20, -26, 30]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 -10 C7 -6 8 8 0 9 C-8 8 -7 -6 0 -10Z" fill="#A9683A" />
          <Line d="M0 -6 L0 5 M-3 -2 L-3 4" c="#7B4522" w={1} />
        </g>
      ))}
      <path d="M-4 -24 C-10 -33 4 -37 6 -30 C13 -35 20 -24 12 -22Z" fill="#E6C795" />
    </Katori>
  );
}

function Oats() {
  return (
    <Katori color="#7FA7C9">
      <path d="M-27 -25 C-20 -47 20 -47 27 -25 C14 -19 -14 -19 -27 -25Z" fill="#E6D2A4" />
      {[[-17, -29, 20], [-7, -36, -30], [5, -31, 15], [16, -28, -10], [-2, -26, 45], [9, -39, 35], [-12, -26, -50], [1, -42, 0]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx="4.8" ry="3" fill={i % 2 ? "#F6EACB" : "#CDAF75"} /><Line d="M-3 0 L3 0" c="#A9884F" w=".8" /></g>
      ))}
    </Katori>
  );
}

/* ---------- tools ---------- */

/** A knife lying level: handle left, tip at the right, the cutting edge at y = 0. */
const Blade = () => (
  <g>
    <path d="M-4 -12 L22 -12 C30 -11 35 -6 37 -1 L-4 0Z" fill={STEEL} />
    <Line d="M-2 -2 L32 -2" c="#fff" w={1.5} />
    <rect x="-33" y="-12" width="30" height="11" rx="5" fill="#3B3936" />
    <circle cx="-25" cy="-6.5" r="1.5" fill={STEEL} /><circle cx="-12" cy="-6.5" r="1.5" fill={STEEL} />
  </g>
);

function Knife() {
  return (
    <g>
      <Sh rx={36} />
      <g transform="translate(-1 -18) rotate(-28) translate(0 6)"><Blade /></g>
    </g>
  );
}

/** A chopping board seen from a little above, with a knife and a few cut rounds. */
function Board() {
  return (
    <g>
      <Sh rx={46} />
      <path d="M-38 -42 L34 -42 L44 -8 L-44 -8Z" fill={WOOD} />
      <rect x="-44" y="-8" width="88" height="8" rx="2" fill={WOOD_D} />
      <Line d="M-30 -34 L20 -34 M-22 -24 L30 -24" c="#C89458" w={1.4} />
      <circle cx="30" cy="-34" r="3.2" fill="#8E6336" />
      {[[-22, -30], [-12, -27], [-25, -22]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="7" ry="4.5" fill="#3F7D3A" /><ellipse cx={x} cy={y - 1} rx="5.5" ry="3.3" fill="#D9EDB4" /></g>)}
      <g transform="translate(9 -12) rotate(-8) scale(.82)"><Blade /></g>
    </g>
  );
}

function Ladle({ fill = "dal" }) {
  return (
    <g>
      <Sh rx={24} />
      <Line d="M10 -22 L24 -82 C26 -90 34 -90 35 -83" c={STEEL_D} w={6} />
      <path d="M-24 -26 C-24 -8 -14 0 -3 0 C8 0 18 -8 18 -26Z" fill={STEEL} />
      <ellipse cx="-3" cy="-26" rx="21" ry="7" fill={STEEL_D} />
      <ellipse cx="-3" cy="-25.5" rx="17.5" ry="5" fill={LIQ[fill] || POW[fill] || fill} />
      <Line d="M-17 -16 C-15 -9 -10 -5 -4 -4" c="#fff" w={2.5} o={0.6} />
    </g>
  );
}

function Blender({ fill = "#B9D98A" }) {
  return (
    <g>
      <Sh rx={28} />
      <path d="M-20 -24 L20 -24 L25 0 L-25 0Z" fill={DARK} />
      <circle cx="0" cy="-11" r="5" fill="#C8553D" />
      <rect x="-14" y="-30" width="28" height="7" rx="2" fill={STEEL_D} />
      <Line d="M19 -74 C33 -72 31 -48 17 -44" c="#7E9BA8" w={5} />
      <path d="M-22 -82 L22 -82 L15 -30 L-15 -30Z" fill="#EAF3F4" opacity=".75" />
      <path d="M-19 -62 L19 -62 L15.5 -32 L-15.5 -32Z" fill={LIQ[fill] || POW[fill] || fill} />
      <Line d="M-7 -37 L7 -43 M-7 -43 L7 -37" c={STEEL_D} w={2.5} />
      <path d="M-22 -82 L22 -82 L15 -30 L-15 -30Z" fill="none" stroke="#7E9BA8" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="-24" y="-89" width="48" height="8" rx="3" fill={DARK} />
      <rect x="-8" y="-94" width="16" height="6" rx="2" fill={DARK} />
    </g>
  );
}

/** A pressure cooker: clamped lid, the whistle weight on top, long black handle. */
function Cooker() {
  return (
    <g>
      <Sh rx={38} />
      <rect x="27" y="-40" width="24" height="7" rx="3.5" fill="#33312E" />
      <rect x="-42" y="-40" width="14" height="7" rx="3.5" fill="#33312E" />
      <path d="M-31 -42 L31 -42 L31 -11 C31 -3 25 0 17 0 L-17 0 C-25 0 -31 -3 -31 -11Z" fill={STEEL} />
      <path d="M17 -42 L31 -42 L31 -11 C31 -3 25 0 17 0 L13 0Z" fill="#000" opacity=".09" />
      <Line d="M-23 -35 L-23 -10" c="#fff" w={4} o={0.6} />
      <path d="M-32 -42 C-28 -58 28 -58 32 -42Z" fill={STEEL_D} />
      <rect x="-33" y="-45" width="66" height="6" rx="3" fill="#8E969E" />
      <rect x="10" y="-52" width="42" height="7" rx="3.5" fill="#33312E" />
      <rect x="-5" y="-60" width="10" height="8" rx="1.5" fill="#8E969E" />
      <rect x="-7" y="-68" width="14" height="10" rx="3" fill="#33312E" />
      <Line d="M-12 -72 C-18 -77 -10 -82 -15 -88 M8 -73 C3 -79 13 -83 9 -90" c="#B8C9D1" w={2.5} />
    </g>
  );
}

function Microwave() {
  return (
    <g>
      <Sh rx={42} />
      <rect x="-36" y="-4" width="8" height="4" fill={DARK} /><rect x="28" y="-4" width="8" height="4" fill={DARK} />
      <rect x="-42" y="-52" width="84" height="49" rx="5" fill="#E8E4DA" />
      <rect x="-36" y="-46" width="54" height="37" rx="3" fill="#3B4650" />
      <ellipse cx="-9" cy="-15" rx="19" ry="4" fill="#64727E" />
      <path d="M-20 -22 C-20 -13 2 -13 2 -22Z" fill="#E9C25A" />
      <Line d="M-31 -30 L-21 -42" c="#fff" w={3} o={0.35} />
      <rect x="21" y="-45" width="3" height="35" rx="1.5" fill={STEEL_D} />
      <rect x="27" y="-45" width="11" height="8" rx="1.5" fill="#3B4650" />
      {[-30, -23, -16].map((y) => <g key={y}><circle cx="29.5" cy={y} r="2" fill="#8E969E" /><circle cx="35.5" cy={y} r="2" fill="#8E969E" /></g>)}
    </g>
  );
}

function Oven() {
  return (
    <g>
      <Sh rx={38} />
      <rect x="-34" y="-72" width="68" height="72" rx="5" fill={STEEL} />
      <rect x="-34" y="-72" width="68" height="17" rx="5" fill="#8E969E" />
      {[-22, -11, 11, 22].map((x) => <circle key={x} cx={x} cy="-63.5" r="4" fill="#33312E" />)}
      <rect x="-26" y="-51" width="52" height="5" rx="2.5" fill="#33312E" />
      <rect x="-27" y="-41" width="54" height="33" rx="3" fill="#3B3430" />
      <Line d="M-23 -18 L23 -18" c={STEEL_D} w={1.8} />
      <path d="M-14 -19 C-14 -34 14 -34 14 -19Z" fill="#D99B4E" />
      <Line d="M-20 -12 L20 -12" c="#F08A2E" w={3} />
    </g>
  );
}

/** A food box with a snapped-on lid; its name on the front. */
function Box({ label = "" }) {
  const lines = String(label).split("|").filter(Boolean);
  const fs = Math.min(11, 50 / (Math.max(...lines.map((l) => l.length), 1) * 0.6));
  return (
    <g>
      <Sh rx={36} />
      <path d="M-32 -36 L32 -36 L29 -4 Q28.5 0 24 0 L-24 0 Q-28.5 0 -29 -4Z" fill="#CFE6EA" />
      <rect x="-35" y="-46" width="70" height="12" rx="4" fill="#3E9C8F" />
      <rect x="-27" y="-50" width="54" height="7" rx="3" fill="#57B5A8" />
      <rect x="-37" y="-40" width="7" height="14" rx="2" fill="#2F7E73" /><rect x="30" y="-40" width="7" height="14" rx="2" fill="#2F7E73" />
      {lines.length > 0 && <rect x="-26" y="-30" width="52" height="24" rx="3" fill="#FFFDF7" />}
      {lines.map((l, i) => (
        <text key={i} x="0" y={-18 + (i - (lines.length - 1) / 2) * fs * 1.05} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight="800" fill={INK}>{l}</text>
      ))}
    </g>
  );
}

/** A stacked steel tiffin carrier with its side frame and handle. */
function Tiffin() {
  return (
    <g>
      <Sh rx={30} />
      {[-24, -46, -68].map((y) => (
        <g key={y}>
          <rect x="-23" y={y} width="46" height="23" rx="5" fill={STEEL} />
          <rect x="11" y={y} width="12" height="23" rx="5" fill="#000" opacity=".08" />
          <rect x="-23" y={y} width="46" height="4" rx="2" fill={STEEL_D} />
          <Line d={`M-16 ${y + 8} L-16 ${y + 18}`} c="#fff" w={3} o={0.65} />
        </g>
      ))}
      <path d="M-21 -68 C-18 -77 18 -77 21 -68Z" fill={STEEL_D} />
      <Line d="M-25 -4 L-25 -70 C-25 -76 -18 -78 -10 -80 M25 -4 L25 -70 C25 -76 18 -78 10 -80" c="#7D858D" w={4} />
      <Line d="M-10 -80 C-10 -93 10 -93 10 -80 Z" c="#7D858D" w={4} />
    </g>
  );
}

function Teacup({ fill = "#C68A55" }) {
  return (
    <g>
      <Sh rx={34} />
      <ellipse cx="0" cy="-4" rx="34" ry="6" fill="#D5CDBB" />
      <ellipse cx="0" cy="-6" rx="34" ry="6" fill="#FFFDF7" />
      <Line d="M20 -32 C36 -34 34 -14 17 -15" c="#E07A5F" w={5.5} />
      <path d="M-23 -38 L23 -38 C23 -18 14 -6 0 -6 C-14 -6 -23 -18 -23 -38Z" fill="#E07A5F" />
      <ellipse cx="0" cy="-38" rx="23" ry="6" fill="#FFFDF7" />
      <ellipse cx="0" cy="-37.5" rx="19.5" ry="4.4" fill={LIQ[fill] || POW[fill] || fill} />
      <Line d="M-7 -49 C-13 -56 -2 -60 -7 -69 M7 -48 C1 -56 13 -61 8 -70" c="#B8C9D1" w={2.5} />
    </g>
  );
}

export default {
  plate: Plate, rice: Rice, roti: Roti, bread: Bread, greens: Greens, carrot: Carrot, banana: Banana, apple: Apple,
  orange: Orange, cucumber: Cucumber, potato: Potato, chili: Chili, herb: Herb, beans: Beans, paneer: Paneer,
  chicken: Chicken, fish: Fish, tofu: Tofu, nuts: Nuts, oats: Oats, board: Board, knife: Knife, ladle: Ladle,
  blender: Blender, cooker: Cooker, microwave: Microwave, oven: Oven, box: Box, tiffin: Tiffin, teacup: Teacup,
};
