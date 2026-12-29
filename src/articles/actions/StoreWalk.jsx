// The usual way through each kind of shop, door to checkout, with this list's items in their section. Closed until asked
// for. Sections and item placement are in data/layout.json; what a read page supports is cited behind the "i".
import Info from "../../ui/Info.jsx";
import LAYOUT from "./data/layout.json";

const STORES = [["super", "Supermarket"], ["desi", "South Asian grocery"]];
const SOURCES = [
  ["The Grocery Store Guy: produce near the door, middle aisles, dairy and cold cases far back", "https://thegrocerystoreguy.com/what-are-the-different-sections-of-a-grocery-store/"],
  ["Market Report, Patel Brothers in Edison (2021): produce first, frozen last, tills at the front", "https://www.marketreportblog.com/2021/07/tour-patel-brothers-edison-nj.html"],
  ["Market Report, Patel Brothers in Shrewsbury (2024): produce first, then aisles, dairy, frozen", "https://www.marketreportblog.com/2024/11/look-inside-patel-brothers-farmers.html"],
  ["Swagat Grocery: what the grain, spice, canned and dairy aisles hold", "https://swagatgrocery.com/blogs/blog/navigating-indian-grocery-aisles-a-beginners-guide"],
];

export default function StoreWalk({ items }) {
  return (
    <details className="act-walk">
      <summary>Usual route, door to checkout</summary>
      <div className="act-walk-src">
        <span>Stores differ</span>
        <Info about="these store layouts">
          Sources support produce near the door and dairy and frozen toward the far end. The rest of the order is our guess. The South Asian route rests on two stores of one US chain.
          {SOURCES.map(([name, url]) => <a key={url} href={url} target="_blank" rel="noreferrer">{name}</a>)}
        </Info>
      </div>
      {STORES.map(([key, name]) => {
        const secs = LAYOUT[key].map((s) => ({ name: s.name, here: items.filter((x) => s.items.includes(x)) }));
        const gone = items.filter((x) => !secs.some((s) => s.here.includes(x)));
        return (
          <section key={key}>
            <h5>{name}</h5>
            <ol>
              {secs.map((s) => (
                <li key={s.name} className={s.here.length ? "is-here" : undefined}>{s.name}{s.here.length > 0 && <b>{s.here.join(", ")}</b>}</li>
              ))}
              <li>Checkout</li>
            </ol>
            {gone.length > 0 && <p>Not usually here: <b>{gone.join(", ")}</b></p>}
          </section>
        );
      })}
    </details>
  );
}
