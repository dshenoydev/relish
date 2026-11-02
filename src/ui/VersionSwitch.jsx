// Preview-only version switcher: a small pill bottom-left that jumps to the same path on another version's deploy.
// Renders nothing unless the build set VITE_VERSION_SWITCH=1 (scripts/atlas/deploy-atlas.mjs does; production must
// not). `?versions=0` hides it for screenshots.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { VERSIONS, LATEST_LIST, CURRENT, SWITCH_ON } from "./versions.js";
import "./ui.css";

export default function VersionSwitch() {
  const { pathname, search, hash } = useLocation();
  const [list, setList] = useState(VERSIONS);
  const hidden = /[?&]versions=0\b/.test(search);
  useEffect(() => {
    if (!SWITCH_ON || hidden) return;
    let live = true;
    fetch(LATEST_LIST, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (live && Array.isArray(j) && j.every((v) => v && v.id && v.url)) setList(j);
    }).catch(() => {});
    return () => { live = false; };
  }, [hidden]);
  if (!SWITCH_ON || hidden) return null;
  const cur = list.find((v) => v.id === CURRENT);
  return (
    <details className="rl-ver">
      <summary aria-label="Switch site version">{cur ? cur.label : CURRENT} ▴</summary>
      <div className="rl-ver-pop">
        {list.map((v) => (
          <a key={v.id} href={v.url + pathname + search + hash} aria-current={v.id === CURRENT ? "true" : undefined}>
            {v.label}<small>{v.note}</small>
          </a>
        ))}
      </div>
    </details>
  );
}
