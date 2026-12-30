// Option B, built and switched OFF (docs/plate-scan.md). It sends the photo to a model company and costs money per scan,
// so turning it on is Amit's decision: build with VITE_SCAN_SERVER=1 AND set SCAN_SERVER=on and ANTHROPIC_API_KEY on
// the Pages project. Without both, nothing here can send a photo.
import { DISHES } from "./dishes.js";

export const SERVER_ON = import.meta.env?.VITE_SCAN_SERVER === "1";

export const SERVER_CONSENT = [
  "This way sends your photo over the internet to Anthropic, a company that runs AI models, so it can name the foods.",
  "Relish does not save the photo. Anthropic may keep it for up to 30 days under its own rules.",
  "Take the photo of the plate only: no faces, papers or screens. You can use the on-phone way instead at any time.",
];

export async function askServer(canvas) {
  const image = canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
  const r = await fetch("/api/scan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image, consent: true, dishes: DISHES.map((d) => [d.id, d.name]) }) });
  if (!r.ok) throw new Error("scan server " + r.status);
  return (await r.json()).items || [];
}
