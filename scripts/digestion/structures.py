"""Builds the trypsin section's structure files from Protein Data Bank coordinates.

    python -P scripts/digestion/structures.py <folder to keep the downloaded .pdb files in>

Writes public/digestion/structures/*.json and the "structures" key of src/digestion/data/trypsin.json.
Standard library only. Residues are numbered as in chymotrypsin, which is how these files number them; every residue
that gets a label is checked by name first, so a wrong number stops the run.
"""
import json
import math
import os
import sys
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'digestion', 'structures')
DATA = os.path.join(ROOT, 'src', 'digestion', 'data', 'trypsin.json')
# catalytic residues, oxyanion hole, pocket walls, and the Ile16/Asp194 latch
SITE = ['16', '57', '102', '189', '190', '191', '192', '193', '194', '195', '196', '214', '215', '216', '219', '220', '226', '228']


def fetch(folder, pdb):
    path = os.path.join(folder, pdb + '.pdb')
    if not os.path.exists(path):
        req = urllib.request.Request('https://files.rcsb.org/download/%s.pdb' % pdb, headers={'User-Agent': 'relish-research-client'})
        with urllib.request.urlopen(req, timeout=60) as r, open(path, 'wb') as f:
            f.write(r.read())
    return path


def parse(path):
    atoms, seen = [], set()
    for l in open(path, encoding='ascii', errors='replace'):
        if l.startswith('ENDMDL'):
            break
        if not l.startswith(('ATOM', 'HETATM')) or l[16] not in ' A':
            continue
        a = {'chain': l[21], 'seq': l[22:27].strip(), 'name': l[12:16].strip(), 'comp': l[17:20].strip(),
             'el': (l[76:78].strip() or l[12:16].strip()[0]).capitalize(),
             'x': float(l[30:38]), 'y': float(l[38:46]), 'z': float(l[46:54])}
        key = (a['chain'], a['seq'], a['name'])
        if key not in seen:
            seen.add(key)
            atoms.append(a)
    return atoms


def xyz(a):
    return (a['x'], a['y'], a['z'])


def one(atoms, chain, seq, name, comp):
    for a in atoms:
        if (a['chain'], a['seq'], a['name']) == (chain, seq, name):
            if a['comp'] != comp:
                sys.exit('numbering check failed: %s%s is %s, expected %s' % (chain, seq, a['comp'], comp))
            return a
    sys.exit('missing atom %s %s %s' % (chain, seq, name))


def trace(atoms, chains):
    out, cur = [], []
    for c in chains:
        if cur:
            out.append(cur)
            cur = []
        for a in atoms:
            if a['chain'] == c and a['name'] == 'CA' and a['comp'] not in ('CA', 'HOH'):
                p = [round(v, 2) for v in xyz(a)]
                if cur and math.dist(cur[-1], p) > 4.6:
                    out.append(cur)
                    cur = []
                cur.append(p)
    out.append(cur)
    return [t for t in out if len(t) > 1]


def bonds(atoms):
    out = []
    for i, a in enumerate(atoms):
        for j in range(i + 1, len(atoms)):
            b = atoms[j]
            if 'HOH' in (a['comp'], b['comp']):
                continue
            if 0.4 < math.dist(xyz(a), xyz(b)) < 1.95:
                out.append([i, j, 1])
    return out


