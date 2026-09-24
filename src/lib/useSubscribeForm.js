import { useEffect, useRef, useState } from 'react';
import { subscribe, loadTurnstile, TURNSTILE_SITE_KEY, errorMessage } from './subscribe';

/**
 * Shared state machine for every email form on the site.
 * status: idle | sending | sent | error
 * `confirm` is true when the server sent a double opt-in email (Resend configured).
 */
export function useSubscribeForm(source) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot; humans never see it
  const [status, setStatus] = useState("idle");
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const turnstileRef = useRef(null);
  const widgetId = useRef(null);
  const tokenRef = useRef("");

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileRef.current) return;
    let cancelled = false;
    loadTurnstile().then((ts) => {
      if (cancelled || !ts || widgetId.current !== null) return;
      widgetId.current = ts.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        appearance: "interaction-only",
        callback: (t) => { tokenRef.current = t; },
        "expired-callback": () => { tokenRef.current = ""; },
      });
    });
    return () => { cancelled = true; };
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    if (!email || status === "sending") return;
    setStatus("sending");
    setError("");
    const res = await subscribe({ email, source, website, turnstile: tokenRef.current || undefined });
    if (res.ok) {
      setConfirm(res.confirm);
      setStatus("sent");
    } else {
      setError(errorMessage(res.error));
      setStatus("error");
      if (window.turnstile && widgetId.current !== null) window.turnstile.reset(widgetId.current);
    }
  }

  const honeypotProps = {
    name: "website",
    value: website,
    onChange: (e) => setWebsite(e.target.value),
    tabIndex: -1,
    autoComplete: "off",
    "aria-hidden": true,
    style: { position: "absolute", left: "-10000px", width: 1, height: 1, opacity: 0 },
  };

  return { email, setEmail, status, confirm, error, onSubmit, honeypotProps, turnstileRef };
}
