// Picture-step kinds (docs/picture-steps.md). Each takes plain data and draws one frame on a 320-wide counter.
// Kinds: swap (crossed out, then instead), pour, wait, equal, measure, heat, choose, place, scene.
// Motion rule: every element is drawn in its FINAL place and state, and CSS only animates it in "from" somewhere.
// So with motion off (reduced motion, "keep things still", calm mode) the frame is already the finished picture.
import Obj, { Spoon, SpoonSide, LIQ } from "./objects.jsx";

export const W = 320;
const INK = "#2C2A26", RED = "#C8372D", GREEN = "#2F7A4F";
const heightOf = (f) => f.h || (f.k === "place" && f.where === "shelf" ? 236 : 196);
const d = (n) => ({ animationDelay: `${n}s` });

/** One object standing on the counter at (x, ground), with an optional name under it, a red cross or a green tick. */
function Item({ it, x, y, s = 1, delay = 0, cls = "pic-pop", nameDy = 15 }) {
  const { o, name, cross, tick, s: own, ...props } = it;
  const k = s * (own || 1);
  return (
    <g className={cls} style={d(delay)}>
      <g className={cross ? "pic-dim" : undefined} style={d(delay + 0.9)}>
        <g transform={`translate(${x} ${y}) scale(${k})`}><Obj o={o} {...props} /></g>
      </g>
      {cross && <Cross x={x} y={y - 46 * k} r={32 * k} delay={delay + 0.45} />}
      {tick && <Tick x={x + 24 * k} y={y - 78 * k} delay={delay + 0.4} />}
      {name && <Name x={x} y={y + nameDy} text={name} strike={cross} />}
    </g>
  );
}

function Name({ x, y, text, strike, size = 11.5 }) {
  return String(text).split("|").map((l, i) => (
    <text key={i} x={x} y={y + i * (size + 1.5)} textAnchor="middle" fontSize={size} fontWeight="700" fill={INK} textDecoration={strike ? "line-through" : undefined} opacity={strike ? 0.75 : 1}>{l}</text>
  ));
}

function Cross({ x, y, r = 30, delay = 0 }) {
  const a = `M${x - r} ${y - r} L${x + r} ${y + r}`, b = `M${x + r} ${y - r} L${x - r} ${y + r}`;
  return (
    <g>
      {[a, b].map((p, i) => <path key={i} d={p} pathLength="1" stroke={RED} strokeWidth="6.5" strokeLinecap="round" className="pic-draw" style={d(delay + i * 0.18)} />)}
    </g>
  );
}

