// People and "information" drawings for the picture steps. Same style as objects.jsx: flat, soft-shaded, no outlines,
// unbranded. Every drawing has its foot at (0, 0), grows upward, about 60 wide and up to 95 tall, with a small shadow.

const INK = "#2C2A26", SKIN = "#C98E63", SKIN_D = "#B07A52", HAIR = "#3D2F27", PANTS = "#4B5563", PANTS_D = "#3A434F",
  SHOE = "#2F2B28", STEEL = "#C9CED3", STEEL_D = "#AEB5BC", PAPER = "#FFFDF7", WOOD = "#B98A5A", RED = "#B4442C";

const Sh = ({ rx = 30 }) => <ellipse cx="0" cy="1.5" rx={rx} ry="4.5" fill="#5B4630" opacity=".17" />;

/** A round-ended stroke through points: arms, legs, torso. */
const Limb = ({ d, c, w = 8 }) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
const Hand = ({ x, y }) => <circle cx={x} cy={y} r="3.8" fill={SKIN} />;
const Foot = ({ x, y, r = 0 }) => <ellipse cx={x} cy={y} rx="7" ry="3.6" fill={SHOE} transform={r ? `rotate(${r} ${x} ${y})` : undefined} />;

/** Head with hair and a friendly face. closed: eyes shut. mouth: smile | o | rest. */
function Head({ x = 0, y = 0, closed = false, mouth = "smile" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="0" cy="0" r="11" fill={SKIN} />
      <path d="M-11.3 0 C-13 -16 13 -16 11.3 0 C7 -6 -3 -4 -11.3 0Z" fill={HAIR} />
      {closed
        ? <path d="M-6.5 0.5 Q-4.5 2.5 -2.5 0.5 M2.5 0.5 Q4.5 2.5 6.5 0.5" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        : <><circle cx="-4" cy="0.5" r="1.4" fill={INK} /><circle cx="4" cy="0.5" r="1.4" fill={INK} /></>}
      {mouth === "o" ? <circle cx="0" cy="6" r="2" fill={INK} />
        : <path d={mouth === "rest" ? "M-2.5 5.5 L2.5 5.5" : "M-3.5 4.8 Q0 8 3.5 4.8"} stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />}
    </g>
  );
}

/** Upright torso from shoulders (y = top) down to the hips. */
const Torso = ({ c, top = -59, bottom = -32 }) => (
  <g>
    <path d={`M-11 ${bottom} L-11 ${top + 7} Q-11 ${top} -4 ${top} L4 ${top} Q11 ${top} 11 ${top + 7} L11 ${bottom}Z`} fill={c} />
    <path d={`M4 ${top} Q11 ${top} 11 ${top + 7} L11 ${bottom} L4 ${bottom}Z`} fill="#000" opacity=".08" />
  </g>
);

const standLegs = <>
  <Limb d="M-5 -32 L-7 -4" c={PANTS} /><Limb d="M5 -32 L7 -4" c={PANTS_D} />
  <Foot x={-8} y={-2} /><Foot x={8} y={-2} />
</>;

