// Site footer (v2): one line, plus a closed "More from Relish" fold with the pages that are kept but not promoted.
import { Link } from "react-router-dom";
import { MORE_LINKS } from "./TopBar.jsx";
import "./ui.css";

export default function SiteFooter() {
  return (
    <footer className="rl-foot" data-group="footer">
      <div className="rl-foot-in">
        <span>Relish · whole foods, honestly. Every claim is cited.</span>
        <details>
          <summary>About the pictures</summary>
          <p className="rl-foot-pics">Grounded mode shows openly licensed photographs; the author and licence are printed on each one and on the article page. Approachable mode shows illustrations made with an image model (Google Gemini) from our own briefs. They decorate; they never stand in for a fact. Drawings of foods and objects, not of people.</p>
        </details>
        <details>
          <summary>More from Relish</summary>
          <div className="rl-foot-more">
            {MORE_LINKS.map(([to, , label]) => <Link key={to} to={to}>{label}</Link>)}
          </div>
        </details>
      </div>
    </footer>
  );
}
