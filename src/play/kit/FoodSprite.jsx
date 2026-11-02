// One food, drawn in both worlds (docs/v2-plan.md "Two worlds"): Grounded shows a real photograph when the atlas has one
// (kit/photos.js), else a flat, muted token; Approachable shows the voxel sprite when it exists, else a glossy emoji
// token. Both are in the DOM and CSS (<W>) picks one, so the UV lens shows the other world correctly.
// Purely visual; always pass `label` (or rely on the food name) so screen readers get the name.
import { FOOD } from "./food";
import { foodPhoto } from "./photos";
import { W } from "../../ui/world.jsx";

const GROUP_BG = {
  legume: "#e9c84d", dairy: "#fbf7ee", animal: "#dc7a2e", nut: "#d8b57c", grain: "#ebe1c9",
  greens: "#86a24c", veg: "#b9c77b", fruit: "#e3a33b", other: "#f4eddd",
};
// Grounded: quiet, desaturated swatches of the same hues
const GROUP_FLAT = {
  legume: "#d9cfa8", dairy: "#ecebe4", animal: "#d8bfa8", nut: "#d6c6aa", grain: "#e6e0d0",
  greens: "#b9c4a6", veg: "#c9cfb2", fruit: "#e2cfa9", other: "#e8e4da",
};

export default function FoodSprite({ id, size = 64, label, className = "", decorative = false }) {
  const f = FOOD[id];
  if (!f) return null;
  const alt = decorative ? "" : (label ?? f.name);
  const style = { width: size, height: size };
  const ph = foodPhoto(id);
  const real = ph
    ? <img className={`pk-sprite pk-photo ${className}`} src={ph.src} alt={alt} width={size} height={size} draggable={false} loading="lazy" style={style} />
    : (
      <span className={`pk-sprite pk-token is-flat ${className}`} role={decorative ? undefined : "img"} aria-label={alt || undefined} aria-hidden={decorative || undefined}
        style={{ ...style, "--tok": GROUP_FLAT[f.group] || GROUP_FLAT.other, fontSize: size * 0.48 }}>
        <span className="pk-token-glyph">{f.emoji}</span>
      </span>
    );
  const cozy = f.sprite
    ? <img className={`pk-sprite ${className}`} src={f.sprite} alt={alt} width={size} height={size} draggable={false} style={style} />
    : (
      <span className={`pk-sprite pk-token ${className}`} role={decorative ? undefined : "img"} aria-label={alt || undefined} aria-hidden={decorative || undefined}
        style={{ ...style, "--tok": GROUP_BG[f.group] || GROUP_BG.other, fontSize: size * 0.52 }}>
        {f.emoji}
      </span>
    );
  return <W real={real} cozy={cozy} />;
}
