// A molecule the reader can turn with a finger or mouse. Three.js and the SDF parser load only when this is mounted.
// picture.src is an .sdf under public/structures; a sibling "<name>-parts.json" (from the same "<name>-3d.sdf") maps each
// part label to its atom numbers (1-based, the SDF order). Tapping an atom lights its part and calls onPart(card id); the word card draws the labelled part buttons.
import { useEffect, useRef, useState } from "react";
import Enlarge from "../../ui/Enlarge.jsx";

const HI = "#ff8c1a";

export default function StructureView({ src, alt, parts = [], onPart }) {
  const box = useRef(null), canvas = useRef(null), api = useRef(null), tap = useRef(null);
  const [state, setState] = useState("loading");

  const choose = (p) => {
    api.current?.light(p.label);
    onPart?.(p.card);
  };
  tap.current = (index) => {
    const p = parts.find((x) => api.current?.groups[x.label]?.includes(index + 1));
    if (p) choose(p);
  };

  useEffect(() => {
    let dead = false, cleanup = () => {};
    setState("loading");
    (async () => {
      const [T, { OrbitControls }, mol, groups] = await Promise.all([
        import("three"),
        import("three/examples/jsm/controls/OrbitControls.js"),
        import("../../nutrients/deep/molecule.js"),
        fetch(src.replace(/(-3d)?\.sdf$/, "-parts.json")).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      ]);
      const { atoms, bonds } = await mol.loadFile(src, "sdf");
      if (dead || !canvas.current) return;
      const renderer = new T.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true });
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.5, 500), root = new T.Group();
      scene.add(root, new T.HemisphereLight("#ffffff", "#ccbbaa", 1.7));
      const sun = new T.DirectionalLight("#ffffff", 2); sun.position.set(3, 5, 4); scene.add(sun);
      const centre = new T.Vector3();
      atoms.forEach((a) => centre.add(new T.Vector3(a.x, a.y, a.z)));
      centre.divideScalar(atoms.length);
      const P = atoms.map((a) => new T.Vector3(a.x, a.y, a.z).sub(centre));
      const ball = new T.SphereGeometry(1, 14, 10), stick = new T.CylinderGeometry(1, 1, 1, 8, 1), up = new T.Vector3(0, 1, 0);
      const meshes = atoms.map((a, i) => {
        const m = new T.Mesh(ball, new T.MeshStandardMaterial({ color: mol.colorOf(a.el), roughness: 0.45 }));
        m.position.copy(P[i]); m.scale.setScalar(a.el === "H" ? 0.18 : 0.4); m.userData = { i, el: a.el };
        root.add(m); return m;
      });
      const grey = new T.MeshStandardMaterial({ color: "#9a9a9a", roughness: 0.5 });
      for (const [i, j] of bonds) {
        const d = P[j].clone().sub(P[i]), m = new T.Mesh(stick, grey);
        m.position.copy(P[i]).addScaledVector(d, 0.5); m.scale.set(0.09, d.length(), 0.09);
        m.quaternion.setFromUnitVectors(up, d.normalize()); root.add(m);
      }
      // look down the thinnest axis of this shape, so the long tails lie across the screen
      const radius = Math.max(4, ...P.map((p) => p.length())) + 1;
      const spread = [0, 1, 2].map((k) => P.reduce((s, p) => s + p.getComponent(k) ** 2, 0));
      const [wide, , thin] = [0, 1, 2].sort((a, b) => spread[b] - spread[a]);
      const dir = new T.Vector3().setComponent(thin, 1);
      cam.up.set(0, 0, 0).setComponent(3 - wide - thin, 1);

      const ctl = new OrbitControls(cam, canvas.current);
      ctl.enablePan = false; ctl.minDistance = 6; ctl.maxDistance = radius * 6;
      const draw = () => { if (!dead) renderer.render(scene, cam); };
      ctl.addEventListener("change", draw);
      let placed = false;
      const fit = () => {
        const b = box.current.getBoundingClientRect();
        if (!b.width) return;
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        renderer.setSize(b.width, b.height, false);
        cam.aspect = b.width / b.height; cam.updateProjectionMatrix();
        if (!placed) {
          placed = true;
          cam.position.copy(dir).multiplyScalar((radius / Math.sin((cam.fov * Math.PI) / 360)) * Math.max(0.85, 1 / cam.aspect) * 0.9);
          ctl.update();
        }
        draw();
      };
      const ro = new ResizeObserver(fit); ro.observe(box.current);

      const ray = new T.Raycaster(), ndc = new T.Vector2();
      let down = null;
      const pd = (e) => { down = [e.clientX, e.clientY]; };
      const pu = (e) => {
        if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
        const b = canvas.current.getBoundingClientRect();
        ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
        ray.setFromCamera(ndc, cam);
        const hit = ray.intersectObjects(meshes)[0];
        if (hit) tap.current(hit.object.userData.i);
      };
      const el = canvas.current;
      el.addEventListener("pointerdown", pd); el.addEventListener("pointerup", pu);

      api.current = {
        groups,
        light(label) {
          const on = new Set(groups[label] || []);
          meshes.forEach((m, i) => {
            const lit = on.has(i + 1);
            m.material.color.set(lit ? HI : mol.colorOf(m.userData.el));
            m.scale.setScalar(lit ? 0.56 : m.userData.el === "H" ? 0.18 : 0.4);
          });
          draw();
        },
      };
      setState("ready"); fit();
      cleanup = () => {
        ro.disconnect(); ctl.dispose(); api.current = null;
        el.removeEventListener("pointerdown", pd); el.removeEventListener("pointerup", pu);
        meshes.forEach((m) => m.material.dispose()); ball.dispose(); stick.dispose(); grey.dispose(); renderer.dispose();
      };
    })().catch(() => { if (!dead) setState("failed"); });
    return () => { dead = true; cleanup(); };
  }, [src]);

  return (
    <Enlarge className="sv" caption={<>{alt} Each ball is one atom and each grey rod a bond between two atoms. The shape is a model, drawn far larger than life.{parts.length > 0 && " Tap an atom, or close this view and tap a part name, to read what that part does."}</>}>
      <div ref={box} style={{ position: "relative", width: "100%", aspectRatio: "4 / 3", background: "#fefcf3", borderRadius: 12, overflow: "hidden" }}>
        <canvas ref={canvas} role="img" aria-label={alt} style={{ display: "block", width: "100%", height: "100%", touchAction: "none" }} />
        {state !== "ready" && (
          <p role="status" style={{ position: "absolute", inset: 0, margin: 0, display: "grid", placeItems: "center", padding: "1rem", textAlign: "center", color: "#1f3d2e" }}>
            {state === "loading" ? "Loading the 3D shape…" : "The 3D shape could not be drawn here."}
          </p>
        )}
      </div>
      <p style={{ margin: ".4rem 0 0", font: "400 .85rem/1.4 system-ui", color: "#4a5a50" }}>Drag to turn, pinch or scroll to zoom. Tap an atom to open the card for its part.</p>
    </Enlarge>
  );
}
