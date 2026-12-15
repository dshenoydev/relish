// Tells the branded loading screen (index.html, #rl-boot) that the page is really on screen. Rendered inside each
// route's Suspense boundary, so it fires when the page's own code has arrived, not when the shell has.
import { useEffect } from "react";
export default function Ready({ children }) {
  useEffect(() => { window.__rlReady?.(); }, []);
  return children;
}
export const Loading = () => (
  <div className="rl-page rl-loading" aria-busy="true"><span className="rl-sr">Loading</span><span className="rl-loading-m" aria-hidden="true" /></div>
);
