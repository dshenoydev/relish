// A thin viewer for the structure JSON with residue labels (nutrients/deep/Viewer.jsx reads SDF/PDB/CIF files only and has
// no labels). Same colours and radii from molecule.js, same draw-only-on-change rule. The residue list under the picture
// works without WebGL.
import { useEffect, useRef, useState } from "react";
import { colorOf, radiusOf } from "../nutrients/deep/molecule.js";
import { useNear } from "../foods/life/data.js";
import { Rich } from "../foods/life/Text.jsx";
import { arr } from "./data.js";

const urlOf = (s) => `/digestion/structures/${String(s.file || `${s.id}.json`).split("/").pop()}`;

export default function StructureViewer({ structure }) {
  const box = useRef(null), canvas = useRef(null), labels = useRef(null), api = useRef(null);
  const near = useNear(box);
  const [state, setState] = useState("loading");
  const [pick, setPick] = useState(null);
  const [wide, setWide] = useState(false);
  const marks = arr(structure.labels);

  useEffect(() => {
    if (!near) return undefined;
    let dead = false, cleanup = () => {};
    setState("loading");
    (async () => {
      const [T, { OrbitControls }, res] = await Promise.all([import("three"), import("three/examples/jsm/controls/OrbitControls.js"), fetch(urlOf(structure))]);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const mol = await res.json();
      if (dead || !canvas.current) return;
      let renderer;
      try { renderer = new T.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true }); } catch { setState("nogl"); return; }
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.5, 2000), root = new T.Group();
      scene.add(root, new T.HemisphereLight("#ffffff", "#554433", 1.6));
      const sun = new T.DirectionalLight("#ffffff", 2.2); sun.position.set(3, 5, 4); scene.add(sun);
      const atoms = arr(mol.atoms);
      const centre = new T.Vector3();
      atoms.forEach((a) => centre.add(new T.Vector3(a.x, a.y, a.z)));
      centre.divideScalar(Math.max(1, atoms.length));
      const P = (x, y, z) => new T.Vector3(x, y, z).sub(centre);
      const geos = [], mats = new Map();
      const keep = (g) => { geos.push(g); return g; };
      const mat = (color, more) => { const k = color + JSON.stringify(more || {}); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.05, ...more })); return mats.get(k); };
      const sphere = keep(new T.SphereGeometry(1, 16, 12));
      // bound partner (inhibitor or substrate) carbons are green, so it reads apart from the enzyme
      const tint = (a) => (a.ligand && a.el === "C" ? "#2f9e44" : colorOf(a.el));
      let inner = 4;
      atoms.forEach((a) => {
        const m = new T.Mesh(sphere, mat(tint(a)));
        m.position.copy(P(a.x, a.y, a.z)); m.scale.setScalar(0.22 + radiusOf(a.el) * 0.06); root.add(m);
        inner = Math.max(inner, m.position.length());
      });
      const rod = keep(new T.CylinderGeometry(1, 1, 1, 8, 1)), up = new T.Vector3(0, 1, 0);
      for (const [i, j] of arr(mol.bonds)) {
        if (!atoms[i] || !atoms[j]) continue;
        const p = P(atoms[i].x, atoms[i].y, atoms[i].z), q = P(atoms[j].x, atoms[j].y, atoms[j].z), d = q.clone().sub(p), len = d.length();
        const m = new T.Mesh(rod, mat(atoms[i].ligand ? "#2f9e44" : "#9a9a9a"));
        m.position.copy(p).addScaledVector(d, 0.5); m.scale.set(0.13, len, 0.13); m.quaternion.setFromUnitVectors(up, d.normalize()); root.add(m);
      }
      let outer = inner;
      arr(mol.trace).forEach((pts, k) => {
        if (pts.length < 2) return;
        const v = pts.map((p) => P(p[0], p[1], p[2]));
        v.forEach((p) => { outer = Math.max(outer, p.length()); });
        const tube = keep(new T.TubeGeometry(new T.CatmullRomCurve3(v), Math.min(900, v.length * 4), 0.45, 6));
        root.add(new T.Mesh(tube, mat(["#4c8dc2", "#c28a4c", "#5aa56a", "#a56aa5"][k % 4], { transparent: true, opacity: 0.32, depthWrite: false })));
      });
      const halo = new T.Mesh(sphere, new T.MeshBasicMaterial({ color: "#ffd43b", transparent: true, opacity: 0.35, depthWrite: false }));
      halo.visible = false; halo.scale.setScalar(2.2); root.add(halo);
      const pins = marks.map((l) => (arr(l.xyz).length === 3 ? P(...l.xyz) : null));

      const ctl = new OrbitControls(cam, canvas.current);
      ctl.enablePan = false; ctl.minDistance = 6; ctl.maxDistance = outer * 6;
      let raf = 0;
      const v = new T.Vector3();
      const draw = () => {
        raf = 0; ctl.update(); renderer.render(scene, cam);
        const w = canvas.current.clientWidth, h = canvas.current.clientHeight;
        [...(labels.current?.children || [])].forEach((el, i) => {
          if (!pins[i]) return;
          v.copy(pins[i]).applyMatrix4(root.matrixWorld).project(cam);
          const x = Math.max(4, Math.min(w - el.offsetWidth - 4, (v.x * 0.5 + 0.5) * w - el.offsetWidth / 2));
          const y = Math.max(4, Math.min(h - el.offsetHeight - 4, (0.5 - v.y * 0.5) * h - el.offsetHeight / 2));
          el.style.transform = `translate(${x}px, ${y}px)`; el.style.opacity = 1;
        });
      };
      const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(draw); };
      const frame = (whole) => { cam.position.setLength((whole ? outer : inner) * 3.2 + 4); cam.far = outer * 12; cam.updateProjectionMatrix(); kick(); };
      const fit = () => {
        const b = canvas.current.getBoundingClientRect();
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(b.width, b.height, false);
        cam.aspect = b.width / b.height; cam.updateProjectionMatrix(); kick();
      };
      cam.position.set(0, 0, 1);
      ctl.addEventListener("change", kick);
      const ro = new ResizeObserver(fit); ro.observe(canvas.current);
      api.current = { frame, mark: (i) => { halo.visible = !!pins[i]; if (pins[i]) halo.position.copy(pins[i]); kick(); } };
      frame(false); fit(); setState("ready");
      cleanup = () => {
        api.current = null; cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose();
        geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); halo.material.dispose(); renderer.dispose(); renderer.forceContextLoss();
      };
    })().catch((e) => { if (!dead) setState(`error:${e.message}`); });
    return () => { dead = true; cleanup(); };
  }, [near, structure]);

  const choose = (i) => { const next = pick === i ? null : i; setPick(next); api.current?.mark(next ?? -1); };
  const zoom = () => { setWide(!wide); api.current?.frame(!wide); };

  return (
    <figure className="dg-structure" ref={box}>
      <div className="dg-stage">
        <canvas ref={canvas} role="img" aria-label={structure.title} />
        <div className="dg-pins" ref={labels}>
          {state === "ready" && marks.map((l, i) => <button key={i} type="button" aria-pressed={pick === i} onClick={() => choose(i)} data-no-gloss>{l.name || l.residue}</button>)}
        </div>
        {state === "loading" && <p className="lf-stage-msg">Loading the structure…</p>}
        {state === "nogl" && <p className="lf-stage-msg">This browser cannot draw 3D. The list below says what it shows.</p>}
        {state.startsWith("error") && <p className="lf-stage-msg">The structure did not load ({state.slice(6)}).</p>}
        {state === "ready" && <button type="button" className="dg-framing" onClick={zoom}>{wide ? "Zoom to the active site" : "Show the whole protein"}</button>}
      </div>
      <figcaption>
        <b>{structure.title}</b>{structure.pdb && <> · <a href={`https://www.rcsb.org/structure/${structure.pdb}`} target="_blank" rel="noreferrer">Protein Data Bank {structure.pdb}</a></>}
        {structure.caption && <span> <Rich text={structure.caption} /></span>}
      </figcaption>
      {marks.length > 0 && (
        <ul className="dg-residues">
          {marks.map((l, i) => (
            <li key={i}>
              <button type="button" aria-pressed={pick === i} onClick={() => choose(i)}>{l.name || l.residue}</button>
              {pick === i && <p><Rich text={l.note} />{l.chain ? ` (chain ${l.chain}${l.residue ? `, ${l.residue}` : ""})` : ""}</p>}
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}
