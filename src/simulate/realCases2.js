// Real sources beside the confounding and regression-to-the-mean simulations. All three were fetched and read on
// 2027-01-01 from PubMed (E-utilities efetch, abstract text). Numbers are copied as published in those abstracts.
// read: ABSTRACT for all three (Europe PMC lists none as open access; the OUP page for Barnett 2005 refused the
// fetch with HTTP 403). No retraction notice on any PubMed record. Barnett 2005 carries an erratum
// (Int J Epidemiol 2015;44(5):1748), not read.

// Confounding: observational studies linked beta carotene with less lung cancer; two large randomized trials of
// beta-carotene supplements found more. We did NOT read the observational studies themselves; their finding is
// given in the ATBC authors' own words from the trial abstract's background.
export const CONFOUND_CASE = {
  question: "Do beta carotene pills (the orange pigment in carrots and many greens, which the body can turn into vitamin A) prevent lung cancer?",
  observational: {
    quote: "Epidemiologic evidence indicates that diets high in carotenoid-rich fruits and vegetables, as well as high serum levels of vitamin E (alpha-tocopherol) and beta carotene, are associated with a reduced risk of lung cancer.",
    source: "Background of the ATBC trial abstract (below; ATBC stands for Alpha-Tocopherol, Beta Carotene Cancer Prevention, alpha-tocopherol being vitamin E)",
  },
  atbc: {
    cite: "Alpha-Tocopherol, Beta Carotene Cancer Prevention Study Group. The effect of vitamin E and beta carotene on the incidence of lung cancer and other cancers in male smokers. N Engl J Med 1994;330(15):1029-35.",
    doi: "10.1056/NEJM199404143301501",
    pmid: "8127329",
    url: "https://doi.org/10.1056/NEJM199404143301501",
    pubmed: "https://pubmed.ncbi.nlm.nih.gov/8127329/",
    read: "ABSTRACT",
    people: 29133,
    design: "29,133 male smokers aged 50 to 69 in southwestern Finland, randomly given beta carotene (20 mg a day), vitamin E, both, or a dummy pill (placebo); double-blind; followed for five to eight years.",
    found: "Among 876 new lung cancers, the men given beta carotene had an 18 percent higher rate than those not given it (95 percent confidence interval 3 to 36 percent). Deaths from any cause were 8 percent higher (1 to 16 percent).",
  },
  caret: {
    cite: "Omenn GS, Goodman GE, Thornquist MD, et al. Effects of a combination of beta carotene and vitamin A on lung cancer and cardiovascular disease. N Engl J Med 1996;334(18):1150-5.",
    doi: "10.1056/NEJM199605023341802",
    pmid: "8602180",
    url: "https://doi.org/10.1056/NEJM199605023341802",
    pubmed: "https://pubmed.ncbi.nlm.nih.gov/8602180/",
    read: "ABSTRACT",
    people: 18314,
    design: "The CARET trial (Beta Carotene and Retinol Efficacy Trial): 18,314 smokers, former smokers and workers exposed to asbestos in the United States; 30 mg beta carotene plus 25,000 IU (international units, a dose measure for vitamins) of vitamin A a day, or placebo; double-blind.",
    found: "Relative risk of lung cancer 1.28 (95 percent confidence interval 1.04 to 1.57; P = 0.02, meaning a result this large would turn up about 2 times in 100 by chance alone if the supplements did nothing) with the supplements, from 388 new cases. The trial was stopped 21 months earlier than planned.",
  },
  fairNote: "Confounding is one possible reason the early link misled, not a proven one. The abstracts do not say why. Other possibilities: a high-dose pill of one substance is not the same as eating whole vegetables, and these trials tested people already at high risk, over a few years.",
  page: "/nutrients/beta-carotene",
};

export const RTM_SOURCE = {
  cite: "Barnett AG, van der Pols JC, Dobson AJ. Regression to the mean: what it is and how to deal with it. Int J Epidemiol 2005;34(1):215-20.",
  doi: "10.1093/ije/dyh299",
  pmid: "15333621",
  url: "https://doi.org/10.1093/ije/dyh299",
  pubmed: "https://pubmed.ncbi.nlm.nih.gov/15333621/",
  read: "ABSTRACT",
  quoteWhat: "a statistical phenomenon that can make natural variation in repeated data look like real change",
  quoteWhen: "when follow-up measurements are only examined on a sub-sample selected using a baseline value",
};
