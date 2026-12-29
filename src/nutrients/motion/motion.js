// Shared, DOM-free helpers for moving structures. Coordinates arrive as base64 16-bit integers in hundredths of an
// angstrom (1 angstrom = a ten-billionth of a metre), frames x points x 3; points are the residues' CA atoms, then ions.
// d.coords is either an object {file, shape, dtype, scale}: the bytes are in `buf` (an ArrayBuffer of that file), or,
// for older data, a base64 string holding the same bytes.
export function decodeFrames(d, buf) {
  let bytes;
  if (typeof d.coords === "string") { const bin = atob(d.coords); bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); }
  else { if (!buf) throw new Error("coordinate file not loaded"); bytes = new Uint8Array(buf); }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), per = (d.residues.length + d.ions.length) * 3, n = bytes.length / 2 / per;
  if (typeof d.coords === "object" && (d.coords.dtype !== "int16" || d.coords.shape?.[1] * 3 !== per || d.coords.shape?.[0] !== d.times.length))
    throw new Error("coordinate file shape does not match the index");
  if (!Number.isInteger(n) || n !== d.times.length) throw new Error("coordinates do not match the frame count");
  const frames = [];
  for (let f = 0; f < n; f++) { const a = new Float32Array(per); for (let k = 0; k < per; k++) a[k] = view.getInt16((f * per + k) * 2, true) / 100; frames.push(a); }
  return { ...d, frames, rmsfMax: Math.max(...d.rmsf) };
}

export const AA = { A: ["alanine", "oily"], R: ["arginine", "plus"], N: ["asparagine", "polar"], D: ["aspartate", "minus"], C: ["cysteine", "special"], Q: ["glutamine", "polar"], E: ["glutamate", "minus"], G: ["glycine", "special"], H: ["histidine", "plus"], I: ["isoleucine", "oily"], L: ["leucine", "oily"], K: ["lysine", "plus"], M: ["methionine", "special"], F: ["phenylalanine", "oily"], P: ["proline", "special"], S: ["serine", "polar"], T: ["threonine", "polar"], W: ["tryptophan", "oily"], Y: ["tyrosine", "polar"], V: ["valine", "oily"] };
export const resName = (one) => AA[one]?.[0] || one;
const CHARGE = { plus: "#3b5bdb", minus: "#e03131", polar: "#2f9e8f", oily: "#a89f8a", special: "#e0a800" };
const SS = { H: ["#c2416b", "helix"], E: ["#d98c00", "sheet strand"], C: ["#8a94a6", "loop or coil"] };
const lerp = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

export const COLOURS = {
  ss: { label: "Shape", key: Object.values(SS), name: (c) => (SS[c] || SS.C)[1] },
  flex: { label: "Wobble", key: [["#3d6fb4", "holds still"], ["#e8b339", "middle"], ["#c92a2a", "moves most"]] },
  dis: { label: "Disorder", key: [["#8a94a6", "usually ordered"], ["#8a2be2", "disordered"]] },
  aa: { label: "Amino acid type", key: [[CHARGE.plus, "positive"], [CHARGE.minus, "negative"], [CHARGE.polar, "polar"], [CHARGE.oily, "oily"], [CHARGE.special, "special"]] },
};

export function colourFor(d, mode, frame, i) {
  if (mode === "ss") return (SS[d.ss[frame][i]] || SS.C)[0];
  if (mode === "aa") return CHARGE[AA[d.residues[i]]?.[1]] || "#888888";
  if (mode === "dis") return d.disorder?.[i] ? "#8a2be2" : "#8a94a6";
  const t = Math.min(1, d.rmsf[i] / d.rmsfMax);
  return t < .5 ? lerp("#3d6fb4", "#e8b339", t * 2) : lerp("#e8b339", "#c92a2a", t * 2 - 1);
}
