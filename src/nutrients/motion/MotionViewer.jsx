// A moving structure: frames from a molecular dynamics run, drawn as one bead per amino acid (its central carbon, CA)
// joined along the chain, plus the metal ions. Play, scrub, colour by four things, tap a bead to name it, tap an
// annotation to see the residues it is about. Data format: scripts/motion/export.py writes it.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../plate/build/hooks.js";
import { colorOf } from "../deep/molecule.js";
import { decodeFrames, COLOURS, colourFor, resName } from "./motion.js";
import Series from "./Series.jsx";

export default function MotionViewer({ url, onCard }) {
  const [data, setData] = useState(null), [err, setErr] = useState(null);
  useEffect(() => {
    let dead = false; setData(null); setErr(null);
    fetch(url).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(async (d) => {
        // coordinates live in a binary file beside the JSON (see analysis/motion_calmodulin.py write_coords)
        const buf = typeof d.coords === "object" ? await fetch(url.slice(0, url.lastIndexOf("/") + 1) + d.coords.file).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status + " for the coordinates"); return r.arrayBuffer(); }) : null;
        if (!dead) setData(decodeFrames(d, buf));
      }).catch((e) => { if (!dead) setErr(e.message); });
    return () => { dead = true; };
  }, [url]);
  if (err) return <p className="mv-msg">Could not load this movie ({err}).</p>;
  if (!data) return <p className="mv-msg">Loading the movie…</p>;
  return <Player data={data} onCard={onCard} />;
}

