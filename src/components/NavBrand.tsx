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
      width="40"
      height="40"
      viewBox="0 0 90 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        flexShrink: 0,
        borderRadius: 10,
        boxShadow: "0 4px 12px rgba(0, 16, 37, 0.18)",
      }}
      aria-hidden
    >
      <rect width="90" height="90" rx="14" fill="var(--atcon-ink, #00112A)" />
      <g transform="translate(10 11)">
        <path
          d="M0.11866 67.1403C0.0628746 67.1403 0.0255736 67.0828 0.048264 67.0319L29.873 0.0457134C29.8854 0.0179107 29.913 0 29.9434 0L42.1032 0C42.1588 0 42.1961 0.0570831 42.1738 0.108001L12.8031 67.0942C12.7909 67.1222 12.7632 67.1403 12.7326 67.1403H0.11866Z"
          fill="#ffffff"
        />
        <path
          d="M70.0876 66.9009C70.1432 66.9009 70.1805 66.8438 70.1581 66.7928L50.7697 22.6589C50.7428 22.5978 50.6562 22.5974 50.6288 22.6584L44.4503 36.4345C44.4235 36.4943 44.4233 36.5627 44.4499 36.6227L57.8255 66.855C57.8379 66.8829 57.8655 66.9009 57.896 66.9009H70.0876Z"
          fill="url(#atcon-navbrand-grad)"
        />
      </g>
      <defs>
        <linearGradient
          id="atcon-navbrand-grad"
          x1="50.7046"
          y1="22.5"
          x2="70.2056"
          y2="66.9009"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.00480769" stopColor="#D3FFE4" />
          <stop offset="0.3" stopColor="#EBFF39" />
          <stop offset="0.7" stopColor="#0065ED" />
          <stop offset="1" stopColor="#00112A" />
        </linearGradient>
      </defs>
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
