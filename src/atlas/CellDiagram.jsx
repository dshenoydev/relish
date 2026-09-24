// A drawn, labelled cell. `lit` is a Set of compartment ids to highlight
// (membrane, cytosol, mitochondria, nucleus, er, golgi, lysosome, peroxisome, extracellular).
// Shapes are schematic, not to scale; each keeps the organelles its real counterpart has
// (a red blood cell has no nucleus and no mitochondria, so none are drawn).

const LABEL = {
  membrane: "Membrane", cytosol: "Cytosol", mitochondria: "Mitochondria", nucleus: "Nucleus", er: "Endoplasmic reticulum",
  golgi: "Golgi", lysosome: "Lysosome", peroxisome: "Peroxisome", extracellular: "Outside the cell",
};

function Mito({ x, y, r = 0, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} className="c-mito">
      <ellipse rx="17" ry="8" />
      <path d="M-12 0 q3 -6 6 0 t6 0 t6 0 t6 0" className="c-cristae" />
    </g>
  );
}
const Nucleus = ({ x, y, r = 26 }) => (
  <g className="c-nucleus"><circle cx={x} cy={y} r={r} /><circle cx={x + r * 0.25} cy={y - r * 0.2} r={r * 0.28} className="c-nucleolus" /></g>
);
const ER = ({ x, y }) => (
  <path className="c-er" d={`M${x} ${y} q10 -12 20 0 t20 0 t20 0 M${x + 4} ${y + 10} q10 -12 20 0 t20 0 t20 0 M${x + 8} ${y + 20} q10 -12 20 0 t20 0`} />
);
const Golgi = ({ x, y }) => (
  <g className="c-golgi">{[0, 7, 14].map((d) => <path key={d} d={`M${x} ${y + d} q18 -10 36 0`} />)}</g>
);
const Lyso = ({ x, y }) => <circle className="c-lyso" cx={x} cy={y} r="6" />;
const Perox = ({ x, y }) => <circle className="c-perox" cx={x} cy={y} r="5" />;

function Body({ shape }) {
  switch (shape) {
    case "rbc":
      return (<g><ellipse className="c-outline" cx="200" cy="120" rx="120" ry="78" /><ellipse className="c-dimple" cx="200" cy="120" rx="58" ry="34" /></g>);
    case "rod":
      return (
        <g>
          <rect className="c-outline" x="60" y="92" width="290" height="56" rx="26" />
          {Array.from({ length: 14 }).map((_, i) => (<line key={i} className="c-discs" x1={70 + i * 9} y1="100" x2={70 + i * 9} y2="140" />))}
          <text className="c-part" x="118" y="86">outer segment: stacked discs of rhodopsin</text>
        </g>
      );
    case "neuron":
      return (
        <g>
          <path className="c-outline" d="M150 70 C 120 60, 90 40, 70 30 M150 70 C 120 90, 80 110, 60 130 M170 60 C 170 40, 160 20, 150 8" />
          <circle className="c-outline" cx="180" cy="110" r="62" />
          <path className="c-outline c-axon" d="M240 116 L 390 116" />
          {[270, 300, 330, 360].map((x) => <rect key={x} className="c-myelin" x={x - 12} y="108" width="24" height="16" rx="7" />)}
        </g>
      );
    case "muscle":
      return (
        <g>
          <rect className="c-outline" x="30" y="70" width="350" height="110" rx="24" />
          {Array.from({ length: 22 }).map((_, i) => (<line key={i} className="c-stria" x1={46 + i * 15} y1="76" x2={46 + i * 15} y2="174" />))}
        </g>
      );
    case "epithelial":
      return (
        <g>
          <rect className="c-outline" x="110" y="40" width="180" height="190" rx="14" />
          {Array.from({ length: 14 }).map((_, i) => (<line key={i} className="c-villi" x1={118 + i * 12} y1="40" x2={118 + i * 12} y2="24" />))}
          <text className="c-part" x="120" y="16">apical surface faces the lumen</text>
        </g>
      );
    case "bone":
      return (
        <g>
          <path className="c-outline" d="M120 80 Q200 30 280 80 Q340 110 300 170 Q250 220 170 200 Q90 190 90 140 Q88 100 120 80 Z" />
          <path className="c-matrix" d="M20 220 L380 220 M20 232 L380 232" />
          <text className="c-part" x="24" y="250">mineralised matrix below</text>
        </g>
      );
    case "fat":
      return (<g><circle className="c-outline" cx="200" cy="125" r="105" /><circle className="c-droplet" cx="206" cy="128" r="84" /></g>);
    default:
      return (<ellipse className="c-outline" cx="200" cy="125" rx="160" ry="100" />);
  }
}

function Organelles({ shape }) {
  if (shape === "rbc") return null; // no nucleus, no mitochondria, no ER
  if (shape === "rod")
    return (<g><Mito x={250} y={120} s={0.8} /><Mito x={285} y={120} s={0.8} /><Nucleus x={330} y={120} r={18} /><ER x={200} y={112} /></g>);
  if (shape === "neuron")
    return (<g><Nucleus x={182} y={106} r={22} /><Mito x={150} y={140} r={20} s={0.8} /><Mito x={214} y={144} r={-20} s={0.8} /><ER x={150} y={72} /><Mito x={310} y={116} s={0.55} /></g>);
  if (shape === "muscle")
    return (<g>{[80, 200, 320].map((x) => <ellipse key={x} className="c-nucleus-flat" cx={x} cy="82" rx="16" ry="6" />)}{[110, 150, 240, 280, 350].map((x, i) => <Mito key={x} x={x} y={i % 2 ? 150 : 128} s={0.7} />)}<ER x={170} y={160} /></g>);
  if (shape === "epithelial")
    return (<g><Nucleus x={200} y={184} r={22} /><Mito x={150} y={80} r={80} s={0.7} /><Mito x={250} y={82} r={100} s={0.7} /><Mito x={200} y={120} s={0.7} /><ER x={136} y={140} /><Golgi x={220} y={140} /><Lyso x={152} y={206} /><Perox x={258} y={210} /></g>);
  if (shape === "fat")
    return (<g><ellipse className="c-nucleus-flat" cx="126" cy="96" rx="20" ry="9" /><Mito x={128} y={170} r={30} s={0.55} /></g>);
  return (<g><Nucleus x={200} y={125} /><Mito x={112} y={95} r={-20} /><Mito x={290} y={155} r={20} /><Mito x={120} y={165} r={15} /><ER x={236} y={82} /><Golgi x={250} y={112} /><Lyso x={140} y={128} /><Lyso x={296} y={96} /><Perox x={270} y={186} /></g>);
}

export default function CellDiagram({ shape = "generic", lit = new Set(), name }) {
  const cls = [...lit].map((c) => `lit-${c}`).join(" ");
  const present = shape === "rbc" ? ["membrane", "cytosol", "extracellular"] : Object.keys(LABEL);
  return (
    <figure className={`celldiag ${cls}`}>
      <svg viewBox="0 0 400 260" role="img" aria-label={`Schematic ${name || "cell"}; highlighted: ${[...lit].map((c) => LABEL[c]).join(", ") || "none"}`}>
        <rect className="c-extra" x="0" y="0" width="400" height="260" />
        <Body shape={shape} />
        <Organelles shape={shape} />
      </svg>
      <figcaption className="celldiag-key">
        {present.map((c) => (
          <span key={c} className={lit.has(c) ? "is-lit" : ""}><i className={`ck ck-${c}`} />{LABEL[c]}</span>
        ))}
      </figcaption>
    </figure>
  );
}
