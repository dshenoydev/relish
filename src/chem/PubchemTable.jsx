// A compact property table for one compound that a deep card cites from PubChem (the US government's open chemistry
// database). The values are the cached PubChem values in src/chem/pubchem.json; a missing value reads "not in PubChem".
import data from "./pubchem.json";
import { rowsFor, compoundUrl, sourceLine } from "./rows.js";
import "./pubchem.css";

export default function PubchemTable({ cid, name }) {
  const entry = data.compounds[String(cid)];
  const id = `pc-${cid}`;
  if (!entry) {
    return <p className="pc-source">PubChem data for compound {cid} is not in the cache yet.</p>;
  }
  const rows = rowsFor(entry);
  return (
    <div className="pc-box">
      <p className="pc-id">
        PubChem compound ID <b>{cid}</b>:{" "}
        <a href={compoundUrl(cid)} target="_blank" rel="noreferrer">open the PubChem page</a>
      </p>
      <table className="pc-table" aria-describedby={id}>
        <caption className="pc-cap">Properties listed by PubChem for {name}</caption>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <th scope="row">{r.label}</th>
              <td>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="pc-source" id={id}>{sourceLine(entry.readDate)}</p>
    </div>
  );
}
