// Flower to fruit: a day slider, the fruit drawn at its size, and a chart that keeps measured points and the fitted
// curve apart.
import { useEffect, useMemo, useState } from "react";
import { arr, num, reducedMotion } from "./data.js";
import { CardButton, Gaps, Section, Tiles, rest } from "./bits.jsx";
import { Cites } from "./Sources.jsx";
import { Rich } from "./Text.jsx";
import { useScrub } from "../../ui/scrub.js";

const MEASURES = [["diameterMm", "Width", "mm"], ["massG", "Weight", "g"]];
/** a food's own measures, declared in its grow.json as "measures"; none declared means the apple and orange pair above */
const ownMeasures = (data) => arr(data.measures).filter((m) => m && typeof m.key === "string");

/** the fitted curve: points if the file has them, else a logistic or Gompertz curve from its parameters */
function curveFor(fit, key, lo, hi) {
  if (!fit || fit.status === "none") return [];
  const pts = arr(fit.curve || fit.points).map((p) => (Array.isArray(p) ? (key === "diameterMm" ? p : null) : num(p[key]) === null ? null : [p.day, p[key]])).filter(Boolean);
  if (pts.length) return pts;
  const P = fit.params?.[key] || (/mass|weight/i.test(`${fit.target || ""}${fit.equation || ""}`) === (key === "massG") ? fit.params : null);
  if (!P) return [];
  const K = num(P.K ?? P.L ?? P.Dmax ?? P.Wmax ?? P.max ?? P.A), r = num(P.r ?? P.k ?? P.c), t0 = num(P.t0 ?? P.tm ?? P.mid ?? P.x0), b = num(P.b);
  if (K === null || r === null) return [];
  const gompertz = /gompertz/i.test(`${fit.equation} ${fit.note}`) || /exp\s*\(\s*-\s*(b\s*\*?\s*)?exp/i.test(fit.equation || "");
  const f = gompertz
    ? (d) => (b !== null ? K * Math.exp(-b * Math.exp(-r * d)) : t0 !== null ? K * Math.exp(-Math.exp(-r * (d - t0))) : NaN)
    : (d) => (t0 !== null ? K / (1 + Math.exp(-r * (d - t0))) : NaN);
  return Array.from({ length: 61 }, (_, i) => lo + ((hi - lo) * i) / 60).map((d) => [d, f(d)]).filter(([, v]) => Number.isFinite(v));
}

function between(points, key, day) {
  const p = points.filter((x) => num(x[key]) !== null);
  const exact = p.find((x) => x.day === day);
  if (exact) return { v: exact[key], measured: true };
  const a = [...p].reverse().find((x) => x.day < day), b = p.find((x) => x.day > day);
  return a && b ? { v: a[key] + ((b[key] - a[key]) * (day - a.day)) / (b.day - a.day), measured: false } : null;
}

export default function Grow({ data, n }) {
  const points = useMemo(() => arr(data.points).filter((p) => num(p.day) !== null).sort((a, b) => a.day - b.day), [data]);
  const stages = arr(data.stages);
  // A food with its own measures has its own clock (for potato, days after emergence), so the stage days, which
  // are on another clock, are not put on this scale: the scale is the measured days only.
  const custom = ownMeasures(data).length > 0;
  const MS = custom ? ownMeasures(data).map((m) => [m.key, m.label || m.key, m.unit || ""]) : MEASURES;
  const anchor = data.dayFrom || "full bloom";
  const days = [...points.map((p) => p.day), ...(custom ? [] : stages.flatMap((s) => [s.from, s.to]).filter((v) => num(v) !== null))];
  const lo = days.length ? Math.min(...days) : 0, hi = days.length ? Math.max(...days) : 0;
  const [day, setDay] = useState(lo);
  const [play, setPlay] = useState(false);
  const have = MS.filter(([k]) => points.some((p) => num(p[k]) !== null));
  const [key, setKey] = useState(null);
  const measure = have.find(([k]) => k === key) || have[0];
  useEffect(() => {
    if (!play) return undefined;
    const t = setInterval(() => setDay((d) => { if (d >= hi) { setPlay(false); return hi; } return d + 1; }), 90);
    return () => clearInterval(t);
  }, [play, hi]);
  const size = between(points, "diameterMm", day), mass = between(points, "massG", day);
  const stage = custom ? undefined : stages.find((s) => day >= s.from && day <= s.to);
  const biggest = Math.max(1, ...points.map((p) => p.diameterMm || 0));
  const srcs = [...new Set(points.flatMap((p) => arr(p.src)))];
  const hasSeries = points.some((p) => p.series);
  return (
    <Section id="grow" n={n} title="From flower to fruit" line={data.line}>
      {hi > lo && (
        <div className="lf-two">
          <div className="lf-panel">
            {!custom && <FruitAt day={day} mm={size?.v ?? null} max={biggest} />}
            <p className="lf-readout" aria-live="polite">
              <span><b>{Math.round(day)}</b> days {day < 0 ? "before" : "after"} {anchor}</span>
              {!custom && size && <span><b>{size.v.toFixed(0)}</b> mm wide {size.measured ? "(measured)" : "(estimated between measurements)"}</span>}
              {!custom && mass && <span><b>{mass.v.toFixed(0)}</b> g {mass.measured ? "(measured)" : "(estimated)"}</span>}
              {custom && MS.map(([k, l, u]) => {
                const here = points.filter((p) => p.day === day && num(p[k]) !== null);
                return here.map((p, i) => <span key={`${k}${i}`}>{l}: <b>{p[k]}</b> {u} (measured{p.series ? `, ${p.series}` : ""})</span>);
              })}
              {custom && !points.some((p) => p.day === day) && <span>No measurement on this day</span>}
            </p>
            <div className="lf-apart">
              {!reducedMotion() && <button type="button" className="lf-go" onClick={() => { if (day >= hi) setDay(lo); setPlay(!play); }}>{play ? "Pause" : "Play"}</button>}
              <label><span className="rl-sr">Days after {anchor}</span>
                <input type="range" min={lo} max={hi} value={day} onChange={(e) => { setPlay(false); setDay(+e.target.value); }} /></label>
            </div>
            {stage && <CardButton id={stage.card} label={stage.name} />}
          </div>
          {measure && (
            <figure className="lf-panel lf-chart">
              {have.length > 1 && (
                <div className="lf-chips">
                  {have.map(([k, l]) => <button key={k} type="button" aria-pressed={k === measure[0]} onClick={() => setKey(k)}>{l}</button>)}
                </div>
              )}
              <Chart points={points} measure={measure} curve={curveFor(data.fit, measure[0], lo, hi)} lo={lo} hi={hi} day={day} anchor={anchor} subject={custom ? "" : " of the fruit"} onDay={(d) => { setPlay(false); setDay(d); }} />
              <figcaption>
                <span className="lf-key is-dot">measured</span>
                {curveFor(data.fit, measure[0], lo, hi).length > 0 && <span className="lf-key is-line">fitted curve, not a measurement</span>}
                <Cites ids={srcs} />
              </figcaption>
              {data.fit && (
                <details className="lf-drop">
                  <summary>How the curve was fitted</summary>
                  {data.fit.equation && <p><code><Rich text={data.fit.equation} /></code></p>}
                  {data.fit.note && <p><Rich text={data.fit.note} /></p>}
                  <Assumptions list={data.fit.assumptions} />
                </details>
              )}
              <details className="lf-drop">
                <summary>The numbers ({points.length} measurement days)</summary>
                <div className="lf-table-wrap"><table className="lf-table">
                  <thead><tr><th>Day</th>{hasSeries && <th>Series</th>}{MS.map(([k, l, u]) => <th key={k}>{l} ({u})</th>)}</tr></thead>
                  <tbody>{points.map((p, i) => <tr key={i}><td>{p.day}</td>{hasSeries && <td>{p.series ?? "–"}</td>}{MS.map(([k]) => <td key={k}>{p[k] ?? "–"}</td>)}</tr>)}</tbody>
                </table></div>
              </details>
            </figure>
          )}
        </div>
      )}
      {stages.length > 0 && (
        <ol className="lf-stages">
          {stages.map((s) => (
            <li key={s.id} className={stage?.id === s.id ? "is-now" : ""}>
              {custom ? <span className="lf-day">day {s.from}</span> : <button type="button" className="lf-day" onClick={() => setDay(Math.max(lo, Math.min(hi, s.from)))}>day {s.from}</button>}
              <CardButton id={s.card} label={s.name} />
            </li>
          ))}
        </ol>
      )}
      <Tiles ids={rest(data, stages.map((s) => s.card))} />
      <Gaps data={data} />
    </Section>
  );
}

export function Assumptions({ list }) {
  if (!arr(list).length) return null;
  return (
    <dl className="lf-assume">
      {list.map((a, i) => (
        <div key={i}>
          <dt>We assume: <Rich text={a.a} /></dt>
          {a.alternative && <dd><b>Instead:</b> <Rich text={a.alternative} /></dd>}
          {a.effect && <dd><b>Effect:</b> <Rich text={a.effect} /></dd>}
        </div>
      ))}
    </dl>
  );
}

function FruitAt({ day, mm, max }) {
  const px = mm === null ? null : Math.max(3, (mm / max) * 150);
  const r = (px || 0) / 2, ripe = Math.max(0, Math.min(1, ((mm || 0) / max - 0.55) / 0.45));
  return (
    <svg className="lf-fruit" viewBox="0 0 240 190" role="img" data-no-zoom aria-label={mm === null ? (day <= 0 ? "Apple blossom" : "No measured size for this day") : `A fruit ${mm.toFixed(0)} millimetres wide, drawn to scale with the grown one`}>
      <path d="M20 22 Q120 4 220 26" className="lf-branch" />
      {day <= 3 ? (
        <g transform="translate(120 64)">
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} rx="15" ry="24" cy="-22" transform={`rotate(${a})`} className="lf-petal" />)}
          <circle r="9" className="lf-pollen" />
          <path d="M0 -55 V-38" className="lf-branch is-thin" />
        </g>
      ) : px !== null ? (
        <g>
          <path d="M120 15 V44" className="lf-branch is-thin" />
          <path className="lf-apple" style={{ "--ripe": `${Math.round(ripe * 100)}%` }} transform={`translate(120 ${42 + r})`}
            d={`M0 ${-r * 0.8}C${r * 0.45} ${-r * 1.15} ${r * 1.1} ${-r * 0.75} ${r} ${r * 0.05}C${r * 0.92} ${r * 0.75} ${r * 0.45} ${r * 1.05} 0 ${r * 0.88}C${-r * 0.45} ${r * 1.05} ${-r * 0.92} ${r * 0.75} ${-r} ${r * 0.05}C${-r * 1.1} ${-r * 0.75} ${-r * 0.45} ${-r * 1.15} 0 ${-r * 0.8}Z`} />
          {mm !== null && <g className="lf-ruler"><path d={`M${120 - r} 184v-6M${120 - r} 181H${120 + r}M${120 + r} 184v-6`} /></g>}
        </g>
      ) : <text x="120" y="100" textAnchor="middle" data-no-gloss>no measured size yet</text>}
    </svg>
  );
}

