import { createRoot } from "react-dom/client";
import Obj, { OBJECT_NAMES } from "../../src/articles/pics/objects.jsx";
import Frame, { KIND_NAMES } from "../../src/articles/pics/frames.jsx";
import "../../src/articles/pics/pics.css";

// one small example per kind: also the copy-paste starting point for writers
export const EXAMPLES = {
  swap: { k: "swap", out: { o: "packet", label: "Chips", name: "chips" }, in: [{ o: "nuts", name: "a handful of nuts" }] },
  pour: { k: "pour", src: { o: "carton", label: "Milk" }, big: "to 1 cup", small: "milk", stream: "milk", cup: { level: 1, from: 0, liquid: "milk" } },
  wait: { k: "wait", minutes: 20, show: { o: "pot", fill: "dal" } },
  equal: { k: "equal", a: { o: "egg", boiled: true, name: "1 egg" }, b: { o: "paneer", name: "paneer" } },
  measure: { k: "measure", a: { n: 2, size: "tbsp", fill: "flour", name: "2 Tbsp flour" }, mid: "for|each", b: { n: 1, size: "tbsp", fill: "cornstarch", name: "1 Tbsp cornstarch" } },
  heat: { k: "heat", vessel: "pot", fill: "dal", flame: "on", tag: "simmer", add: [{ o: "greens", name: "greens" }] },
  choose: { k: "choose", items: [{ o: "apple", name: "apple" }, { o: "banana", name: "banana" }, { o: "orange", name: "orange" }], join: "or" },
  place: { k: "place", where: "shelf", items: [{ o: "can", label: "Chana", name: "chana" }, { o: "box", label: "Dal", name: "dal" }, { o: "jar", label: "Hing", name: "hing" }, { o: "bag", label: "Atta", name: "atta" }] },
  scene: { k: "scene", items: [{ o: "soda", name: "soda", cross: true }, { o: "glass", name: "water", tick: true }] },
  plate: { k: "plate", parts: [{ share: 0.5, fill: "veg", big: "half", name: "vegetables" }, { share: 0.25, fill: "dal", big: "quarter", name: "dal" }, { share: 0.25, fill: "rice", big: "quarter", name: "rice" }] },
  cut: { k: "cut", it: { o: "carrot" }, big: "chop", small: "on Sunday", to: { o: "box", label: "Veg", name: "into a box" } },
  buy: { k: "buy", items: [{ o: "can", label: "Chana", name: "canned chana" }, { o: "egg", name: "eggs" }, { o: "greens", name: "greens" }] },
  remind: { k: "remind", line: "Sun 6 pm|soak chana", show: { o: "legumes", name: "chana" } },
  move: { k: "move", from: { o: "door", name: "home" }, big: "10 min", small: "after dinner" },
  sleep: { k: "sleep", big: "by 11", small: "lights out" },
  talk: { k: "talk", say: "Can I get|a smaller plate?", reply: "Of course", to: { o: "phone", call: true, name: "call ahead" } },
};
createRoot(document.getElementById("root")).render(
  <>
    <h2>Kinds ({KIND_NAMES.length})</h2>
    <div className="kinds">{KIND_NAMES.map((k) => <div key={k} data-kind={k}><Frame f={EXAMPLES[k] || { k }} label={k} id={`k-${k}`} /><p>{k}</p></div>)}</div>
    <h2>Objects ({OBJECT_NAMES.length})</h2>
    <div className="objs">{OBJECT_NAMES.map((o) => (
      <figure key={o}><svg viewBox="-50 -100 100 112" width="88" style={{ fontFamily: "system-ui, sans-serif" }}><Obj o={o} /></svg><figcaption>{o}</figcaption></figure>
    ))}</div>
  </>,
);
