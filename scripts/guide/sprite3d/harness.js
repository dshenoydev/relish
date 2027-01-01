// Test page for the 3D sprite (not shipped). Opened by check.mjs with ?sprite3d=1&body=<name>.
import { startSprite3d } from "/src/guide/three/sprite3d.js";

const q = new URLSearchParams(location.search);
// headless Chrome on this machine has no GPU: let the live check accept software WebGL (the real site does not set this)
window.__gdAnyGL = true;
window.__ready = (async () => {
  const b = await startSprite3d({
    name: q.get("body") || "chilli",
    tall: Number(q.get("tall") || 96),
    x: Number(q.get("x") || 195),
    feet: Number(q.get("feet") || 300),
  });
  window.__b = b;
  return !!b;
})();
