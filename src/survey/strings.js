// Survey interface text (DRAFT Hindi, 22 Dec 2026). The Hindi is marked draft until a fluent reader has read it.
// Rules: docs/hindi-voice-guide.md. English is the reference; the survey's problems come from the brief (draft for Diya).
export const S = {
  en: {
    step: "Question",
    of: "of",
    q: "What brings you here?",
    lede: "Pick the one closest to you. You can change it.",
    options: [
      ["start", "I don't know where to start"],
      ["keep", "I start a plan and can't keep it"],
      ["nothing", "I'm doing a lot, and nothing changes"],
    ],
    result: {
      start: "Start small: one short article, then one change this week.",
      keep: "Plans often break in the evening. Begin with one small evening change.",
      nothing: "Effort without a clear change is common. Pick one thing to note for two weeks.",
    },
    next: "Read the next step",
    again: "Start again",
    draft: "Draft: the next step is not written yet.",
    typed: { label: "Or write it in your own words", placeholder: "Type your answer", submit: "Send", result: "Thanks, that helps. Start with the smallest step you can name today." },
    switch: "हिन्दी | English",
  },
  hi: {
    step: "सवाल",
    of: "में से",
    q: "आप यहाँ किस वजह से आए हैं?",
    lede: "जो सबसे ज़्यादा आपसे मिलता हो, उसे चुनें। आप बाद में बदल सकते हैं।",
    options: [
      ["start", "मुझे समझ नहीं आता कि शुरुआत कहाँ से करूँ"],
      ["keep", "योजना बनाता/बनाती हूँ, पर उसे निभा नहीं पाता/पाती"],
      ["nothing", "आप बहुत कुछ कर रहे हैं, पर कुछ बदल नहीं रहा"],
    ],
    result: {
      start: "छोटी शुरुआत करें: एक छोटा लेख पढ़ें, और इस हफ़्ते एक बदलाव करें।",
      keep: "योजनाएँ अक्सर शाम को टूटती हैं। शाम का एक छोटा बदलाव करके शुरू करें।",
      nothing: "बहुत मेहनत हो और साफ़ बदलाव न दिखे, ऐसा अक्सर होता है। दो हफ़्ते तक एक चीज़ नोट करें।",
    },
    next: "अगला कदम पढ़ें",
    again: "फिर से शुरू करें",
    draft: "ड्राफ़्ट: अगला कदम अभी नहीं लिखा गया है।",
    typed: { label: "या अपने शब्दों में लिखें", placeholder: "अपना जवाब यहाँ लिखें", submit: "भेजें", result: "शुक्रिया, इससे बात साफ़ हुई। आज जो सबसे छोटा कदम आप कर सकते हैं, वही चुनें।" },
    switch: "हिन्दी | English",
  },
};
