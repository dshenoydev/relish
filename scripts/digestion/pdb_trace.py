"""Turn a Protein Data Bank entry into the small JSON the digestion structure viewer reads.

    python -P scripts/digestion/pdb_trace.py <PDB id> <output json name> [<folder for the downloaded .pdb>]

Keeps the C-alpha atom of every amino-acid residue (the protein backbone trace), and every atom of each bound
ligand (HETATM records other than water and ions). Coordinates are the file's own, in angstroms. Nothing is
invented: the output lists exactly what the entry lists. Standard library only.
"""
import json
import os
import sys
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'digestion', 'structures')
SKIP_LIGANDS = {'HOH', 'DOD', 'NA', 'K', 'CL', 'CA', 'MG', 'ZN', 'MN', 'FE', 'SO4', 'PO4', 'GOL', 'EDO'}
AMINO = {'ALA', 'ARG', 'ASN', 'ASP', 'CYS', 'GLN', 'GLU', 'GLY', 'HIS', 'ILE', 'LEU', 'LYS', 'MET', 'PHE', 'PRO',
         'SER', 'THR', 'TRP', 'TYR', 'VAL', 'SEC', 'PYL', 'MSE'}


def fetch(folder, pdb):
    path = os.path.join(folder, pdb + '.pdb')
    if not os.path.exists(path):
        req = urllib.request.Request('https://files.rcsb.org/download/%s.pdb' % pdb,
                                     headers={'User-Agent': 'relish-research-client'})
        with urllib.request.urlopen(req, timeout=120) as r, open(path, 'wb') as f:
            f.write(r.read())
    return path


def parse(path):
    atoms, trace, cur_chain, cur = [], [], None, None
    seen_model = False
    for line in open(path, encoding='utf-8', errors='replace'):
        rec = line[:6]
        if rec.startswith('ENDMDL'):
            break  # first model only
        if rec not in ('ATOM  ', 'HETATM'):
            continue
        name = line[12:16].strip()
        comp = line[17:20].strip()
        chain = line[21].strip() or '_'
        seq = line[22:26].strip()
        try:
            x, y, z = float(line[30:38]), float(line[38:46]), float(line[46:54])
        except ValueError:
            continue
        el = (line[76:78].strip() or name[:1]).upper()
        if rec == 'ATOM  ' and comp in AMINO and name == 'CA':
            if chain != cur_chain:
                cur_chain = chain; cur = []; trace.append(cur)
            cur.append([round(x, 2), round(y, 2), round(z, 2)])
            atoms.append({'el': el, 'x': round(x, 2), 'y': round(y, 2), 'z': round(z, 2), 'name': name,
                          'comp': comp, 'seq': seq, 'ligand': False})
        elif rec == 'HETATM' and comp not in SKIP_LIGANDS:
            atoms.append({'el': el, 'x': round(x, 2), 'y': round(y, 2), 'z': round(z, 2), 'name': name,
                          'comp': comp, 'seq': seq, 'ligand': True})
    return atoms, trace


def main():
    pdb, out_name = sys.argv[1].upper(), sys.argv[2]
    folder = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, '..', 'fetch', 'pdb-trace')
    os.makedirs(folder, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    path = fetch(os.path.abspath(folder), pdb)
    atoms, trace = parse(path)
    if not trace:
        raise SystemExit('no amino-acid C-alpha atoms found in %s' % pdb)
    data = {'pdb': pdb, 'source': 'RCSB PDB %s (coordinates as deposited; first model; C-alpha trace and bound ligands only)' % pdb,
            'atoms': atoms, 'bonds': [], 'trace': trace}
    with open(os.path.join(OUT, out_name), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(data, f, separators=(',', ':'))
    print(pdb, 'residues', sum(len(t) for t in trace), 'chains', len(trace),
          'ligand atoms', sum(1 for a in atoms if a['ligand']), '->', out_name)


if __name__ == '__main__':
    main()
