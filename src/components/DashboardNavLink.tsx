"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function DashboardNavLink() {
  const pathname = usePathname();
  const active = pathname === "/admin/dashboard" || pathname?.startsWith("/admin/dashboard");

  return (
    <div
      style={{
        padding: "8px 12px 16px",
        marginBottom: 4,
        borderBottom: "1px solid var(--theme-elevation-100, oklch(0.93 0.01 255))",
      }}
    >
      <Link
        href="/admin/dashboard"
        prefetch={false}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "9px 12px",
          borderRadius: 8,
          textDecoration: "none",
          background: active
            ? "var(--theme-elevation-100, oklch(0.97 0.03 255))"
            : "transparent",
          color: active
            ? "var(--theme-text, oklch(0.22 0.03 255))"
            : "var(--theme-elevation-800, oklch(0.4 0.02 255))",
          fontSize: 14,
          fontWeight: active ? 500 : 400,
          transition: "background 160ms ease, color 160ms ease",
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
          style={{ flexShrink: 0 }}
        >
          <path
            d="M2 9.5L5 6.5L8 8.5L13.5 3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="13.5" cy="3" r="1.2" fill="currentColor" />
          <path
            d="M2 13H14"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.4"
          />
        </svg>
        Dashboard
      </Link>
    </div>
  );
}
