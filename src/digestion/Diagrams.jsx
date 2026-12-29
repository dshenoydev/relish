// Hand-drawn SVG and HTML diagrams. Each is labelled as a diagram on the page: shapes are simplified, not to scale.
import { useEffect, useState } from "react";
import { reducedMotion, useLife } from "../foods/life/data.js";
import { arr, text } from "./data.js";
import { Diagram, Name } from "./bits.jsx";

export const STOP_IDS = ["mouth", "stomach", "small-intestine", "colon"];
const SPOT = { "mouth": [150, 34], "stomach": [178, 152], "small-intestine": [150, 260], "colon": [88, 236] };

/** the whole path, with the bite sitting at the chosen stop */
export function GutMap({ at, stops, onPick }) {
  const [x, y] = SPOT[at] || SPOT.mouth;
  return (
    <svg className="dg-map" viewBox="0 0 300 340" role="group" aria-label="Diagram of the digestive tract">
      <path className="dg-tube" d="M150 34 C150 70 150 92 156 118" />
      <path className="dg-organ is-stomach" d="M156 116 C200 112 222 140 208 170 C196 196 160 196 130 182 C150 176 158 164 154 146 C150 132 150 122 156 116 Z" />
      <path className="dg-organ is-colon" d="M96 300 C74 296 80 250 82 224 C84 200 100 204 140 204 C190 204 222 200 222 224 C222 262 228 310 190 312 C166 314 158 318 156 334" />
      <path className="dg-organ is-small" d="M132 182 C118 196 108 222 132 228 C170 236 204 216 196 242 C188 264 112 232 108 256 C106 282 200 250 194 278 C186 300 130 268 112 286 C104 296 100 298 96 300" />
      <ellipse className="dg-organ is-mouth" cx="150" cy="30" rx="34" ry="18" />
      {stops.map((s) => {
        const [sx, sy] = SPOT[s.id] || SPOT.mouth;
        const left = s.id === "colon";
        return (
          <g key={s.id} className={`dg-stop${s.id === at ? " is-at" : ""}`} role="button" tabIndex={0} aria-pressed={s.id === at} aria-label={s.title}
            onClick={() => onPick(s.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(s.id); } }}>
            <circle cx={sx} cy={sy} r="22" />
            <line x1={sx} y1={sy} x2={left ? 56 : 238} y2={sy} />
            <text x={left ? 4 : 240} y={sy + 4}>{s.id === "small-intestine" ? "Small gut" : s.id.replace(/^./, (c) => c.toUpperCase())}</text>
          </g>
        );
      })}
      <g className="dg-bite" style={{ transform: `translate(${x}px, ${y}px)` }} aria-hidden="true">
        <ellipse rx="11" ry="9" className="dg-white" /><circle r="4.5" className="dg-yolk" />
      </g>
    </svg>
  );
}

