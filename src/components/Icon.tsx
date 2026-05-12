import React from "react";

/**
 * ATCON compact mark — used in collapsed nav and login screen header.
 * Stylised white "A" on a deep-navy rounded square, identical paths to
 * /public/favicon.svg so the browser tab and the CMS chrome match.
 */
export const Icon: React.FC = () => (
  <svg
    aria-label="ATCON"
    width="32"
    height="32"
    viewBox="0 0 36 36"
    xmlns="http://www.w3.org/2000/svg"
    style={{
      display: "inline-block",
      borderRadius: 10,
      boxShadow: "0 2px 6px rgba(0, 16, 37, 0.18)",
    }}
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
);

export default Icon;