function Player({ data, onCard }) {
  const reduce = useReducedMotion();
  const box = useRef(null), canvas = useRef(null), api = useRef(null);
  const [frame, setFrame] = useState(0), [playing, setPlaying] = useState(false), [mode, setMode] = useState("ss");
  const [note, setNote] = useState(null), [pick, setPick] = useState(null), [ok, setOk] = useState(true);
  const view = useRef({});
  view.current = { frame, mode, lit: note ? note.residues : null, pick };

  useEffect(() => {
    let dead = false, cleanup = () => {};
    (async () => {
      const [T, { OrbitControls }] = await Promise.all([import("three"), import("three/examples/jsm/controls/OrbitControls.js")]);
      if (dead || !canvas.current) return;
      let renderer;
      try { renderer = new T.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true }); } catch { setOk(false); return; }
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 1, 3000), root = new T.Group(); scene.add(root);
      scene.add(new T.HemisphereLight("#ffffff", "#ccbbaa", 1.7));
      const sun = new T.DirectionalLight("#ffffff", 2.2); sun.position.set(3, 5, 4); scene.add(sun);
      const n = data.residues.length, ni = data.ions.length;
      const sph = new T.SphereGeometry(1, 14, 10), cyl = new T.CylinderGeometry(1, 1, 1, 8, 1);
      const beadMat = new T.MeshStandardMaterial({ roughness: .5 }), linkMat = new T.MeshStandardMaterial({ roughness: .55 });
      const beads = new T.InstancedMesh(sph, beadMat, n), links = new T.InstancedMesh(cyl, linkMat, Math.max(1, n - 1));
      beads.frustumCulled = links.frustumCulled = false; root.add(beads, links);
      const ions = data.ions.map((el) => { const m = new T.Mesh(sph, new T.MeshStandardMaterial({ color: colorOf(el), roughness: .3 })); m.scale.setScalar(1.9); root.add(m); return m; });
      // one centre and one radius for the whole movie, so the camera never jumps
      let radius = 10; const c = [0, 0, 0];
      for (let i = 0; i < n + ni; i++) for (let k = 0; k < 3; k++) c[k] += data.frames[0][i * 3 + k] / (n + ni);
      for (const f of data.frames) for (let i = 0; i < n; i++) radius = Math.max(radius, Math.hypot(f[i * 3] - c[0], f[i * 3 + 1] - c[1], f[i * 3 + 2] - c[2]));
      cam.position.set(0, 0, radius * 3.1); cam.far = radius * 14; cam.updateProjectionMatrix();
      const ctl = new OrbitControls(cam, canvas.current); ctl.enableDamping = false; ctl.minDistance = 10; ctl.maxDistance = radius * 7; ctl.enablePan = false;
      const d = new T.Object3D(), up = new T.Vector3(0, 1, 0), a = new T.Vector3(), b = new T.Vector3(), col = new T.Color(), grey = new T.Color("#d9d6cd");
      const at = (f, i, v) => v.set(f[i * 3] - c[0], f[i * 3 + 1] - c[1], f[i * 3 + 2] - c[2]);
      const draw = () => {
        const { frame: k, mode: m, lit, pick: p } = view.current, f = data.frames[k];
        for (let i = 0; i < n; i++) {
          const on = lit && i >= lit[0] - data.first && i <= lit[1] - data.first;
          col.set(colourFor(data, m, k, i)); if (lit && !on) col.lerp(grey, .72);
          at(f, i, d.position); d.quaternion.identity(); d.scale.setScalar(i === p ? 2.2 : on ? 1.6 : 1.05); d.updateMatrix();
          beads.setMatrixAt(i, d.matrix); beads.setColorAt(i, col);
          if (i < n - 1) {
            at(f, i, a); at(f, i + 1, b); const len = a.distanceTo(b);
            d.position.copy(a).add(b).multiplyScalar(.5); d.quaternion.setFromUnitVectors(up, b.sub(a).normalize()); d.scale.set(on ? .85 : .55, len, on ? .85 : .55); d.updateMatrix();
            links.setMatrixAt(i, d.matrix); links.setColorAt(i, col);
          }
        }
        ions.forEach((mesh, j) => at(f, n + j, mesh.position));
        beads.instanceMatrix.needsUpdate = links.instanceMatrix.needsUpdate = true;
        if (beads.instanceColor) beads.instanceColor.needsUpdate = links.instanceColor.needsUpdate = true;
        beads.boundingSphere = null;
        renderer.render(scene, cam);
      };
      const fit = () => { const r = box.current.getBoundingClientRect(); renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.fov = cam.aspect < 1 ? 46 : 35; cam.updateProjectionMatrix(); draw(); };
      ctl.addEventListener("change", draw);
      const ro = new ResizeObserver(fit); ro.observe(box.current);
      const ray = new T.Raycaster(), ndc = new T.Vector2(); let down = null;
      const el = canvas.current;
      const pd = (e) => { down = [e.clientX, e.clientY]; };
      const pu = (e) => {
        if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
        const r = el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
        ray.setFromCamera(ndc, cam); const h = ray.intersectObject(beads)[0]; setPick(h ? h.instanceId : null);
      };
      el.addEventListener("pointerdown", pd); el.addEventListener("pointerup", pu);
      api.current = { draw }; fit();
      cleanup = () => { ro.disconnect(); ctl.dispose(); el.removeEventListener("pointerdown", pd); el.removeEventListener("pointerup", pu); sph.dispose(); cyl.dispose(); beadMat.dispose(); linkMat.dispose(); renderer.dispose(); renderer.forceContextLoss(); };
    })().catch(() => setOk(false));
    return () => { dead = true; api.current = null; cleanup(); };
  }, [data]);

  useEffect(() => { api.current?.draw(); }, [frame, mode, note, pick]);
  useEffect(() => {
    if (!playing) return undefined;
    const t = setInterval(() => setFrame((f) => (f + 1) % data.frames.length), reduce ? 400 : 110);
    return () => clearInterval(t);
  }, [playing, data, reduce]);

  const ns = data.times[frame];
  const choose = (a) => {
    if (note?.id === a.id) { setNote(null); return; }
    setNote(a); setPick(null);
    if (a.frame != null) { setPlaying(false); setFrame(a.frame); }
  };
  const key = COLOURS[mode];
  return (
    <div className="mv">
      <div className="dc-views" role="group" aria-label="Colour the chain by">
        {Object.entries(COLOURS).filter(([id]) => id !== "dis" || data.disorder).map(([id, m]) => <button key={id} type="button" className="dc-chip" aria-pressed={mode === id} onClick={() => setMode(id)}>{m.label}</button>)}
      </div>
      <figure className="dc-viewer mv-stage" ref={box}>
        <canvas ref={canvas} role="img" aria-label={`${data.title}. Moving chain of ${data.residues.length} amino acids.`} />
        {!ok && <p className="dc-vmsg">Your browser cannot draw 3D here. The notes below say what the movie shows.</p>}
      </figure>
      <div className="mv-play">
        <button type="button" className="dc-chip" onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</button>
        <input type="range" min="0" max={data.frames.length - 1} value={frame} aria-label="Time in the movie" aria-valuetext={`${ns} nanoseconds`} onChange={(e) => { setPlaying(false); setFrame(+e.target.value); }} />
        <output>{ns.toFixed(ns < 10 ? 1 : 0)} ns</output>
      </div>
      <p className="mv-key" aria-label="Colour key">{key.key.map(([c, t]) => <span key={t}><i style={{ background: c }} />{t}</span>)}{data.ions.length > 0 && <span><i style={{ background: colorOf(data.ions[0]) }} />{data.ionLabel}</span>}</p>
      <p className="mv-pick" aria-live="polite">{pick == null ? "Tap a bead to name it." : `${resName(data.residues[pick])} ${pick + data.first} · ${COLOURS.ss.name(data.ss[frame][pick])} at this moment · wobbles ${data.rmsf[pick].toFixed(1)} Å`}</p>
      {data.series.map((s) => <Series key={s.id} series={s} times={data.times} frame={frame} onFrame={(k) => { setPlaying(false); setFrame(k); }} />)}
      {data.annotations.length > 0 && <>
        <h4 className="dc-h4">Look here</h4>
        <div className="dc-views">{data.annotations.map((a) => <button key={a.id} type="button" className="dc-chip" aria-pressed={note?.id === a.id} onClick={() => choose(a)}>{a.label}</button>)}</div>
        {note && <div className="dc-note mv-note" role="region" aria-live="polite">
          <p><b>{note.title}</b></p>
          <p>{note.text}</p>
          {note.numbers?.length > 0 && <ul className="dc-list">{note.numbers.map((x) => <li key={x.label}><b>{x.value}</b> {x.label}</li>)}</ul>}
          {note.cards?.length > 0 && <p>{note.cards.map((id) => <button key={id} type="button" className="dc-chip" onClick={() => onCard?.(id)}>{id.replace(/-/g, " ")}</button>)}</p>}
        </div>}
      </>}
    </div>
  );
}
