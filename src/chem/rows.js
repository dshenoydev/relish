// Pure helpers for the PubChem property table on the deep cards. No React here, so the build check
// (scripts/chem/check-chem.mjs) can import the very same rows the page shows.
// Every value comes from src/chem/pubchem.json, which scripts/chem/check-chem.mjs fills from PubChem's public REST API.
// A property PubChem does not list is shown as "not in PubChem"; nothing is filled in by hand.

export const SOURCE_NAME = "PubChem";
export const NOT_IN_PUBCHEM = "not in PubChem";

// PubChem's own property names, in the order the table shows them, with plain-word labels.
export const PROPERTY_ROWS = [
  { key: "Title", label: "Name in PubChem" },
  { key: "MolecularFormula", label: "Molecular formula (which atoms, how many)" },
  { key: "MolecularWeight", label: "Molar mass (grams per mole)" },
  { key: "ExactMass", label: "Exact mass (the mass using each atom's most common form)" },
  { key: "Charge", label: "Electric charge" },
  { key: "HeavyAtomCount", label: "Heavy atoms (every atom except hydrogen)" },
  { key: "TPSA", label: "Polar surface area (the water-attracting part of the surface, square angstroms)" },
  { key: "XLogP", label: "Oil-versus-water preference (a computed estimate; higher means more oil-loving)" },
  { key: "IUPACName", label: "Systematic name (by the international chemistry naming rules)" },
  { key: "InChIKey", label: "Structure code (InChIKey: a fixed code for the exact structure)" },
];

export const PROPERTY_KEYS = PROPERTY_ROWS.map((r) => r.key);

export const compoundUrl = (cid) => `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`;

export const sourceLine = (readDate) => `Source: ${SOURCE_NAME}, read ${readDate}`;

// One row per PubChem property: { label, value }. The value is the cached PubChem value as text,
// or "not in PubChem" when the cache has no value for it.
export function rowsFor(entry) {
  const props = (entry && entry.properties) || {};
  return PROPERTY_ROWS.map(({ key, label }) => {
    const v = props[key];
    const has = v !== undefined && v !== null && v !== "";
    return { key, label, value: has ? String(v) : NOT_IN_PUBCHEM };
  });
}
