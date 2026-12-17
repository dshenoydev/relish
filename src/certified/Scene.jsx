// Drawn backgrounds for the four tracks: flat shapes, slow motion, no pictures of people. Decoration only.
const S = {
  ward: <>
    <path className="sc-draw" d="M0 150 H90 l14 -34 18 74 16 -58 12 18 H400" fill="none" stroke="#bff3e4" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <g className="sc-float" fill="#ffffff" opacity=".25"><rect x="300" y="30" width="22" height="66" rx="6" /><rect x="278" y="52" width="66" height="22" rx="6" /></g>
  </>,
  lab: <g stroke="#d9d4ff" strokeWidth="3" fill="#ffffff">
    <g className="sc-spin" style={{ transformOrigin: "290px 90px" }}><path d="M290 40 L333 65 V115 L290 140 L247 115 V65 Z" fill="none" /><circle cx="290" cy="40" r="9" /><circle cx="333" cy="115" r="9" /><circle cx="247" cy="115" r="9" /></g>
    {[[40, 160], [90, 128], [150, 166], [200, 120]].map(([x, y], i) => <circle key={x} className="sc-float" style={{ animationDelay: `${i * -1.3}s` }} cx={x} cy={y} r={7 + i} opacity=".55" />)}
  </g>,
  kitchen: <>
    <g fill="none" stroke="#fff3da" strokeWidth="5" strokeLinecap="round">{[0, 1, 2].map((i) => <path key={i} className="sc-steam" style={{ animationDelay: `${i * -1.1}s` }} d={`M${280 + i * 30} 112 c -14 -18 14 -26 0 -46`} />)}</g>
    <path d="M250 122 h120 v34 a24 24 0 0 1 -24 24 h-72 a24 24 0 0 1 -24 -24 Z" fill="#fff3da" opacity=".9" /><rect x="238" y="116" width="144" height="10" rx="5" fill="#fff3da" />
  </>,
  park: <>
    <circle className="sc-float" cx="330" cy="50" r="28" fill="#fff6b8" opacity=".85" />
    <path d="M0 168 C 90 120 170 200 260 156 S 370 150 400 162 V200 H0 Z" fill="#ffffff" opacity=".22" />
    {[[60, 100], [120, 66], [190, 108], [240, 72]].map(([x, y], i) => <path key={x} className="sc-float" style={{ animationDelay: `${i * -.9}s` }} d={`M${x} ${y} q 16 -18 32 0 q -16 18 -32 0 Z`} fill="#e6ffd8" opacity=".75" />)}
  </>,
};
// whole = show the drawing entire at the top (tall landing panels); otherwise fill the band from the right
export default function Scene({ name, whole }) {
  return <svg className={"sc sc-" + name} viewBox={whole ? "225 15 165 175" : "0 0 400 200"} preserveAspectRatio={whole ? "xMidYMin meet" : "xMaxYMid slice"} aria-hidden="true" focusable="false">{S[name]}</svg>;
}
