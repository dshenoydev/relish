# Certification atlas: what each credential has, and what would be added

Written 2027-01-01 for the "Certification atlas explains every certification" ask (B060). Master's default: keep what is
on the page and list what would be added. Nothing below is a new fact; each gap names the kind of source that would fill it.

Check: `node scripts/certified/check-explain.mjs` (every credential is explained with a linked source, or marked "Not explained yet").

## Inventory: 14 credentials

"Lets you" is the existing `can` line on each record (routes-us.js, routes-uk-in.js, routes-world.js). "Who gives it" is the
publisher of the source link. "Source" is the main page the explanation cites (explain.js).

| Credential | What it is (explained?) | Who gives it | Lets you (existing line) | Source link |
|---|---|---|---|---|
| Registered dietitian, US (RD or RDN) | Yes | Commission on Dietetic Registration (CDR) | Use the title registered dietitian, and apply for a state licence where one is needed. | https://www.cdrnet.org/GraduateDegree |
| Certified nutrition specialist (CNS), US | Yes | American Nutrition Association | Use the title CNS, and apply for a nutrition licence in many states. | https://www.theana.org/wp-content/uploads/CNS-State-By-State-Practie-Rights-May-2026.pdf |
| Dietitian trained outside the US | Yes | CDR (same register as the US dietitian) | Use the US title registered dietitian once you pass the exam, then apply for a state licence. | https://www.cdrnet.org/RDNeligibility |
| Short coaching certificate, US | Yes | The course provider (Precision Nutrition and National Academy of Sports Medicine pages cited) | Say you finished that company's course. The certificate is the company's own. | https://www.precisionnutrition.com/precision-nutrition-level-1-certification-faq |
| Certified dietary manager (CDM, CFPP), US | Yes | Certifying Board for Dietary Managers | Use the title CDM, CFPP, and do the work of a foodservice manager in a non-commercial setting. | https://www.cbdmonline.org/cdm-resources/cdm-cfpp-scope-of-practice |
| Nutrition and dietetics technician, registered (NDTR or DTR), US | Yes | CDR | Use the DTR or NDTR credential after passing the CDR exam. | https://www.cdrnet.org/NDTR |
| Registered dietitian, UK | Yes | GOV.UK page; register kept by the Health and Care Professions Council | Use the title dietitian, which is protected by law, and practise dietetics in the UK. | https://www.gov.uk/find-licences/dietitian-registration |
| Dietitian trained outside the UK | Yes | Health and Care Professions Council | Use the protected title dietitian in the UK once you are on the register. | https://www.hcpc-uk.org/registration/getting-on-the-register/international-applications/eligibility/ |
| Registered nutritionist, UK | Yes | Association for Nutrition | Use the register's titles: Registered Associate Nutritionist (ANutr), then Registered Nutritionist (RNutr). | https://www.associationfornutrition.org/register |
| Registered dietitian, India (RD) | Yes | Indian Dietetic Association | Use the title Registered Dietitian (RD) from the Indian Dietetic Association (IDA). | https://idaindia.com/rd-eligibility/ |
| Accredited Practising Dietitian (APD), Australia | Yes | Dietitians Australia | Use the post-nominals APD and AN, and be listed on the national register of Accredited Practising Dietitians. | https://dietitiansaustralia.org.au/becoming-a-dietitian-in-australia/ |
| Registered dietitian (CORU), Ireland | Yes | CORU | Practise as a dietitian once you are on the register. For dietitians the register is compulsory. | https://coru.ie/health-and-social-care-professionals/registration/how-do-i-apply-for-registration/before-you-start-the-process-read/ |
| Accredited Dietitian of Singapore (ADS) | Yes | Singapore Nutrition and Dietetics Association | Use the Accredited Dietitian of Singapore title and be listed on the association's register. | https://snda.org.sg/membership/benefits-and-criterias |
| Clinical Dietician licence, Dubai | **Not explained yet** | Dubai Health Authority | Meet the Dubai Health Authority's stated qualification rules for the title Clinical Dietician. | https://www.dha.gov.ae/uploads/072022/Unified%20Healthcare%20Professional%20Qualification202273235.pdf (PDF, 2022) |

Every one of the 14 has a "Lets you" line and a source link. The holder counts are separate: official counts exist only for
US registered dietitian, UK registered dietitian and US dietetic technician (atlas/counts.js). The US and UK routes trained
abroad are counted in those registers' figures.

