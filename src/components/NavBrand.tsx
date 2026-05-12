import React from "react";

/**
 * ATCON brand block — mounted at the top of the admin sidebar via
 * admin.components.beforeNavLinks. Gives the CMS a real wordmark instead
 * of just a tiny collapse-arrow header. Matches the marketing site's
 * green→blue gradient on the "ATCON" wordmark.
 */
export const NavBrand: React.FC = () => (
  <div
    aria-label="ATCON CMS"
    style={{
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "18px 20px 22px",
      marginBottom: 4,
      borderBottom: "1px solid var(--theme-elevation-150, #eef2fa)",
    }}
  >
    <svg
      width="34"
      height="34"
      viewBox="0 0 36 36"
      xmlns="http://www.w3.org/2000/svg"
      style={{ borderRadius: 9, boxShadow: "0 4px 12px rgba(0, 16, 37, 0.18)", flexShrink: 0 }}
      aria-hidden
    >
      <rect width="36" height="36" rx="8" fill="var(--atcon-ink, #001025)" />
      <g transform="translate(6.5 7)">
        <path
          d="M22.733 21.6735C22.7345 21.6735 22.7355 21.6719 22.7349 21.6705L16.5946 7.69273C16.5266 7.53794 16.3073 7.53708 16.2381 7.69134L14.4154 11.7539C14.3928 11.8044 14.3927 11.8621 14.415 11.9126L18.68 21.5573C18.7112 21.6279 18.7812 21.6735 18.8584 21.6735H22.733Z"
          fill="#ffffff"
        />
        <path
          d="M0 21.751L9.68477 0H13.6799L4.14089 21.7478H0V21.751Z"
          fill="#ffffff"
        />
      </g>
    </svg>
    <div style={{ display: "inline-flex", alignItems: "baseline", gap: 8, lineHeight: 1 }}>
      <span
        style={{
          fontFamily: "var(--font-body), system-ui, sans-serif",
          fontWeight: 700,
          fontSize: 22,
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
        style={{
          fontFamily: "var(--font-body), system-ui, sans-serif",
          fontWeight: 500,
          fontSize: 10,
          letterSpacing: "0.26em",
          textTransform: "uppercase",
          color: "var(--atcon-muted, #4a5565)",
          transform: "translateY(-2px)",
        }}
      >
        CMS
      </span>
    </div>
  </div>
);

export default NavBrand;
