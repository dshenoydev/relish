I tested 151 personas and use cases through the live finder with about 150 queries. The queries were in English,
Hinglish, and Hindi, Gujarati, Bengali and Tamil script. The full log is in `research/20-first-customer/raw/persona-coverage-audit.md`.

| Set | Thrives | Partly served | Fails |
|---|---|---|---|
| First-customer personas (Indian women, 40-60, 10-15 lb) | 19 | 21 | 5 |
| Later personas (other women, then everyone) | 24 | 4 | 2 |
| Use cases | 29 | 25 | 22 |

**The pattern: clinical words thrive, but the core ask fails.** The condition articles are Relish's strongest layer:
prediabetes, PCOS, thyroid, fatty liver, GLP-1 drugs, fasting with medicines, and the routing for eating disorders.
But "lose 15 lb, feel better about food, in my family, in my language" fails more often than the conditions around it.

### Who would fail first
- **Who she is:** a Gujarati- or Bangla-first woman of about 60. She uses only WhatsApp, and her daughter sent her
  the link.
- **Her health:** on insulin, with sore knees and hot flashes.
- **What she types:** "I want to lose 15 pounds for my son's wedding".
- **What happens:**
  - "Pounds" plus "my son" sends her to the **teen** article. I confirmed this myself.
  - A query typed in her own script returns nothing.
  - The home tile "Just Lean Out" opens `/lean`, which tells her to find her maintenance calories, "track honestly
    for 10 days" and "weigh weekly". That breaks Relish's own no-calorie-counter rule. I confirmed this too.
  - No article covers her knees or her chai, and nothing reminds her that losing weight on insulin needs her doctor.
- **Close behind:**
  - the widow who types "I lost my husband";
  - the daughter-in-law whose mother-in-law runs the kitchen;
  - the woman whose daughter polices her food;
  - the woman who wants to stop thinking about food all day. The home page's own button, "I want to be normal
    around food again", matches nothing.

### Who would thrive
- **The best fit:** an English-fluent professional aged 40-55 with one named diagnosis.
  - She searches in clinical words, or in common Hinglish such as "vajan kam karna hai" ("I need to lose weight").
  - The right article finds her.
- **Close behind:**
  - women who keep religious fasts: Karva Chauth, Navratri, Ekadashi, Paryushan, Ramadan;
  - crash-diet veterans, who find `after-the-diet`;
  - anyone whose problem is a relative's comments about her body (`aunty-comments`).

### Today's red-team agreed
- Prediabetes in Hinglish thrived.
- A past eating disorder raised the help card first.
- The mother-in-law query and nausea on a GLP-1 drug were only partly served.
