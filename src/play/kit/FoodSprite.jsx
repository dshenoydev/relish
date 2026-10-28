// One food, drawn: the voxel sprite when it exists, else a glossy emoji token in the food group's colour. Purely visual;
// always pass `label` (or rely on the food name) so screen readers get the name.
import { FOOD } from "./food";

const GROUP_BG = {
  legume: "#e9c84d", dairy: "#fbf7ee", animal: "#dc7a2e", nut: "#d8b57c", grain: "#ebe1c9",
  greens: "#86a24c", veg: "#b9c77b", fruit: "#e3a33b", other: "#f4eddd",
};

export default function FoodSprite({ id, size = 64, label, className = "", decorative = false }) {
  const f = FOOD[id];
  if (!f) return null;
  const alt = decorative ? "" : (label ?? f.name);
  const style = { width: size, height: size };
  if (f.sprite) {
    return <img className={`pk-sprite ${className}`} src={f.sprite} alt={alt} width={size} height={size} draggable={false} style={style} />;
  }
  return (
    <span className={`pk-sprite pk-token ${className}`} role={decorative ? undefined : "img"} aria-label={alt || undefined} aria-hidden={decorative || undefined}
      style={{ ...style, "--tok": GROUP_BG[f.group] || GROUP_BG.other, fontSize: size * 0.52 }}>
      {f.emoji}
    </span>
  );
}
