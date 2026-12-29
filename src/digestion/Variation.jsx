import { Section, Tiles, Gaps } from "../foods/life/bits.jsx";
import { arr } from "./data.js";

export default function Variation({ n, data }) {
  return (
    <Section id="variation" n={n} title={data.title || "How people differ"} line={data.line} data={data}>
      <Tiles ids={arr(data.cards).map((c) => c.id)} />
      <Gaps data={data} />
    </Section>
  );
}
