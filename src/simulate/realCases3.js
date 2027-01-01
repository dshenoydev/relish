// Real sources beside the relative/absolute risk and many-tests simulations. All fetched and read on 2027-01-01.
// Quotes are copied exactly from the text as fetched (the IARC PDF's extracted text splits "s tudies"; the printed
// word is "studies").

// IARC = International Agency for Research on Cancer, the cancer agency of the World Health Organization.
// read: FULL (the whole 2,063-word question-and-answer PDF, text extracted locally).
export const IARC_QA = {
  cite: "International Agency for Research on Cancer. Q&A on the carcinogenicity of the consumption of red meat and processed meat. Lyon: International Agency for Research on Cancer; 2015 (Monographs volume 114).",
  url: "https://www.iarc.who.int/wp-content/uploads/2018/07/Monographs-QA_Vol114.pdf",
  read: "FULL",
  quoteRisk: "An analysis of data from 10 studies estimated that every 50 gram portion of processed meat eaten daily increases the risk of colorectal cancer by about 18%.",
  quoteSmall: "Although these risks are small, they could be important for public health because many people worldwide eat meat",
};

// Cancer Research UK (a United Kingdom cancer charity), news article, 1 August 2024, describing a 2020 study of half
// a million UK adults in the International Journal of Epidemiology. read: FULL for the "How much matters?" section
// (raw page HTML fetched, text extracted and read). NOTE: these numbers are for processed AND red meat together,
// 79 grams a day against under 11 grams a day. They are not the absolute version of IARC's 18% figure, and the page
// says so plainly. IARC's question-and-answer page gives no baseline, so no absolute number is given for the 18%.
export const CRUK_ABS = {
  cite: "Patrick K, Johnson B. Bacon, sandwich ham and salami: how does processed and red meat cause cancer and how much matters? Cancer Research UK news, 1 August 2024.",
  url: "https://news.cancerresearchuk.org/2024/08/01/bacon-ham-hot-dogs-salami-how-does-processed-meat-cause-cancer-and-how-much-matters/",
  read: "FULL",
  quoteRel: "had a 32% increased risk of bowel cancer compared to people eating less than 11 grams of processed and red meat daily",
  quoteBase: "for every 10,000 people on the study who ate less than 11 grams of processed and red meat a day, 45 were diagnosed with bowel cancer",
  quoteExtra: "Eating 79 grams of processed and red meat a day caused 14 extra cases of bowel cancer per 10,000 people.",
  quoteYears: "analysed data from half a million UK adults over almost seven years",
};

// Ioannidis 2005, open access. read: FULL (Europe PMC full-text XML, PMC1182327, all 5,694 words). PubMed lists an
// erratum, PLoS Med 2022;19(8):e1004085, not read. Many published comments; no retraction.
export const IOANNIDIS = {
  cite: "Ioannidis JPA. Why most published research findings are false. PLoS Med 2005;2(8):e124.",
  doi: "10.1371/journal.pmed.0020124",
  pmid: "16060722",
  url: "https://doi.org/10.1371/journal.pmed.0020124",
  pubmed: "https://pubmed.ncbi.nlm.nih.gov/16060722/",
  read: "FULL",
  quoteMany: "The greater the number and the lesser the selection of tested relationships in a scientific field, the less likely the research findings are to be true.",
  quoteDredge: "usually it is impossible to decipher how much data dredging by the reporting authors or other research teams has preceded a reported research finding",
  quoteProtocol: "the principles of developing and adhering to a protocol could be more widely borrowed from randomized controlled trials",
};
