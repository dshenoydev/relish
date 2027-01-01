// "What each one is": one plain-words paragraph per credential, written only from what the atlas already says on that
// credential's record (routes-us.js, routes-uk-in.js, routes-world.js) and its definitions in terms.js. Each explanation
// names one source (a key in sources.js) that the record itself cites. A credential with too little in the atlas to explain
// it gets note "Not explained yet: needs a source" instead. scripts/certified/check-explain.mjs enforces both rules.
// Abbreviations are spelled out where they first appear in each paragraph.
export const NOT_YET = "Not explained yet: needs a source";

export const EXPLAIN = {
  "us-dietitian": {
    text: "A registered dietitian (RD) or registered dietitian nutritionist (RDN) treats illness with food, in a hospital, a clinic or a private practice. The Commission on Dietetic Registration (CDR) gives the title after a graduate degree, coursework, supervised practice (work done on real tasks while a qualified person watches) and its exam. It lets you use the title and apply for a state licence where one is needed. The exam alone does not let you practise in every state.",
    src: "cdr-grad",
  },
  "us-nutrition-specialist": {
    text: "A certified nutrition specialist (CNS) is an American Nutrition Association credential for people with a master's or doctorate who want one-to-one nutrition work without a dietetics internship. It takes a graduate degree and 1,000 hours of supervised practice (work done on real tasks while a qualified person watches). It lets you use the title CNS and apply for a nutrition licence in many states. It does not let you practise in Alabama or South Dakota, by the association's count.",
    src: "ana-become",
  },
  "us-trained-abroad": {
    text: "A dietitian trained abroad, such as in India or the UK, wants to be a registered dietitian in the US. The route leads onto the US register kept by the Commission on Dietetic Registration (CDR), so it is counted in that figure. After passing the US exam you use the title registered dietitian and apply for a state licence. Being registered at home does not register you in the US. Time depends on what an evaluation finds.",
    src: "cdr-elig",
  },
  "us-coaching-certificate": {
    text: "A short coaching certificate is a course certificate for people who coach others on everyday food habits for healthy adults. The company that runs the course gives it, and the certificate is that company's own. The atlas cites the Precision Nutrition and National Academy of Sports Medicine (NASM) pages. It lets you say you finished the course. It does not let you treat or manage illness with food, or call yourself a dietitian.",
    src: "pn",
  },
  "us-dietary-manager": {
    text: "A certified dietary manager (CDM) and certified food protection professional (CFPP) is a credential from the Certifying Board for Dietary Managers (CBDM). It is for people who run safe, nourishing meals in a hospital, care home or school, and it needs no master's degree. It lets you use the titles CDM and CFPP and do foodservice management in a non-commercial setting. It does not let you call yourself a dietitian or treat medical conditions.",
    src: "cdm-scope",
  },
  "us-dietetic-technician": {
    text: "A nutrition and dietetics technician, registered (NDTR), or dietetic technician, registered (DTR), is a credential from the Commission on Dietetic Registration (CDR) for people who want to work between the kitchen and the clinic. You get it after passing the CDR exam. It lets you use the DTR or NDTR credential, not the registered dietitian title. It takes an associate degree with a technician programme (at least 450 supervised practice hours), or a bachelor's with dietetics coursework.",
    src: "cdr-ndtr",
  },
  "uk-dietitian": {
    text: "A dietitian in the UK treats illness with food, in the NHS (the National Health Service) or in private practice. Dietitian is a protected title, so you may use it only once you are on the register kept by the Health and Care Professions Council (HCPC). Using it before then can be fined up to £5,000. It takes three or four years for a first degree, or two years after a suitable one, then about two weeks to register.",
    src: "uk-gov",
  },
  "uk-trained-abroad": {
    text: "A dietitian trained outside the UK studied as a dietitian in another country, such as India, and wants to work as one in the UK. Once on the register kept by the Health and Care Professions Council (HCPC), they can use the protected title dietitian. Registration is not guaranteed, and the council says not to book a move on it. Gathering papers takes weeks (the atlas's own estimate), then about 3 months to a first decision.",
    src: "uk-intl-elig",
  },
  "uk-nutritionist": {
    text: "A registered nutritionist in the UK works with food and health in public health, industry, sport or research. The Association for Nutrition keeps the UK Voluntary Register of Nutritionists (UKVRN). The titles are Registered Associate Nutritionist (ANutr), then Registered Nutritionist (RNutr). It takes a degree, then usually at least 3 years of work before the full title. You may not call yourself a dietitian, and helping with a medical condition is done in a team, under a doctor.",
    src: "uk-afn-about",
  },
  "in-dietitian": {
    text: "A registered dietitian in India works as a clinical dietitian in hospitals or a private practice. The title Registered Dietitian (RD) comes from the Indian Dietetic Association (IDA). It takes four years or more of study, six months of internship, and an exam held once a year. The title does not carry over abroad: the US and the UK each assess you again.",
    src: "in-elig",
  },
  "au-dietitian": {
    text: "An Accredited Practising Dietitian (APD) is a dietitian in Australia who works in health care or private practice and is listed on the national register of Accredited Practising Dietitians. Dietitians Australia publishes the APD policy. You use the letters APD and AN after your name; the pages we read do not spell out AN. Joining needs a degree that Dietitians Australia has accredited, unless you go through skills recognition for overseas training.",
    src: "au-become",
  },
  "ie-dietitian": {
    text: "A registered dietitian in Ireland is on the register kept by CORU, the body whose registration pages we read. For dietitians the register is compulsory, so you practise as a dietitian once you are on it. If your qualification is from outside Ireland, it must be recognised before you can apply.",
    src: "ie-apply",
  },
  "sg-dietitian": {
    text: "An Accredited Dietitian of Singapore (ADS) is a title that the Singapore Nutrition and Dietetics Association accredits and lists on its register. The association says accreditation is voluntary and no law governs the practice or protects the title, so it is not a government licence. It lets you use the title and be listed on the register. How long it takes depends on your degree; the pages we read give no time.",
    src: "sg-reg",
  },
  "ae-dietitian": { text: null, note: NOT_YET },
};
