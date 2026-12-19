// What to do at the end of an article, so no article is a dead end. The first article a visitor reads on this device
// offers the way into the whole site; after that, one related read and the way home. Nothing leaves the device.
import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon.jsx";
import { load, save } from "../start/want.js";

export default function NextStep({ slug, related }) {
  const [first] = useState(() => {
    const was = load().firstRead;
    if (!was) save({ firstRead: slug });
    return !was || was === slug;
  });
  const next = related[0];
  return (
    <nav className="ar2-nextstep" aria-label="Where to next">
      {first ? (
        <>
          <p>That's your first one. There's a whole kitchen behind it.</p>
          <Link className="ar2-go" to="/?start=0" onClick={() => save({ firstRead: "done" })}>Take me to Relish <Icon name="arrow" size={16} /></Link>
        </>
      ) : (
        <>
          <p>Where to next?</p>
          {next
            ? <Link className="ar2-go" to={`/articles/${next.slug}`}>Read next: {next.title} <Icon name="arrow" size={16} /></Link>
            : <Link className="ar2-go" to="/articles">Pick another read <Icon name="arrow" size={16} /></Link>}
          <p className="ar2-alt"><Link to="/plate/build">Try it on a plate</Link> · <Link to="/?start=0">Back to Relish home</Link></p>
        </>
      )}
    </nav>
  );
}
