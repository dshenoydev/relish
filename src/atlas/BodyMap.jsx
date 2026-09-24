import { useEffect, useMemo, useState } from "react";
import { bodySites, archetypes, journey, nutrientById, nutrientName, has } from "./data";
import { Refs, Evidence, Snapshot, Chip, Fold } from "./ui";
import { SITE_LABEL } from "./NutrientIndex";

// Hotspot coordinates on a 300 x 640 figure.
const SPOTS = {
  brain: [150, 44], eyes: [137, 62], teeth: [150, 84], thyroid: [150, 118], lungs: [126, 168], heart: [162, 178],
  immune: [186, 204], liver: [128, 214], stomach: [170, 222], pancreas: [152, 240], adrenals: [136, 252], kidneys: [166, 262],
  gut: [150, 298], reproductive: [150, 342], muscle: [92, 250], blood: [212, 284], skin: [222, 336], bones: [124, 430],
  joints: [174, 478], nerves: [118, 560],
};

const DIR = { "higher-need": "Needs more", "higher-loss": "Loses more", "lower-absorption": "Absorbs less", "lower-need": "Needs less", "no-change": "No change" };

function Figure({ lit, active, onPick }) {
  return (
    <svg viewBox="0 0 300 640" className="body-svg" role="img" aria-label="Human figure with nutrient destinations">
      <g className="fig">
        <ellipse cx="150" cy="58" rx="34" ry="42" />
        <path d="M136 98 L136 116 Q150 122 164 116 L164 98" />
        <path d="M104 126 Q150 112 196 126 Q214 134 216 160 L214 300 Q208 330 196 350 L186 372 Q150 384 114 372 L104 350 Q92 330 86 300 L84 160 Q86 134 104 126 Z" />
        <path d="M104 132 Q78 140 72 176 L60 280 Q56 320 62 356 L70 356 Q76 322 82 286 L96 196" />
        <path d="M196 132 Q222 140 228 176 L240 280 Q244 320 238 356 L230 356 Q224 322 218 286 L204 196" />
        <path d="M116 372 Q110 460 118 540 L114 610 L140 612 L142 540 Q150 460 148 384" />
        <path d="M184 372 Q190 460 182 540 L186 610 L160 612 L158 540 Q150 460 152 384" />
        <path className="fig-detail" d="M150 126 L150 360 M118 170 Q128 150 144 160 M182 170 Q172 150 156 160 M120 250 Q150 262 180 250" />
      </g>
      {Object.entries(SPOTS).map(([id, [x, y]]) => {
        const isLit = lit.has(id);
        return (
          <g key={id} className={`spot${isLit ? " is-lit" : ""}${active === id ? " is-active" : ""}`} onClick={() => onPick(id)} tabIndex="0"
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(id)} role="button" aria-label={SITE_LABEL[id]}>
            {isLit && <circle cx={x} cy={y} r="15" className="spot-halo" />}
            <circle cx={x} cy={y} r="6" className="spot-dot" />
            <text x={x + (x < 150 ? -12 : 12)} y={y + 4} textAnchor={x < 150 ? "end" : "start"} className="spot-label">{SITE_LABEL[id]}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function BodyMap({ focusNutrient, setFocusNutrient, focusSite, onOpenNutrient }) {
  const [arch, setArch] = useState(null);
  const [site, setSite] = useState(focusSite || "brain");
  const a = archetypes.find((x) => x.id === arch) || null;
  useEffect(() => { if (focusSite) { setSite(focusSite); setArch(null); } }, [focusSite]);

  const lit = useMemo(() => {
    const s = new Set();
    if (focusNutrient) (nutrientById.get(focusNutrient)?.bodySites || []).forEach((x) => s.add(x));
    if (a) for (const need of a.needs || []) (nutrientById.get(need.nutrient)?.bodySites || []).forEach((x) => s.add(x));
    return s;
  }, [focusNutrient, a]);

  const activeSite = site;
  const siteData = bodySites.find((s) => s.id === activeSite);

  return (
    <div className="body-wrap">
      <div className="body-archetypes">
        <div className="ba-label">Choose a life</div>
        <div className="chips">
          <Chip active={!arch} onClick={() => setArch(null)}>No one in particular</Chip>
          {archetypes.map((x) => (<Chip key={x.id} active={arch === x.id} onClick={() => { setArch(x.id); setFocusNutrient(null); }}>{x.name}</Chip>))}
        </div>
        {focusNutrient && (
          <p className="prose small">Following <b>{nutrientName(focusNutrient)}</b>. <button type="button" className="link" onClick={() => setFocusNutrient(null)}>Clear</button></p>
        )}
      </div>

      <div className="body-grid">
        <Figure lit={lit} active={activeSite} onPick={(id) => { setSite(id); setArch(null); }} />

        <div className="body-side">
          {a ? (
            <div className="arch">
              <div className="arch-head">
                <Snapshot wiki={a.wiki} size={96} alt={a.name} />
                <div>
                  <h3 className="arch-name">{a.name}</h3>
                  {has(a.portrait) && <p className="prose">{a.portrait}</p>}
                </div>
              </div>
              <ul className="arch-needs">
                {(a.needs || []).filter((n) => has(n.why)).map((n, i) => (
                  <li key={i}>
                    <div className="an-top">
                      <button type="button" className="an-n" onClick={() => nutrientById.has(n.nutrient) && onOpenNutrient(n.nutrient)}>{nutrientName(n.nutrient)}</button>
                      <span className={`an-dir d-${n.direction}`}>{DIR[n.direction] || n.direction}</span>
                      <Evidence level={n.evidence} />
                    </div>
                    <p className="prose small">{n.why} <Refs ids={n.refs} inline /></p>
                  </li>
                ))}
              </ul>
            </div>
          ) : siteData ? (
            <div className="site">
              <div className="dp-kicker">Destination</div>
              <h3 className="arch-name">{siteData.name || SITE_LABEL[siteData.id]}</h3>
              {has(siteData.text) && <p className="prose">{siteData.text} <Refs ids={siteData.refs} inline /></p>}
              <ul className="site-nutrients">
                {(siteData.nutrients || []).filter((n) => has(n.role)).map((n, i) => (
                  <li key={i}>
                    <button type="button" className="an-n" onClick={() => nutrientById.has(n.id) && onOpenNutrient(n.id)}>{nutrientName(n.id)}</button>
                    <span className="prose small">{n.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="prose small">Touch a part of the figure.</p>
          )}
        </div>
      </div>

      <Fold title="The journey of a meal" meta={`${journey.length} stops`} level={1} when={journey.length > 0}>
        <ol className="journey">
          {journey.map((j) => (
            <li key={j.step}>
              <div className="j-no">{j.step}</div>
              <div className="j-place">{j.place}</div>
              <p className="prose small">{j.text} <Refs ids={j.refs} inline /></p>
              {has(j.nutrients) && <div className="j-n">{j.nutrients.map((id) => <span key={id} className="chip">{nutrientName(id)}</span>)}</div>}
            </li>
          ))}
        </ol>
      </Fold>
    </div>
  );
}
