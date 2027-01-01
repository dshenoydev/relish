"""Build preview/index.html: every card in molecules/ as one self-contained page (works from file://).
Structures (SDF, PDB cut-outs) and SVG charts are inlined; interactives (.html) are shown in an iframe by relative path.
  python preview/build.py
"""
import json, pathlib, re

PREV = pathlib.Path(__file__).resolve().parent  # molecules/preview-src
MOL = PREV.parent  # the folder holding the card JSON files and media
STORE = pathlib.Path("C:/Temp/relish-terms/wt/public/terms/cards")
MARK = re.compile(r"\[\[([a-z0-9-]+)\|([^\]]+)\]\]")

cards = {f.stem: json.loads(f.read_text(encoding="utf8")) for f in sorted(MOL.glob("*.json"))}
files, stubs = {}, {}


def take(src):
    p = MOL / src
    if src in files or not p.exists():
        return
    if p.suffix.lower() in (".sdf", ".pdb", ".svg"):
        files[src] = p.read_text(encoding="utf8", errors="replace")


for c in cards.values():
    used = set(c.get("terms", []))
    if c.get("picture"):
        take(c["picture"].get("src", ""))
        used |= {x.get("card") for x in c["picture"].get("parts", []) if x.get("card")}
    for l in (c.get("depth") or {}).get("layers", []):
        for m in l.get("media", []):
            take(m.get("src", ""))
        for p in l.get("body", []) + [l.get("skim", "")]:
            used |= {m.group(1) for m in MARK.finditer(p)}
    for t in used:
        if t and t not in cards and t not in stubs:
            f = STORE / f"{t}.json"
            if f.exists():
                s = json.loads(f.read_text(encoding="utf8"))
                stubs[t] = {k: s.get(k) for k in ("id", "term", "short", "why", "how", "elsewhere")}

groups = json.loads((PREV / "groups.json").read_text(encoding="utf8")) if (PREV / "groups.json").exists() else []
tpl = (PREV / "template.html").read_text(encoding="utf8")
data = json.dumps({"cards": cards, "stubs": stubs, "files": files, "groups": groups}, ensure_ascii=False).replace("</", "<\\/")
out = tpl.replace("/*MOLJS*/", (PREV / "mol.js").read_text(encoding="utf8")).replace("/*DATA*/null", data)
(PREV / "index.html").write_text(out, encoding="utf8", newline="\n")
print(f"{len(cards)} cards, {len(stubs)} store stubs, {len(files)} inlined files -> preview/index.html ({len(out) // 1024} KB)")