## What would be added, per credential

**Clinical Dietician licence, Dubai (not explained yet).** The atlas says only what the title's rules are called, not what the
work or licence involves. Needed: the qualification and experience rules from the Dubai Health Authority document, read in
full, and the current version (the one read is dated 2022). Also needed: licence and exam fees (not in the document read),
the exam and application steps, and renewal. Abu Dhabi and the federal Ministry license separately; their rules were
not read, so they are not covered. Source: the Dubai Health Authority's own site, or its newer qualification document.

**Registered dietitian, US.** Costs: the degree and supervised practice have no figure the atlas trusts; the source would be
each programme's own published fee. State licence costs differ by state; the source would be each state board. The council
that accredits programmes (ACEND) blocks automated reading, so its supervised-practice hours are not quoted; a human reading of
its page would fill this. The 2025 exam questions page still says there is no limit on attempts, while the newer overview sets
8; a dated check of the official page would settle it.

**Certified nutrition specialist (CNS), US.** The state list is written by the association that runs the credential; the
source to add is the state board's own rule for each state the atlas names. Degree cost: ask each programme (no trusted figure).
The atlas says a different, shorter rule applies to registered dietitians; that rule is not yet written up.

**Dietitian trained outside the US.** Transcript evaluation and extra course costs are set by the agency or programme chosen,
not by a published fee; the source would be the agency's fee schedule. Visas and work permits are not covered by design.

**Short coaching certificate, US.** No official body: the source is a company's own page. Needed: the course price (not found
on the pages read), renewal terms (differ by company), and, if wanted, the health coach board certification, whose site blocks
automated reading, so a human reading would be needed. The atlas names two companies only because their pages were read.

**Certified dietary manager (CDM, CFPP), US.** Exam and yearly fee: the board's candidate handbook sets them; it is not on the
pages read. A sample exam question from the board would add to what the page shows.

**Nutrition and dietetics technician, registered, US.** Length of the technician exam and its pass mark were not read; the
CDR exam page for technicians is the source to add. Degree cost: ask each programme.

**Registered dietitian, UK.** Tuition figures were not found on the national pages read; the source would be each university's
fee page and the dietetic-student funding page. The NHS careers site asks automated tools not to read it, so a human reading
would be needed.

**Dietitian trained outside the UK.** The "weeks to gather papers" figure is the atlas's own estimate, not a published one; a
source would have to state it or the line should stay marked as an estimate. The council updated its 3-month decision figure in
November 2025 and warns of high application volumes; a dated re-read of the council's page is needed before each update.

**Registered nutritionist, UK.** Two Association for Nutrition pages give different totals for the first payment; both are shown.
Needed: the association's current fee schedule, read once and dated. Costs for the degree are not on the pages read.

**Registered dietitian, India (RD).** Life membership price of the Indian Dietetic Association was not found; the association's
current fee page would fill it. Degree costs: ask each college. Several association pages are out of date and some disagree; a
dated re-read is needed. India has a national commission for allied health professions whose official pages refused automated
reading, so its effect on this route is not known and a human reading is needed.

**Accredited Practising Dietitian (APD), Australia.** Joining fee, membership fee and the length of the degrees were not on the
pages read. The page for overseas-educated dietitians was not opened; only the main page summary was read. Source to add: that
page, and the Dietitians Australia fee page.

**Registered dietitian (CORU), Ireland.** Registration and recognition fees were not shown on the pages read (they load
separately). The police clearance page and the new-graduate page had no readable content. Recognition of overseas qualifications
has its own guidance notes, not yet read. Time to register is not stated anywhere read.

**Accredited Dietitian of Singapore (ADS).** The list of recognised degrees was not on the pages read; that list is the source
to add. The continuing education scheme's hours were not opened. Work pass and visa rules are not covered by design. Time to
accreditation is not stated on the pages read.

## Rules these additions must keep

- A new explanation needs a link to a page that the credential's own record cites, and the page must be read (FULL or PART) before
  it is cited. Add the key to `src/certified/sources.js` first, then the record, then `explain.js`.
- Costs and dates go in the record with a source; "no figure we trust" stays a plain line, not an estimate.
- Blocked or unreadable pages are written as gaps here, not filled from search results.