function Tick({ x, y, delay = 0, r = 13 }) {
  return (
    <g className="pic-pop" style={d(delay)}>
      <circle cx={x} cy={y} r={r} fill={GREEN} stroke="#fff" strokeWidth="2.5" />
      <path d={`M${x - r * 0.45} ${y} L${x - r * 0.1} ${y + r * 0.38} L${x + r * 0.5} ${y - r * 0.38}`} stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Arrow({ x1, x2, y, delay = 0 }) {
  return (
    <g className="pic-fade" style={d(delay)}>
      <path d={`M${x1} ${y} L${x2 - 4} ${y}`} stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      <path d={`M${x2 - 11} ${y - 8} L${x2} ${y} L${x2 - 11} ${y + 8}`} stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

const Join = ({ x, y, text, delay = 0, size = 13 }) => (
  <text className="pic-fade" style={d(delay)} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={text.length < 2 ? size * 2 : size} fontWeight="800" fill={INK}>{text}</text>
);

/** Big amount words inside the picture: "1 Tbsp" over "lemon juice". */
function Amount({ x, y, big, small, delay = 0, anchor = "middle" }) {
  return (
    <g className="pic-pop" style={d(delay)}>
      {big && <text x={x} y={y} textAnchor={anchor} fontSize="21" fontWeight="800" fill={INK}>{big}</text>}
      {small && String(small).split("|").map((l, i) => <text key={i} x={x} y={y + 15 + i * 13} textAnchor={anchor} fontSize="11.5" fontWeight="700" fill={INK}>{l}</text>)}
    </g>
  );
}

const spread = (n, lo, hi) => Array.from({ length: n }, (_, i) => lo + ((hi - lo) * (i + 0.5)) / n);

// ---------------------------------------------------------------- kinds
function Swap({ f, g }) {
  const ins = f.in || [], n = ins.length, s = n > 2 ? 0.74 : n === 2 ? 0.9 : 1.05;
  const xs = n === 1 ? [238] : n === 2 ? [196, 272] : spread(n, 150, 316);
  return (
    <>
      <Item it={{ ...f.out, cross: true }} x={58} y={g} s={1.05} />
      <Arrow x1={104} x2={n > 2 ? 140 : 146} y={g - 48} delay={1.2} />
      {ins.map((it, i) => <Item key={i} it={it} x={xs[i]} y={g} s={s} delay={1.5 + i * 0.3} />)}
      {f.join && xs.slice(1).map((x, i) => <Join key={i} x={(x + xs[i]) / 2} y={g - 46} text={f.join} delay={1.6 + i * 0.3} />)}
    </>
  );
}

function Pour({ f, g }) {
  const c = f.cup || {}, cx = 214, cs = 1.16, top = g - 82 * cs, src = f.src || {};
  const liquid = LIQ[f.stream || c.liquid] || "#fff", spoon = src.o === "spoon";
  const lipX = cx - 4, lipY = top - 16;
  return (
    <>
      <g transform={`translate(${cx} ${g}) scale(${cs})`}><Obj o="cup" {...c} markRight /></g>
      <g className="pic-fade" style={d(0.5)}>
        <path d={`M${lipX} ${lipY} L${lipX} ${g - 6}`} stroke="#B9B19B" strokeWidth={spoon ? 5 : 8} strokeLinecap="round" opacity=".55" />
        <path d={`M${lipX} ${lipY} L${lipX} ${g - 6}`} stroke={liquid} strokeWidth={spoon ? 3 : 6} strokeLinecap="round" />
      </g>
      <g className="pic-tilt" style={{ transformOrigin: `${lipX}px ${lipY}px` }}>
        {spoon
          ? <g transform={`translate(${lipX + 2} ${lipY + 2}) scale(1.25)`}><SpoonSide fill={src.fill} size={src.size} /></g>
          : <g transform={`translate(${lipX - 62 * 0.82} ${lipY + 36 * 0.82}) rotate(60) scale(.82)`}><Obj {...src} /></g>}
      </g>
      {f.with && <Item it={f.with} x={46} y={g} s={0.72} delay={0.1} />}
      <Amount x={f.with ? 112 : 78} y={g - (f.with ? 30 : 34)} big={f.big} small={f.small} delay={0.3} />
    </>
  );
}

function Wait({ f, g }) {
  const cx = 92, cy = g - 66, r = 54, m = f.minutes || 5, a = (m / 60) * 360, rad = (a - 90) * (Math.PI / 180);
  const ex = cx + r * Math.cos(rad), ey = cy + r * Math.sin(rad);
  return (
    <>
      <circle cx={cx} cy={cy + 3} r={r + 5} fill="#5B4630" opacity=".15" />
      <circle cx={cx} cy={cy} r={r + 5} fill="#3E7CB1" />
      <circle cx={cx} cy={cy} r={r} fill="#FFFDF7" />
      <path d={`M${cx} ${cy} L${cx} ${cy - r} A${r} ${r} 0 ${a > 180 ? 1 : 0} 1 ${ex} ${ey}Z`} fill="#F2A93B" className="pic-fade" style={d(0.2)} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={cx} x2={cx} y1={cy - r + 3} y2={cy - r + (i % 3 ? 8 : 13)} transform={`rotate(${i * 30} ${cx} ${cy})`} stroke={INK} strokeWidth={i % 3 ? 1.6 : 3} strokeLinecap="round" />)}
      <g className="pic-hand" style={{ transformOrigin: `${cx}px ${cy}px`, "--turn": `${-a}deg` }}>
        <line x1={cx} y1={cy} x2={cx + (r - 12) * Math.cos(rad)} y2={cy + (r - 12) * Math.sin(rad)} stroke={RED} strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <circle cx={cx} cy={cy} r="4.5" fill={INK} />
      <text x={cx} y={cy + 30} textAnchor="middle" fontSize="19" fontWeight="800" fill={INK}>{f.big || `${m} min`}</text>
      {f.show && <Item it={f.show} x={236} y={g} s={f.show.o === "cup" ? 1.25 : 1.1} delay={0.2} cls="" />}
    </>
  );
}

function Equal({ f, g }) {
  return (
    <>
      <Item it={f.a} x={78} y={g} s={f.s || 1.12} />
      <Join x={160} y={g - 50} text={f.sign || "="} delay={0.5} />
      <Item it={f.b} x={242} y={g} s={f.s || 1.12} delay={0.8} />
    </>
  );
}

function SpoonRow({ side, cx, g, delay }) {
  const n = side.n || 1, k = 1.22, ys = n === 1 ? [g - 62] : n === 2 ? [g - 90, g - 40] : [g - 112, g - 70, g - 28];
  return (
    <>
      {ys.map((y, i) => (
        <g key={i} className="pic-pop" style={d(delay + i * 0.35)}>
          <g className={side.cross ? "pic-dim" : undefined} style={d(delay + 1)}>
            <g transform={`translate(${cx + 6} ${y}) scale(${k})`}><Spoon size={side.size} fill={side.fill} label={side.label} /></g>
          </g>
        </g>
      ))}
      {side.cross && <Cross x={cx} y={g - 62} r={26} delay={delay + 0.5} />}
      <text className="pic-fade" style={d(delay + 0.2)} x={cx} y={g + 17} textAnchor="middle" fontSize="13" fontWeight="800" fill={INK} textDecoration={side.cross ? "line-through" : undefined}>{side.name}</text>
    </>
  );
}

function Measure({ f, g }) {
  return (
    <>
      <SpoonRow side={f.a} cx={f.b ? 82 : 160} g={g} delay={0} />
      {f.b && <>
        {String(f.mid || "=").split("|").map((l, i, all) => <Join key={i} x={162} y={g - 64 + (i - (all.length - 1) / 2) * 15} text={l} delay={0.8} />)}
        <SpoonRow side={f.b} cx={244} g={g} delay={1} />
      </>}
    </>
  );
}

function Heat({ f, g }) {
  const add = f.add || [], xs = spread(add.length, 168, 312), s = add.length > 2 ? 0.62 : add.length === 2 ? 0.8 : 1;
  return (
    <>
      <g transform={`translate(92 ${g}) scale(1.4)`}><Obj o={f.vessel || "pot"} fill={f.fill} flame={f.flame || "on"} /></g>
      {f.flame === "off" && <>
        <Cross x={92} y={g - 14} r={13} delay={0.4} />
      </>}
      {f.tag && <g className="pic-pop" style={d(0.5)}>
        <rect x={92 - f.tag.length * 3.6 - 9} y={g - 122} width={f.tag.length * 7.2 + 18} height="24" rx="12" fill={f.flame === "off" ? "#3E7CB1" : "#C8553D"} />
        <text x="92" y={g - 110} textAnchor="middle" dominantBaseline="central" fontSize="12.5" fontWeight="800" fill="#fff">{f.tag}</text>
      </g>}
      {add.map((it, i) => <Item key={i} it={it} x={xs[i]} y={g} s={s} delay={0.9 + i * 0.3} />)}
      {add.length > 0 && <g className="pic-fade" style={d(1.4)}>
        <path d={`M${xs[0] - 10} ${g - 78} C${xs[0] - 30} ${g - 112} 150 ${g - 112} 128 ${g - 84}`} stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeDasharray="1 7" />
        <path d={`M139 ${g - 88} L127 ${g - 82} L126 ${g - 96}`} stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>}
      {f.join && xs.slice(1).map((x, i) => <Join key={i} x={(x + xs[i]) / 2} y={g - 30} text={f.join} delay={1 + i * 0.3} size={11.5} />)}
    </>
  );
}

function Choose({ f, g }) {
  const n = f.items.length, xs = spread(n, 4, 316), s = n > 3 ? 0.7 : n === 3 ? 0.88 : 1.05;
  return (
    <>
      {f.items.map((it, i) => <Item key={i} it={it} x={xs[i]} y={g} s={s} delay={i * 0.35} />)}
      {f.join && xs.slice(1).map((x, i) => <Join key={i} x={(x + xs[i]) / 2} y={g - 44} text={f.join} delay={0.2 + i * 0.35} size={12} />)}
    </>
  );
}

function Place({ f, g }) {
  if (f.where === "shelf") {
    const items = f.items || [], top = items.slice(0, Math.ceil(items.length / 2)), bot = items.slice(top.length);
    const row = (list, y, at) => { const xs = spread(list.length, 10, 310); return list.map((it, i) => <Item key={at + i} it={it} x={xs[i]} y={y} s={0.74} delay={(at + i) * 0.22} nameDy={27} />); };
    return (
      <>
        {[g - 112, g - 16].map((y) => <g key={y}><rect x="8" y={y} width="304" height="9" rx="2" fill="#A9784A" /><rect x="8" y={y + 9} width="304" height="4" fill="#7E5632" opacity=".5" /></g>)}
        {row(top, g - 112, 0)}
        {row(bot, g - 16, top.length)}
      </>
    );
  }
  // inside a cupboard door
  return (
    <>
      <rect x="150" y={g - 138} width="120" height="138" rx="3" fill="#B98A5A" />
      <rect x="158" y={g - 130} width="104" height="122" fill="#6E4B2C" />
      {[g - 88, g - 46].map((y) => <rect key={y} x="158" y={y} width="104" height="5" fill="#B98A5A" />)}
      <g transform={`translate(182 ${g - 93}) scale(.42)`}><Obj o="jar" label="" color="#E9C25A" /></g>
      <g transform={`translate(214 ${g - 93}) scale(.42)`}><Obj o="can" label="" /></g>
      <g transform={`translate(240 ${g - 51}) scale(.42)`}><Obj o="bag" label="" /></g>
      <g transform={`translate(196 ${g - 51}) scale(.42)`}><Obj o="bottle" label="" /></g>
      <path d={`M150 ${g - 138} L52 ${g - 148} L52 ${g + 8} L150 ${g}Z`} fill="#CFA06C" />
      <path d={`M150 ${g - 138} L52 ${g - 148} L52 ${g + 8} L150 ${g}Z`} fill="none" stroke="#9A6E42" strokeWidth="2" />
      <circle cx="62" cy={g - 70} r="4" fill="#7E5632" />
      <g className="pic-pop" style={d(0.7)}><g transform={`translate(104 ${g - 28}) scale(1.15 1.2) skewY(4)`}><Obj o="card" {...(f.card || {})} /></g></g>
      {f.note && <text x="286" y={g - 60} textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>{f.note}</text>}
    </>
  );
}

function Scene({ f, g }) {
  const n = f.items.length, xs = spread(n, 6, 314), s = f.s || (n > 3 ? 0.72 : n === 3 ? 0.9 : 1.08);
  return (
    <>
      {f.items.map((it, i) => <Item key={i} it={it} x={it.x ?? xs[i]} y={g} s={s} delay={i * 0.4} />)}
      {(f.arrows || []).map(([a, b], i) => <Arrow key={i} x1={a} x2={b} y={g - 46} delay={0.5 + i * 0.4} />)}
      {f.join && xs.slice(1).map((x, i) => <Join key={i} x={(x + xs[i]) / 2} y={g - 44} text={f.join} delay={0.3 + i * 0.4} size={12} />)}
    </>
  );
}

// what is on a plate, seen from above
export const FOOD = { veg: "#57A044", salad: "#7DBF5A", sabzi: "#C98A2E", rice: "#F6F1E4", roti: "#E7C587", grain: "#E2C48D", dal: "#E3B23C", protein: "#B9753B", egg: "#F2D27A", fish: "#7FA7BD",
  paneer: "#FBF4DF", curd: "#FFFFFF", fruit: "#F08A2E", sweet: "#E3A02E", fried: "#D49A47", nuts: "#B9814A", empty: "#EFE9DC" };
function PlateKind({ f, g }) {
  const parts = f.parts || [], cx = 92, cy = g - 64, r = 62;
  let a0 = -90;
  const arcs = parts.map((p) => { const a1 = a0 + 360 * p.share, o = { p, a0, a1 }; a0 = a1; return o; });
  const pt = (a, k = 1) => [cx + r * k * Math.cos((a * Math.PI) / 180), cy + r * k * Math.sin((a * Math.PI) / 180)];
  return (
    <>
      <ellipse cx={cx} cy={cy + 5} rx={r + 12} ry={r + 10} fill="#5B4630" opacity=".14" />
      <circle cx={cx} cy={cy} r={r + 11} fill="#FFFDF7" /><circle cx={cx} cy={cy} r={r + 11} fill="none" stroke="#DDD6C6" strokeWidth="1.5" />
      {arcs.map(({ p, a0: s, a1: e }, i) => {
        const [x1, y1] = pt(s), [x2, y2] = pt(e), [mx, my] = pt((s + e) / 2, 0.56), full = p.share >= 0.999;
        return (
          <g key={i} className="pic-pop" style={{ ...d(0.2 + i * 0.45), transformOrigin: `${cx}px ${cy}px`, transformBox: "view-box" }}>
            {full ? <circle cx={cx} cy={cy} r={r} fill={FOOD[p.fill] || p.fill} /> : <path d={`M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${e - s > 180 ? 1 : 0} 1 ${x2} ${y2}Z`} fill={FOOD[p.fill] || p.fill} stroke="#FFFDF7" strokeWidth="3" />}
            {[[-9, -6], [7, -9], [0, 6], [-8, 9], [10, 5]].map(([x, y], j) => <circle key={j} cx={mx + x} cy={my + y} r="3" fill="#000" opacity=".1" />)}
          </g>
        );
      })}
      {parts.map((p, i) => {
        const y = g - 118 + i * (parts.length > 3 ? 27 : 34) + (parts.length < 3 ? 20 : 0);
        return (
          <g key={i} className="pic-fade" style={d(0.4 + i * 0.45)}>
            <rect x="182" y={y - 9} width="18" height="18" rx="5" fill={FOOD[p.fill] || p.fill} stroke="#CFC6B2" strokeWidth="1" />
            <text x="206" y={y - 2} fontSize="13.5" fontWeight="800" fill={INK}>{p.big || ""}</text>
            <text x="206" y={y + (p.big ? 11 : 4)} fontSize="11.5" fontWeight="700" fill={INK}>{p.name}</text>
          </g>
        );
      })}
    </>
  );
}

function Cut({ f, g }) {
  return (
    <>
      <g transform={`translate(104 ${g}) scale(1.5)`}><Obj o="board" /></g>
      {f.it && <Item it={f.it} x={84} y={g - 16} s={0.95} />}
      <g className="pic-pop" style={d(0.5)}><g transform={`translate(142 ${g - 24}) scale(1.25)`}><Obj o="knife" /></g></g>
      {f.big && <Amount x={104} y={g - 104} big={f.big} small={f.small} delay={0.6} />}
      {f.to && <><Arrow x1={184} x2={218} y={g - 40} delay={0.9} /><Item it={f.to} x={268} y={g} s={1} delay={1.2} /></>}
    </>
  );
}

function Buy({ f, g }) {
  const items = f.items || [], xs = spread(items.length, 150, 316), s = items.length > 3 ? 0.56 : items.length === 3 ? 0.68 : 0.85;
  return (
    <>
      <g transform={`translate(74 ${g}) scale(1.35)`}><Obj o={f.bag === "bag" ? "grocerybag" : "basket"} items={0} /></g>
      {items.map((it, i) => <Item key={i} it={it} x={xs[i]} y={g} s={s} delay={0.4 + i * 0.3} />)}
      {items.length > 0 && <g className="pic-fade" style={d(1.2)}>
        <path d={`M${xs[0]} ${g - 84 * s - 6} C${xs[0] - 20} ${g - 128} 120 ${g - 128} 96 ${g - 100}`} stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeDasharray="1 7" />
        <path d={`M108 ${g - 106} L95 ${g - 98} L92 ${g - 113}`} stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>}
      {f.big && <Amount x={74} y={g - 118} big={f.big} small={f.small} delay={0.2} />}
    </>
  );
}

function Remind({ f, g }) {
  return (
    <>
      <g className="pic-pop" style={d(0)}><g transform={`translate(84 ${g}) scale(1.55)`}><Obj o="phone" bell line={f.line} /></g></g>
      {[-1, 1].map((s) => <path key={s} className="pic-fade" style={d(0.6)} d={`M${84 + s * 44} ${g - 96} C${84 + s * 52} ${g - 86} ${84 + s * 52} ${g - 72} ${84 + s * 44} ${g - 62}`} stroke="#F2A93B" strokeWidth="4" fill="none" strokeLinecap="round" />)}
      {f.show && <Item it={f.show} x={232} y={g} s={f.s || 1.1} delay={0.8} />}
      {f.big && <Amount x={232} y={g - 122} big={f.big} small={f.small} delay={0.5} />}
    </>
  );
}

function Move({ f, g }) {
  const a = f.from, b = f.to;
  return (
    <>
      {a && <Item it={a} x={46} y={g} s={0.85} />}
      {b && <Item it={b} x={276} y={g} s={0.85} delay={1.3} />}
      <path className="pic-fade" style={d(0.5)} d={`M${a ? 86 : 30} ${g - 4} L${b ? 236 : 290} ${g - 4}`} stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeDasharray="1 9" />
      <g className="pic-walk"><g transform={`translate(${a && b ? 160 : a ? 190 : b ? 130 : 160} ${g - 8}) scale(${f.it ? 1 : 1.15})`}><Obj {...(f.it || { o: "shoe" })} /></g></g>
      {f.big && <Amount x={160} y={g - 96} big={f.big} small={f.small} delay={0.4} />}
    </>
  );
}

function Sleep({ f, g }) {
  return (
    <>
      <g transform={`translate(110 ${g}) scale(1.75)`}><Obj o="bed" /></g>
      <g className="pic-pop" style={d(0.4)}><g transform={`translate(262 ${g - 62}) scale(1.05)`}><Obj o={f.day ? "sun" : "moon"} /></g></g>
      {f.big && <Amount x={236} y={g - 34} big={f.big} small={f.small} delay={0.7} />}
      {f.show && <Item it={f.show} x={262} y={g} s={0.7} delay={0.9} />}
    </>
  );
}

function Talk({ f, g }) {
  return (
    <>
      {f.to && <Item it={f.to} x={258} y={g} s={f.to.o === "phone" ? 1.2 : 1} delay={0.2} />}
      <g className="pic-pop" style={d(0.5)}><g transform={`translate(${f.to ? 104 : 120} ${g - (f.reply ? 78 : 44)}) scale(1.18)`}><Obj o="bubble" text={f.say} /></g></g>
      {f.reply && <g className="pic-pop" style={d(1.4)}><g transform={`translate(${f.to ? 150 : 200} ${g - 4}) scale(1.18)`}><Obj o="bubble" text={f.reply} color="#E3EEF6" flip /></g></g>}
    </>
  );
}

const KINDS = { swap: Swap, pour: Pour, wait: Wait, equal: Equal, measure: Measure, heat: Heat, choose: Choose, place: Place, scene: Scene, plate: PlateKind, cut: Cut, buy: Buy, remind: Remind, move: Move, sleep: Sleep, talk: Talk };
export const KIND_NAMES = Object.keys(KINDS);

/** One frame as an SVG picture. `label` is its text alternative (the caption, plain). */
export default function Frame({ f, label, id }) {
  const K = KINDS[f.k] || Scene, H = heightOf(f), g = H - 40;
  return (
    <svg data-no-gloss="" className="pic-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} data-kind={f.k}>
      <defs><clipPath id={`${id}-c`}><rect width={W} height={H} rx="14" /></clipPath></defs>
      <g clipPath={`url(#${id}-c)`}>
        <rect width={W} height={H} fill="#F7E9D2" />
        <rect y={g - 10} width={W} height={H - g + 10} fill="#EBD6B3" />
        <rect y={g - 10} width={W} height="3" fill="#D9BF95" />
      </g>
      <K f={f} g={g} />
      {f.done && <Tick x={W - 26} y={26} r={15} delay={0.9} />}
    </svg>
  );
}
