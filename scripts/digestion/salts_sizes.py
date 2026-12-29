"""usage: python -P salts_sizes.py <dir of .cif> -> longest dimension (nm, alpha carbons) of the named chains."""
import os, sys, itertools, collections

def atoms(path):
    cols, rows = [], []
    for line in open(path, encoding="utf-8"):
        if line.startswith("_atom_site."): cols.append(line.split(".")[1].strip())
        elif cols and line.startswith(("ATOM", "HETATM")): rows.append(dict(zip(cols, line.split())))
        elif rows: break
    return rows

# usage of chains: one biological unit of the transporter itself, antibody fragments left out
UNITS = {"1BL8": "ABCD", "4HQJ": "ABG", "2ZXE": "ABG", "7WMV": "AB", "6AGF": "AB", "6BQN": "ABC", "2R9R": "BHMQ", "7X2U": "AB"}
for pid, chains in UNITS.items():
    ca = [r for r in atoms(os.path.join(sys.argv[1], pid + ".cif")) if r["label_atom_id"] == "CA" and r["group_PDB"] == "ATOM"]
    by = collections.Counter(r["auth_asym_id"] for r in ca)
    p = [(float(r["Cartn_x"]), float(r["Cartn_y"]), float(r["Cartn_z"])) for r in ca if r["auth_asym_id"] in chains]
    far = p[::max(1, len(p) // 1500)]
    d = max(sum((a - b) ** 2 for a, b in zip(u, v)) for u, v in itertools.combinations(far, 2)) ** 0.5 if len(far) > 1 else 0
    print(pid, dict(by), "used", chains, "max_nm", round(d / 10, 1))
