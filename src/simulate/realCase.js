// "A real case" beside the simulation: one early small trial whose striking result did not hold in a larger one.
// The site already covers this question on the glutamine card (src/nutrients/deep/glutamine.json, "Glutamine in
// critically ill patients: harm in one large trial, benefit or no effect in others"), which cites the REDOXS trial
// through a commentary and two meta-analyses. Both trials below were fetched and read on 2027-01-01 from PubMed
// (E-utilities efetch, abstract text). Numbers are copied as published in those abstracts; nothing is rounded except
// the percentages we work out from the published counts, which are marked "(our arithmetic)".
//
// read: ABSTRACT for both (full texts are not open access; neither was read in full).
// Heyland 2013 carries a published erratum (N Engl J Med 2013;368:1853, "Dosage error in article text"); it concerns
// the dose stated in the body of the paper, not the results quoted here. Not read.
export const REAL_CASE = {
  question: "Does adding glutamine (an amino acid, one of the building blocks of protein) to the feeding of very ill patients in intensive care help them survive?",
  small: {
    id: "griffiths-1997",
    cite: "Griffiths RD, Jones C, Palmer TE. Six-month outcome of critically ill patients given glutamine-supplemented parenteral nutrition. Nutrition 1997;13(4):295-302.",
    pmid: "9178278",
    url: "https://pubmed.ncbi.nlm.nih.gov/9178278/",
    read: "ABSTRACT",
    people: 84,
    design: "One intensive care unit in Liverpool, UK; 84 adults fed through a vein (parenteral nutrition) because tube feeding was not possible; randomised, double-blind; glutamine-containing feed versus a control feed with the same nitrogen and energy.",
    found: "Alive at 6 months: 24 of 42 with glutamine versus 14 of 42 without (P = 0.049).",
    foundPct: "That is 57% versus 33% (our arithmetic).",
    quote: "Survival at 6 mo was significantly improved in those receiving Gln PN (24/42 versus 14/42; P = 0.049).",
  },
  large: {
    id: "heyland-2013-redoxs",
    cite: "Heyland D, Muscedere J, Wischmeyer PE, et al.; Canadian Critical Care Trials Group. A randomized trial of glutamine and antioxidants in critically ill patients. N Engl J Med 2013;368(16):1489-97.",
    doi: "10.1056/NEJMoa1212722",
    pmid: "23594003",
    url: "https://doi.org/10.1056/NEJMoa1212722",
    pubmed: "https://pubmed.ncbi.nlm.nih.gov/23594003/",
    read: "ABSTRACT",
    people: 1223,
    design: "The REDOXS trial (Reducing Deaths due to Oxidative Stress): 1223 adults with several failing organs on breathing machines, in 40 intensive care units in Canada, the United States and Europe; blinded; glutamine given both through a vein and by feeding tube, started within 24 hours.",
    found: "Died within 28 days: 32.4% with glutamine versus 27.2% without (adjusted odds ratio 1.28; 95% confidence interval 1.00 to 1.64; P = 0.05). Deaths in hospital and by 6 months were significantly higher with glutamine.",
    quote: "There was a trend toward increased mortality at 28 days among patients who received glutamine as compared with those who did not receive glutamine (32.4% vs. 27.2%; adjusted odds ratio, 1.28; 95% confidence interval [CI], 1.00 to 1.64; P=0.05).",
  },
  // what we can and cannot say from these two abstracts
  fairNote: "The two trials are not exact copies: REDOXS patients were sicker (several failing organs) and got glutamine by two routes, while the 1997 patients were fed only through a vein. So the big trial does not prove the small one wrong for every patient. What it shows is that the hopeful 24-versus-14 result, from 84 people and just under the P = 0.05 line, did not hold up when more than 1,200 people were studied.",
  trialNote: "Two more things from the REDOXS abstract. It tested two treatments at once, so half of the people given glutamine also got antioxidants. And the trial set its bar for a real result at P below 0.044, so its 28-day result (P = 0.05) counts as a trend; the higher deaths in hospital and at 6 months did pass.",
  glutaminePage: "/nutrients/glutamine",
};
