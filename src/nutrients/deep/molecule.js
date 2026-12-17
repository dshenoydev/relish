// Reads the two file kinds a deep card points to, into one plain shape: { atoms: [{el, x, y, z, ligand}], bonds: [[i, j]], trace: [[[x,y,z],...], ...] }.
//   sdf: a small molecule (explicit bonds).  cif.gz / cif / pdb: a protein entry, drawn as a backbone trace plus the ligand as sticks.
const RAD = { H: 1.1, C: 1.7, N: 1.55, O: 1.52, S: 1.8, P: 1.8, FE: 2.0, MG: 1.73, ZN: 1.39, CA: 2.3, NA: 2.27, K: 2.75, CL: 1.75, F: 1.47, I: 1.98, BR: 1.85, CU: 1.4, MN: 2.0, SE: 1.9 };
export const radiusOf = (el) => RAD[String(el).toUpperCase()] ?? 1.8;
export const COLOR = { H: "#e8e8e8", C: "#6b6b6b", N: "#3b5bdb", O: "#e03131", S: "#e0a800", P: "#e8590c", FE: "#c2571a", MG: "#2f9e44", ZN: "#7048e8", CA: "#37b24d", NA: "#7950f2", CL: "#2f9e44", F: "#74b816", I: "#862e9c", BR: "#a61e4d", CU: "#c2571a", MN: "#9c36b5", SE: "#d9480f" };
export const colorOf = (el) => COLOR[String(el).toUpperCase()] || "#b197fc";

export function parseSdf(text) {
  const L = text.split(/\r?\n/), na = parseInt(L[3].slice(0, 3)), nb = parseInt(L[3].slice(3, 6));
  const atoms = [], bonds = [];
  for (let i = 0; i < na; i++) { const l = L[4 + i]; atoms.push({ x: +l.slice(0, 10), y: +l.slice(10, 20), z: +l.slice(20, 30), el: l.slice(31, 34).trim() }); }
  for (let i = 0; i < nb; i++) { const l = L[4 + na + i]; bonds.push([parseInt(l.slice(0, 3)) - 1, parseInt(l.slice(3, 6)) - 1, parseInt(l.slice(6, 9)) || 1]); }
  return { atoms, bonds, trace: [] };
}

function bondByDistance(atoms) {
  const bonds = [], n = atoms.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = atoms[i], b = atoms[j], d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), h = a.el === "H" || b.el === "H";
    if (d < (h ? 1.25 : 1.95) && d > .4) bonds.push([i, j, 1]);
  }
  return bonds;
}

// The .pdb files on a card are cut-outs of a binding site (side chains, waters, the nutrient): every atom is drawn.
// `contacts` are the oxygen and nitrogen atoms within 3.2 Å of the nutrient, measured here from the coordinates.
export function parsePdb(text, ligandCode) {
  const atoms = [];
  // a ligand modelled only as a minor conformer (altLoc B...) is drawn with that conformer, not the one it replaces
  const alts = text.split(/\r?\n/).filter((l) => /^(ATOM|HETATM)/.test(l) && l.slice(17, 20).trim() === ligandCode).map((l) => l[16]);
  const want = alts.length && !alts.some((a) => a === " " || a === "A") ? alts[0] : "A";
  for (const l of text.split(/\r?\n/)) {
    if (l.startsWith("ENDMDL")) break;
    if (!l.startsWith("ATOM") && !l.startsWith("HETATM")) continue;
    if (l[16] !== " " && l[16] !== want) continue;
    const name = l.slice(12, 16).trim(), comp = l.slice(17, 20).trim(), el = l.slice(76, 78).trim() || name.replace(/[^A-Za-z]/g, "").slice(0, 1);
    atoms.push({ x: +l.slice(30, 38), y: +l.slice(38, 46), z: +l.slice(46, 54), el, name, comp, seq: l.slice(22, 26).trim(), ligand: comp === ligandCode, water: comp === "HOH" });
  }
  const contacts = [];
  atoms.forEach((a, i) => { if (!a.ligand) return; atoms.forEach((b, j) => { if (b.ligand || (b.el !== "O" && b.el !== "N")) return; if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) <= 3.2) contacts.push([i, j]); }); });
  return { atoms, bonds: bondByDistance(atoms), trace: [], contacts };
}

export function parseMmcif(text, ligandCode) {
  const lines = text.split(/\r?\n/); let cols = null, start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith("loop_") && lines[i + 1]?.startsWith("_atom_site.")) { cols = []; let j = i + 1; while (lines[j].startsWith("_atom_site.")) cols.push(lines[j++].trim().slice(11)); start = j; break; }
  }
  if (!cols) throw new Error("no atom table");
  const ix = (n) => cols.indexOf(n), g = ix("group_PDB"), an = ix("label_atom_id"), rn = ix("label_comp_id"), ch = ix("label_asym_id"), sq = ix("label_seq_id"), el = ix("type_symbol"), X = ix("Cartn_x"), Y = ix("Cartn_y"), Z = ix("Cartn_z"), mo = ix("pdbx_PDB_model_num"), alt = ix("label_alt_id"), ent = ix("label_entity_id");
  // as in parsePdb: a ligand modelled only as a minor conformer is drawn with that one
  const alts = lines.slice(start).filter((l) => l.startsWith("HETATM")).map((l) => l.trim().split(/\s+/)).filter((t) => t[rn] === ligandCode).map((t) => t[alt]);
  const want = alts.length && !alts.some((a) => a === "." || a === "A") ? alts[0] : "A";
  const chains = new Map(), lig = [], seen = new Set(); let firstLig = null;
  for (let i = start; i < lines.length; i++) {
    const l = lines[i]; if (!l || l[0] === "#" || l.startsWith("loop_") || l[0] === "_") break;
    const t = l.trim().split(/\s+/); if (mo >= 0 && t[mo] !== "1") continue; if (alt >= 0 && t[alt] !== "." && t[alt] !== (t[rn] === ligandCode ? want : "A")) continue;
    if (t[g] === "ATOM" && t[an] === "CA") { const c = t[ch]; (chains.get(c) || chains.set(c, []).get(c)).push([+t[X], +t[Y], +t[Z], +t[sq]]); }
    else if (t[g] === "HETATM" && t[rn] !== "HOH") {
      const hit = ligandCode ? t[rn] === ligandCode : true; if (!hit) continue;
      const key = t[ch] + "|" + t[sq] + "|" + t[rn]; if (!firstLig) firstLig = key; if (key !== firstLig) continue;
      lig.push({ x: +t[X], y: +t[Y], z: +t[Z], el: t[el], ligand: true, name: t[an], comp: t[rn] });
    }
  }
  void seen; void ent;
  const trace = []; for (const pts of chains.values()) { let cur = []; for (const p of pts) { const q = cur[cur.length - 1]; if (q && Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 4.6) { if (cur.length > 3) trace.push(cur); cur = []; } cur.push(p); } if (cur.length > 3) trace.push(cur); }
  return { atoms: lig, bonds: bondByDistance(lig), trace };
}

export async function loadFile(url, format, ligandCode) {
  const res = await fetch(url); if (!res.ok) throw new Error("HTTP " + res.status);
  let buf = new Uint8Array(await res.arrayBuffer());
  if (buf[0] === 0x1f && buf[1] === 0x8b) { const s = new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip")); buf = new Uint8Array(await new Response(s).arrayBuffer()); }
  const text = new TextDecoder().decode(buf);
  return format === "sdf" ? parseSdf(text) : format === "pdb" ? parsePdb(text, ligandCode) : parseMmcif(text, ligandCode);
}
