// "Home and body" objects for the picture steps. Flat, soft-shaded, unbranded. Foot at (0, 0), grows upward.

const INK = "#2C2A26", STEEL = "#C9CED3", STEEL_D = "#AEB5BC", WOOD = "#B9875A", WOOD_D = "#96683F", CREAM = "#FFFDF7";

const Sh = ({ rx = 30 }) => <ellipse cx="0" cy="1.5" rx={rx} ry="4.5" fill="#5B4630" opacity=".17" />;

/** Centred words, at least 9 units; squeezed with textLength only when they would not fit `w`. */
function Words({ text = "", y = 0, w = 40, max = 12, fill = INK }) {
  const s = String(text);
  if (!s) return null;
  const fs = Math.max(9, Math.min(max, w / (s.length * 0.62)));
  const tight = s.length * fs * 0.62 > w;
  return (
    <text x="0" y={y} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight="800" fill={fill}
      textLength={tight ? w : undefined} lengthAdjust={tight ? "spacingAndGlyphs" : undefined}>{s}</text>
  );
}

function Bed() {
  return (
    <g>
      <Sh rx={50} />
      <rect x="-50" y="-54" width="10" height="54" rx="3" fill={WOOD_D} />
      <rect x="42" y="-34" width="8" height="34" rx="3" fill={WOOD_D} />
      <rect x="-42" y="-18" width="86" height="9" fill={WOOD} />
      <rect x="-41" y="-30" width="85" height="14" rx="5" fill="#F1ECE0" />
      <rect x="-37" y="-41" width="27" height="14" rx="7" fill={CREAM} stroke="#D9D1BE" strokeWidth="1.2" />
      <path d="M-12 -33 Q-8 -36 0 -35 L40 -33 Q45 -32 45 -26 L45 -14 L-12 -14Z" fill="#5C86B8" />
      <path d="M-12 -33 L-2 -35 L-2 -14 L-12 -14Z" fill="#A9C3E0" />
    </g>
  );
}

function Lamp({ on = true }) {
  return (
    <g>
      {on && <circle cx="0" cy="-58" r="34" fill="#FFE27A" opacity=".28" />}
      <Sh rx={22} />
      {on && <path d="M-22 -48 L22 -48 L32 -8 L-32 -8Z" fill="#FFE27A" opacity=".25" />}
      <ellipse cx="0" cy="-3" rx="17" ry="5" fill={WOOD_D} />
      <rect x="-3" y="-52" width="6" height="49" fill={WOOD} />
      {on && <circle cx="0" cy="-48" r="7" fill="#FFF3B0" />}
      <path d="M-14 -76 L14 -76 L24 -48 L-24 -48Z" fill={on ? "#F6C453" : "#9C968A"} />
      <path d="M6 -76 L14 -76 L24 -48 L12 -48Z" fill="#000" opacity=".08" />
    </g>
  );
}

