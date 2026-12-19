// Drawings for reference cards (media type "figure"). Our own schematics, drawn from the facts the card cites; not to
// scale. Each has a caption so the point survives with motion off. A name with no drawing shows nothing.
const T = ({ x, y, children, s = 11, w = 400, a = "middle" }) => <text x={x} y={y} fontSize={s} fontWeight={w} textAnchor={a} fill="currentColor">{children}</text>;

import { F2 } from "./figures-cardwave.jsx";

const F = {
  // iron's jobs: one atom in the middle, five jobs around it
  "iron-jobs": ["One metal, many jobs: most of your iron carries oxygen; the rest stores it, moves electrons, builds DNA and guards against microbes.", (
    <>
      <circle cx="160" cy="92" r="30" fill="#b5523b" /><T x={160} y={90} s={15} w={700}><tspan fill="#fff">Fe</tspan></T><T x={160} y={104} s={8}><tspan fill="#fff">2+ ⇄ 3+</tspan></T>
      {[["Carry oxygen", "haemoglobin", 160, 22], ["Store oxygen", "myoglobin", 276, 62], ["Move electrons", "cytochromes, Fe-S", 256, 150], ["Build DNA letters", "ribonucleotide reductase", 64, 150], ["Starve microbes", "hepcidin, lactoferrin", 44, 62]].map(([a, b, x, y]) => (
        <g key={a}><line x1="160" y1="92" x2={x} y2={y} stroke="currentColor" strokeOpacity=".3" strokeDasharray="3 3" /><rect x={x - 54} y={y - 15} width="108" height="32" rx="10" fill="var(--rc-bg, #fff)" stroke="currentColor" strokeOpacity=".35" /><T x={x} y={y - 1} w={700} s={10.5}>{a}</T><T x={x} y={y + 11} s={8.5}>{b}</T></g>
      ))}
    </>
  ), "0 0 320 180"],
  // B12's two enzymes in a human cell
  "b12-two-enzymes": ["Humans use B12 in just two enzymes: one in the cell's fluid, one inside the mitochondria.", (
    <>
      <rect x="6" y="8" width="308" height="164" rx="26" fill="none" stroke="currentColor" strokeOpacity=".35" />
      <T x={24} y={28} a="start" s={9}>cell fluid (cytosol)</T>
      <rect x="22" y="40" width="130" height="64" rx="12" fill="#c8402f" fillOpacity=".14" stroke="#c8402f" />
      <T x={87} y={60} w={700}>Methionine synthase</T><T x={87} y={75} s={9}>uses methyl-B12</T><T x={87} y={92} s={9}>homocysteine → methionine</T>
      <T x={87} y={124} s={9}>frees folate for DNA</T>
      <ellipse cx="232" cy="92" rx="72" ry="58" fill="#2f7a5f" fillOpacity=".1" stroke="#2f7a5f" />
      <T x={232} y={54} s={9}>mitochondrion</T>
      <T x={232} y={82} w={700}>Methylmalonyl-CoA</T><T x={232} y={96} w={700}>mutase</T><T x={232} y={111} s={9}>uses adenosyl-B12</T><T x={232} y={126} s={9}>odd fats, some amino acids → fuel</T>
    </>
  ), "0 0 320 180"],
  // one electron moves between the two common forms of iron
  "iron-two-charges": ["Iron's one electron can move between two common forms: Fe2+ and Fe3+.", (
    <>
      <circle cx="100" cy="72" r="34" fill="#b5523b" /><T x={100} y={68} s={14} w={700}><tspan fill="#fff">Fe2+</tspan></T><T x={100} y={82} s={8.5}><tspan fill="#fff">ferrous</tspan></T>
      <circle cx="220" cy="72" r="34" fill="#2f7a5f" /><T x={220} y={68} s={14} w={700}><tspan fill="#fff">Fe3+</tspan></T><T x={220} y={82} s={8.5}><tspan fill="#fff">ferric</tspan></T>
      <path d="M136 52 Q160 18 184 52" fill="none" stroke="currentColor" strokeOpacity=".5" />
      <path d="M184 52 L180 47 M184 52 L189 49" fill="none" stroke="currentColor" strokeOpacity=".5" />
      <path d="M136 92 Q160 126 184 92" fill="none" stroke="currentColor" strokeOpacity=".5" />
      <circle cx="160" cy="30" r="4.5" fill="currentColor" /><T x={160} y={14} s={9}>one electron</T>
      <T x={100} y={124} s={9}>likes nitrogen and sulfur partners</T>
      <T x={220} y={124} s={9}>likes oxygen partners</T>
    </>
  ), "0 0 320 150"],
  // haemoglobin: four protein chains, each with an iron-holding haem
  "haemoglobin-four-haems": ["Haemoglobin: four chains, each with a haem pocket holding one iron.", (
    <>
      {[[112, 70, "alpha"], [208, 70, "beta"], [112, 118, "beta"], [208, 118, "alpha"]].map(([cx, cy, n]) => (
        <g key={cx + "," + cy}>
          <circle cx={cx} cy={cy} r="32" fill={n === "alpha" ? "#c8402f" : "#8a3f7a"} fillOpacity=".16" stroke={n === "alpha" ? "#c8402f" : "#8a3f7a"} />
          <ellipse cx={cx} cy={cy} rx="11" ry="7" fill="#b5523b" transform={"rotate(-30 " + cx + " " + cy + ")"} />
          <circle cx={cx} cy={cy} r="3" fill="#fff" />
          <T x={cx} y={cy - 18} s={9} w={700}>{n}</T>
        </g>
      ))}
      {[[30, 40], [294, 40], [30, 148], [294, 148]].map(([x, y]) => (
        <g key={x + "," + y}><circle cx={x} cy={y} r="8" fill="none" stroke="currentColor" strokeOpacity=".6" /><T x={x} y={y + 3} s={7.5}>O2</T></g>
      ))}
      <T x={160} y={20} s={9}>T state: holds oxygen weakly</T>
      <T x={160} y={172} s={9}>R state: holds oxygen strongly</T>
    </>
  ), "0 0 320 180"],
  // sketch of curve shapes: the S-shaped haemoglobin curve against myoglobin's simple bend
  "oxygen-curves-s-vs-simple": ["Haemoglobin's S-shaped curve against myoglobin's simple bend: a sketch of shapes, not measured data.", (
    <>
      <path d="M40 20 V150 H300" fill="none" stroke="currentColor" strokeOpacity=".5" />
      <path d="M40 150 C 60 40, 90 30, 290 26" fill="none" stroke="#2f7a5f" strokeWidth="2" />
      <path d="M40 150 C 100 150, 110 90, 150 90 C 190 90, 200 35, 290 28" fill="none" stroke="#c8402f" strokeWidth="2" />
      <circle cx="150" cy="90" r="3.5" fill="#c8402f" /><T x={150} y={82} s={8.5}>half full: about 26 mmHg</T>
      <T x={92} y={48} s={9} a="start">myoglobin, one chain</T>
      <T x={232} y={66} s={9} a="start">haemoglobin, four chains</T>
      <T x={170} y={170} s={9}>oxygen around (pressure)</T>
      <text x={14} y={88} fontSize={9} fill="currentColor" textAnchor="middle" transform="rotate(-90 14 88)">how full (0 to 100%)</text>
    </>
  ), "0 0 320 180"],
  // iron leaving the account: four rows, one quoted number each, flat icons only
  "i3-iron-ledger": ["Iron leaves the body through blood loss, pregnancy and growth, and the account can run short.", (
    <>
      <rect x="16" y="14" width="26" height="26" rx="4" fill="none" stroke="currentColor" /><line x1="16" y1="23" x2="42" y2="23" stroke="currentColor" /><T x={29} y={36} s={7}>31</T>
      <T x={56} y={26} a="start" w={700} s={10}>Heavy periods: more than 80 ml of blood in a period</T>
      <rect x="18" y="56" width="22" height="30" rx="7" fill="#b5523b" fillOpacity=".7" /><rect x="22" y="48" width="14" height="8" rx="2" fill="currentColor" fillOpacity=".5" />
      <T x={56} y={66} a="start" w={700} s={10}>One 450 mL donation holds 187 to 238 mg of iron</T>
      <T x={56} y={80} a="start" s={9}>About 25% to 35% of regular donors become iron deficient</T>
      <circle cx="29" cy="112" r="6" fill="currentColor" fillOpacity=".6" /><rect x="22" y="120" width="14" height="14" rx="5" fill="currentColor" fillOpacity=".4" />
      <T x={56} y={116} a="start" w={700} s={10}>Birth stores last 4 to 6 months</T>
      <ellipse cx="29" cy="150" rx="10" ry="15" fill="none" stroke="currentColor" strokeOpacity=".7" />
      <T x={56} y={150} a="start" w={700} s={10}>Pregnancy: plasma volume and red cell mass expand</T>
    </>
  ), "0 0 320 180"],
  // a pan's iron leaves as Fe2+ in sour liquid, is carried by citrate, and rusts in air
  "i4-acid-pulls-iron": ["Sour liquid pulls iron out of the pan: the metal gives up electrons to acid, and the iron leaves as Fe2+.", (
    <>
      <rect x="0" y="18" width="104" height="104" fill="#7fb7d6" fillOpacity=".18" />
      <rect x="0" y="122" width="104" height="48" fill="#8a8f96" />
      {[12, 34, 56, 78].map((x) => <circle key={x} cx={x + 8} cy="140" r="7" fill="#6d737b" />)}
      {[[20, 60], [50, 46], [80, 70], [36, 92], [70, 96]].map(([x, y]) => <circle key={x + "" + y} cx={x} cy={y} r="2.5" fill="currentColor" fillOpacity=".5" />)}
      <T x={52} y={164} s={8.5}>Fe0 in the pan</T><T x={52} y={12} s={8.5}>H+ from sour food</T>
      <path d="M30 108 L60 80" stroke="currentColor" strokeOpacity=".5" strokeDasharray="3 3" /><path d="M40 118 L70 90" stroke="currentColor" strokeOpacity=".5" strokeDasharray="3 3" />
      <circle cx="160" cy="72" r="9" fill="#c8402f" /><T x={160} y={75} s={8} w={700}><tspan fill="#fff">Fe2+</tspan></T>
      <path d="M146 66 Q132 60 136 48 M174 66 Q188 60 184 48 M160 82 Q158 100 146 104" fill="none" stroke="currentColor" strokeOpacity=".6" />
      <T x={160} y={120} s={8.5}>citrate holds it</T>
      <rect x="216" y="18" width="104" height="104" fill="none" stroke="currentColor" strokeOpacity=".2" strokeDasharray="4 4" />
      <T x={268} y={36} s={8.5}>air: O2</T>
      <circle cx="262" cy="72" r="8" fill="#c8402f" /><T x={262} y={75} s={7.5} w={700}><tspan fill="#fff">Fe3+</tspan></T>
      <rect x="236" y="126" width="64" height="30" rx="4" fill="#a0522d" fillOpacity=".55" /><T x={268} y={146} s={8}>Fe(OH)3</T><T x={268} y={166} s={8}>rust-coloured solid</T>
      <path d="M112 90 L146 76" stroke="currentColor" strokeOpacity=".6" fill="none" /><path d="M176 70 L212 70" stroke="currentColor" strokeOpacity=".6" fill="none" />
    </>
  ), "0 0 320 180"],
};

Object.assign(F, F2);
export const FIGURES = Object.keys(F);
export default function Figure({ name }) {
  const f = F[name];
  if (!f) return null;
  return (
    <figure className="rc-fig">
      <svg viewBox={f[2] || "0 0 320 180"} role="img" aria-label={f[0]}>{f[1]}</svg>
      <figcaption>{f[0]} A sketch, not to scale.</figcaption>
    </figure>
  );
}
