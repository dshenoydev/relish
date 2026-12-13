// Hidden "likely questions" drawer per slide: key = "<page>:<section id>", value = [[question, answer], ...].
// kit.js adds a small "?" button to each slide that has an entry. Answers point to slides or repo files, never to our
// own reports as evidence.
window.KIT_QUESTIONS = {
  "deck:s1": [["Is this a business or a hobby?", "A coaching-as-a-service site owned by Diya, with a free library in front. No ads, no supplements, no affiliate links on health pages."]],
  "deck:s4": [["Who are the mentors?", "Not stated in the project record. The slide says so on purpose; add names before presenting."]],
  "deck:s5": [["How many personas are there?", "They live in research/12-personas/; the article checker fails if a persona has no article that answers it."]],
  "deck:s6": [["Isn't a calorie app more precise?", "Yes, and precision is not the problem Relish solves. Daily scoring of the body is a known trigger for disordered eating (tap that term on the slide for the study)."]],
  "deck:s9": [["Is 'missing bowl' a clinical claim?", "No. It is a framing: add dal, curd and greens before cutting anything. The nutrient numbers behind each bowl come from USDA and IFCT tables (slide 14)."]],
  "deck:s11": [["What stops a wrong claim going out?", "Fetched sources, a do-not-cite list of retracted papers, link checks that compare DOI titles, and a reviewer agent. What it still lacks is a professional's claim-by-claim review: the ask on slide 24."]],
  "deck:s13": [["Who checks the facts?", "Sources are fetched and read, never written from memory; scripts refuse missing sources and retracted papers. Claim-by-claim review by a professional is exactly the ask."],
               ["How many sources are checked?", "Tap the numbers on slide 19: each opens how it was counted and the script that counted it."]],
  "deck:s14": [["Why South Asian foods?", "It is the owner's food culture and the readers'. The Indian food tables fill what USDA never measured."],
               ["Can a reader see the raw number?", "Yes: every food links to its USDA FoodData Central page by FDC id."]],
  "deck:s15": [["Which checks, exactly?", "The list is in scripts/check-all.mjs; tap the number on the slide."], ["What happens on a crisis word?", "The finder shows help cards (crisis, eating disorder, medical, food money) from src/content/safety.json before any article."]],
  "deck:s16": [["Why should chatbots read it?", "People already ask chatbots what to eat. A pre-built page with its sources is something a chatbot can quote instead of guessing."]],
  "deck:s19": [["Distinct sources vs reference entries?", "Entries count every citation in every article; distinct sources de-duplicate by URL. Two URLs for the same paper still count twice, so 'distinct' slightly over-counts."]],
  "deck:s21": [["Why no daily totals?", "Totals invite a daily score, which is the habit Relish avoids. One plate's numbers only, and the energy line can be switched off."]],
  "deck:s23": [["Is there a dietitian?", "Not yet; the coaching is hidden until a real one is named."]],
  "deck:s24": [["What would the dietitian do?", "Review the claims, co-sign the coaching pages, and take on clients who need personal advice."]],
  "present:data": [["How were these counted?", "Tap each number: it shows the count rule, the date and the file it was read from. Regenerate with node kit/count-numbers.mjs."]],
  "pitch:p4": [["Is it live?", "A noindex preview is live; the public site still runs the older design until Diya approves the redesign."]],
  "pitch:p5": [["What is llms.txt?", "A plain-text index of the site for AI readers, written at build time by scripts/seo/prerender.mjs."]],
};