function Sky({ sky }) {
  const bg = { day: "#9FD4F2", night: "#2B3A67", rain: "#8C9BAB", snow: "#B7C6D6", dawn: "#F6B98F" }[sky] || "#9FD4F2";
  return (
    <g>
      <rect x="-28" y="-80" width="56" height="70" fill={bg} />
      {sky === "day" && <><circle cx="12" cy="-64" r="9" fill="#FFD64A" /><path d="M-24 -30 Q-22 -40 -14 -37 Q-8 -46 0 -37 Q8 -36 6 -30Z" fill="#fff" /></>}
      {sky === "night" && <><path d="M10 -74 A11 11 0 1 0 22 -58 A9 9 0 0 1 10 -74Z" fill="#FFF0B0" />{[[-18, -68], [-8, -52], [-19, -32], [16, -30]].map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="1.8" fill="#fff" />)}</>}
      {sky === "rain" && <><path d="M-20 -62 Q-18 -73 -8 -70 Q0 -80 9 -70 Q21 -71 19 -62Z" fill="#E4E9EE" />{[[-17, -52], [-6, -46], [8, -52], [18, -42], [-15, -32], [4, -30]].map(([x, y]) => <path key={x + "," + y} d={`M${x} ${y} l-3 8`} stroke="#2F6FA3" strokeWidth="2.2" strokeLinecap="round" />)}</>}
      {sky === "snow" && [[-18, -68], [2, -72], [18, -60], [-10, -54], [8, -44], [-19, -36], [-2, -30], [19, -32]].map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="2.8" fill="#fff" />)}
      {sky === "dawn" && <><path d="M-16 -22 A16 16 0 0 1 16 -22Z" fill="#FFDD55" />{[-160, -125, -90, -55, -20].map((a) => <line key={a} x1="20" x2="27" y1="0" y2="0" transform={`translate(0 -22) rotate(${a})`} stroke="#FFE680" strokeWidth="2.5" strokeLinecap="round" />)}<rect x="-28" y="-22" width="56" height="12" fill="#8C6A78" /></>}
    </g>
  );
}

// "window" is a browser global, so the component has a different local name.
function WindowPane({ sky = "day" }) {
  return (
    <g>
      <Sh rx={34} />
      <rect x="-33" y="-85" width="66" height="80" rx="3" fill={CREAM} stroke="#C9BCA0" strokeWidth="1.5" />
      <Sky sky={sky} />
      <path d="M0 -80 L0 -10 M-28 -45 L28 -45" stroke={CREAM} strokeWidth="3.5" />
      <rect x="-36" y="-7" width="72" height="7" rx="2" fill={WOOD} />
    </g>
  );
}

function Sun() {
  return (
    <g>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="24" x2="31" y1="0" y2="0" transform={`translate(0 -42) rotate(${a})`} stroke="#F4B52E" strokeWidth="5" strokeLinecap="round" />)}
      <circle cx="0" cy="-42" r="18" fill="#FFD04A" />
      <path d="M-11 -46 Q-8 -54 0 -55" stroke="#FFEFA8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Moon() {
  return (
    <g>
      <path d="M2 -72 C-32 -66 -34 -20 0 -13 C14 -10 26 -17 30 -27 C4 -22 -12 -52 2 -72Z" fill="#F2D675" stroke="#C9A93F" strokeWidth="1.5" />
      <circle cx="-14" cy="-40" r="3.5" fill="#DDBC55" /><circle cx="-5" cy="-24" r="2.5" fill="#DDBC55" />
      {[[18, -60], [24, -43]].map(([x, y]) => <path key={y} d={`M${x} ${y - 6} L${x + 2} ${y - 2} L${x + 6} ${y} L${x + 2} ${y + 2} L${x} ${y + 6} L${x - 2} ${y + 2} L${x - 6} ${y} L${x - 2} ${y - 2}Z`} fill="#F4B52E" />)}
    </g>
  );
}

function Fan() {
  return (
    <g>
      <Sh rx={26} />
      <ellipse cx="0" cy="-4" rx="22" ry="6" fill="#6B7178" />
      <rect x="-3.5" y="-32" width="7" height="28" fill={STEEL_D} />
      <circle cx="0" cy="-56" r="28" fill="#EAF3F4" stroke="#6B7178" strokeWidth="3" />
      {[0, 120, 240].map((a) => <path key={a} d="M0 -56 C-4 -68 2 -80 12 -78 C20 -74 14 -60 0 -56Z" transform={`rotate(${a} 0 -56)`} fill="#4F93B8" />)}
      <circle cx="0" cy="-56" r="19" fill="none" stroke="#6B7178" strokeWidth="1" opacity=".6" />
      <circle cx="0" cy="-56" r="6" fill="#6B7178" />
    </g>
  );
}

