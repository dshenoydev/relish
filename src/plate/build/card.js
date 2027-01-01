// The shareable card image (1080 x 1350 PNG) for a plate, drawn on a canvas in the reader's world: colours and fonts
// are read from the page's --rl-* tokens, Grounded photos (same-origin files) or Approachable emoji for the foods.
import { food, gramsOf, describe, SOURCE } from "./lib.js";
import { SITE_HOST } from "../../config/site.js";

const W = 1080, H = 1350;
const load = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });

export async function drawCard({ plate, t, world, showEnergy, photoFor }) {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  if (!x) return null;
  const host = document.querySelector(".bp-page") || document.documentElement;
  const css = getComputedStyle(host);
  const tok = (n, d) => css.getPropertyValue(n).trim() || d;
  const paper = tok("--rl-paper", "#fbfaf7"), ink = tok("--rl-ink", "#16211b"), muted = tok("--rl-muted", "#56625b");
  const accent = tok("--rl-accent", "#1f3d2e"), line = tok("--rl-line", "#e4e2db");
  const serif = tok("--rl-serif", "Georgia, serif"), sans = tok("--rl-sans", "system-ui, sans-serif");
  const cozy = world === "cozy";
  try { await document.fonts?.load('64px "Noto Color Emoji"', plate.items.map((it) => food(it.k)?.e || "").join("")); } catch { /* fallback font */ }
  await document.fonts?.ready;

  x.fillStyle = paper; x.fillRect(0, 0, W, H);
  // title
  x.fillStyle = accent; x.font = `600 30px ${sans}`; x.fillText(cozy ? "my relish plate" : "BUILD YOUR PLATE", 72, 100);
  x.textAlign = "right"; x.font = `700 30px ${sans}`; x.fillText(SITE_HOST, W - 72, 100); x.textAlign = "left";
  x.fillStyle = ink; x.font = `600 64px ${serif}`;
  x.fillText((plate.name || "My plate").slice(0, 30), 72, 178);

  // plate
  const cx = W / 2, cy = 560, R = 330;
  x.save();
  x.shadowColor = cozy ? "rgba(0,0,0,0)" : "rgba(22,33,27,.14)"; x.shadowBlur = 40; x.shadowOffsetY = 14;
  x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fillStyle = "#ffffff"; x.fill();
  x.restore();
  x.lineWidth = cozy ? 8 : 2; x.strokeStyle = cozy ? accent : line;
  x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.stroke();
  x.lineWidth = cozy ? 4 : 1.5; x.setLineDash(cozy ? [14, 16] : []); x.strokeStyle = line;
  x.beginPath(); x.arc(cx, cy, R * 0.78, 0, Math.PI * 2); x.stroke(); x.setLineDash([]);

  for (const it of plate.items) {
    const f = food(it.k);
    if (!f) continue;
    const g = gramsOf(f, it.q, it.unit);
    const s = Math.min(210, Math.max(96, 66 + Math.sqrt(g) * 6.4));
    const px = cx + (it.x - 0.5) * 2 * R, py = cy + (it.y - 0.5) * 2 * R;
    const ph = !cozy && photoFor(it.k);
    const im = ph ? await load(ph.src) : null;
    if (im) {
      x.save(); x.beginPath(); x.arc(px, py, s / 2, 0, Math.PI * 2); x.clip();
      x.drawImage(im, px - s / 2, py - s / 2, s, s); x.restore();
      x.lineWidth = 3; x.strokeStyle = "#ffffff"; x.beginPath(); x.arc(px, py, s / 2, 0, Math.PI * 2); x.stroke();
    } else {
      x.font = `${Math.round(s * 0.82)}px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(f.e, px, py + 4);
      x.textAlign = "left"; x.textBaseline = "alphabetic";
    }
  }

  // numbers
  let y = 990;
  x.fillStyle = ink;
  if (showEnergy) {
    x.font = `600 84px ${serif}`; const n = Math.round(t.energy).toLocaleString();
    x.fillText(n, 72, y); const w = x.measureText(n).width;
    x.font = `500 34px ${sans}`; x.fillStyle = muted; x.fillText(`kcal · ${Math.round(t.kj).toLocaleString()} kJ`, 72 + w + 16, y);
    y += 62;
  }
  x.font = `600 32px ${sans}`; x.fillStyle = ink;
  x.fillText(`${Math.round(t.carbs)} g carbs · ${Math.round(t.protein)} g protein · ${Math.round(t.fat)} g fat · ${t.fiber.toFixed(1)} g fibre`, 72, y);
  y += 58;
  x.font = `400 28px ${sans}`; x.fillStyle = muted;
  const list = plate.items.map((it) => { const f = food(it.k); return f ? `${describe(f, it)} ${f.name.toLowerCase()}` : ""; }).filter(Boolean);
  let row = "";
  for (const part of list) {
    const next = row ? row + " · " + part : part;
    if (x.measureText(next).width > W - 144) { x.fillText(row, 72, y); y += 40; row = part; if (y > H - 130) break; } else row = next;
  }
  if (row && y <= H - 130) { x.fillText(row, 72, y); y += 40; }

  x.fillStyle = line; x.fillRect(72, H - 100, W - 144, 2);
  x.font = `500 24px ${sans}`; x.fillStyle = muted;
  x.fillText(`An estimate for one plate · numbers: ${SOURCE.name}`, 72, H - 58);
  return new Promise((res) => c.toBlob(res, "image/png"));
}