const POSES = {
  // On the back in water: flat body, head up at one end, arms out, a water line across.
  float: (c) => <>
    <rect x={-48} y={-34} width={96} height={34} rx={6} fill="#BFE3F2" />
    <Limb d="M6 -34 L26 -33 L42 -35" c={PANTS_D} />
    <Limb d="M-18 -36 L-6 -48 L4 -50" c={c} w={6} /><Hand x={5} y={-50} />
    <Limb d="M-24 -35 L8 -35" c={c} w={13} />
    <g transform="translate(-34 -37) rotate(-90)"><Head y={0} /></g>
    <path d="M-48 -30 q8 -5 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="#4E9CC4" strokeWidth="2.5" fill="none" />
  </>,

  stand: (s) => <>
    <Sh rx={20} />
    {standLegs}
    <Limb d="M-10 -54 L-16 -34" c={s} w={7} /><Limb d="M10 -54 L16 -34" c={s} w={7} />
    <Hand x={-16.5} y={-32} /><Hand x={16.5} y={-32} />
    <Torso c={s} />
    <Head y={-70} />
  </>,

  // Side-on stride, arms swinging, feet on the floor.
  walk: (s) => <>
    <Sh rx={28} />
    <Limb d="M-9 -53 L-16 -43 L-19 -34" c={s} w={7} /><Hand x={-19.5} y={-32} />
    <Limb d="M0 -32 L-9 -19 L-18 -5" c={PANTS_D} /><Foot x={-18} y={-3} r={22} />
    <Limb d="M0 -32 L10 -19 L13 -4" c={PANTS} /><Foot x={16} y={-2.5} />
    <Limb d="M1 -34 L3 -55" c={s} w={19} />
    <Limb d="M5 -53 L12 -42 L21 -39" c={s} w={7} /><Hand x={22.5} y={-39} />
    <Head x={5} y={-70} />
  </>,

  // On a chair, side-on, thighs level, hands in the lap.
  sit: (s) => <>
    <Sh rx={30} />
    <rect x="-23" y="-56" width="6" height="56" rx="2.5" fill={WOOD} />
    <rect x="-23" y="-27" width="34" height="6" rx="2.5" fill={WOOD} />
    <rect x="5" y="-23" width="5" height="23" rx="2" fill={WOOD} />
    <Limb d="M-9 -31 L15 -31 L16 -5" c={PANTS} w={9} /><Foot x={19} y={-3} />
    <Limb d="M-9 -34 L-9 -55" c={s} w={18} />
    <Limb d="M-7 -52 L-2 -39 L9 -36" c={s} w={7} /><Hand x={11} y={-36} />
    <Head x={-8} y={-69} />
  </>,

  // Both arms up and leaning to one side.
  stretch: (s) => <>
    <Sh rx={22} />
    {standLegs}
    <Limb d="M0 -33 Q0 -46 5 -55" c={s} w={20} />
    <Limb d="M-3 -55 Q-12 -73 3 -88" c={s} w={7} /><Limb d="M12 -54 Q24 -72 19 -86" c={s} w={7} />
    <Hand x={4} y={-89} /><Hand x={19} y={-88} />
    <Head x={8} y={-69} closed />
  </>,

  // A bar with weights pressed overhead, knees wide.
  lift: (s) => <>
    <Sh rx={32} />
    <Limb d="M-5 -30 L-14 -19 L-13 -4" c={PANTS} /><Limb d="M5 -30 L14 -19 L13 -4" c={PANTS_D} />
    <Foot x={-15} y={-2} /><Foot x={15} y={-2} />
    <Limb d="M-10 -51 L-20 -62 L-18 -80" c={s} w={7} /><Limb d="M10 -51 L20 -62 L18 -80" c={s} w={7} />
    <Torso c={s} top={-57} bottom={-29} />
    <Head y={-67} mouth="rest" />
    <rect x="-33" y="-84" width="66" height="4" rx="2" fill={STEEL_D} />
    {[-33, 26].map((x) => <rect key={x} x={x} y="-93" width="7" height="22" rx="3" fill="#55524E" />)}
    <Hand x={-18} y={-82} /><Hand x={18} y={-82} />
  </>,

  // Lying on the side in bed, eyes shut, under a blanket.
  sleep: (s) => <>
    <Sh rx={42} />
    <rect x="-42" y="-40" width="7" height="40" rx="3" fill={WOOD} />
    <rect x="-38" y="-16" width="78" height="10" rx="3" fill={PAPER} />
    <rect x="-38" y="-7" width="78" height="4" fill={WOOD} />
    <rect x="34" y="-6" width="5" height="6" fill={WOOD} />
    <ellipse cx="-23" cy="-20" rx="15" ry="6.5" fill="#DCE7F0" />
    <g transform="rotate(-12 -22 -29)"><Head x={-22} y={-29} closed mouth="rest" /></g>
    <path d="M-12 -16 C-14 -32 -2 -34 6 -30 C18 -24 30 -30 37 -22 L38 -14 L-12 -14Z" fill={s} />
    <path d="M-12 -16 C-14 -32 -2 -34 -4 -28 L-4 -14 L-12 -14Z" fill={PAPER} opacity=".75" />
    <text x="-2" y="-50" fontSize="11" fontWeight="800" fill="#6B7FA8">z</text>
    <text x="8" y="-61" fontSize="14" fontWeight="800" fill="#6B7FA8">z</text>
  </>,

  // At a counter, stirring a pot.
  cook: (s) => <>
    <Sh rx={38} />
    <Limb d="M-18 -32 L-20 -4" c={PANTS} /><Limb d="M-10 -32 L-8 -4" c={PANTS_D} />
    <Foot x={-19} y={-2} /><Foot x={-6} y={-2} />
    <g transform="translate(-14 0)">
      <Torso c={s} />
      <path d="M-7 -49 L7 -49 L10 -31 L-10 -31Z" fill={PAPER} />
      <Head y={-70} />
    </g>
    <rect x="1" y="-30" width="34" height="30" rx="2" fill={WOOD} />
    <rect x="-1" y="-34" width="38" height="5" rx="2" fill="#8E6840" />
    <path d="M6 -49 L32 -49 L30 -36 Q29 -34 27 -34 L11 -34 Q9 -34 8 -36Z" fill="#8E969E" />
    <ellipse cx="19" cy="-49" rx="13" ry="3.5" fill={STEEL} />
    <path d="M13 -51 L20 -64" stroke={STEEL_D} strokeWidth="3" strokeLinecap="round" />
    <Limb d="M-6 -53 L3 -49 L18 -60" c={s} w={7} /><Hand x={19} y={-61} />
    <path d="M26 -55 q-4 -5 0 -10 q4 -5 0 -10" stroke="#9FB0B8" strokeWidth="2" fill="none" strokeLinecap="round" />
  </>,

  // Cross-legged, eyes shut, one hand on the belly, air moving in and out.
  breathe: (s) => <>
    <Sh rx={36} />
    <Limb d="M-6 -14 L-24 -8 L6 -5" c={PANTS_D} w={10} /><Limb d="M6 -14 L24 -8 L-6 -5" c={PANTS} w={10} />
    <Torso c={s} top={-44} bottom={-13} />
    <Limb d="M-9 -39 L-19 -26 L-22 -15" c={s} w={7} /><Hand x={-22} y={-13} />
    <Limb d="M9 -39 L16 -26 L4 -24" c={s} w={7} /><Hand x={2} y={-24} />
    <Head y={-55} closed mouth="o" />
    {[-1, 1].map((k) => <g key={k} transform={`scale(${k} 1)`} stroke="#6FA8C4" strokeWidth="2.4" fill="none" strokeLinecap="round">
      <path d="M16 -62 q7 -3 14 0" /><path d="M17 -53 q8 -3 17 0" />
    </g>)}
  </>,

  wave: (s) => <>
    <Sh rx={20} />
    {standLegs}
    <Limb d="M-10 -54 L-16 -34" c={s} w={7} /><Hand x={-16.5} y={-32} />
    <Limb d="M9 -53 L21 -57 L23 -73" c={s} w={7} />
    <Torso c={s} />
    <circle cx="23.5" cy="-77" r="5" fill={SKIN} />
    <path d="M31 -86 q5 4 5 11 M14 -86 q-2 1 -3 4" stroke={SKIN_D} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <Head y={-70} />
  </>,

  // Leaning far forward, both feet off the floor, speed lines behind.
  run: (s) => <>
    <Sh rx={24} />
    <path d="M-35 -60 L-24 -60 M-37 -49 L-22 -49 M-35 -20 L-27 -20" stroke="#A8A197" strokeWidth="2.4" strokeLinecap="round" />
    <Limb d="M2 -48 L-10 -44 L-14 -55" c={s} w={7} /><Hand x={-14.5} y={-57} />
    <Limb d="M-3 -34 L-11 -22 L-25 -28" c={PANTS_D} /><Foot x={-27} y={-30} r={60} />
    <Limb d="M-3 -34 L14 -28 L13 -10" c={PANTS} /><Foot x={16} y={-8} />
    <Limb d="M-2 -36 L8 -54" c={s} w={18} />
    <Limb d="M9 -52 L17 -41 L27 -51" c={s} w={7} /><Hand x={28} y={-53} />
    <Head x={13} y={-68} mouth="o" />
  </>,

  // Holding a box of vegetables with both arms.
  carry: (s) => <>
    <Sh rx={28} />
    {standLegs}
    <Torso c={s} />
    <Head y={-70} />
    <circle cx="-11" cy="-49" r="6" fill="#D9482F" />
    <ellipse cx="2" cy="-51" rx="7" ry="8" fill="#5E9A45" />
    <path d="M9 -45 L13 -58 L18 -45Z" fill="#E98A2E" />
    <path d="M-21 -47 L21 -47 L19 -27 L-19 -27Z" fill="#D3A96C" />
    <rect x="-23" y="-50" width="46" height="6" rx="2" fill="#B98A50" />
    <Limb d="M-11 -54 L-24 -38 L-16 -30" c={s} w={7} /><Limb d="M11 -54 L24 -38 L16 -30" c={s} w={7} />
    <Hand x={-14} y={-29} /><Hand x={14} y={-29} />
  </>,
};

