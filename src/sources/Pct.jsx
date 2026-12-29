// A percentage that opens its own source in the one source panel.
//   <Pct rec={{ id, fig, status, means, population, year, measured, quote, url, title, read }}>84%</Pct>
// status "verified" = a reader found the figure in the source and a second one checked it; anything else shows "Unverified".
import SourceButton from "./SourceButton.jsx";

export default function Pct({ rec, rest, children, className = "" }) {
  const text = children ?? rec?.fig;
  if (!rec?.url) return <>{text}<span className="src-unv">unverified</span></>;
  const ok = rec.status === "verified";
  return (
    <>
      <SourceButton className={`src-pct ${className}`} figure={rec} rest={rest} src={{ url: rec.url, title: rec.title, read: rec.read }}
        label={`${rec.fig}${ok ? "" : ", unverified"}: what this number is and where it comes from. Opens here.`}>{text}</SourceButton>
      {!ok && <span className="src-unv">unverified</span>}
    </>
  );
}
