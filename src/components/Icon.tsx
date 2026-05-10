import React from "react";

/**
 * Atcon compact icon — used in collapsed nav, browser tab, login screen header.
 * A 28×28 rounded square in deep navy with a single white "a" mark.
 * Small accent dot sits at the bottom-right for unique recognition.
 */
export const Icon: React.FC = () => (
  <div
    aria-label="Atcon"
    style={{
      position: "relative",
      width: 32,
      height: 32,
      borderRadius: 10,
      background: "var(--atcon-ink, #001025)",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--font-body), system-ui, sans-serif",
      fontWeight: 700,
      fontSize: 18,
      lineHeight: 1,
      letterSpacing: "-0.04em",
      color: "#ffffff",
      boxShadow: "0 2px 6px rgba(0, 16, 37, 0.18)",
    }}
  >
    <span style={{ transform: "translateY(-0.5px)" }}>a</span>
    <span
      aria-hidden
      style={{
        position: "absolute",
        right: 4,
        bottom: 4,
        width: 6,
        height: 6,
        borderRadius: "50%",
        background: "linear-gradient(135deg, #196cdd 0%, #84bc88 100%)",
        boxShadow: "0 0 0 1.5px var(--atcon-ink, #001025)",
      }}
    />
  </div>
);

export default Icon;
