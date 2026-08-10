import React from "react";

import { BrandLockup } from "./BrandLockup";

/**
 * ATCON admin wordmark — the brand lockup paired with a small "CMS" label.
 * Shown on the login screen (and anywhere Payload's graphics.Logo renders).
 * The SVG inherits `currentColor`, set to the theme ink so it reads as black
 * on the light admin surfaces.
 */
export const Logo: React.FC = () => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "baseline",
      gap: 10,
      fontFamily: "var(--font-body), system-ui, sans-serif",
      color: "var(--fg, #000c1c)",
    }}
  >
    <BrandLockup height={20} label="ATCON" />
    <span
      aria-hidden
      style={{
        fontWeight: 500,
        fontSize: "18px",
        lineHeight: 1,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        color: "var(--muted-fg, #616772)",
      }}
    >
      CMS
    </span>
  </div>
);

export default Logo;
