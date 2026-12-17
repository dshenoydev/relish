// The 3D viewer on a deep nutrient card: one WebGL canvas, drawn only when something changes. Styles: ball-and-stick, stick,
// space-filling (one small-molecule file, three renderings) and protein-bound (backbone trace + the ligand as sticks).
// Tap or click an atom to name it. Falls back to a still caption when WebGL is missing.
import { useEffect, useRef, useState } from "react";
import { loadFile, colorOf, radiusOf } from "./molecule.js";
import { useReducedMotion } from "../../plate/build/hooks.js";

export default function Viewer({ view, label }) {
  const box = useRef(null), canvas = useRef(null);
  const [state, setState] = useState("loading"), [pick, setPick] = useState(null), [spin, setSpin] = useState(false);
  const reduce = useReducedMotion(), spinRef = useRef(false); spinRef.current = spin && !reduce;
  useEffect(() => {
    let dead = false, cleanup = () => {};
    setState("loading"); setPick(null);
    (async () => {
      const [T, { OrbitControls }, mol] = await Promise.all([import("three"), import("three/examples/jsm/controls/OrbitControls.js"), loadFile(view.file, view.format === "sdf" ? "sdf" : view.format === "pdb" ? "pdb" : "cif", view.ligandCode)]);
      if (dead || !canvas.current) return;
      let renderer;
      try { renderer = new T.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { setState("nogl"); return; }
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .1, 2000), root = new T.Group(); scene.add(root);
      scene.add(new T.HemisphereLight("#ffffff", "#ccbbaa", 1.7)); const sun = new T.DirectionalLight("#ffffff", 2.2); sun.position.set(3, 5, 4); scene.add(sun);
      const style = view.style, site = view.format === "pdb", sticky = site || style === "stick" || style === "protein-bound", fill = style === "space-filling";
      const c = new T.Vector3(); mol.atoms.forEach((a) => c.add(new T.Vector3(a.x, a.y, a.z))); c.divideScalar(Math.max(1, mol.atoms.length));
      const P = (a) => new T.Vector3(a.x, a.y, a.z).sub(c);
      const sph = new T.SphereGeometry(1, fill ? 28 : 14, fill ? 20 : 10), mats = new Map(), mat = (el) => mats.get(el) || mats.set(el, new T.MeshStandardMaterial({ color: colorOf(el), roughness: .45, metalness: .05 })).get(el);
      const meshes = [];
      mol.atoms.forEach((a, i) => { const r = fill ? radiusOf(a.el) : site && a.ligand && a.name.toUpperCase() === a.comp.toUpperCase() ? radiusOf(a.el) * .5 : site && a.water ? .3 : a.el === "H" ? .25 : sticky ? .17 : (a.ligand ? .42 : .4) * (radiusOf(a.el) / 1.7) + .1; const m = new T.Mesh(sph, mat(a.el)); m.position.copy(P(a)); m.scale.setScalar(r); m.userData.i = i; root.add(m); meshes.push(m); });
      if (!fill) {
        const cyl = new T.CylinderGeometry(1, 1, 1, 8, 1), bm = new T.MeshStandardMaterial({ color: "#9a9a9a", roughness: .5 }), up = new T.Vector3(0, 1, 0);
        for (const [i, j, o] of mol.bonds) { const p = P(mol.atoms[i]), q = P(mol.atoms[j]), d = q.clone().sub(p), len = d.length(), n = Math.min(o || 1, 3) > 1 && o <= 2 ? 2 : 1;
          for (let k = 0; k < n; k++) { const m = new T.Mesh(cyl, bm); const off = n === 2 ? (k ? .11 : -.11) : 0; const side = new T.Vector3().crossVectors(d, new T.Vector3(.3, .5, .8)).normalize().multiplyScalar(off);
            m.position.copy(p).addScaledVector(d, .5).add(side); m.scale.set(sticky ? .1 : .075, len, sticky ? .1 : .075); m.quaternion.setFromUnitVectors(up, d.clone().normalize()); root.add(m); } }
      }
      if (mol.contacts?.length) {
        const dot = new T.SphereGeometry(.07, 6, 4), dm = new T.MeshBasicMaterial({ color: "#d9480f" });
        for (const [i, j] of mol.contacts) { const p = P(mol.atoms[i]), q = P(mol.atoms[j]), n = Math.floor(p.distanceTo(q) / .28);
          for (let k = 1; k < n; k++) { const m = new T.Mesh(dot, dm); m.position.lerpVectors(p, q, k / n); root.add(m); } }
      }
      let radius = 0; mol.atoms.forEach((a) => { radius = Math.max(radius, P(a).length() + 2); });
      if (mol.trace.length) {
        const pal = ["#4c8dc2", "#c28a4c", "#5aa56a", "#a56aa5"]; let ci = 0; const tc = new T.Vector3();
        for (const pts of mol.trace) { const v = pts.map((p) => new T.Vector3(p[0], p[1], p[2]).sub(c)); const curve = new T.CatmullRomCurve3(v); const t = new T.Mesh(new T.TubeGeometry(curve, Math.min(600, v.length * 3), .5, 5), new T.MeshStandardMaterial({ color: pal[ci++ % 4], roughness: .6, transparent: true, opacity: .55 })); root.add(t); }
        radius = Math.min(Math.max(radius, 14), 40); void tc;
      }
      if (!mol.trace.length) radius = Math.max(radius, 3); cam.position.set(0, 0, radius * 2.6); cam.near = .5; cam.far = radius * 12; cam.updateProjectionMatrix();
      if (!mol.trace.length) root.rotation.set(.25, .35, 0);
      const ctl = new OrbitControls(cam, canvas.current); ctl.enableDamping = true; ctl.minDistance = 4; ctl.maxDistance = radius * 6;
      const fit = () => { const b = box.current.getBoundingClientRect(); renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; cam.updateProjectionMatrix(); draw(); };
      let raf = 0; const draw = () => { raf = 0; ctl.update(); if (spinRef.current) { root.rotation.y += .008; } renderer.render(scene, cam); if (spinRef.current) kick(); };
      const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(draw); };
      ctl.addEventListener("change", kick); const ro = new ResizeObserver(fit); ro.observe(box.current);
      const ray = new T.Raycaster(), ndc = new T.Vector2();
      const click = (e) => { const b = canvas.current.getBoundingClientRect(); ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(meshes)[0]; if (h) { const a = mol.atoms[h.object.userData.i]; setPick(`${a.el}${a.name ? " (" + a.name + (a.seq ? ", " + a.comp + " " + a.seq : "") + ")" : ""} · atom ${h.object.userData.i + 1} of ${mol.atoms.length}`); } else setPick(null); };
      let down = null; const pd = (e) => { down = [e.clientX, e.clientY]; }, pu = (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) click(e); down = null; };
      canvas.current.addEventListener("pointerdown", pd); canvas.current.addEventListener("pointerup", pu);
      window.__dcSpin = kick; setState("ready"); fit();
      const spinWatch = setInterval(() => { if (spinRef.current) kick(); }, 400);
      cleanup = () => { cancelAnimationFrame(raf); clearInterval(spinWatch); ro.disconnect(); ctl.dispose(); canvas.current?.removeEventListener("pointerdown", pd); canvas.current?.removeEventListener("pointerup", pu); scene.traverse((o) => { o.geometry?.dispose?.(); }); mats.forEach((m) => m.dispose()); renderer.dispose(); renderer.forceContextLoss(); };
    })().catch((e) => { if (!dead) setState("error:" + e.message); });
    return () => { dead = true; cleanup(); };
  }, [view.file, view.style, view.ligandCode]);
  return (
    <figure className="dc-viewer" ref={box}>
      <canvas ref={canvas} role="img" aria-label={label} />
      {state === "loading" && <p className="dc-vmsg">Loading the structure…</p>}
      {state === "nogl" && <p className="dc-vmsg">Your browser cannot draw 3D here. The caption below says what it would show.</p>}
      {state.startsWith("error") && <p className="dc-vmsg">Could not load this structure ({state.slice(6)}).</p>}
      {state === "ready" && <div className="dc-vbar">
        {!reduce && <button type="button" className="dc-chip" aria-pressed={spin} onClick={() => { setSpin(!spin); setTimeout(() => window.__dcSpin?.(), 30); }}>{spin ? "Stop turning" : "Turn it"}</button>}
        <span className="dc-pick" aria-live="polite">{pick || (view.format === "pdb" ? "Drag to turn, tap an atom to name it. Dotted lines: oxygen or nitrogen within 3.2 Å, measured from these coordinates" : "Drag to turn, pinch or scroll to zoom, tap an atom to name it")}</span>
      </div>}
    </figure>
  );
}