function Person({ pose = "stand", shirt = "#3E7CB1" }) {
  return <g>{(POSES[pose] || POSES.stand)(shirt)}</g>;
}

function Doctor({ coat = "#FFFFFF", shirt = "#5C9BD1" }) {
  return (
    <g>
      <Sh rx={22} />
      {standLegs}
      <Limb d="M-11 -54 L-18 -34" c="#E6E9EC" w={8} /><Limb d="M11 -54 L18 -34" c="#DADFE3" w={8} />
      <Hand x={-18.5} y={-31} /><Hand x={18.5} y={-31} />
      <path d="M-15 -20 L-12 -54 Q-11 -60 -4 -60 L4 -60 Q11 -60 12 -54 L15 -20Z" fill={coat} stroke="#C9CED3" strokeWidth="1" />
      <path d="M-6 -60 L6 -60 L0 -43Z" fill={shirt} />
      <path d="M0 -43 L0 -20" stroke="#C9CED3" strokeWidth="1.4" />
      <path d="M-7 -58 C-10 -44 -5 -40 -5 -38 M7 -58 C10 -50 8 -46 8 -44" stroke="#4A5058" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="-5" cy="-37" r="3.2" fill="#4A5058" />
      <g fill={RED}><rect x="5.5" y="-41" width="7" height="2.6" /><rect x="7.7" y="-43.2" width="2.6" height="7" /></g>
      <Head y={-71} />
    </g>
  );
}

