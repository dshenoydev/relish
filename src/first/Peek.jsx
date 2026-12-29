// The backdrop of the question screens: a new tint and new drawings peeking in from the sides at each question, one per
// side of nutrition (molecules, movement, sleep, the mind, the heart, food). Decoration only: hidden from screen readers.
import Icon from "../ui/Icon.jsx";

const MOLECULE = (
  <svg className="rl-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3.5 19 7.5v8L12 19.5 5 15.5v-8ZM12 6.5l4.4 2.5M7.6 14l4.4 2.5M19 7.5 22 6M5 15.5 2 17" />
  </svg>
);
const SETS = [["molecule", "run"], ["moon", "bowl"], ["brain", "heart"]];

export default function Peek({ n }) {
  return (
    <div className={"fv-peek fv-peek-" + (n % SETS.length)} aria-hidden="true">
      {SETS[n % SETS.length].map((name) => <span key={name}>{name === "molecule" ? MOLECULE : <Icon name={name} strokeWidth={1.2} />}</span>)}
    </div>
  );
}