function Thermometer({ label = "" }) {
  return (
    <g>
      <Sh rx={16} />
      <path d="M-8 -78 Q-8 -88 0 -88 Q8 -88 8 -78 L8 -41 A14 14 0 1 1 -8 -41Z" fill={CREAM} stroke="#7E9BA8" strokeWidth="2.2" />
      <circle cx="0" cy="-30" r="9" fill="#D9482F" />
      <rect x="-3" y="-64" width="6" height="34" rx="3" fill="#D9482F" />
      {[-76, -68, -60, -52].map((y) => <line key={y} x1="3.5" x2="8" y1={y} y2={y} stroke="#7E9BA8" strokeWidth="1.4" />)}
      {label && <><rect x="-30" y="-16" width="60" height="16" rx="4" fill={CREAM} stroke="#DDD2BB" /><Words text={label} y={-8} w={54} max={12} /></>}
    </g>
  );
}

function BottleWater({ level = 0.75 }) {
  const l = Math.max(0, Math.min(1, level));
  const body = "M-18 -6 L-18 -62 C-18 -70 -9 -71 -9 -77 L-9 -82 L9 -82 L9 -77 C9 -71 18 -70 18 -62 L18 -6 Q18 0 12 0 L-12 0 Q-18 0 -18 -6Z";
  return (
    <g>
      <Sh rx={24} />
      <path d={body} fill="#EAF3F4" />
      {l > 0 && <rect x="-18" y={-64 * l} width="36" height={64 * l} rx="5" fill="#6FC0E6" />}
      <path d={body} fill="none" stroke="#5F8797" strokeWidth="2.2" />
      <path d="M-12 -8 L-12 -58" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <rect x="-10" y="-92" width="20" height="11" rx="3" fill="#2F6FA3" />
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="6" x2="16" y1={-64 * f} y2={-64 * f} stroke="#3F6F82" strokeWidth="1.5" />)}
    </g>
  );
}

function Mug({ label = "" }) {
  return (
    <g>
      <Sh rx={30} />
      <path d="M19 -38 C38 -40 38 -10 19 -12" fill="none" stroke="#C8553D" strokeWidth="7" strokeLinecap="round" />
      <path d="M-24 -46 L22 -46 L22 -8 Q22 0 13 0 L-15 0 Q-24 0 -24 -8Z" fill="#D9694F" />
      <ellipse cx="-1" cy="-46" rx="23" ry="6" fill="#E9A08E" />
      <ellipse cx="-1" cy="-45.5" rx="19.5" ry="4.2" fill="#7A4A2B" />
      <path d="M-9 -56 C-15 -64 -3 -68 -9 -76 M7 -56 C1 -64 13 -68 7 -76" stroke="#B8B2A6" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <Words text={label} y={-22} w={41} max={12} fill="#fff" />
    </g>
  );
}

function Shoe() {
  return (
    <g>
      <Sh rx={38} />
      <path d="M-33 -8 L-33 -32 Q-31 -38 -23 -35 Q-16 -28 -8 -32 L2 -36 Q10 -24 24 -20 Q36 -17 35 -8Z" fill="#3E7CB1" />
      <path d="M17 -22 Q36 -18 35 -8 L17 -8Z" fill="#A9C3E0" />
      <path d="M-35 -9 L36 -9 Q37 0 28 0 L-29 0 Q-36 0 -35 -9Z" fill={CREAM} stroke="#C9BCA0" strokeWidth="1.3" />
      <path d="M-8 -30 L-1 -23 M-1 -34 L6 -26 M6 -29 L11 -23" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-28 -18 L4 -15" stroke="#F4B52E" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function Bike() {
  return (
    <g>
      <Sh rx={48} />
      {[-30, 30].map((x) => <g key={x}><circle cx={x} cy="-19" r="18" fill="none" stroke={INK} strokeWidth="4" /><circle cx={x} cy="-19" r="3" fill={INK} /></g>)}
      <path d="M-30 -19 L-13 -46 L19 -46 L1 -19 L-30 -19 M1 -19 L-15 -51 M30 -19 L17 -55" fill="none" stroke="#C8553D" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M-23 -52 L-8 -52" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M11 -58 L18 -56 Q27 -56 26 -49" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="1" cy="-19" r="5" fill={STEEL_D} /><path d="M1 -19 L8 -11 L12 -11" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
}

function Dumbbell({ label = "" }) {
  return (
    <g>
      <Sh rx={40} />
      <rect x="-24" y="-23" width="48" height="8" fill={STEEL_D} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <rect x="18" y="-38" width="11" height="38" rx="4" fill="#4A4744" />
          <rect x="29" y="-32" width="9" height="26" rx="3.5" fill="#6B6762" />
          <rect x="38" y="-23" width="5" height="8" rx="2" fill={STEEL_D} />
        </g>
      ))}
      {label && <><rect x="-30" y="-58" width="60" height="16" rx="4" fill={CREAM} stroke="#DDD2BB" /><Words text={label} y={-50} w={54} max={12} /></>}
    </g>
  );
}