# ---------- the five entries ----------
# enzyme: {chain: None} or, for chymotrypsin, three chains. partner: (chain, residues or None for all)
# labels: (chain, seq, atom, residue name, button text, note)
ENTRIES = [
    dict(id='trypsin-substrate', pdb='2RA3', chains=['A'], partner=('C', ['13', '14', '15', '16', '17']), extra=[('A', 'HOH', '258')],
         title='Human trypsin holding a lysine',
         caption='Human trypsin (blue trace) with five residues of a cattle protein inhibitor (green) lying where food protein would. '
                 'The catalytic serine was swapped for alanine when the crystal was made, so the bond after the lysine stays whole. 1.46 angstroms.',
         labels=[('C', '15', 'NZ', 'LYS', 'Lysine from the chain', 'Lys15 of the green chain. Its positive tip reaches to the bottom of the pocket. The cut would fall just after it.'),
                 ('A', '189', 'OD2', 'ASP', 'Asp189', 'Aspartate at the bottom of the pocket, negatively charged. It is why trypsin picks lysine and arginine.'),
                 ('A', '258', 'O', 'HOH', 'One water', 'In this file the lysine does not touch Asp189 directly: one water molecule sits between them, hydrogen bonded to both.'),
                 ('A', '195', 'CB', 'ALA', 'Where Ser195 was', 'Normally a serine, whose oxygen attacks the bond. Here it is an alanine, with no oxygen.'),
                 ('A', '57', 'NE2', 'HIS', 'His57', 'Histidine that borrows the serine proton and hands it on.'),
                 ('A', '102', 'OD2', 'ASP', 'Asp102', 'Aspartate that holds His57 in position.'),
                 ('A', '193', 'N', 'GLY', 'Oxyanion hole', 'The backbone N-H of Gly193, with that of position 195, holds the oxygen of the bond being cut.')]),
    dict(id='trypsin-serine', pdb='1TRN', chains=['A'], partner=('A', ['301']),
         title='Human trypsin with its serine intact',
         caption='Human trypsin 1 with its real serine, caught by diisopropyl fluorophosphate, a reagent that bonds to that one oxygen and stays (green). 2.2 angstroms.',
         labels=[('A', '195', 'OG', 'SER', 'Ser195', 'The oxygen that attacks food protein. Here it is bonded to the reagent, so this enzyme is switched off for good.'),
                 ('A', '301', 'P', 'ISP', 'Trapped reagent', 'A phosphorus group left by the reagent. Its shape resembles the four-bonded middle state of a real cut.'),
                 ('A', '57', 'NE2', 'HIS', 'His57', 'Histidine of the catalytic triad.'),
                 ('A', '102', 'OD2', 'ASP', 'Asp102', 'Aspartate of the catalytic triad.'),
                 ('A', '189', 'OD1', 'ASP', 'Asp189', 'The charge at the bottom of the specificity pocket.'),
                 ('A', '16', 'N', 'ILE', 'Ile16', 'The new front end made when the enzyme was switched on. It pairs with Asp194 and locks the working shape.')]),
    dict(id='trypsinogen', pdb='1TGN', chains=['A'], partner=None,
         title='Trypsinogen, not yet switched on',
         caption='Cattle trypsinogen, the unfinished form. His57, Asp102 and Ser195 are already together, but the pocket and the oxyanion hole are not yet in working shape. '
                 'One surface loop (residues 143 to 151) is marked tentative by its authors. 1.65 angstroms.',
         labels=[('A', '17', 'N', 'VAL', 'Tail not seen', 'The file starts here, at residue 17. The short tail before it, which activation removes, has no coordinates.'),
                 ('A', '195', 'OG', 'SER', 'Ser195', 'Already in place.'),
                 ('A', '57', 'NE2', 'HIS', 'His57', 'Already in place.'),
                 ('A', '102', 'OD2', 'ASP', 'Asp102', 'Already in place.'),
                 ('A', '193', 'N', 'GLY', 'Gly193', 'After the two backbones are superposed on their common atoms, this N-H sits 0.5 angstroms from its place in trypsin: the hole is nearly there. The loop that moves most is 142 to 153 (printed by this script).'),
                 ('A', '189', 'OD1', 'ASP', 'Asp189', 'Present, but the pocket around it is loosely organised.'),
                 ('A', '194', 'OD1', 'ASP', 'Asp194', 'In the finished enzyme this pairs with the new front end at Ile16. Here it has no partner yet.')]),
    dict(id='chymotrypsin', pdb='1CHO', chains=['E', 'F', 'G'], partner=('I', ['16', '17', '18', '19', '20']),
         title='Chymotrypsin holding a leucine',
         caption='Cattle chymotrypsin with part of a turkey egg-white inhibitor (green). Same fold and same three catalytic residues as trypsin, '
                 'but position 189 is a serine, so the pocket takes oily side chains. The finished enzyme is three chains. 1.8 angstroms.',
         labels=[('I', '18', 'CD1', 'LEU', 'Leucine from the chain', 'Leu18 of the green chain, an oily side chain with no charge, resting in the pocket.'),
                 ('G', '189', 'OG', 'SER', 'Ser189', 'Where trypsin has a charged aspartate, chymotrypsin has a small neutral serine.'),
                 ('G', '195', 'OG', 'SER', 'Ser195', 'The attacking oxygen, about 3 angstroms from the carbon it would attack.'),
                 ('F', '57', 'NE2', 'HIS', 'His57', 'Histidine of the catalytic triad.'),
                 ('F', '102', 'OD2', 'ASP', 'Asp102', 'Aspartate of the catalytic triad.'),
                 ('G', '193', 'N', 'GLY', 'Oxyanion hole', 'This N-H is hydrogen bonded to the oxygen of the bond that would be cut.')]),
    dict(id='elastase-caught', pdb='1HAX', chains=['B'], partner=('A', None), near_water=('A', '7', 'C', 3.5),
         title='Elastase caught halfway through a cut',
         caption='Pig elastase with a piece of a milk protein (green) still joined to Ser195: the acyl-enzyme, the halfway point of every cut in this family, held still at pH 5. '
                 'Two bulkier residues, Val216 and Thr226, narrow the pocket. 1.6 angstroms.',
         labels=[('A', '7', 'C', 'ILE', 'The new bond', 'The carbon of the last amino acid (Ile) is bonded to the serine oxygen. The rest of the food chain after it has already left.'),
                 ('B', '195', 'OG', 'SER', 'Ser195', 'Now carrying the chain.'),
                 ('B', '216', 'CG1', 'VAL', 'Val216', 'Trypsin and chymotrypsin have a glycine here. A valine narrows the way in.'),
                 ('B', '226', 'OG1', 'THR', 'Thr226', 'Another glycine in trypsin and chymotrypsin. A threonine fills part of the pocket.'),
                 ('B', '57', 'NE2', 'HIS', 'His57', 'Next it takes a proton from water, which then attacks the green carbon.'),
                 ('B', '193', 'N', 'GLY', 'Oxyanion hole', 'Still holding the carbonyl oxygen.')]),
]