/** Text that never drops below 9 units: long lines are squeezed into `w` instead. */
function Fit({ x = 0, y, w, size, text, fill = INK, weight = 800, anchor = "middle" }) {
  const t = String(text ?? "");
  const fs = Math.max(9, Math.min(size, w / (Math.max(t.length, 1) * 0.6)));
  const squeeze = t.length * fs * 0.6 > w;
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={fs} fontWeight={weight} fill={fill}
      {...(squeeze ? { textLength: w, lengthAdjust: "spacingAndGlyphs" } : {})}>{t}</text>
  );
}

/** A speech bubble, up to two lines split by "|". Widens with the words. */
function Bubble({ text = "Hello" }) {
  const lines = String(text).split("|").slice(0, 2);
  const n = Math.max(...lines.map((l) => l.length), 1);
  const w = Math.max(56, Math.min(92, n * 6.6 + 14));
  const h = lines.length > 1 ? 42 : 32;
  const top = -16 - h;
  return (
    <g>
      <Sh rx={22} />
      <path d={`M-12 -18 L-16 -3 L4 -18Z`} fill={PAPER} stroke="#CFC3A8" strokeWidth="1.4" strokeLinejoin="round" />
      <rect x={-w / 2} y={top} width={w} height={h} rx="13" fill={PAPER} stroke="#CFC3A8" strokeWidth="1.4" />
      <path d="M-11 -17 L1 -17" stroke={PAPER} strokeWidth="3" />
      {lines.map((l, i) => <Fit key={i} y={top + h / 2 + (i - (lines.length - 1) / 2) * 13} w={w - 10} size={11.5} text={l} />)}
    </g>
  );
}

const ICONS = {
  alarm: <><circle cx="0" cy="1" r="8" fill="none" strokeWidth="2.2" /><path d="M0 -3 L0 1 L3.5 3 M-9 -5 L-5 -9 M9 -5 L5 -9" fill="none" strokeWidth="2.2" /></>,
  call: <path d="M-8 -7 L-4 -9 L-1 -3 L-3.5 -1 Q-1 4 3 5 L5 2 L10 5 L8 9 Q-6 11 -8 -7Z" stroke="none" />,
  chat: <><path d="M-10 -8 L10 -8 L10 5 L-2 5 L-7 10 L-6 5 L-10 5Z" stroke="none" /><path d="M-6 -3 L6 -3 M-6 1 L2 1" stroke="#fff" strokeWidth="1.6" /></>,
  list: <path d="M-10 -6 L-8 -4 L-5 -8 M-10 2 L-8 4 L-5 0 M-2 -6 L9 -6 M-2 2 L9 2 M-2 8 L6 8" fill="none" strokeWidth="2" />,
  camera: <><rect x="-10" y="-6" width="20" height="14" rx="2.5" stroke="none" /><rect x="-5" y="-9" width="9" height="4" stroke="none" /><circle cx="0" cy="1" r="4.2" fill="#fff" stroke="none" /><circle cx="0" cy="1" r="2" stroke="none" /></>,
  timer: <><circle cx="0" cy="2" r="8" fill="none" strokeWidth="2.2" /><path d="M0 2 L4 -2 M-3 -10 L3 -10 M0 -10 L0 -6" fill="none" strokeWidth="2.2" /></>,
  search: <><circle cx="-2" cy="-2" r="6.5" fill="none" strokeWidth="2.6" /><path d="M3 3 L9 9" fill="none" strokeWidth="3" /></>,
};

