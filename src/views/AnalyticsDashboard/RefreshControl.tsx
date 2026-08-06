"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

const AUTO_REFRESH_MS = 30_000;

function relative(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

export default function RefreshControl({ renderedAt }: { renderedAt: number }) {
  const router = useRouter();
  const [now, setNow] = React.useState(() => Date.now());
  const [pending, startTransition] = React.useTransition();

  React.useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      startTransition(() => router.refresh());
    }, AUTO_REFRESH_MS);
    return () => window.clearInterval(id);
  }, [router]);

  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={pending}
      aria-label="Refresh dashboard"
      className="atcon-dash-refresh"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        height: 36,
        padding: "0 12px",
        borderRadius: 10,
        border: "1px solid rgba(1, 16, 37, 0.1)",
        background: "#fff",
        color: "#5B6472",
        fontSize: 12.5,
        fontWeight: 500,
        cursor: pending ? "wait" : "pointer",
        fontVariantNumeric: "tabular-nums",
        boxShadow: "0 1px 2px rgba(1, 16, 37, 0.03)",
      }}
    >
      <span
        aria-hidden
        style={{
          display: "inline-block",
          fontSize: 14,
          lineHeight: 1,
          animation: pending ? "atcon-spin 800ms linear infinite" : "none",
        }}
      >
        ↻
      </span>
      <span>
        {pending ? "Refreshing…" : `Updated ${relative(now - renderedAt)}`}
      </span>
      <style>{`
        @keyframes atcon-spin { to { transform: rotate(360deg); } }
        .atcon-dash-refresh:hover:not(:disabled) {
          border-color: rgba(0, 101, 237, 0.28);
          color: #0065ED;
        }
        .atcon-dash-refresh:disabled { opacity: 0.7; }
      `}</style>
    </button>
  );
}
