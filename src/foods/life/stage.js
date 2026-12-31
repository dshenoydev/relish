// One GLB on a canvas. Imported only through import(), so three.js stays in its own chunk. Draws only when something
// changed. Named nodes are the parts: they can be tapped, lit and moved apart.
import { ACESFilmicToneMapping, Box3, DirectionalLight, HemisphereLight, MathUtils, PerspectiveCamera, Raycaster, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// Where each part goes when taken apart. A model says so itself with a node property "explode": [x, y, z] (scene
// units, added to the rest position). This table covers a model without it; other parts move away from the centre.
const APART = {
  stem: [0, 2.0, 0], calyx: [0, -2.3, 0], cuticle: [-2.3, 1.2, 0], skin: [2.3, 1.2, 0], flesh: [2.3, -1.2, 0],
  vascular: [-2.3, -1.2, 0], carpels: [0, 0.1, 0.4], seeds: [0, -1.2, 0.8],
};
const base = (n) => String(n).replace(/[._]?\d{3}$/, "");

export async function createStage(canvas, { url, ids, still, onPick, onFrame, onLost }) {
  const gltf = await new GLTFLoader().loadAsync(url);
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 0.1, 200);
  scene.add(new HemisphereLight("#ffffff", "#a89880", 1.6));
  const sun = new DirectionalLight("#fff2df", 2.2); sun.position.set(-3, 5, 4); scene.add(sun);
  const rim = new DirectionalLight("#dfe9ff", 0.9); rim.position.set(4, 1, -3); scene.add(rim);
  const root = gltf.scene; scene.add(root); root.updateMatrixWorld(true);

  const all = new Box3().setFromObject(root), centre = all.getCenter(new Vector3());
  const found = new Map();
  root.traverse((o) => {
    if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
    const id = base(o.name);
    if (ids.includes(id) && !found.has(id)) found.set(id, o);
  });
  const parts = [...found].map(([id, node], i) => {
    const box = new Box3().setFromObject(node), c = box.getCenter(new Vector3());
    let to = node.userData?.explode || APART[id];
    if (!to) {
      const d = c.clone().sub(centre);
      if (d.length() < 0.15) d.set(Math.cos((i / found.size) * Math.PI * 2), Math.sin((i / found.size) * Math.PI * 2), 0);
      to = d.normalize().multiplyScalar(1.8).toArray();
    }
    // the offset is in world space; convert it into the parent's space once
    const p0 = node.getWorldPosition(new Vector3()), p1 = p0.clone().add(new Vector3(...to));
    node.parent.worldToLocal(p0); node.parent.worldToLocal(p1);
    return { id, node, box, centre: c, world: new Vector3(...to), local: p1.sub(p0), home: node.position.clone() };
  });

  const ctl = new OrbitControls(cam, canvas);
  ctl.enablePan = false; ctl.enableZoom = false; ctl.minPolarAngle = 0.25; ctl.maxPolarAngle = Math.PI - 0.25;
  canvas.style.touchAction = "pan-y"; // a sideways drag turns the model, an up-down swipe still scrolls the page

  let t = 0, goal = 0, zoom = 1, raf = 0, dead = false, seen = true, lit = null, hover = null, compiled = false;
  const tmp = new Box3(), size = new Vector3(), mid = new Vector3(), v = new Vector3();
  const fit = () => {
    tmp.copy(all);
    for (const p of parts) tmp.union(new Box3(p.box.min.clone().addScaledVector(p.world, t), p.box.max.clone().addScaledVector(p.world, t)));
    tmp.getSize(size); tmp.getCenter(mid);
    const half = Math.tan(MathUtils.degToRad(cam.fov / 2));
    const dist = Math.max(size.y / 2 / half, size.x / 2 / (half * cam.aspect)) * 1.12 + size.z / 2;
    const dir = v.copy(cam.position).sub(ctl.target).normalize();
    ctl.target.copy(mid);
    cam.position.copy(mid).addScaledVector(dir, dist / zoom);
    cam.lookAt(mid);
  };
  const draw = () => {
    raf = 0;
    if (dead) return;
    if (t !== goal) {
      t = still ? goal : t + (goal - t) * 0.16;
      if (Math.abs(goal - t) < 0.004) t = goal;
      for (const p of parts) p.node.position.copy(p.home).addScaledVector(p.local, t);
      root.updateMatrixWorld(true); fit();
    }
    renderer.render(scene, cam);
    if (onFrame) {
      const b = canvas.getBoundingClientRect();
      onFrame(parts.map((p) => {
        v.copy(p.centre).addScaledVector(p.world, t).project(cam);
        return { id: p.id, x: ((v.x + 1) / 2) * b.width, y: ((1 - v.y) / 2) * b.height };
      }), t, b);
    }
    if (t !== goal) ask();
  };
  const ask = () => { if (!raf && !dead && seen && compiled) raf = requestAnimationFrame(draw); };   // no draw until the shaders are ready
  const paint = () => {
    for (const p of parts) {
      const k = p.id === lit ? 0.42 : p.id === hover ? 0.22 : 0;
      p.node.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.emissive) { m.emissive.set("#ffb545"); m.emissiveIntensity = k; } });
    }
    ask();
  };

  cam.position.set(1.2, 1.1, 6); ctl.update();
  ctl.addEventListener("change", ask);
  const size_ = () => {
    const b = canvas.parentElement.getBoundingClientRect();
    if (!b.width || !b.height) return;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(b.width, b.height, false);
    cam.aspect = b.width / b.height; cam.updateProjectionMatrix(); fit(); ask();
  };
  const ro = new ResizeObserver(size_); ro.observe(canvas.parentElement);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) ask(); }); io.observe(canvas);

  const ray = new Raycaster(), ndc = new Vector2();
  const hit = (e) => {
    const b = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    ray.setFromCamera(ndc, cam);
    for (const h of ray.intersectObject(root, true)) {
      for (let o = h.object; o; o = o.parent) { const p = parts.find((x) => x.node === o); if (p) return p.id; }
    }
    return null;
  };
  let down = null;
  const pd = (e) => { down = [e.clientX, e.clientY]; };
  const pu = (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 7) { const id = hit(e); if (id) onPick?.(id); } down = null; };
  const pm = (e) => {
    if (e.pointerType !== "mouse" || e.buttons) return;
    const id = hit(e); canvas.style.cursor = id ? "pointer" : "grab";
    if (id !== hover) { hover = id; paint(); }
  };
  const lost = (e) => { e.preventDefault(); onLost?.(); };
  canvas.addEventListener("pointerdown", pd); canvas.addEventListener("pointerup", pu); canvas.addEventListener("pointermove", pm);
  canvas.addEventListener("webglcontextlost", lost);
  // compile the shaders before the first draw, off the page's thread where the browser can (KHR_parallel_shader_compile):
  // compiled inside the first render they made one long frame that stalled a scrolling page (relish-motion-qa, 31 Dec 2026)
  try { await renderer.compileAsync(scene, cam); } catch { /* older browsers: the first render compiles them, as before */ }
  compiled = true;
  size_();

  return {
    parts: parts.map((p) => p.id),
    apart(v2) { goal = v2; ask(); },
    light(id) { lit = id; paint(); },
    zoom(k) { zoom = Math.min(2.6, Math.max(0.7, zoom * k)); fit(); ask(); },
    turn(a) { v.copy(cam.position).sub(ctl.target).applyAxisAngle(new Vector3(0, 1, 0), a); cam.position.copy(ctl.target).add(v); ctl.update(); ask(); },
    dispose() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); ctl.dispose();
      canvas.removeEventListener("pointerdown", pd); canvas.removeEventListener("pointerup", pu); canvas.removeEventListener("pointermove", pm);
      canvas.removeEventListener("webglcontextlost", lost);
      root.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach((m) => m.dispose()); } });
      renderer.dispose();
    },
  };
}