def build(folder, e):
    atoms = parse(fetch(folder, e['pdb']))
    pc, pr = e['partner'] or (None, None)
    pick = []
    for a in atoms:
        partner = a['chain'] == pc and (pr is None or a['seq'] in pr) and a['comp'] not in ('HOH', 'CA', 'SO4')
        if e['pdb'] == '1TRN' and a['seq'] == '301':
            partner = a['chain'] == 'A' and a['comp'] == 'ISP'
        site = a['chain'] in e['chains'] and a['seq'] in SITE and a['comp'] != 'HOH'
        if e['pdb'] == '1TGN' and a['seq'] == '17':
            site = True
        water = a['comp'] == 'HOH' and (a['chain'], a['comp'], a['seq']) in e.get('extra', [])
        if 'near_water' in e and a['comp'] == 'HOH':
            c, s, n, cut = e['near_water']
            ref = next(b for b in atoms if (b['chain'], b['seq'], b['name']) == (c, s, n))
            water = math.dist(xyz(a), xyz(ref)) <= cut
        if partner or site or water:
            pick.append(dict(a, ligand=partner))
    labels = []
    for chain, seq, name, comp, text, note in e['labels']:
        a = one(atoms, chain, seq, name, comp)
        labels.append({'residue': '%s%s' % (comp.capitalize(), seq), 'chain': chain, 'name': text, 'note': note,
                       'xyz': [round(v, 3) for v in xyz(a)]})
    if 'near_water' in e:
        w = [a for a in pick if a['comp'] == 'HOH']
        if w:
            labels.append({'residue': 'Water', 'chain': w[0]['chain'], 'name': 'Waiting water',
                           'note': 'A water molecule close to the green carbon: the second attacker.',
                           'xyz': [round(v, 3) for v in xyz(w[0])]})
    out = {'atoms': [{k: a[k] for k in ('el', 'x', 'y', 'z', 'name', 'comp', 'seq', 'ligand')} for a in pick],
           'bonds': bonds(pick), 'trace': trace(atoms, e['chains'])}
    path = os.path.join(OUT, e['id'] + '.json')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(out, f, separators=(',', ':'))
    print('%-18s %s atoms=%d bonds=%d trace pieces=%d bytes=%d' % (e['id'], e['pdb'], len(pick), len(out['bonds']), len(out['trace']), os.path.getsize(path)))
    assert os.path.getsize(path) < 150_000
    return {'id': e['id'], 'pdb': e['pdb'], 'file': e['id'] + '.json', 'title': e['title'], 'caption': e['caption'], 'labels': labels}


