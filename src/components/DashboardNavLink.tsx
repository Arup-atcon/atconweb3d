"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function DashboardNavLink() {
  const pathname = usePathname();
  const active = pathname === "/admin";

  return (
    <div style={{ marginBottom: 4 }}>
      <Link
        href="/admin"
        prefetch={false}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "6px 8px",
          borderRadius: 6,
          textDecoration: "none",
          background: active ? "var(--atcon-blue-soft)" : "transparent",
          color: active ? "var(--atcon-blue)" : "var(--atcon-muted)",
          fontSize: "13px",
          fontWeight: active ? 600 : 500,
          transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
          position: "relative",
        }}
        onMouseEnter={(e) => {
          if (!active) {
            e.currentTarget.style.background = "var(--atcon-canvas-2)";
            e.currentTarget.style.color = "var(--atcon-ink)";
          }
        }}
        onMouseLeave={(e) => {
          if (!active) {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--atcon-muted)";
          }
        }}
      >
        {active && (
          <div
            style={{
              position: "absolute",
              right: 12,
              width: 5,
              height: 5,
              borderRadius: "50%",
              backgroundColor: "var(--atcon-blue)",
            }}
          />
        )}
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
          style={{ flexShrink: 0, opacity: 0.8 }}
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
