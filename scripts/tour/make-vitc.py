from rdkit import Chem
from rdkit.Chem import AllChem
import json
m=Chem.AddHs(Chem.MolFromSmiles("OC[C@H](O)[C@H]1OC(=O)C(O)=C1O"))
AllChem.EmbedMolecule(m,randomSeed=7);AllChem.MMFFOptimizeMolecule(m)
p=m.GetConformer().GetPositions().tolist()
json.dump({"name":Chem.MolToSmiles(Chem.RemoveHs(m)),"atoms":[[a.GetSymbol(),*[round(x,3) for x in p[a.GetIdx()]]] for a in m.GetAtoms()],"bonds":[[b.GetBeginAtomIdx(),b.GetEndAtomIdx(),b.GetBondTypeAsDouble()] for b in m.GetBonds()]},open("C:/Temp/relish/vitc.json","w"))
print(Chem.rdMolDescriptors.CalcMolFormula(m), Chem.FindMolChiralCenters(m))
