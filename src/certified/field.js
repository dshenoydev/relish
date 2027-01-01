// /certified landing: "Why the field needs people" (ask A241) and "The field's past mistakes" (ask A245).
// Every fact and episode was opened and read at its source on `read` (see `method`: FULL = the article text,
// ABSTRACT = the abstract only). Numbers are copied from the source, never rounded into new claims.
// Checked by: node scripts/certified/check-field.mjs
// Drafts came from inbox/nutrition-cert/u2-need and u5-field/mistakes-5a.json; each line below was re-read on 2027-01-01.

export const FACTS = [
  {
    id: "diabetes-2022",
    text: "In 2022 an estimated 828 million adults worldwide had diabetes, and 445 million of those aged 30 or older were not taking any medicine for it.",
    source: {
      url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7616842/",
      title: "Worldwide trends in diabetes prevalence and treatment from 1990 to 2022: a pooled analysis of 1108 population-representative studies with 141 million participants",
      publisher: "NCD Risk Factor Collaboration, The Lancet",
      year: 2024,
      read: "2027-01-01",
      method: "FULL",
    },
  },
  {
    id: "med-school-hours",
    text: "In a 2008-09 survey of US medical schools, students got 19.6 hours of required nutrition teaching across all of medical school on average, and only 27% of schools met the 25-hour minimum set by the National Academy of Sciences.",
    source: {
      url: "https://pubmed.ncbi.nlm.nih.gov/20736683/",
      title: "Nutrition education in U.S. medical schools: latest update of a national survey",
      publisher: "Adams, Kohlmeier and Zeisel, Academic Medicine",
      year: 2010,
      read: "2027-01-01",
      method: "ABSTRACT",
    },
  },
  {
    id: "us-dietitians-2026",
    text: "As of 28 December 2026, 113,857 people in the United States held the registered dietitian credential.",
    source: {
      url: "https://www.cdrnet.org/registry-statistics",
      title: "Registry Statistics",
      publisher: "Commission on Dietetic Registration",
      year: 2026,
      read: "2027-01-01",
      method: "FULL",
    },
  },
];

export const EPISODES = [
  {
    id: "sugar-papers",
    title: "The sugar review that did not say who paid",
    years: "1965-1967",
    text: [
      "In 1965 a sugar industry group, the Sugar Research Foundation, paid for a review of diet and heart disease; two of its authors were eventually paid $6,500.",
      "The review came out in the New England Journal of Medicine in 1967. It singled out fat and cholesterol, played down the evidence on sugar, and did not disclose the sugar group's money or role.",
      "Historians found this in the group's own letters in 2016. They say there is no direct evidence the industry wrote or changed the review, so the case that it shaped the conclusions is circumstantial.",
    ],
    sources: [
      {
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5099084/",
        title: "Sugar Industry and Coronary Heart Disease Research: A Historical Analysis of Internal Industry Documents",
        publisher: "Kearns, Schmidt and Glantz, JAMA Internal Medicine",
        year: 2016,
        read: "2027-01-01",
        method: "FULL",
      },
    ],
  },
  {
    id: "low-fat-era",
    title: "Advice on fat that came before the trials",
    years: "1977-1983",
    text: [
      "The US in 1977 and the UK in 1983 issued national advice to eat less fat, to lower heart disease.",
      "A 2015 review gathered the randomised trials that existed before then: six trials with 2,467 men. Blood cholesterol fell in the diet groups, but deaths from heart disease and from any cause did not differ, and no trial had tested the advice itself before it reached 220 million Americans and 56 million Britons.",
      "The journal later asked the authors to update their conflict-of-interest statement: the lead author co-directs a diet advice company and a publisher of diet books.",
    ],
    sources: [
      {
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4316589/",
        title: "Evidence from randomised controlled trials did not support the introduction of dietary fat guidelines in 1977 and 1983: a systematic review and meta-analysis",
        publisher: "Harcombe and others, Open Heart",
        year: 2015,
        read: "2027-01-01",
        method: "FULL",
      },
      {
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4336863/",
        title: "Correction: Evidence from randomised controlled trials did not support the introduction of dietary fat guidelines in 1977 and 1983",
        publisher: "Open Heart",
        year: 2015,
        read: "2027-01-01",
        method: "FULL",
      },
    ],
  },
  {
    id: "caret",
    title: "Beta-carotene pills that raised lung cancer",
    years: "1996",
    text: [
      "Beta-carotene and vitamin A had been proposed as a way to prevent lung cancer and heart disease.",
      "The CARET trial gave 18,314 smokers, former smokers and asbestos workers either the two as daily pills or a placebo. After about four years the pill group had more lung cancer (a relative risk of 1.28) and more deaths from any cause, and the trial was stopped 21 months early; the results were published in 1996.",
    ],
    sources: [
      {
        url: "https://pubmed.ncbi.nlm.nih.gov/8602180/",
        title: "Effects of a combination of beta carotene and vitamin A on lung cancer and cardiovascular disease",
        publisher: "Omenn and others, New England Journal of Medicine",
        year: 1996,
        read: "2027-01-01",
        method: "ABSTRACT",
      },
    ],
  },
  {
    id: "predimed",
    title: "A famous diet trial, withdrawn and published again",
    years: "2013-2018",
    text: [
      "In 2013 the PREDIMED trial in Spain reported that, among 7,447 people at high heart risk, a Mediterranean diet with extra olive oil or nuts cut heart attacks, strokes and heart deaths compared with advice to eat less fat.",
      "The researchers then found that some people had not been randomly assigned: some household members were enrolled without randomising, and at one of the 11 sites some people were put in a group without it.",
      "In 2018 they withdrew the paper and published new analyses. The main result held, with about a 30% lower risk of those events, and stayed similar after leaving out the 1,588 people whose group was in doubt.",
    ],
    sources: [
      {
        url: "https://pubmed.ncbi.nlm.nih.gov/29897866/",
        title: "Primary Prevention of Cardiovascular Disease with a Mediterranean Diet Supplemented with Extra-Virgin Olive Oil or Nuts",
        publisher: "Estruch and others, New England Journal of Medicine",
        year: 2018,
        read: "2027-01-01",
        method: "ABSTRACT",
      },
    ],
  },
];

// Our own words, not a source claim.
export const TAKEAWAY = {
  real: "If you are training now: ask who paid for a study, wait for a trial before passing advice on, and read the corrections too.",
  cozy: "What to carry with you: ask who paid, wait for a trial before you pass advice on, and read the corrections as well as the headlines.",
};
