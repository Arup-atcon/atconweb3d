"use client";

import { useEffect, useState } from "react";

/** Live Brussels time for the footer status line. */
export function FooterClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Europe/Brussels",
    });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="site-footer__clock">
      <i aria-hidden /> Brussels · <time suppressHydrationWarning>{t || "--:--:--"}</time> CET
    </span>
  );
}
