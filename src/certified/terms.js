// Words a reader might stop on. A definition may use other words from this list; those are clickable too, so nobody has
// to leave the page. `match` = the forms to underline (capitals matter for abbreviations). `src` = a sources.js key when
// the definition states a fact about a body or a rule; without one it is our plain-words definition.
export const TERMS = [
  { id: "rdn", t: "RD or RDN", match: ["RDN", "RD exam", "registered dietitian nutritionist", "registered dietitian"], d: "A dietitian who has passed the CDR exam in the US. RD and RDN are the same credential. Many states also want a licence.", src: "cdr-lic" },
  { id: "dtr", t: "DTR or NDTR", match: ["NDTR", "DTR", "dietetic technician"], d: "Nutrition and dietetics technician, registered: a CDR credential that needs no graduate degree. The work often sits between food service and clinical nutrition.", src: "cdr-ndtr" },
  { id: "cdr", t: "CDR", match: ["Commission on Dietetic Registration", "CDR"], d: "Commission on Dietetic Registration. It runs the US exams for the RDN and the DTR.", src: "cdr-home" },
  { id: "acend", t: "ACEND", match: ["ACEND"], d: "The council that accredits US dietetics programmes. Accredited means an outside body has checked the programme against its standards.", src: "cdr-elig" },
  { id: "dpd", t: "DPD", match: ["Didactic Program in Dietetics", "DPD"], d: "Didactic Program in Dietetics: the ACEND-accredited coursework. Didactic means classroom learning, as opposed to supervised practice.", src: "cdr-elig" },
  { id: "practice", t: "Supervised practice", match: ["supervised practice", "dietetic internship"], d: "Work done on real tasks while a qualified person watches and signs it off. It comes on top of coursework, not instead of it." },
  { id: "cns", t: "CNS", match: ["CNS", "certified nutrition specialist"], d: "Certified nutrition specialist, a credential from the American Nutrition Association that needs a graduate degree and supervised practice.", src: "ana-become" },
  { id: "cdm", t: "CDM, CFPP", match: ["certified dietary manager", "Certified Dietary Manager", "CDM, CFPP", "CDM"], d: "Certified Dietary Manager, Certified Food Protection Professional: someone qualified to run a foodservice department in a non-commercial setting, such as a hospital, care home or school.", src: "cdm-scope" },
  { id: "noncommercial", t: "Non-commercial foodservice", match: ["non-commercial", "noncommercial"], d: "Feeding people as part of a service rather than selling meals to the public: hospitals, care homes, schools. A CDM works here." },
  { id: "cbdm", t: "CBDM", match: ["Certifying Board for Dietary Managers", "CBDM"], d: "Certifying Board for Dietary Managers. It runs the CDM, CFPP exam.", src: "cdm-scope" },
  { id: "anfp", t: "ANFP", match: ["ANFP"], d: "Association of Nutrition and Foodservice Professionals. Its approved training programmes are one way to become eligible for the CDM exam.", src: "cdm-elig" },
  { id: "licence", t: "Licence", match: ["state licence", "licence"], d: "Legal permission from a government to do certain work. It is different from a certificate or a registration: see scope of practice." },
  { id: "scope", t: "Scope of practice", match: ["scope of practice", "scope"], d: "The work a person is allowed to do with a given training or licence. A nutrition coach's scope does not include treating medical conditions." },
  { id: "protected", t: "Protected title", match: ["protected title", "legal protection"], d: "A job name that the law lets only certain people use. Where a title is not protected, anyone may use it, whatever their training." },
  { id: "certificate", t: "Certificate and certification", match: ["certificate", "certification"], d: "A certificate shows you finished a course. A certification is given by a body that tests you and can take it away, often with renewal. Neither is a licence." },
  { id: "credential", t: "Credential", match: ["credential"], d: "The letters and title a body lets you use after you meet its rules, such as RDN or CDM, CFPP." },
  { id: "hcpc", t: "HCPC", match: ["HCPC"], d: "Health and Care Professions Council. It keeps the UK register that dietitians must be on; dietitian is a protected title there.", src: "uk-gov" },
  { id: "afn", t: "AfN", match: ["AfN", "Association for Nutrition"], d: "Association for Nutrition. It keeps the UK voluntary register of nutritionists (ANutr and RNutr).", src: "uk-afn-about" },
  { id: "mcq", t: "Multiple choice", match: ["multiple-choice", "Multiple choice"], d: "A question with set answers to pick from. Good ones describe a situation and ask what you would do, so memory alone is not enough." },
  { id: "rct", t: "Randomized controlled trial", match: ["randomized controlled trials", "randomized controlled trial"], d: "A study where chance decides who gets which diet or treatment, so the groups differ only in that. It is how a cause is told apart from a habit that travels with it." },
  { id: "review", t: "Narrative review and meta-analysis", match: ["narrative review", "meta-analysis", "Meta-analysis"], d: "A narrative review is an expert's reading of the studies. A meta-analysis pools their numbers by a set method. Both can be only as good as the studies underneath." },
  { id: "healthpsych", t: "Health psychology", match: ["health psychology"], d: "The study of how thoughts, feelings and surroundings shape what people do about their health, including what they eat." },
  { id: "behaviour", t: "Behaviour change", match: ["behaviour change"], d: "Helping someone do something differently and keep doing it. It is its own skill, separate from knowing what to eat." },
  { id: "supplement", t: "Supplement", match: ["supplement", "supplements"], d: "A pill, powder or drop taken on top of food. Relish does not sell or recommend them." },
  { id: "bma", t: "Anabolic window", match: ["anabolic window"], d: "The claim that there is a short time after exercise when you must eat to build muscle. See the narrative review listed with Alan Aragon." },
  { id: "compact", t: "Passing score", match: ["passing score", "pass mark"], d: "The result needed to pass. Some bodies set it by asking experts how hard each question is for a just-qualified person, not by ranking candidates against each other." },
];
export const TERM = Object.fromEntries(TERMS.map((x) => [x.id, x]));
