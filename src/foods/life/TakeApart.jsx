import Stage3D from "./Stage3D.jsx";
import { arr } from "./data.js";
import { Gaps, Section, Tiles, rest } from "./bits.jsx";

export default function TakeApart({ data, n, name }) {
  const parts = arr(data.parts).map((p) => ({ node: p.id, name: p.name, card: p.card }));
  return (
    <Section id="anatomy" n={n} title="Take it apart" line={data.line}>
      {parts.length > 0 && <div className="lf-narrow"><Stage3D model={name} parts={parts} explode alt={`${data.title || "The food"}, as a 3D model`} caption={data.caption} /></div>}
      <Tiles ids={rest(data, parts.map((p) => p.card))} title="Also worth knowing" />
      <Gaps data={data} />
    </Section>
  );
}
