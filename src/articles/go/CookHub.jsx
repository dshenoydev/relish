// The Cook hub: every recipe that has a steps list, one tap to cook it with me. It sits on the library's Kitchen tab
// (src/articles/LibraryPage.jsx). Names and steps come only from data/recipes.json.
import { useMemo, useState } from "react";
import CookAlong from "./CookAlong.jsx";
import { useGoData } from "./Recipe.jsx";
import { withSteps } from "./match.js";

export default function CookHub() {
  const data = useGoData();
  const [id, setId] = useState(null);
  const list = useMemo(() => (data && !data.failed ? withSteps(data.recipes) : null), [data]);
  if (!list) {
    return <p className="go-fine" role="status">{data?.failed ? "The recipes could not load. Check the connection and try again." : "Loading the recipes…"}</p>;
  }
  const cur = list.find((r) => r.id === id) || null;
  return (
    <section className="cookhub" aria-labelledby="cookhub-h">
      <h2 id="cookhub-h" className="cookhub-h">Cook with me</h2>
      <p className="cookhub-lede">{list.length} recipes with steps. Pick one and it takes you through it one screen at a time.</p>
      <details className="cookhub-all">
        <summary>Show all {list.length} recipes</summary>
        <ul className="cookhub-list">
          {list.map((r) => (
            <li key={r.id}><button type="button" className="cookhub-pick" aria-pressed={r.id === id} onClick={() => setId(r.id)}>{r.name}</button></li>
          ))}
        </ul>
      </details>
      {cur && <div className="cookhub-now"><p className="cookhub-name">{cur.name}</p><CookAlong key={cur.id} recipe={cur} /></div>}
    </section>
  );
}
