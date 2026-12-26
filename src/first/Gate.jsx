// The first visit's place in the app: one mount, above the pages. It starts the path (src/first/First.jsx, its own
// chunk) when this device has not seen it and the reader opened "/", shows a plain backdrop while that chunk loads so
// the home page never flashes first, and puts the landing note at the top of the page the path ends on.
// It also tells the turn-keeper (src/ui/turns.js) about every navigation.
import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { holderNow, done, nudge } from "../ui/turns.js";
import { getArrival } from "../start/want.js";
import "./gate.css";
const First = lazy(() => import("./First.jsx"));
const Arrival = lazy(() => import("./Arrival.jsx"));   // carries the question data: loaded only for a reader who just answered

export default function Gate() {
  const { pathname } = useLocation();
  const [on, setOn] = useState(() => holderNow() === "welcome");
  useEffect(() => { nudge(); }, [pathname]);
  useEffect(() => { document.documentElement.dataset.welcome = on ? "on" : ""; }, [on]);
  const close = () => { setOn(false); done("welcome"); window.dispatchEvent(new Event("relish:welcome-done")); };
  return (
    <>
      {getArrival()?.to === pathname && <Suspense fallback={null}><Arrival /></Suspense>}
      {on && <Suspense fallback={<div className="fv-wait" />}><First onClose={close} /></Suspense>}
    </>
  );
}