function Chair() {
  return (
    <g>
      <Sh rx={28} />
      <path d="M-22 -86 L-22 0 M20 -36 L20 0" stroke={WOOD_D} strokeWidth="6" strokeLinecap="round" />
      <path d="M-11 -36 L-11 -5 M9 -36 L9 -5" stroke={WOOD_D} strokeWidth="3.5" strokeLinecap="round" opacity=".65" />
      <rect x="-24" y="-84" width="9" height="30" rx="4" fill={WOOD} />
      <rect x="-25" y="-43" width="50" height="10" rx="3" fill={WOOD} />
    </g>
  );
}

function Door() {
  return (
    <g>
      <Sh rx={32} />
      <rect x="-28" y="-95" width="56" height="95" rx="2" fill={WOOD_D} />
      <rect x="-23" y="-90" width="46" height="90" fill={WOOD} />
      <rect x="-16" y="-82" width="32" height="32" rx="2" fill="#000" opacity=".1" />
      <rect x="-16" y="-40" width="32" height="32" rx="2" fill="#000" opacity=".1" />
      <circle cx="16" cy="-45" r="4" fill="#F4CF3A" />
    </g>
  );
}

function Cart() {
  return (
    <g>
      <Sh rx={38} />
      <path d="M-40 -64 L-28 -62 L-17 -18 L27 -18" fill="none" stroke="#6B7178" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-27 -55 L34 -55 L26 -27 L-20 -27Z" fill="#DDE1E4" stroke="#6B7178" strokeWidth="3" strokeLinejoin="round" />
      <path d="M-13 -55 L-10 -27 M2 -55 L2 -27 M18 -55 L14 -27 M-24 -41 L30 -41" stroke="#8E969E" strokeWidth="1.6" />
      <circle cx="-13" cy="-7" r="6.5" fill={INK} /><circle cx="23" cy="-7" r="6.5" fill={INK} />
    </g>
  );
}

