// More drawn objects for the picture steps: food, tools, places and everyday things. Same rules as objects.jsx:
// foot at (0, 0), growing upward, about 60 wide; flat and soft-shaded; plain words, no brands, no people's faces.
const STEEL = "#C9CED3", STEEL_D = "#AEB5BC", INK = "#2C2A26", PAPER = "#FFFDF7";
const Sh = ({ rx = 30 }) => <ellipse cx="0" cy="1.5" rx={rx} ry="4.5" fill="#5B4630" opacity=".17" />;
const T = ({ y, size = 10, fill = INK, children, x = 0 }) => <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight="800" fill={fill}>{children}</text>;

// ---------------------------------------------------------------- food
function Banana() {
  return (<g><Sh rx={30} />
    <path d="M-30 -22 C-22 0 16 4 31 -24 C33 -27 30 -30 28 -27 C16 -10 -12 -12 -24 -26 C-27 -29 -32 -26 -30 -22Z" fill="#F3CE3E" />
    <path d="M-22 -19 C-10 -8 12 -8 24 -22" stroke="#FBE98A" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M28 -27 L33 -33" stroke="#7A5B2A" strokeWidth="4" strokeLinecap="round" /></g>);
}
function Apple({ color = "#D9482F" }) {
  return (<g><Sh rx={24} />
    <path d="M0 -40 C10 -48 27 -42 27 -24 C27 -9 15 0 6 0 C3 0 2 -2 0 -2 C-2 -2 -3 0 -6 0 C-15 0 -27 -9 -27 -24 C-27 -42 -10 -48 0 -40Z" fill={color} />
    <path d="M-18 -28 C-17 -35 -12 -39 -7 -39" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity=".5" />
    <path d="M0 -40 C0 -46 2 -50 5 -53" stroke="#6B4A2A" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M4 -48 C10 -56 18 -54 20 -50 C14 -46 8 -45 4 -48Z" fill="#4E8B3A" /></g>);
}
function Orange() {
  return (<g><Sh rx={24} /><circle cx="0" cy="-24" r="24" fill="#F08A2E" /><path d="M-15 -30 C-13 -37 -8 -41 -2 -42" stroke="#F9B872" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="3" cy="-46" r="2.5" fill="#4E8B3A" /></g>);
}
function Greens() {
  return (<g><Sh rx={30} />
    {[-22, -8, 8, 22].map((x, i) => <path key={x} d={`M${x * 0.25} -4 C${x - 14} -24 ${x - 10} -52 ${x} -60 C${x + 10} -52 ${x + 14} -24 ${x * 0.25} -4Z`} fill={i % 2 ? "#3F7D33" : "#57A044"} />)}
    {[-22, -8, 8, 22].map((x) => <path key={x} d={`M${x * 0.25} -6 L${x} -54`} stroke="#CFE6B8" strokeWidth="1.6" strokeLinecap="round" />)}
    <rect x="-10" y="-12" width="20" height="6" rx="3" fill="#B98A5A" /></g>);
}
function Carrot() {
  return (<g><Sh rx={30} />
    <g transform="rotate(-62 0 -20)"><path d="M-9 -46 C-9 -52 9 -52 9 -46 L2 4 C1 8 -1 8 -2 4Z" fill="#EC7F2B" />
      <path d="M-6 -34 L2 -34 M-4 -20 L4 -20 M-3 -8 L2 -8" stroke="#C7621A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M0 -50 C-10 -62 -12 -66 -8 -70 C-4 -64 -1 -60 0 -52 C1 -62 4 -68 8 -70 C11 -64 8 -58 0 -50Z" fill="#4E8B3A" /></g></g>);
}
function Cucumber() {
  return (<g><Sh rx={32} /><rect x="-32" y="-22" width="64" height="20" rx="10" fill="#4F9A3F" /><path d="M-24 -17 L22 -17" stroke="#8BC777" strokeWidth="3" strokeLinecap="round" />
    <circle cx="20" cy="-34" r="11" fill="#CDE8B0" stroke="#4F9A3F" strokeWidth="3" /><circle cx="20" cy="-34" r="3" fill="#EAF5D8" /></g>);
}
function Rotis({ n = 3 }) {
  return (<g><Sh rx={32} />{Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`translate(${i % 2 ? 2 : -2} ${-i * 5})`}><ellipse cx="0" cy="-8" rx="31" ry="9" fill="#C99B5A" /><ellipse cx="0" cy="-10" rx="31" ry="9" fill="#E7C587" />
      {i === n - 1 && [[-12, -12], [6, -8], [14, -13], [-2, -14]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="3.2" ry="1.6" fill="#B98244" opacity=".8" />)}</g>))}</g>);
}
function Paneer() {
  return (<g><Sh rx={28} />{[[-16, 0], [10, 0], [-3, -16]].map(([x, y]) => (
    <g key={x} transform={`translate(${x} ${y})`}><path d="M-11 -18 L11 -18 L11 0 L-11 0Z" fill="#FBF4DF" /><path d="M-11 -18 L-5 -24 L17 -24 L11 -18Z" fill="#FFFDF2" /><path d="M11 -18 L17 -24 L17 -6 L11 0Z" fill="#E8DDBE" /></g>))}</g>);
}
function Egg({ boiled = false }) {
  return (<g><Sh rx={20} />{boiled ? <><ellipse cx="0" cy="-17" rx="20" ry="17" fill="#FFFDF7" /><circle cx="0" cy="-17" r="9" fill="#F2B63A" /><ellipse cx="0" cy="-17" rx="20" ry="17" fill="none" stroke="#E6DFCF" strokeWidth="1.5" /></>
    : <><ellipse cx="0" cy="-22" rx="17" ry="22" fill="#F1DFC6" /><path d="M-9 -32 C-7 -38 -3 -41 1 -41" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" /></>}</g>);
}
function Fish() {
  return (<g><Sh rx={32} /><path d="M-30 -18 C-16 -36 12 -34 20 -18 C12 -2 -16 0 -30 -18Z" fill="#7FA7BD" /><path d="M18 -18 L33 -31 L30 -18 L33 -5Z" fill="#6791A8" />
    <path d="M-12 -30 C-6 -22 -6 -14 -12 -6" stroke="#A9C7D6" strokeWidth="2" fill="none" /><circle cx="-21" cy="-20" r="2.6" fill={INK} /></g>);
}
function Chicken() {
  return (<g><Sh rx={28} /><g transform="rotate(-28 0 -20)"><rect x="14" y="-24" width="24" height="7" rx="3.5" fill="#F3EBDD" /><circle cx="38" cy="-25" r="5" fill="#F3EBDD" /><circle cx="38" cy="-16" r="5" fill="#F3EBDD" />
    <path d="M-26 -20 C-26 -38 4 -40 18 -26 C22 -22 22 -18 18 -15 C4 -2 -26 -4 -26 -20Z" fill="#C9813F" /><path d="M-16 -27 C-8 -33 2 -32 9 -27" stroke="#E3A768" strokeWidth="3.5" fill="none" strokeLinecap="round" /></g></g>);
}
function Nuts() {
  return (<g><Sh rx={28} />{[[-14, -8, 20], [8, -7, -30], [-2, -20, 70], [18, -19, 10], [-20, -22, -50]].map(([x, y, r], i) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-9 0 C-9 -7 9 -9 10 0 C9 7 -9 6 -9 0Z" fill={i % 2 ? "#B9814A" : "#C99458"} /><path d="M-5 -1 C0 -4 4 -3 7 0" stroke="#8E5E30" strokeWidth="1.2" fill="none" /></g>))}</g>);
}
function Legumes({ color = "#D9A93A" }) {
  return (<g><Sh rx={28} /><path d="M-26 -4 C-20 -22 20 -22 26 -4 C16 2 -16 2 -26 -4Z" fill={color} />{[[-12, -8], [0, -14], [12, -8], [-4, -5], [6, -11]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="4.5" ry="3.4" fill="#fff" opacity=".28" />)}</g>);
}
function Laddoo() {
  return (<g><Sh rx={28} />{[[-14, -12], [14, -12], [0, -32]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="13" fill="#E3A02E" /><circle cx={x - 4} cy={y - 4} r="3" fill="#F5C96A" /><circle cx={x + 4} cy={y + 2} r="1.6" fill="#8E5E30" /></g>)}</g>);
}
function Samosa() {
  return (<g><Sh rx={30} /><path d="M-28 0 L0 -40 L28 0 C14 5 -14 5 -28 0Z" fill="#D49A47" /><path d="M-20 -4 L0 -32" stroke="#EDC37F" strokeWidth="3" strokeLinecap="round" /><path d="M-24 -1 C-12 3 12 3 24 -1" stroke="#B57A2E" strokeWidth="2.5" fill="none" strokeLinecap="round" /></g>);
}
function Packet({ label = "Chips", color = "#E0563F" }) {
  return (<g><Sh rx={26} /><path d="M-22 -4 C-25 -30 -25 -50 -22 -70 L22 -70 C25 -50 25 -30 22 -4Z" fill={color} /><path d="M-22 -70 L22 -70 L20 -64 L-20 -64Z" fill="#000" opacity=".18" /><path d="M-22 -4 L22 -4 L20 -10 L-20 -10Z" fill="#000" opacity=".18" />
    <rect x="-17" y="-50" width="34" height="24" rx="3" fill={PAPER} /><T y={-38} size={Math.min(11, 30 / (label.length * 0.6))}>{label}</T></g>);
}
function Chai() {
  return (<g><Sh rx={24} /><path d="M18 -30 C32 -30 32 -10 16 -10" fill="none" stroke="#E9E2D0" strokeWidth="5" strokeLinecap="round" />
    <path d="M-20 -36 L20 -36 L16 -4 Q15 0 10 0 L-10 0 Q-15 0 -16 -4Z" fill={PAPER} /><ellipse cx="0" cy="-36" rx="20" ry="5.5" fill="#E9E2D0" /><ellipse cx="0" cy="-35.5" rx="17" ry="4" fill="#B9753B" />
    <path d="M-6 -46 C-10 -52 -2 -56 -6 -62 M6 -46 C2 -52 10 -56 6 -62" stroke="#B8B0A0" strokeWidth="2.2" fill="none" strokeLinecap="round" /></g>);
}
function WaterBottle() {
  return (<g><Sh rx={18} /><rect x="-13" y="-62" width="26" height="62" rx="7" fill="#9DD3EA" /><rect x="-13" y="-62" width="26" height="62" rx="7" fill="#fff" opacity=".25" /><rect x="-8" y="-74" width="16" height="14" rx="3" fill="#3E7CB1" /><path d="M-7 -52 L-7 -12" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" /></g>);
}
function SaltShaker({ label = "Salt" }) {
  return (<g><Sh rx={18} /><path d="M-14 0 L-12 -40 L12 -40 L14 0Z" fill="#F4F1EA" /><path d="M-12 -40 C-12 -54 12 -54 12 -40Z" fill={STEEL} />{[-5, 0, 5].map((x) => <circle key={x} cx={x} cy={-46} r="1.3" fill="#6B7178" />)}<T y={-20} size={8.5}>{label}</T></g>);
}
function Sugar() {
  return (<g><Sh rx={26} />{[[-14, 0], [6, 0], [-4, -15]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><rect x="-9" y="-15" width="18" height="15" rx="2" fill="#FFFFFF" /><rect x="-9" y="-15" width="18" height="15" rx="2" fill="none" stroke="#DCD6C8" strokeWidth="1.3" /></g>)}</g>);
}
function Soda({ label = "Soda", color = "#C8372D" }) {
  return (<g><Sh rx={18} /><rect x="-15" y="-56" width="30" height="56" rx="5" fill={color} /><rect x="-13" y="-60" width="26" height="6" rx="2" fill={STEEL} /><rect x="7" y="-56" width="8" height="56" rx="4" fill="#000" opacity=".1" /><T y={-28} size={8.5} fill="#fff">{label}</T></g>);
}

// ---------------------------------------------------------------- tools and containers
function Board({ on }) {
  return (<g><Sh rx={42} /><path d="M-42 -6 L34 -6 L42 0 L-34 0Z" fill="#B98A5A" /><path d="M-44 -12 L36 -12 L42 -6 L-38 -6Z" fill="#D7AB79" /><circle cx="30" cy="-9" r="2.5" fill="#A9784A" />{on}</g>);
}
function Knife() {
  return (<g><g transform="rotate(-20 0 -10)"><path d="M-34 -14 L10 -14 L10 -6 L-22 -6Z" fill={STEEL} /><path d="M-34 -14 L10 -14" stroke="#fff" strokeWidth="1.5" opacity=".7" /><rect x="10" y="-16" width="26" height="11" rx="4" fill="#3B3936" /></g></g>);
}
function Basket({ items = 3 }) {
  const C = ["#57A044", "#E0563F", "#F3CE3E", "#EC7F2B"];
  return (<g><Sh rx={34} />{Array.from({ length: Math.min(4, items) }, (_, i) => <circle key={i} cx={-18 + i * 12} cy={-40 - (i % 2) * 6} r="10" fill={C[i]} />)}
    <path d="M-32 -40 L32 -40 L26 -2 Q25 0 22 0 L-22 0 Q-25 0 -26 -2Z" fill="#C99458" /><path d="M-30 -28 L30 -28 M-28 -15 L28 -15" stroke="#A9784A" strokeWidth="2.5" /><path d="M-22 -40 C-22 -72 22 -72 22 -40" fill="none" stroke="#A9784A" strokeWidth="4" /></g>);
}
function GroceryBag({ label = "" }) {
  return (<g><Sh rx={28} /><path d="M-8 -58 L-2 -74 L6 -60Z" fill="#57A044" /><rect x="6" y="-70" width="10" height="16" rx="3" fill="#E0563F" />
    <path d="M-26 -56 L26 -56 L23 0 L-23 0Z" fill="#D9BE94" /><path d="M12 -56 L26 -56 L23 0 L13 0Z" fill="#000" opacity=".07" /><path d="M-12 -56 C-12 -44 12 -44 12 -56" fill="none" stroke="#B49665" strokeWidth="3" />{label && <T y={-22} size={9}>{label}</T>}</g>);
}
function Fridge({ open = false }) {
  return (<g><Sh rx={30} /><rect x="-26" y="-92" width="52" height="92" rx="5" fill="#E8EDEF" /><rect x="-26" y="-60" width="52" height="3" fill="#B9C4C9" /><rect x="16" y="-84" width="4" height="16" rx="2" fill="#8E9AA1" /><rect x="16" y="-50" width="4" height="22" rx="2" fill="#8E9AA1" />
    {open && <><rect x="-22" y="-56" width="44" height="52" rx="2" fill="#FFF7DC" />{[-40, -22].map((y) => <rect key={y} x="-22" y={y} width="44" height="2" fill="#B9C4C9" />)}<circle cx="-10" cy="-46" r="5" fill="#E0563F" /><rect x="2" y="-52" width="10" height="12" rx="2" fill="#57A044" /><rect x="-16" y="-34" width="14" height="12" rx="2" fill="#F3CE3E" /></>}</g>);
}
function Box({ label = "Dal", color = "#9DD3EA", lid = "#3E7CB1" }) {
  return (<g><Sh rx={30} /><rect x="-27" y="-34" width="54" height="34" rx="5" fill={color} /><rect x="-27" y="-34" width="54" height="34" rx="5" fill="#fff" opacity=".3" /><rect x="-30" y="-40" width="60" height="9" rx="3.5" fill={lid} /><rect x="-18" y="-25" width="36" height="17" rx="2" fill={PAPER} /><T y={-16.5} size={Math.min(10, 32 / (label.length * 0.6))}>{label}</T></g>);
}
function Tiffin() {
  return (<g><Sh rx={24} />{[0, -20, -40].map((y) => <g key={y}><rect x="-20" y={y - 20} width="40" height="19" rx="4" fill={STEEL} /><rect x="-20" y={y - 20} width="40" height="5" rx="2.5" fill="#E3E7EA" /></g>)}
    <path d="M-24 -4 L-24 -66 Q-24 -74 -14 -74 L14 -74 Q24 -74 24 -66 L24 -4" fill="none" stroke={STEEL_D} strokeWidth="3.5" /><rect x="-8" y="-82" width="16" height="7" rx="3" fill="#3B3936" /></g>);
}
function Cooker() {
  return (<g><Sh rx={40} /><rect x="34" y="-38" width="22" height="7" rx="3" fill="#3B3936" /><rect x="-44" y="-38" width="12" height="7" rx="3" fill="#3B3936" /><path d="M-34 -42 L34 -42 L32 -4 Q31 0 26 0 L-26 0 Q-31 0 -32 -4Z" fill="#B4BBC2" /><path d="M-36 -42 C-36 -56 36 -56 36 -42Z" fill={STEEL} /><rect x="-5" y="-64" width="10" height="12" rx="3" fill="#3B3936" /><path d="M20 -42 L34 -42 L32 -4 Q31 0 26 0 L18 0Z" fill="#000" opacity=".08" /></g>);
}
function Plate({ fill }) {
  return (<g><Sh rx={36} /><ellipse cx="0" cy="-8" rx="36" ry="11" fill="#E3DED2" /><ellipse cx="0" cy="-10" rx="36" ry="11" fill={PAPER} /><ellipse cx="0" cy="-10" rx="25" ry="7" fill={fill || "#F1ECE0"} /></g>);
}
function Timer({ label = "10" }) {
  return (<g><Sh rx={24} /><circle cx="0" cy="-28" r="26" fill="#E0563F" /><circle cx="0" cy="-28" r="20" fill={PAPER} /><rect x="-5" y="-62" width="10" height="8" rx="2" fill="#3B3936" /><T y={-27} size={15}>{label}</T></g>);
}

// ---------------------------------------------------------------- everyday things
function Phone({ line = "", bell = false, call = false }) {
  return (<g><Sh rx={22} /><rect x="-21" y="-80" width="42" height="80" rx="7" fill="#2E3238" /><rect x="-17.5" y="-73" width="35" height="64" rx="3" fill="#EAF3F4" />
    {bell && <g transform="translate(0 -52)"><path d="M-9 4 C-9 -10 9 -10 9 4 L12 8 L-12 8Z" fill="#F2A93B" /><circle cx="0" cy="11" r="3" fill="#F2A93B" /></g>}
    {call && <g transform="translate(0 -46)"><circle r="12" fill="#2F7A4F" /><path d="M-5 -5 C-5 2 -2 5 5 5 L6 2 L3 0 L1 2 C-1 1 -2 0 -3 -2 L-1 -4 L-3 -7Z" fill="#fff" /></g>}
    {line && String(line).split("|").map((l, i) => <T key={i} y={(bell || call ? -28 : -48) + i * 10} size={Math.min(8.5, 31 / (l.length * 0.58))}>{l}</T>)}</g>);
}
function Calendar({ day = "", mark = "" }) {
  return (<g><Sh rx={28} /><rect x="-27" y="-58" width="54" height="58" rx="5" fill={PAPER} /><path d="M-27 -53 Q-27 -58 -22 -58 L22 -58 Q27 -58 27 -53 L27 -42 L-27 -42Z" fill="#C8553D" />{[-14, 14].map((x) => <rect key={x} x={x - 2} y="-64" width="4" height="11" rx="2" fill="#6B7178" />)}
    {day && <T y={-50} size={8.5} fill="#fff">{day}</T>}{mark ? <T y={-21} size={mark.length > 2 ? 13 : 22}>{mark}</T>
      : [0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={-21 + c * 11} y={-36 + r * 11} width="8" height="7" rx="1.5" fill={r === 1 && c === 2 ? "#C8553D" : "#DDD6C6"} />))}</g>);
}
function Shoe() {
  return (<g><Sh rx={34} /><path d="M-32 -22 C-22 -22 -16 -30 -8 -30 L6 -16 C18 -12 32 -12 33 -4 L33 0 L-32 0Z" fill="#3E7CB1" /><path d="M-32 -5 L33 -5 L33 0 L-32 0Z" fill={PAPER} /><path d="M-6 -24 L0 -18 M0 -27 L6 -21" stroke={PAPER} strokeWidth="2.5" strokeLinecap="round" /></g>);
}
function Bed() {
  return (<g><Sh rx={42} /><rect x="-42" y="-40" width="8" height="40" rx="3" fill="#8E5E30" /><rect x="34" y="-26" width="8" height="26" rx="3" fill="#8E5E30" /><rect x="-38" y="-20" width="76" height="12" rx="3" fill="#EFE9DC" /><rect x="-36" y="-30" width="22" height="11" rx="5" fill={PAPER} /><path d="M-12 -30 L38 -30 L38 -18 L-12 -18Z" fill="#5C7FB3" /><rect x="-38" y="-9" width="76" height="5" fill="#A9784A" /></g>);
}
function Moon() { return (<g><path d="M8 -54 A22 22 0 1 0 20 -18 A17 17 0 1 1 8 -54Z" fill="#F3D36B" /><circle cx="-22" cy="-52" r="1.8" fill="#F3D36B" /><circle cx="22" cy="-58" r="1.4" fill="#F3D36B" /></g>); }
function Sun() { return (<g><circle cx="0" cy="-34" r="15" fill="#F2A93B" />{Array.from({ length: 8 }, (_, i) => <line key={i} x1="0" y1="-55" x2="0" y2="-62" transform={`rotate(${i * 45} 0 -34)`} stroke="#F2A93B" strokeWidth="4" strokeLinecap="round" />)}</g>); }
function Bubble({ text = "", color = "#FFFDF7", flip = false }) {
  const lines = String(text).split("|"), w = Math.max(40, Math.max(...lines.map((l) => l.length)) * 6.2 + 18), h = lines.length * 13 + 14;
  return (<g><rect x={-w / 2} y={-h - 12} width={w} height={h} rx="10" fill={color} stroke="#D9CDB6" strokeWidth="1.4" /><path d={`M${flip ? 6 : -6} -13 L${flip ? 14 : -14} 0 L${flip ? -6 : 6} -13Z`} fill={color} />
    {lines.map((l, i) => <T key={i} y={-h - 12 + 13.5 + i * 13} size={10.5}>{l}</T>)}</g>);
}
function Notebook({ lines = [], title = "" }) {
  return (<g><Sh rx={28} /><rect x="-27" y="-70" width="54" height="70" rx="4" fill={PAPER} /><rect x="-27" y="-70" width="54" height="70" rx="4" fill="none" stroke="#DDD2BB" strokeWidth="1.2" /><rect x="-27" y="-70" width="8" height="70" rx="3" fill="#3E7CB1" />
    {title && <T x={4} y={-59} size={8.5} fill="#B4442C">{title}</T>}
    {[0, 1, 2, 3].map((i) => (lines[i] ? <text key={i} x="-15" y={-45 + i * 12} dominantBaseline="central" fontSize={Math.min(8, 38 / (lines[i].length * 0.56))} fontWeight="700" fill={INK}>{lines[i]}</text> : <line key={i} x1="-14" x2="20" y1={-45 + i * 12} y2={-45 + i * 12} stroke="#9FB7C9" strokeWidth="2" strokeLinecap="round" />))}</g>);
}
function Pencil() { return (<g><g transform="rotate(35 0 -20)"><rect x="-4" y="-52" width="8" height="44" fill="#F2B63A" /><path d="M-4 -8 L0 2 L4 -8Z" fill="#E9D2A6" /><rect x="-4" y="-58" width="8" height="7" rx="2" fill="#E58C8C" /></g></g>); }
function List({ lines = ["", "", ""], ticks = 0, title = "" }) {
  return (<g><Sh rx={26} /><rect x="-25" y="-72" width="50" height="72" rx="3" fill={PAPER} /><rect x="-25" y="-72" width="50" height="72" rx="3" fill="none" stroke="#DDD2BB" strokeWidth="1.2" />
    {title && <T y={-62} size={8.5} fill="#B4442C">{title}</T>}
    {lines.slice(0, 4).map((l, i) => { const y = -48 + i * 13; return (<g key={i}><rect x="-20" y={y - 4} width="8" height="8" rx="2" fill={i < ticks ? "#2F7A4F" : "none"} stroke={i < ticks ? "#2F7A4F" : "#8E9AA1"} strokeWidth="1.4" />
      {i < ticks && <path d={`M-18 ${y} L-16.5 ${y + 2} L-13.5 ${y - 2}`} stroke="#fff" strokeWidth="1.5" fill="none" />}
      {l ? <text x="-8" y={y} dominantBaseline="central" fontSize={Math.min(8, 30 / (l.length * 0.56))} fontWeight="700" fill={INK}>{l}</text> : <line x1="-8" x2="19" y1={y} y2={y} stroke="#9FB7C9" strokeWidth="2" strokeLinecap="round" />}</g>); })}</g>);
}
function Magnifier() { return (<g><Sh rx={22} /><path d="M10 -22 L28 -2" stroke="#8E5E30" strokeWidth="8" strokeLinecap="round" /><circle cx="-4" cy="-38" r="21" fill="#EAF3F4" opacity=".7" /><circle cx="-4" cy="-38" r="21" fill="none" stroke="#3B4A6B" strokeWidth="5" /><path d="M-16 -44 C-14 -50 -9 -53 -4 -53" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" /></g>); }
function LabelCard({ title = "Nutrition", rows = ["Fibre", "Sodium", "Protein"], mark = -1 }) {
  return (<g><Sh rx={28} /><rect x="-28" y="-76" width="56" height="76" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.6" /><T y={-66} size={8}>{title}</T><rect x="-24" y="-60" width="48" height="2.5" fill={INK} />
    {rows.slice(0, 4).map((r, i) => (<g key={i}>{i === mark && <rect x="-26" y={-55 + i * 13} width="52" height="12" rx="2" fill="#F2D98C" />}<text x="-22" y={-49 + i * 13} dominantBaseline="central" fontSize={Math.min(8, 44 / (r.length * 0.56))} fontWeight="700" fill={INK}>{r}</text></g>))}</g>);
}
function Steth() { return (<g><Sh rx={26} /><path d="M-16 -64 L-16 -40 C-16 -22 12 -22 12 -40 L12 -64" fill="none" stroke="#3B4A6B" strokeWidth="4.5" strokeLinecap="round" /><path d="M-2 -26 C-2 -6 22 -4 22 -22" fill="none" stroke="#3B4A6B" strokeWidth="4.5" strokeLinecap="round" /><circle cx="22" cy="-28" r="8" fill={STEEL} /><circle cx="22" cy="-28" r="3.5" fill="#6B7178" /><circle cx="-16" cy="-66" r="3.5" fill={INK} /><circle cx="12" cy="-66" r="3.5" fill={INK} /></g>); }
function Pills({ label = "" }) { return (<g><Sh rx={18} /><rect x="-15" y="-44" width="30" height="44" rx="5" fill="#E7903A" /><rect x="-15" y="-44" width="30" height="44" rx="5" fill="#fff" opacity=".2" /><rect x="-17" y="-54" width="34" height="12" rx="3" fill={PAPER} /><rect x="-15" y="-32" width="30" height="20" fill={PAPER} />{label ? <T y={-22} size={Math.min(8, 27 / (label.length * 0.58))}>{label}</T> : <path d="M-9 -26 L9 -26 M-9 -19 L5 -19" stroke="#8E9AA1" strokeWidth="2" strokeLinecap="round" />}</g>); }
function Dumbbell() { return (<g><Sh rx={34} /><rect x="-20" y="-17" width="40" height="7" rx="3" fill="#6B7178" />{[-1, 1].map((s) => <g key={s}><rect x={s * 26 - 6} y="-27" width="12" height="27" rx="3" fill="#3B3936" /><rect x={s * 35 - 4} y="-22" width="8" height="17" rx="3" fill="#55524E" /></g>)}</g>); }
function Mat() { return (<g><Sh rx={38} /><path d="M-40 -4 L24 -4 L40 -14 L-24 -14Z" fill="#7FB58A" /><circle cx="-30" cy="-12" r="11" fill="#5E9A6B" /><circle cx="-30" cy="-12" r="5" fill="#7FB58A" /></g>); }
function Stairs() { return (<g><Sh rx={36} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-36 + i * 18} y={-14 - i * 14} width={72 - i * 18} height="14" fill={i % 2 ? "#C9B28C" : "#B89C70"} />)}</g>); }
function Tv() { return (<g><Sh rx={34} /><rect x="-34" y="-56" width="68" height="44" rx="4" fill="#2E3238" /><rect x="-30" y="-52" width="60" height="36" rx="2" fill="#6F8FB3" /><rect x="-4" y="-12" width="8" height="8" fill="#55524E" /><rect x="-16" y="-4" width="32" height="4" rx="2" fill="#55524E" /></g>); }
function Laptop() { return (<g><Sh rx={36} /><rect x="-28" y="-46" width="56" height="38" rx="3" fill="#2E3238" /><rect x="-24" y="-42" width="48" height="30" rx="1.5" fill="#DCE9EC" /><path d="M-36 -8 L36 -8 L32 0 L-32 0Z" fill={STEEL} /></g>); }
function Book({ title = "", color = "#5C7FB3" }) { return (<g><Sh rx={26} /><rect x="-24" y="-66" width="48" height="66" rx="3" fill={color} /><rect x="-24" y="-66" width="7" height="66" rx="3" fill="#000" opacity=".15" /><rect x="-12" y="-52" width="30" height="20" rx="2" fill={PAPER} />{title && <T x={3} y={-42} size={Math.min(8.5, 27 / (title.length * 0.58))}>{title}</T>}</g>); }
function Coins() { return (<g><Sh rx={26} />{[[-12, 0, 3], [12, 0, 2]].map(([x, , n]) => Array.from({ length: n }, (_, i) => <g key={`${x}${i}`}><ellipse cx={x} cy={-4 - i * 6} rx="13" ry="5" fill="#C99A2E" /><ellipse cx={x} cy={-6 - i * 6} rx="13" ry="5" fill="#EBC453" /></g>))}</g>); }
function PriceTag({ text = "" }) { return (<g><Sh rx={22} /><g transform="rotate(-12 0 -20)"><path d="M-24 -34 L12 -34 L26 -20 L12 -6 L-24 -6Z" fill="#F2D98C" /><circle cx="14" cy="-20" r="3" fill="#F7E9D2" /><T x={-6} y={-20} size={Math.min(11, 28 / (Math.max(1, text.length) * 0.6))}>{text}</T></g></g>); }
function Door() { return (<g><Sh rx={26} /><rect x="-24" y="-90" width="48" height="90" rx="2" fill="#B98A5A" /><rect x="-18" y="-84" width="36" height="34" rx="2" fill="#CFA06C" /><rect x="-18" y="-44" width="36" height="38" rx="2" fill="#CFA06C" /><circle cx="15" cy="-46" r="3.2" fill="#F2B63A" /></g>); }
function Chair() { return (<g><Sh rx={24} /><rect x="-20" y="-76" width="6" height="76" rx="2" fill="#8E5E30" /><rect x="-20" y="-76" width="34" height="26" rx="4" fill="#A9784A" /><rect x="-22" y="-38" width="44" height="8" rx="3" fill="#A9784A" /><rect x="14" y="-32" width="6" height="32" rx="2" fill="#8E5E30" /></g>); }
function Bus() { return (<g><Sh rx={40} /><rect x="-40" y="-52" width="80" height="44" rx="8" fill="#F2A93B" />{[-30, -12, 6].map((x) => <rect key={x} x={x} y="-44" width="14" height="14" rx="2" fill="#DCE9EC" />)}<rect x="24" y="-44" width="12" height="30" rx="2" fill="#DCE9EC" /><rect x="-40" y="-22" width="80" height="4" fill="#C8553D" />{[-22, 22].map((x) => <g key={x}><circle cx={x} cy="-7" r="8" fill="#2E3238" /><circle cx={x} cy="-7" r="3" fill={STEEL} /></g>)}</g>); }
function Heart() { return (<g><path d="M0 -8 C-30 -28 -22 -54 -8 -54 C-3 -54 0 -50 0 -46 C0 -50 3 -54 8 -54 C22 -54 30 -28 0 -8Z" fill="#D9534F" /><path d="M-14 -44 C-12 -48 -9 -49 -6 -49" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".6" /></g>); }
function Sign({ text = "", color = "#3E7CB1" }) { const lines = String(text).split("|"); const w = Math.max(44, Math.max(...lines.map((l) => l.length)) * 6.4 + 16);
  return (<g><Sh rx={10} /><rect x="-2.5" y="-40" width="5" height="40" fill="#8E5E30" /><rect x={-w / 2} y={-44 - lines.length * 13 - 8} width={w} height={lines.length * 13 + 10} rx="5" fill={color} />{lines.map((l, i) => <T key={i} y={-44 - lines.length * 13 + 4 + i * 13} size={10.5} fill="#fff">{l}</T>)}</g>); }

export const OBJECTS2 = { banana: Banana, apple: Apple, orange: Orange, greens: Greens, carrot: Carrot, cucumber: Cucumber, rotis: Rotis, paneer: Paneer, egg: Egg, fish: Fish, chicken: Chicken,
  nuts: Nuts, legumes: Legumes, laddoo: Laddoo, samosa: Samosa, packet: Packet, chai: Chai, waterbottle: WaterBottle, shaker: SaltShaker, sugar: Sugar, soda: Soda,
  board: Board, knife: Knife, basket: Basket, grocerybag: GroceryBag, fridge: Fridge, box: Box, tiffin: Tiffin, cooker: Cooker, plate: Plate, timer: Timer,
  phone: Phone, calendar: Calendar, shoe: Shoe, bed: Bed, moon: Moon, sun: Sun, bubble: Bubble, notebook: Notebook, pencil: Pencil, list: List, magnifier: Magnifier, labelcard: LabelCard,
  steth: Steth, pills: Pills, dumbbell: Dumbbell, mat: Mat, stairs: Stairs, tv: Tv, laptop: Laptop, book: Book, coins: Coins, pricetag: PriceTag, door: Door, chair: Chair, bus: Bus, heart: Heart, sign: Sign };
