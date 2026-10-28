// The library and audience pages use the site-wide top bar (src/ui/TopBar.jsx); `here` marks the current page.
import TopBar from "../ui/TopBar.jsx";

export default function ArNav({ here, extra }) {
  return <TopBar here={here} extra={extra} className="ar-nav" />;
}
