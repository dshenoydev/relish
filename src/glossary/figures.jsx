// Small moving drawings inside a card: what the words say, shown. Schematic, not to scale. Each has a caption, so the
// point survives with motion turned off.
const C = ({ x, y, r = 8, k = "a", t }) => <><circle className={"gf-" + k} cx={x} cy={y} r={r} />{t && <text x={x} y={y + 3.5} textAnchor="middle">{t}</text>}</>;
const F = {
  redox: ["An electron leaves A and joins B. A is oxidised, B is reduced.", <>
    <C x={55} y={45} r={22} t="A" /><C x={185} y={45} r={22} k="b" t="B" />
    <g className="gf-hop"><C x={84} y={45} r={7} k="e" t="−" /></g></>],
  soluble: ["Water molecules turn toward a particle and pull it loose from the clump.", <>
    <C x={60} y={45} r={14} /><g className="gf-drift"><C x={130} y={45} r={14} />
      {[0, 60, 120, 180, 240, 300].map((a) => <g key={a} transform={`rotate(${a} 130 45)`}><C x={155} y={45} r={5} k="b" /><C x={162} y={39} r={2.5} k="e" /><C x={162} y={51} r={2.5} k="e" /></g>)}</g></>],
  malabsorption: ["Healthy villi take nutrients up. Flattened ones let them pass on to the colon.", <>
    <path className="gf-line" d="M5 75 H20 V40 q5 -8 10 0 V75 H40 V40 q5 -8 10 0 V75 H60 V40 q5 -8 10 0 V75 H120 q8 -10 18 0 q8 -10 18 0 q8 -10 18 0 H235" />
    <g className="gf-down"><C x={25} y={14} r={5} k="e" /><C x={55} y={10} r={5} k="e" /></g>
    <g className="gf-pass"><C x={130} y={52} r={5} k="e" /><C x={160} y={44} r={5} k="e" /></g></>],
  enzyme: ["The substrate fits the pocket, changes, and the two products leave. The enzyme is ready again.", <>
    <path className="gf-a" d="M90 20 h70 v55 h-70 v-18 a12 12 0 0 0 0 -20 Z" />
    <g className="gf-fit"><C x={84} y={47} r={11} k="b" t="S" /></g></>],
  membrane: ["Two layers of fats, tails inward. Some things cross only through a protein.", <>
    {Array.from({ length: 11 }, (_, i) => i).filter((i) => i !== 5).map((i) => <g key={i}><C x={15 + i * 21} y={24} r={8} /><C x={15 + i * 21} y={66} r={8} /><path className="gf-line" d={`M${15 + i * 21} 32 v12 M${15 + i * 21} 58 v-12`} /></g>)}
    <rect className="gf-b" x={108} y={14} width={8} height={62} rx={3} /><rect className="gf-b" x={126} y={14} width={8} height={62} rx={3} />
    <g className="gf-down"><C x={121} y={10} r={5} k="e" /></g></>],
  bond: ["Two atoms sharing a pair of electrons stay together.", <>
    <circle className="gf-line" cx={100} cy={45} r={32} /><circle className="gf-line" cx={142} cy={45} r={32} /><C x={90} y={45} r={10} /><C x={152} y={45} r={10} k="b" />
    <g className="gf-buzz"><C x={121} y={37} r={4} k="e" /><C x={121} y={53} r={4} k="e" /></g></>],
  diffusion: ["Crowded particles spread out until they are even.", <>
    {Array.from({ length: 12 }, (_, i) => <g key={i} className="gf-spread" style={{ "--dx": `${40 + (i * 47) % 130}px`, "--dy": `${((i * 29) % 60) - 30}px` }}><C x={25 + (i % 4) * 9} y={32 + (i % 3) * 12} r={4} k="e" /></g>)}</>],
  reaction: ["Same atoms before and after, joined differently.", <>
    <g className="gf-swap"><C x={60} y={45} r={14} /><C x={82} y={45} r={14} k="b" /></g><C x={170} y={45} r={14} k="e" />
    <path className="gf-line" d="M108 45 h36 m-8 -7 l8 7 l-8 7" /></>],
  micelle: ["Water-loving heads face out, fat-loving tails face in, and a fat rides in the middle.", <g className="gf-turn">
    {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30} 120 45)`}><path className="gf-line" d="M120 14 v18" /><C x={120} y={11} r={6} /></g>)}<C x={120} y={45} r={10} k="e" /></g>],
  atom: ["A heavy centre with electrons around it. The outer ones do the chemistry.", <>
    <C x={120} y={45} r={11} /><circle className="gf-line" cx={120} cy={45} r={36} /><g className="gf-turn"><C x={156} y={45} r={5} k="e" /><C x={84} y={45} r={5} k="e" /></g></>],
  trial: ["Chance splits people into two groups that differ in one thing.", <>
    {Array.from({ length: 8 }, (_, i) => <g key={i} className={i % 2 ? "gf-up" : "gf-dn"}><C x={30 + i * 22} y={45} r={7} k={i % 2 ? "a" : "b"} /></g>)}</>],
  glucose: ["Insulin signals, a doorway moves to the surface, glucose goes in.", <>
    <path className="gf-line" d="M20 55 H108 M134 55 H225" /><rect className="gf-b" x={108} y={44} width={8} height={24} rx={3} /><rect className="gf-b" x={126} y={44} width={8} height={24} rx={3} />
    <g className="gf-down"><C x={121} y={18} r={8} k="e" /></g><C x={55} y={36} r={9} t="I" /></>],
};
export default function Figure({ name }) {
  const f = F[name]; if (!f) return null;
  return <figure className="gf"><svg viewBox="0 0 240 90" role="img" aria-label={f[0]}>{f[1]}</svg><figcaption>{f[0]}</figcaption></figure>;
}
