// How many people hold each credential, ONLY where the official body publishes the count itself.
// Every entry was fetched and read at its source on the `read` date; count is the number exactly as the page prints it
// (commas removed), asOf is the page's own date. Nothing is estimated, rounded or taken from press, market reports,
// LinkedIn or search results. Check: node scripts/certified/check-counts.mjs
//
// Read on 2027-01-01 and NOT used (no official count of holders found):
// - us-nutrition-specialist (CNS): theana.org home, /become-a-cns/, /about/ publish no count of CNS holders. The home
//   page says "22,000+ Healthcare practitioners trained in personalized nutrition", which is not a holder count. UNRESOLVED.
// - au-dietitian (APD): dietitiansaustralia.org.au/about-us says "more than 9000 members"; members are not the same as
//   Accredited Practising Dietitians and "more than" is not a count. UNRESOLVED.
// - us-dietary-manager (CDM, CFPP): cbdmonline.org/get-certified mentions an association "serving more than 12,000 dietary
//   managers"; that is membership of the partner association, not a count of certified holders. UNRESOLVED.
// - uk-nutritionist (UKVRN): associationfornutrition.org register pages and the 2025 Trustees' Annual Report (PDF, read in
//   full as text) give no registrant total. UNRESOLVED.
// - ie-dietitian (CORU), in-dietitian (IDA), sg-dietitian (SNDA), ae-dietitian (DHA): home and register pages publish no
//   count. Not searched further. UNRESOLVED.
// - us-coaching-certificate: private course certificates, no official register. uk-trained-abroad and us-trained-abroad are
//   routes onto the same registers as uk-dietitian and us-dietitian, so they carry no separate bar.
export const COUNTS_READ = "2027-01-01";

export const COUNTS = [
  {
    id: "us-dietitian",
    label: "Registered dietitians (RD and RDN), United States",
    count: 113857,
    asOf: "2026-12-28",
    url: "https://www.cdrnet.org/registry-statistics",
    publisher: "Commission on Dietetic Registration",
    quote: "As of December 28, 2026 Registered Dietitian (RD) and Registered Dietitian Nutritionist (RDN) 113,857",
    read: "2027-01-01",
    method: "FULL",
  },
  {
    id: "uk-dietitian",
    label: "Dietitians on the HCPC register, United Kingdom",
    count: 12467,
    asOf: "2025-04-01",
    url: "https://www.hcpc-uk.org/resources/data/2025/registrant-snapshot-april-2025/",
    publisher: "Health and Care Professions Council",
    // Total across all routes onto the register (UK 10,317, international 1,863, EMR 287, GP 0). The HCPC's "Registrant data
    // and statistics" page lists this 1 April 2025 snapshot as its latest.
    quote: "Registrant snapshot - 1 April 2025 ... Prof code UK INT EMR GP Total ... DT 10,317 1,863 287 0 12,467",
    read: "2027-01-01",
    method: "FULL",
  },
  {
    id: "us-dietetic-technician",
    label: "Dietetic technicians (NDTR and DTR), United States",
    count: 3035,
    asOf: "2026-12-28",
    url: "https://www.cdrnet.org/registry-statistics",
    publisher: "Commission on Dietetic Registration",
    quote: "As of December 28, 2026 ... Nutrition Dietetics Technician, Registered (NDTR) and Dietetic Technician Registered (DTR) 3,035",
    read: "2027-01-01",
    method: "FULL",
  },
];

export const COUNT_BY_ID = Object.fromEntries(COUNTS.map((c) => [c.id, c]));

// routes that lead onto another route's register: no bar of their own, shown as "Counted with <that route>"
export const SAME_REGISTER = { "uk-trained-abroad": "uk-dietitian", "us-trained-abroad": "us-dietitian" };
