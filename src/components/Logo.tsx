import React from "react";

/**
 * Atcon admin logo — shown in the sidebar header and on the login screen.
 * Wordmark + accent dot, set in Geist 700, navy ink, anchored by a small
 * brand-blue dot for character. Lowercase to match the marketing site.
 */
export const Logo: React.FC = () => (
  <div
    aria-label="Atcon CMS"
    style={{
      display: "inline-flex",
      alignItems: "baseline",
      gap: 4,
      fontFamily: "var(--font-body), system-ui, sans-serif",
      fontWeight: 700,
      fontSize: "28px",
      lineHeight: 1,
      letterSpacing: "-0.025em",
      color: "var(--atcon-ink, #001025)",
    }}
  >
    <span style={{ fontStyle: "normal" }}>atcon</span>
    <span
      aria-hidden
      style={{
        display: "inline-block",
        width: 8,
        height: 8,
        borderRadius: "50%",
        background: "linear-gradient(135deg, #196cdd 0%, #84bc88 100%)",
        boxShadow: "0 1px 3px rgba(25, 108, 221, 0.35)",
        transform: "translateY(-1px)",
      }}
    />
    <span
      style={{
        fontWeight: 400,
        fontSize: "12px",
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: "var(--atcon-muted, #4a5565)",
        marginLeft: 6,
        transform: "translateY(-3px)",
      }}
    >
      CMS
    </span>
  </div>
);

export default Logo;
