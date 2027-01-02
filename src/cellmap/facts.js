// Allowed facts for the one-liver-cell map (/cell/liver). Every text below is copied from
// checks/feed-cell/verified.json (verdict CONFIRMED, or PARTLY with the wording the notes allow) or notes.txt.
// scripts/cellmap/check-cellmap.mjs re-checks all of it. Do not add a fact here without a verified entry.
// readMethod: API = read from a database record (Human Protein Atlas, UniProt); ABSTRACT = only the paper's summary was read.

const HPA_SLC2A2 = "https://www.proteinatlas.org/api/search_download.php?search=SLC2A2&format=json&columns=g,gs,scml,scml_cell_type,rnat,rnats,rnatm&compress=no";
const HPA_GCK = "https://www.proteinatlas.org/api/search_download.php?search=GCK&format=json&columns=g,gs,scml,scml_cell_type,rnat,rnats,rnatm&compress=no";
const HPA_GYS2 = "https://www.proteinatlas.org/api/search_download.php?search=GYS2&format=json&columns=g,gs,scml,scml_cell_type,rnat,rnats,rnatm&compress=no";
const UNIPROT_GLUT2 = "https://rest.uniprot.org/uniprotkb/P11168.txt";
const UNIPROT_GCK = "https://rest.uniprot.org/uniprotkb/P35557.txt";
const UNIPROT_GYS2 = "https://rest.uniprot.org/uniprotkb/P54840.txt";
const PUBMED_GLUT2 = "https://pubmed.ncbi.nlm.nih.gov/9354798/";

export const PARTS = {
  membrane: { protein: "GLUT2", gene: "SLC2A2", label: "Membrane" },
  cytoplasm: { protein: "GCK", gene: "GCK", label: "Cytoplasm" },
  granules: { protein: "GYS2", gene: "GYS2", label: "Glycogen granules" },
};

export const FACTS = [
  { id: "glut2-location", part: "membrane", protein: "GLUT2", gene: "SLC2A2", kind: "location", label: "Where it sits",
    text: "Plasma membrane", verdict: "CONFIRMED", sourceUrl: HPA_SLC2A2, sourceName: "Human Protein Atlas record", readMethod: "API" },
  { id: "glut2-tissue", part: "membrane", protein: "GLUT2", gene: "SLC2A2", kind: "tissue", label: "Tissue pattern",
    text: "Tissue enriched", verdict: "PARTLY", sourceUrl: HPA_SLC2A2, sourceName: "Human Protein Atlas record", readMethod: "API" },
  { id: "glut2-cause", part: "membrane", protein: "GLUT2", gene: "SLC2A2", kind: "disease", label: "Linked disease",
    text: "GLUT2 mutations are probably the cause of FBS.", verdict: "PARTLY", sourceUrl: PUBMED_GLUT2, sourceName: "PubMed abstract (Santer et al.)", readMethod: "ABSTRACT" },
  { id: "glut2-disease-name", part: "membrane", protein: "GLUT2", gene: "SLC2A2", kind: "disease", label: "Disease name",
    text: "Fanconi-Bickel syndrome (FBS)", verdict: "PARTLY", sourceUrl: PUBMED_GLUT2, sourceName: "PubMed abstract (Santer et al.)", readMethod: "ABSTRACT" },
  { id: "glut2-sign", part: "membrane", protein: "GLUT2", gene: "SLC2A2", kind: "sign", label: "Main sign",
    text: "hepatorenal glycogen accumulation", verdict: "PARTLY", sourceUrl: PUBMED_GLUT2, sourceName: "PubMed abstract (Santer et al.)", readMethod: "ABSTRACT" },

  { id: "gck-location", part: "cytoplasm", protein: "GCK", gene: "GCK", kind: "location", label: "Where it sits",
    text: "Cytosol", verdict: "CONFIRMED", sourceUrl: HPA_GCK, sourceName: "Human Protein Atlas record", readMethod: "API" },
  { id: "gck-activity", part: "cytoplasm", protein: "GCK", gene: "GCK", kind: "activity", label: "Where it is mainly found",
    text: "Mainly expressed in pancreatic beta cells and the liver", verdict: "PARTLY", sourceUrl: UNIPROT_GCK, sourceName: "UniProt record", readMethod: "API" },

  { id: "gys2-size", part: "granules", protein: "GYS2", gene: "GYS2", kind: "length", label: "Protein length (UniProt)",
    text: "703 AA", verdict: "CONFIRMED", sourceUrl: UNIPROT_GYS2, sourceName: "UniProt record", readMethod: "API" },
  { id: "gys2-tissue", part: "granules", protein: "GYS2", gene: "GYS2", kind: "tissue", label: "Tissue pattern",
    text: "Tissue enriched", verdict: "PARTLY", sourceUrl: HPA_GYS2, sourceName: "Human Protein Atlas record", readMethod: "API" },
  { id: "gys2-disease", part: "granules", protein: "GYS2", gene: "GYS2", kind: "disease", label: "Linked to a gene change (glycogen storage disease)",
    text: "A metabolic disorder characterized by fasting hypoglycemia presenting in infancy or early childhood", verdict: "PARTLY", sourceUrl: UNIPROT_GYS2, sourceName: "UniProt record", readMethod: "API" },
];