function ShopBag() {
  return (
    <g>
      <Sh rx={32} />
      <path d="M-6 -48 C-16 -76 -34 -68 -20 -52Z M-4 -48 C-8 -80 12 -82 6 -48Z" fill="#4E8B3A" />
      <rect x="9" y="-70" width="10" height="30" rx="5" fill="#D9A45A" transform="rotate(16 14 -55)" />
      <path d="M-27 -50 L27 -50 L24 0 L-24 0Z" fill="#D3AE76" />
      <path d="M13 -50 L27 -50 L24 0 L12 0Z" fill="#000" opacity=".08" />
      <path d="M-12 -40 C-12 -60 12 -60 12 -40" fill="none" stroke="#8A6A3E" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}

function Fridge({ open = false }) {
  return (
    <g>
      <Sh rx={open ? 40 : 28} />
      <g transform={open ? "translate(-10 0)" : undefined}>
        <rect x="-24" y="-94" width="48" height="94" rx="5" fill="#E8ECEE" stroke="#9AA3AA" strokeWidth="1.8" />
        {open ? (
          <g>
            <rect x="-19" y="-89" width="38" height="83" fill="#FFF8D6" />
            <path d="M-19 -64 L19 -64 M-19 -38 L19 -38" stroke="#9AA3AA" strokeWidth="2.5" />
            <rect x="-14" y="-82" width="10" height="17" rx="2" fill="#fff" stroke="#3E7CB1" strokeWidth="1.5" />
            <circle cx="8" cy="-72" r="7" fill="#D9482F" />
            <rect x="-13" y="-51" width="24" height="12" rx="3" fill="#7FA9C9" />
            <path d="M-15 -8 Q-13 -30 -4 -22 Q2 -34 9 -22 Q17 -26 15 -8Z" fill="#4E8B3A" />
            <path d="M24 -94 L46 -86 L46 -4 L24 0Z" fill="#D5DBDF" stroke="#9AA3AA" strokeWidth="1.8" />
          </g>
        ) : (
          <g>
            <path d="M-24 -64 L24 -64" stroke="#9AA3AA" strokeWidth="2" />
            <path d="M16 -84 L16 -72 M16 -55 L16 -34" stroke="#6B7178" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
}

const Flake = ({ x, y, r = 9, c = "#2F6FA3" }) => (
  <g transform={`translate(${x} ${y})`}>{[0, 60, 120].map((a) => <line key={a} x1={-r} x2={r} y1="0" y2="0" transform={`rotate(${a})`} stroke={c} strokeWidth="2.4" strokeLinecap="round" />)}</g>
);

function Freezer() {
  return (
    <g>
      <Sh rx={36} />
      <rect x="-32" y="-66" width="64" height="66" rx="6" fill="#DCEBF5" stroke="#7F9DB3" strokeWidth="1.8" />
      <rect x="-32" y="-66" width="64" height="16" rx="6" fill="#B7D3E8" />
      <rect x="-11" y="-60" width="22" height="5" rx="2.5" fill="#5F7F96" />
      <Flake x={0} y={-26} r={16} />
    </g>
  );
}

function Sink() {
  return (
    <g>
      <Sh rx={42} />
      <rect x="-40" y="-36" width="80" height="36" rx="2" fill={WOOD} />
      <path d="M0 -34 L0 -2" stroke={WOOD_D} strokeWidth="2" />
      <path d="M-8 -20 L-8 -12 M8 -20 L8 -12" stroke={CREAM} strokeWidth="3" strokeLinecap="round" />
      <rect x="-44" y="-44" width="88" height="10" rx="4" fill={STEEL} />
      <path d="M-14 -44 L-14 -68 Q-14 -76 -4 -76 Q8 -76 8 -66" fill="none" stroke="#7E868D" strokeWidth="6" strokeLinecap="round" />
      <path d="M-22 -48 L-18 -58" stroke="#7E868D" strokeWidth="4" strokeLinecap="round" />
      <path d="M8 -62 L8 -45" stroke="#6FC0E6" strokeWidth="5" strokeLinecap="round" strokeDasharray="7 3" />
    </g>
  );
}

function Soap() {
  return (
    <g>
      <Sh rx={32} />
      <rect x="-30" y="-24" width="60" height="24" rx="11" fill="#8FCFC0" />
      <rect x="-22" y="-21" width="44" height="7" rx="3.5" fill="#B9E3D9" />
      {[[-18, -36, 9], [-3, -46, 12], [15, -36, 8], [20, -55, 6], [-20, -56, 4]].map(([x, y, r]) => (
        <g key={x + "," + y}><circle cx={x} cy={y} r={r} fill="#EAF6FB" stroke="#6FA9C4" strokeWidth="1.6" /><circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#fff" /></g>
      ))}
    </g>
  );
}

function Bandage() {
  return (
    <g>
      <Sh rx={28} />
      <g transform="translate(0 -32) rotate(-35)">
        <rect x="-36" y="-13" width="72" height="26" rx="13" fill="#E8B988" />
        <rect x="-13" y="-11" width="26" height="22" rx="3" fill="#F7DFC0" />
        {[-28, -21].flatMap((x) => [-4, 4].flatMap((y) => [[x, y], [-x, y]])).map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="1.6" fill="#B98558" />)}
      </g>
    </g>
  );
}

function IcePack() {
  return (
    <g>
      <Sh rx={30} />
      <rect x="-9" y="-68" width="18" height="12" rx="3" fill="#2F6FA3" />
      <path d="M-10 -58 L10 -58 C30 -52 36 -34 30 -16 Q26 0 0 0 Q-26 0 -30 -16 C-36 -34 -30 -52 -10 -58Z" fill="#8DCBEA" />
      <path d="M-24 -34 Q-22 -46 -11 -50" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity=".8" />
      <Flake x={0} y={-25} r={13} c="#fff" />
    </g>
  );
}

function Pills() {
  return (
    <g>
      <Sh rx={34} />
      <rect x="-32" y="-54" width="32" height="54" rx="5" fill="#E8993A" />
      <rect x="-34" y="-64" width="36" height="12" rx="3" fill={CREAM} stroke="#C9BCA0" />
      <rect x="-32" y="-40" width="32" height="22" fill={CREAM} />
      <path d="M-16 -36 L-16 -22 M-23 -29 L-9 -29" stroke="#C8553D" strokeWidth="4" />
      <g transform="translate(18 -26) rotate(-35)"><rect x="-15" y="-7" width="30" height="14" rx="7" fill={CREAM} stroke="#B9AF9C" strokeWidth="1.2" /><path d="M0 -7 L8 -7 A7 7 0 0 1 8 7 L0 7Z" fill="#C8553D" /></g>
      <ellipse cx="18" cy="-7" rx="11" ry="7" fill={CREAM} stroke="#B9AF9C" strokeWidth="1.2" /><path d="M12 -7 L24 -7" stroke="#B9AF9C" strokeWidth="1.2" />
    </g>
  );
}

function Earplugs() {
  return (
    <g>
      <Sh rx={30} />
      {[[-16, -18], [17, 18]].map(([x, a]) => (
        <g key={x} transform={`translate(${x} 0) rotate(${a} 0 -20)`}>
          <path d="M-9 -4 L-9 -30 C-9 -46 9 -46 9 -30 L9 -4 Q9 0 0 0 Q-9 0 -9 -4Z" fill="#F29B38" />
          <ellipse cx="0" cy="-4" rx="12" ry="5" fill="#E07F1F" />
          <path d="M-4 -30 Q-4 -38 1 -39" stroke="#FFD29A" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

function Mask() {
  return (
    <g>
      <Sh rx={34} />
      <path d="M-32 -32 C-48 -54 -30 -68 0 -66 C30 -68 48 -54 32 -32" fill="none" stroke="#6B7178" strokeWidth="3.5" />
      <path d="M-38 -34 C-36 -50 -16 -48 0 -45 C16 -48 36 -50 38 -34 C40 -12 18 -6 7 -20 Q0 -27 -7 -20 C-18 -6 -40 -12 -38 -34Z" fill="#4B4F86" />
      <path d="M-28 -30 Q-19 -21 -10 -30 M10 -30 Q19 -21 28 -30" stroke="#C9CCF0" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Curtain() {
  return (
    <g>
      <Sh rx={38} />
      <rect x="-28" y="-84" width="56" height="78" fill="#9FD4F2" />
      <path d="M-34 -86 L-3 -86 C-6 -58 -20 -48 -18 -36 C-14 -24 -10 -12 -8 -2 L-34 -2Z" fill="#B4574A" />
      <path d="M34 -86 L3 -86 C6 -58 20 -48 18 -36 C14 -24 10 -12 8 -2 L34 -2Z" fill="#B4574A" />
      <path d="M-27 -82 C-27 -55 -27 -45 -27 -4 M-16 -82 C-17 -62 -22 -52 -22 -42 M27 -82 C27 -55 27 -45 27 -4 M16 -82 C17 -62 22 -52 22 -42" stroke="#8F3F34" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M-33 -37 L-19 -37 M33 -37 L19 -37" stroke="#F4CF3A" strokeWidth="5" strokeLinecap="round" />
      <rect x="-40" y="-91" width="80" height="6" rx="3" fill={WOOD_D} />
    </g>
  );
}

function Stairs() {
  return (
    <g>
      <Sh rx={40} />
      <path d="M-38 0 L-38 -16 L-19 -16 L-19 -32 L0 -32 L0 -48 L19 -48 L19 -64 L38 -64 L38 0Z" fill="#C9B596" />
      {[[-38, -16], [-19, -32], [0, -48], [19, -64]].map(([x, y]) => <rect key={x} x={x - 2} y={y - 2} width="23" height="5" rx="2" fill={WOOD_D} />)}
    </g>
  );
}

function Tree() {
  return (
    <g>
      <Sh rx={28} />
      <path d="M-6 0 L-4 -40 L4 -40 L6 0Z" fill={WOOD_D} />
      <circle cx="-16" cy="-48" r="17" fill="#4E8B3A" />
      <circle cx="16" cy="-48" r="17" fill="#447C33" />
      <circle cx="0" cy="-64" r="23" fill="#5C9C46" />
      <path d="M-14 -70 Q-10 -81 1 -82" stroke="#8CC474" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
}

function House() {
  return (
    <g>
      <Sh rx={38} />
      <rect x="15" y="-72" width="9" height="20" fill={WOOD_D} />
      <rect x="-28" y="-46" width="56" height="46" fill="#F3E3CC" />
      <path d="M-38 -43 L0 -76 L38 -43Z" fill="#B4574A" />
      <rect x="-19" y="-27" width="15" height="27" rx="1.5" fill={WOOD} />
      <rect x="6" y="-33" width="16" height="15" rx="1.5" fill="#9FD4F2" stroke={CREAM} strokeWidth="2" />
      <path d="M14 -33 L14 -18 M6 -25.5 L22 -25.5" stroke={CREAM} strokeWidth="1.5" />
    </g>
  );
}

/** A plain banknote over two coins. The label is written on the note. */
function Money({ label = "" }) {
  return (
    <g>
      <Sh rx={38} />
      <rect x="-36" y="-52" width="72" height="36" rx="4" fill="#8FBF8A" />
      <rect x="-32" y="-48" width="64" height="28" rx="3" fill="#D5EAD0" />
      {label ? <Words text={label} y={-34} w={58} max={15} fill="#2F5C33" /> : <circle cx="0" cy="-34" r="10" fill="#8FBF8A" />}
      {[10, 26].map((x) => <g key={x}><circle cx={x} cy="-11" r="11" fill="#E0AE35" /><circle cx={x} cy="-11" r="7" fill="#F4CF5A" /></g>)}
    </g>
  );
}

export default {
  bed: Bed, lamp: Lamp, window: WindowPane, sun: Sun, moon: Moon, fan: Fan, thermometer: Thermometer, bottlewater: BottleWater, mug: Mug,
  shoe: Shoe, bike: Bike, dumbbell: Dumbbell, chair: Chair, door: Door, cart: Cart, shopbag: ShopBag, fridge: Fridge, freezer: Freezer,
  sink: Sink, soap: Soap, bandage: Bandage, icepack: IcePack, pills: Pills, earplugs: Earplugs, mask: Mask, curtain: Curtain,
  stairs: Stairs, tree: Tree, house: House, money: Money,
};