# ---------- how far trypsinogen's backbone sits from trypsin's (printed; quoted in the data file) ----------
def superpose(p, q):
    """Best rigid fit of points p onto q (Horn's quaternion method, power iteration). Returns a function."""
    n = len(p)
    cp = [sum(v[i] for v in p) / n for i in range(3)]
    cq = [sum(v[i] for v in q) / n for i in range(3)]
    s = [[sum((a[i] - cp[i]) * (b[j] - cq[j]) for a, b in zip(p, q)) for j in range(3)] for i in range(3)]
    (xx, xy, xz), (yx, yy, yz), (zx, zy, zz) = s
    m = [[xx + yy + zz, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz, xy + yx, zx + xz],
         [zx - xz, xy + yx, -xx + yy - zz, yz + zy], [xy - yx, zx + xz, yz + zy, -xx - yy + zz]]
    shift = sum(abs(v) for row in m for v in row)
    v = [1.0, 0.1, 0.1, 0.1]
    for _ in range(2000):
        v = [sum(m[i][j] * v[j] for j in range(4)) + shift * v[i] for i in range(4)]
        d = math.sqrt(sum(x * x for x in v))
        v = [x / d for x in v]
    w, x, y, z = v
    r = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
         [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
         [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
    return lambda a: [sum(r[i][j] * (a[j] - cp[j]) for j in range(3)) + cq[i] for i in range(3)]


def compare(folder):
    zym = parse(fetch(folder, '1TGN'))
    enz = parse(fetch(folder, '1TRN'))
    ca = lambda atoms: {a['seq']: xyz(a) for a in atoms if a['chain'] == 'A' and a['name'] == 'CA' and a['comp'] != 'CA'}
    z, t = ca(zym), ca(enz)
    common = [k for k in z if k in t]
    core = common
    for _ in range(10):
        fit = superpose([z[k] for k in core], [t[k] for k in core])
        core = [k for k in common if math.dist(fit(z[k]), t[k]) < 1.0]
    moved = [k for k in common if math.dist(fit(z[k]), t[k]) > 1.5]
    rms = math.sqrt(sum(math.dist(fit(z[k]), t[k]) ** 2 for k in core) / len(core))
    n193 = math.dist(fit(xyz(one(zym, 'A', '193', 'N', 'GLY'))), xyz(one(enz, 'A', '193', 'N', 'GLY')))
    print('superposition 1TGN on 1TRN: compared %d, core %d (rmsd %.2f A), moved >1.5 A: %d: %s' % (len(common), len(core), rms, len(moved), ' '.join(moved)))
    print('Gly193 N displacement %.2f A' % n193)


def main():
    folder = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '.pdb-cache')
    os.makedirs(folder, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    built = [build(folder, e) for e in ENTRIES]
    compare(folder)
    if os.path.exists(DATA):
        with open(DATA, encoding='utf-8') as f:
            data = json.load(f)
        data['structures'] = built
        with open(DATA, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(data, f, indent=1, ensure_ascii=False)
            f.write('\n')
        print('structures written into trypsin.json')


if __name__ == '__main__':
    main()
