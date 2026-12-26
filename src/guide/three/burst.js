// A few pieces of the body's own material (seeds, for cardamom) thrown out from a point, under half a second.
export function burst(x, y, body, still, colour = "#9cc055") {
  if (still) return;
  for (let i = 0; i < 7; i++) {
    const s = document.createElement("span");
    s.className = "gd-seed"; s.setAttribute("aria-hidden", "true");
    s.style.left = `${x}px`; s.style.top = `${y}px`; s.style.background = colour;
    document.body.appendChild(s);
    const a = -Math.PI / 2 + (i - 3) * 0.42, d = 22 + (i % 2) * 10;
    s.animate([{ transform: "translate(0,0) scale(.5)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 8}px) rotate(${i * 50}deg)`, opacity: 0 }],
      { duration: 420 + (i % 3) * 30, easing: "cubic-bezier(.2,.7,.3,1)" }).finished.then(() => s.remove(), () => s.remove());
  }
}
