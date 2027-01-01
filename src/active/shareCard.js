// "This week I: …" share card: a small PNG drawn on a canvas (mission titles + the Relish mark; nothing about bodies,
// no numbers). Shared with navigator.share when the browser can share files, else downloaded.
import logoSrc from "../assets/relish-mark.svg";
import { SITE_HOST } from "../config/site.js";

const tok = (name, fallback) => {
  try { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback; } catch { return fallback; }
};

function wrap(ctx, text, maxW) {
  const words = String(text).split(" "), lines = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

export async function drawCard(titles) {
  const S = 1080, pad = 90;
  const c = document.createElement("canvas");
  c.width = S; c.height = S;
  const ctx = c.getContext("2d");
  const paper = tok("--rl-paper", "#fffdf8"), ink = tok("--rl-ink", "#16211b"), accent = tok("--rl-accent", "#1f3d2e"), muted = tok("--rl-muted", "#56625b");
  ctx.fillStyle = paper; ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = accent; ctx.fillRect(0, 0, S, 18);
  const serif = tok("--rl-serif", "Georgia, serif"), sans = tok("--rl-sans", "system-ui, sans-serif");
  ctx.fillStyle = ink; ctx.font = `600 76px ${serif}`; ctx.textBaseline = "top";
  ctx.fillText("This week I:", pad, 120);
  let y = 250;
  ctx.font = `500 46px ${sans}`;
  for (const t of titles.slice(0, 6)) {
    const lines = wrap(ctx, t, S - pad * 2 - 60);
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(pad + 14, y + 26, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ink;
    for (const l of lines.slice(0, 2)) { ctx.fillText(l, pad + 50, y); y += 58; }
    y += 22;
    if (y > S - 220) break;
  }
  const logo = await loadImg(logoSrc);
  if (logo) { const h = 90, w = (logo.width / logo.height) * h; ctx.drawImage(logo, pad, S - pad - h, w, h); }
  ctx.fillStyle = muted; ctx.font = `500 34px ${sans}`; ctx.textAlign = "right";
  ctx.fillText(SITE_HOST, S - pad, S - pad - 60);
  return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
}

/** Returns "shared" | "downloaded" | "cancelled" | "failed". */
export async function shareWeek(titles) {
  const blob = await drawCard(titles);
  if (!blob) return "failed";
  const file = new File([blob], "relish-this-week.png", { type: "image/png" });
  const text = `This week I: ${titles.join(", ")}.`;
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "My week with Relish", text });
      return "shared";
    }
  } catch (e) { if (e?.name === "AbortError") return "cancelled"; }
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "relish-this-week.png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return "downloaded";
  } catch { return "failed"; }
}