function Phone({ title = "Alarm", lines = [], icon = "alarm" }) {
  const rows = (lines || []).slice(0, 3);
  return (
    <g>
      <Sh rx={28} />
      <rect x="-30" y="-95" width="60" height="95" rx="9" fill="#34383E" />
      <rect x="-27" y="-90" width="54" height="84" rx="5" fill={PAPER} />
      <rect x="-8" y="-93.5" width="16" height="2" rx="1" fill="#6B7178" />
      <g transform="translate(0 -77)" fill="#3E7CB1" stroke="#3E7CB1" strokeLinecap="round" strokeLinejoin="round">{ICONS[icon] || ICONS.alarm}</g>
      <Fit y={-58} w={50} size={11} text={title} fill={RED} />
      {rows.map((l, i) => <g key={i}>
        <rect x="-26" y={-49 + i * 14} width="52" height="12.5" rx="3" fill="#EEF1F3" />
        <Fit y={-42.5 + i * 14} w={49} size={9.5} text={l} weight={700} />
      </g>)}
    </g>
  );
}

function Notebook({ title = "Notes", lines = [] }) {
  const rows = (lines || []).length ? lines.slice(0, 4) : ["", "", ""];
  return (
    <g>
      <Sh rx={36} />
      <rect x="-34" y="-82" width="70" height="82" rx="4" fill="#3E7CB1" />
      <rect x="-31" y="-80" width="64" height="77" rx="2" fill={PAPER} />
      <Fit x={2} y={-69} w={56} size={11} text={title} fill={RED} />
      {rows.map((l, i) => {
        const y = -53 + i * 13.5;
        return <g key={i}>
          <line x1="-26" x2="30" y1={y + 6.5} y2={y + 6.5} stroke="#BFD2E0" strokeWidth="1.2" />
          {l && <Fit x={-25} y={y} w={55} size={10} text={l} weight={700} anchor="start" />}
        </g>;
      })}
      {[-72, -58, -44, -30, -16].map((y) => <rect key={y} x="-37" y={y} width="9" height="3.5" rx="1.7" fill={STEEL_D} />)}
    </g>
  );
}

function Calendar({ label = "Monday", mark = "✓" }) {
  return (
    <g>
      <Sh rx={32} />
      <rect x="-32" y="-72" width="64" height="72" rx="6" fill={PAPER} stroke="#DDD2BB" strokeWidth="1.2" />
      <path d="M-32 -52 L-32 -66 Q-32 -72 -26 -72 L26 -72 Q32 -72 32 -66 L32 -52Z" fill="#C8553D" />
      {[-17, 17].map((x) => <rect key={x} x={x - 2.5} y="-78" width="5" height="13" rx="2.5" fill="#6B7178" />)}
      <Fit y={-59.5} w={58} size={11} text={label} fill="#fff" />
      {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}-${c}`} x={-26 + c * 11} y={-45 + r * 14} width="8" height="9" rx="2" fill="#E9E2D2" />))}
      {mark ? <>
        <ellipse cx="0" cy="-27" rx={Math.min(29, Math.max(14, String(mark).length * 3.6 + 7))} ry="14" fill="#FBE9B0" stroke={RED} strokeWidth="2" />
        <Fit y={-27} w={50} size={13} text={mark} fill={RED} />
      </> : null}
    </g>
  );
}

function Clock({ time = "10:30" }) {
  const [h, m = 0] = String(time || "10:10").split(":").map((v) => parseInt(v, 10) || 0);
  const hand = (deg, len) => ({ x2: Math.sin((deg * Math.PI) / 180) * len, y2: -54 - Math.cos((deg * Math.PI) / 180) * len });
  return (
    <g>
      <Sh rx={24} />
      <circle cx="0" cy="-54" r="31" fill="#3E7CB1" />
      <circle cx="0" cy="-54" r="26.5" fill={PAPER} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" x2="0" y1="-78" y2={i % 3 ? -76 : -73.5} stroke="#8E969E" strokeWidth={i % 3 ? 1.2 : 2.2} transform={`rotate(${i * 30} 0 -54)`} />)}
      <line x1="0" y1="-54" {...hand((h % 12) * 30 + m / 2, 13)} stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <line x1="0" y1="-54" {...hand(m * 6, 20)} stroke={RED} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="0" cy="-54" r="2.8" fill={INK} />
      {time && <><rect x="-23" y="-18" width="46" height="18" rx="5" fill={PAPER} stroke="#DDD2BB" strokeWidth="1.2" />
      <Fit y={-9} w={42} size={12} text={time} /></>}
    </g>
  );
}

export default { person: Person, doctor: Doctor, bubble: Bubble, phone: Phone, notebook: Notebook, calendar: Calendar, clock: Clock };
