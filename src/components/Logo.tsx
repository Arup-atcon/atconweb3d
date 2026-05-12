import React from "react";

/**
 * ATCON admin wordmark — shown in the sidebar header and on the login screen.
 * Matches the marketing site: uppercase Geist 700, green→blue gradient fill,
 * with a small "CMS" subscript in muted ink.
 */
export const Logo: React.FC = () => (
  <div
    aria-label="ATCON CMS"
    style={{
      display: "inline-flex",
      alignItems: "baseline",
      gap: 10,
      fontFamily: "var(--font-body), system-ui, sans-serif",
    }}
  >
    <span
      style={{
        fontWeight: 700,
        fontSize: "30px",
        lineHeight: 1,
        letterSpacing: "-0.01em",
        background: "linear-gradient(90deg, #84bc88 0%, #196cdd 100%)",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
        color: "transparent",
      }}
    >
      ATCON
    </span>
    <span
      aria-hidden
      style={{
        fontWeight: 500,
        fontSize: "11px",
        letterSpacing: "0.24em",
        textTransform: "uppercase",
        color: "var(--atcon-muted, #4a5565)",
        transform: "translateY(-3px)",
      }}
    >
      CMS
    </span>
  </div>
);

export default Logo;