function Chart({ points, measure: [k, label, unit], curve, lo, hi, day, anchor, subject, onDay }) {
  const W = 340, H = 220, L = 38, B = 30, T = 14, R = 10;
  const pts = points.filter((p) => num(p[k]) !== null);
  const top = Math.max(1, ...pts.map((p) => p[k]), ...curve.map((c) => c[1])) * 1.08;
  const x = (d) => L + ((d - lo) / (hi - lo || 1)) * (W - L - R), y = (v) => H - B - (v / top) * (H - B - T);
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200].find((s) => top / s <= 5) || 500;
  // a finger picks a day only by a tap or a sideways drag, so a scroll that starts on the chart leaves it alone
  const scrub = useScrub((e) => {
    const b = e.currentTarget.getBoundingClientRect();
    onDay(Math.round(Math.max(lo, Math.min(hi, lo + ((((e.clientX - b.left) / b.width) * W - L) / (W - L - R)) * (hi - lo)))));
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="lf-svg" role="img" data-no-zoom data-no-gloss aria-label={`${label}${subject} by days after ${anchor}`} {...scrub}>
      {Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step).map((v) => (
        <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="lf-grid" /><text x={L - 5} y={y(v) + 4} textAnchor="end">{v}</text></g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => { const d = Math.round(lo + ((hi - lo) * i) / 4); return <text key={i} x={x(d)} y={H - 14} textAnchor="middle">{d}</text>; })}
      <text x={W - R} y={H - 1} textAnchor="end">days after {anchor}</text>
      <text x={2} y={10}>{unit}</text>
      {curve.length > 1 && <path className="lf-fit" d={curve.map(([d, v], i) => `${i ? "L" : "M"}${x(d)} ${y(v)}`).join("")} />}
      <line x1={x(day)} x2={x(day)} y1={T} y2={H - B} className="lf-cursor" />
      {pts.map((p, i) => <circle key={i} cx={x(p.day)} cy={y(p[k])} r="3.8" className="lf-dot"><title>{`Day ${p.day}: ${p[k]} ${unit}${p.series ? ` (${p.series})` : ""}`}</title></circle>)}
    </svg>
  );
}
