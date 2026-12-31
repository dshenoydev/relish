// The tricks lab: a dev picker, only with ?tricks=lab in the address. One button per trick plays it on the page as
// it is (the planner's own gates still apply); the line under the buttons says why one did not start. Also shows
// this device's seen count and tap tally (both kept here, never sent) and can clear them. Not a behaviour.
import { seenTricks, taps } from "./seen.js";

export function mountLab(api, names, library) {
  const box = document.createElement("div");
  box.className = "gd-tricks-lab";
  box.setAttribute("role", "region");
  box.setAttribute("aria-label", "Sprite tricks lab");
  box.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:1500;max-height:38vh;overflow:auto;background:rgba(255,253,248,.97);"
    + "border:1px solid #d8cfbf;border-radius:12px;padding:8px 10px;font:13px/1.35 system-ui,sans-serif;color:#2b2620;box-shadow:0 4px 18px rgba(0,0,0,.12)";
  const title = (n) => (n === "swim" ? "Swim through words" : library.find((t) => "trick-" + t.name === n)?.title || n);
  let msg = "";
  const render = () => {
    const seen = seenTricks(), tap = taps();
    box.innerHTML = "";
    const h = document.createElement("div");
    h.style.cssText = "display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:6px";
    h.innerHTML = `<strong>Sprite tricks lab</strong><span>${Object.keys(seen).length} of ${names.length} seen on this device</span>`;
    box.appendChild(h);
    const grid = document.createElement("div");
    grid.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
    for (const n of names) {
      const b = document.createElement("button");
      b.type = "button";
      const short = n.replace(/^trick-/, "");
      b.textContent = (seen[short] ? "✓ " : "") + short;
      b.title = title(n);
      b.style.cssText = "font:inherit;padding:6px 9px;border-radius:999px;border:1px solid #cbbd92;background:#fff;min-height:32px;cursor:pointer";
      b.addEventListener("click", async () => {
        note.textContent = `playing ${short}…`;
        // let the tap's own cancel pass first, then start
        await new Promise((r) => setTimeout(r, 60));
        const res = await api.play(n, { allowKey: true, cover: true });
        msg = res?.ok ? `${short}: done` : `${short}: did not start (${res?.reason || "?"})`;
        render();
      });
      grid.appendChild(b);
    }
    box.appendChild(grid);
    const note = document.createElement("div");
    note.style.cssText = "margin-top:6px;color:#6b5f4f";
    note.textContent = (msg ? msg + " · " : "") + `taps: ${Object.entries(tap).map(([z, c]) => `${z} ${c}`).join(", ") || "none yet"}`;
    box.appendChild(note);
    const clear = document.createElement("button");
    clear.type = "button"; clear.textContent = "Forget seen and taps";
    clear.style.cssText = "font:inherit;margin-top:6px;border:0;background:none;text-decoration:underline;cursor:pointer;color:#6b5f4f";
    clear.addEventListener("click", () => { try { localStorage.removeItem("relish.tricks.seen"); localStorage.removeItem("relish.tricks.taps"); } catch { /* */ } render(); });
    box.appendChild(clear);
  };
  render();
  document.body.appendChild(box);
  return () => box.remove();
}