/** the lining at this stop */
export function Wall({ stop }) {
  if (stop === "small-intestine") return (
    <Diagram label="The small intestine's lining folds into villi (fingers), each covered in cells.">
      <svg viewBox="0 0 320 170" role="img" aria-label="Villi lining the small intestine">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${16 + i * 60} 0)`}>
            <path className="dg-tissue" d="M2 150 C4 90 6 34 24 30 C42 34 44 90 46 150 Z" />
            <path className="dg-brush" d="M2 150 C4 90 6 34 24 30 C42 34 44 90 46 150" />
            <path className="dg-blood" d="M20 150 C18 100 16 58 24 52 C32 58 30 100 28 150" />
          </g>
        ))}
        <rect className="dg-tissue" x="0" y="148" width="320" height="18" />
        <text x="160" y="18" textAnchor="middle">food side (lumen)</text>
      </svg>
    </Diagram>
  );
  const pits = stop === "stomach" || stop === "colon";
  return (
    <Diagram label={stop === "stomach" ? "The stomach lining dips into glands under a mucus coat; the glands release acid and pepsinogen (pepsin's sleeping form)."
      : stop === "colon" ? "The colon lining is flatter, with deep pockets (crypts) and a thick mucus layer; microbes live on the food side."
      : "Salivary glands pour saliva, with its starch-cutting enzyme, down ducts into the mouth."}>
      <svg viewBox="0 0 320 160" role="img" aria-label={`Lining of the ${stop}`}>
        {pits ? (
          <>
            <path className="dg-tissue" d="M0 60 H50 C54 60 54 126 68 126 S82 60 90 60 H140 C144 60 144 126 158 126 S172 60 180 60 H230 C234 60 234 126 248 126 S262 60 270 60 H320 V160 H0 Z" />
            <rect className="dg-mucus" x="0" y={stop === "colon" ? 34 : 44} width="320" height={stop === "colon" ? 26 : 16} />
            {stop === "colon" && [14, 52, 96, 128, 170, 206, 250, 292].map((x, i) => <rect key={x} className="dg-bug" x={x} y={14 + (i % 3) * 7} width="15" height="7" rx="3.5" />)}
            {stop === "stomach" && [68, 158, 248].map((x) => <g key={x}><circle className="dg-cellfill" cx={x - 12} cy="100" r="7" /><circle className="dg-cellfill is-b" cx={x + 12} cy="116" r="7" /></g>)}
          </>
        ) : (
          <>
            <rect className="dg-tissue" x="0" y="40" width="320" height="24" />
            {[[70, 112], [110, 132], [86, 138], [220, 116], [252, 136]].map(([x, y]) => <circle key={x} className="dg-cellfill" cx={x} cy={y} r="17" />)}
            <path className="dg-duct" d="M86 108 C90 80 120 76 128 42" /><path className="dg-duct" d="M232 108 C228 80 200 76 194 42" />
          </>
        )}
      </svg>
    </Diagram>
  );
}

/** one lining cell with the transporters this stop's data names */
export function CellDiagram({ absorbed }) {
  const { cards, open } = useLife();
  const items = arr(absorbed);
  if (!items.length) return (
    <Diagram label="The data for this stop names no transporter here.">
      <svg viewBox="0 0 320 110" role="img" aria-label="A lining cell with no transporter drawn"><rect className="dg-cell" x="30" y="20" width="260" height="80" rx="14" /><circle className="dg-nucleus" cx="160" cy="66" r="20" /></svg>
    </Diagram>
  );
  return (
    <Diagram label="One lining cell. Each gate on its top (brush border) is a transporter: a protein that carries one kind of molecule across the membrane.">
      <div className="dg-cellbox">
        <div className="dg-gates">
          {items.map((a, i) => {
            const body = <><i aria-hidden="true" /><b>{text(a.transporter) || "no transporter named"}</b><span>{text(a.what)}</span></>;
            return a.card && cards[a.card]
              ? <button key={i} type="button" className="dg-gate" onClick={() => open(a.card)}>{body}</button>
              : <span key={i} className="dg-gate">{body}</span>;
          })}
        </div>
        <div className="dg-cytoplasm"><span className="dg-nucleus-dot" aria-hidden="true" />inside the cell, then on to blood or lymph</div>
      </div>
    </Diagram>
  );
}

// a made-up chain, chosen to show both the rule and its exception
const CHAIN = ["Ala", "Phe", "Lys", "Gly", "Leu", "Arg", "Val", "Ser", "Arg", "Pro", "Ile", "Lys", "Glu", "Gly"];
const RULES = {
  trypsin: { name: "Trypsin", cut: (r, next) => (r === "Lys" || r === "Arg") && next !== "Pro", mark: (r) => r === "Lys" || r === "Arg",
    line: "Cuts just after lysine (Lys) or arginine (Arg). Mostly not when proline (Pro) comes next." },
  pepsin: { name: "Pepsin", cut: (r) => r === "Phe" || r === "Leu", mark: (r) => r === "Phe" || r === "Leu",
    line: "Prefers bonds beside bulky, water-avoiding pieces such as phenylalanine (Phe) and leucine (Leu). Its rule is looser than shown." },
};

/** a chain of amino acids, cut one bond at a time */
export function PeptideCut({ enzyme = "trypsin" }) {
  const rule = RULES[enzyme];
  const sites = CHAIN.map((r, i) => (i < CHAIN.length - 1 && rule.cut(r, CHAIN[i + 1]) ? i : -1)).filter((i) => i >= 0);
  const [done, setDone] = useState(0);
  const [run, setRun] = useState(false);
  useEffect(() => { setDone(0); setRun(false); }, [enzyme]);
  useEffect(() => {
    if (!run) return undefined;
    if (done >= sites.length) { setRun(false); return undefined; }
    const t = setTimeout(() => setDone((d) => d + 1), 900);
    return () => clearTimeout(t);
  }, [run, done, sites.length]);
  const cuts = new Set(sites.slice(0, done));
  const pieces = [[]];
  CHAIN.forEach((r, i) => { pieces[pieces.length - 1].push([r, i]); if (cuts.has(i)) pieces.push([]); });
  const start = () => {
    if (done >= sites.length) { setDone(0); return; }
    if (reducedMotion()) setDone(sites.length); else { setDone((d) => d + 1); setRun(true); }
  };
  return (
    <Diagram label="A made-up stretch of protein, to show where the cuts fall. Each bead is one amino acid." className="dg-peptide">
      <p className="dg-rule"><Name id={enzyme}>{rule.name}</Name>: {rule.line}</p>
      <div className="dg-chain">
        {pieces.map((p, k) => (
          <span key={k} className="dg-piece">
            {p.map(([r, i]) => <span key={i} className={`dg-bead${rule.mark(r) ? " is-site" : ""}${r === "Pro" ? " is-pro" : ""}`}>{r}</span>)}
          </span>
        ))}
      </div>
      <p className="dg-count" aria-live="polite">{done === 0 ? "One chain." : `${pieces.length} pieces.`}</p>
      <button type="button" className="lf-go" onClick={start} disabled={run}>{done >= sites.length ? "Join it up again" : run ? "Cutting…" : `Add ${rule.name.toLowerCase()}`}</button>
    </Diagram>
  );
}

const CASCADE = [
  { title: "The pancreas sends sleeping forms", on: [] },
  { title: "Enteropeptidase, on the gut wall, wakes the first trypsin", on: ["trypsin"] },
  { title: "Trypsin wakes more trypsin", on: ["trypsin"], loop: true },
  { title: "Trypsin wakes the others", on: ["trypsin", "chymotrypsin", "elastase", "carboxypeptidase-a", "carboxypeptidase-b"] },
];
const PRO = [["trypsin", "Trypsinogen", "Trypsin"], ["chymotrypsin", "Chymotrypsinogen", "Chymotrypsin"], ["elastase", "Proelastase", "Elastase"],
  ["carboxypeptidase-a", "Procarboxypeptidase A", "Carboxypeptidase A"], ["carboxypeptidase-b", "Procarboxypeptidase B", "Carboxypeptidase B"]];

export function Cascade() {
  const [i, setI] = useState(0);
  const step = CASCADE[i];
  return (
    <Diagram label="The activation cascade: each enzyme is made switched off, so it cannot digest the organ that makes it.">
      <p className="dg-rule" aria-live="polite"><b>{i + 1}. {step.title}</b></p>
      <div className={`dg-starter${i === 1 ? " is-now" : ""}`}><Name id="enteropeptidase">Enteropeptidase</Name> {i >= 1 ? "cuts ↓" : "waiting"}</div>
      <ul className="dg-cascade">
        {PRO.map(([id, off, on]) => {
          const live = step.on.includes(id);
          return (
            <li key={id} className={live ? "is-on" : ""}>
              <span className="dg-off">{off}</span><span aria-hidden="true">→</span>
              <span className="dg-on">{live ? <Name id={id}>{on}</Name> : "off"}</span>
              {step.loop && id === "trypsin" && <span className="dg-loop" aria-label="feeds back on itself">↻</span>}
            </li>
          );
        })}
      </ul>
      <div className="lf-step">
        <button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={!i}>Back</button>
        <button type="button" onClick={() => setI((i + 1) % CASCADE.length)}>{i === CASCADE.length - 1 ? "Start over" : "Next"}</button>
      </div>
    </Diagram>
  );
}

// ---- the cutting chemistry, one frame per step ------------------------------------------------------------------
const FRAMES = [
  "Binding: the lysine tail drops into the pocket and its positive end meets the negative Asp189.",
  "Attack: histidine takes the hydrogen from serine's oxygen, and that oxygen reaches for the carbon.",
  "Tetrahedral intermediate: the carbon briefly holds four groups; two N–H bonds steady the negative oxygen.",
  "Acyl-enzyme: the old bond breaks, histidine hands a hydrogen to the leaving half, and one half stays on serine.",
  "Water: histidine takes a hydrogen from water, and the remaining OH attacks the same carbon.",
  "Release: the second half leaves, serine gets its hydrogen back, and the enzyme is ready again.",
];

function Atom({ x, y, t, q, c = "" }) {
  return <g className={`dg-atom ${c}`} style={{ transform: `translate(${x}px, ${y}px)` }}><circle r="12" /><text y="4.5">{t}</text>{q && <text className="dg-q" x="13" y="-8">{q}</text>}</g>;
}
const Bond = ({ a, b, c = "" }) => <line className={`dg-bond ${c}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;

export function Mechanism({ step }) {
  const i = Math.max(0, Math.min(FRAMES.length - 1, step));
  const bound = i === 1 || i === 2;                     // serine O joined or joining
  const acyl = i >= 1 && i <= 4;
  const C = [178, 132];
  const Ob = i === 2 || i === 4 ? [178, 90] : [178, 92];
  const Os = acyl ? (i === 1 ? [140, 160] : [150, 156]) : [112, 172];
  const N = i <= 2 ? [216, 150] : [268, 190];
  const H = i === 0 || i === 5 ? [96, 188] : i === 3 ? [250, 210] : [78, 204];
  const W = i === 4 ? [208, 122] : i === 5 ? [214, 116] : null;
  return (
    <Diagram label={FRAMES[i]} className="dg-mech">
      <svg viewBox="0 0 320 270" role="img" aria-label={FRAMES[i]}>
        <path className="dg-pocket" d="M14 40 V96 C14 120 74 120 74 96 V40" />
        <text x="44" y="126" textAnchor="middle">Asp189 pocket</text>
        <Atom x={44} y={100} t="O" q="−" c="is-o" />
        {i < 5 && <>
          <Bond a={[44, 66]} b={[120, 66]} /><Bond a={[120, 66]} b={C} />
          <Atom x={44} y={66} t="N" q="+" c="is-n" /><text x="92" y="58" textAnchor="middle">lysine side chain</text>
        </>}
        <g className="dg-move" style={{ transform: i === 5 ? "translate(44px, -54px)" : "none" }}>
          <Bond a={[140, 112]} b={C} />
          <Atom x={140} y={112} t="R" c="is-r" />
          <Bond a={C} b={Ob} c={i === 2 || i === 4 ? "" : "is-double"} />
          <Atom x={Ob[0]} y={Ob[1]} t="O" q={i === 2 || i === 4 ? "−" : ""} c="is-o" />
          <Atom x={C[0]} y={C[1]} t="C" />
          {i === 5 && <Atom x={214} y={136} t="O" q="−" c="is-o" />}
          {i === 5 && <Bond a={C} b={[214, 136]} />}
        </g>
        {(i === 2 || i === 4) && <><text x="236" y="66" textAnchor="middle">oxyanion hole</text><Bond a={Ob} b={[222, 72]} c="is-h" /><Bond a={Ob} b={[138, 74]} c="is-h" /></>}
        {i <= 2 && <><Bond a={C} b={N} /><Atom x={N[0]} y={N[1]} t="N" c="is-n" /><Bond a={N} b={[252, 162]} /><Atom x={252} y={162} t="R′" c="is-r" /></>}
        {i === 3 && <><Atom x={N[0]} y={N[1]} t="N" c="is-n" /><Bond a={N} b={[298, 178]} /><Atom x={298} y={178} t="R′" c="is-r" /><text x="276" y="228" textAnchor="middle">leaves</text></>}
        {W && i === 4 && <><Bond a={C} b={W} /><Atom x={W[0]} y={W[1]} t="OH" c="is-water" /><text x="262" y="126" textAnchor="middle">from water</text></>}
        {/* serine */}
        <Bond a={[112, 212]} b={Os} /><Atom x={112} y={212} t="C" /><text x="112" y="244" textAnchor="middle">Ser195</text>
        {acyl && <Bond a={Os} b={C} c={i === 1 ? "is-forming" : ""} />}
        <Atom x={Os[0]} y={Os[1]} t="O" c="is-o" />
        <Atom x={H[0]} y={H[1]} t="H" c="is-hyd" />
        {(bound || i === 4) && <Bond a={H} b={[64, 214]} />}
        {/* histidine and aspartate */}
        <polygon className="dg-ring" points="50,200 72,216 64,240 38,240 30,216" /><text x="52" y="258" textAnchor="middle">His57</text>
        {(bound || i === 4) && <text className="dg-q" x="72" y="204">+</text>}
        <Bond a={[34, 228]} b={[18, 182]} c="is-h" /><Atom x={16} y={170} t="O" q="−" c="is-o" /><text x="26" y="150" textAnchor="middle">Asp102</text>
      </svg>
    </Diagram>
  );
}
export const FRAME_LINES = FRAMES;

/** the smallest rung: what happens to the molecules at this stop */
export function Molecule({ stop }) {
  if (stop === "stomach") return <PeptideCut enzyme="pepsin" />;
  if (stop === "small-intestine") return <PeptideCut enzyme="trypsin" />;
  if (stop === "colon") return (
    <Diagram label="What the small intestine did not take in, mostly plant fibre, reaches microbes; they cut it and release small acids.">
      <svg viewBox="0 0 320 130" role="img" aria-label="A microbe turning fibre into short-chain fatty acids">
        {[0, 1, 2, 3, 4].map((i) => <polygon key={i} className="dg-sugar" points="0,10 9,0 27,0 36,10 27,20 9,20" transform={`translate(${8 + i * 22} ${30 + (i % 2) * 8}) scale(.6)`} />)}
        <rect className="dg-bug" x="126" y="30" width="86" height="44" rx="22" /><text x="169" y="94" textAnchor="middle">microbe</text>
        <path className="dg-duct" d="M216 52 H244" />
        {["acetate", "propionate", "butyrate"].map((t, i) => <text key={t} x="250" y={32 + i * 26}>{t}</text>)}
      </svg>
    </Diagram>
  );
  return (
    <Diagram label="Chewing makes smaller pieces; the protein chains inside are not cut yet.">
      <svg viewBox="0 0 320 110" role="img" aria-label="Folded protein chains, still whole">
        {[30, 130, 230].map((x) => <path key={x} className="dg-fold" d={`M${x} 60 c10-40 40-40 36-6s-34 30-12 34 46-10 34-40 -28 4-10 18 24 8 20-12`} />)}
      </svg>
    </Diagram>
  );
}
