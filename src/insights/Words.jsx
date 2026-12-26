// Basket text with its glossary words tappable: each opens its card where it stands (same cards as on a page).
// Loaded only when the basket is opened, so the glossary does not weigh on every page's first load.
import { glossify } from "../glossary/glossify.jsx";
import Term from "../glossary/Term.jsx";
/** `term`: the whole text is one collected word. Otherwise every known word in the text opens, with no density cap. */
export default function Words({ text, term }) {
  return term ? <Term id={term}>{text}</Term> : <>{glossify(text, { budget: { left: Infinity } })}</>;
}
