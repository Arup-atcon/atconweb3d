"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@atconglobal/platform-ui";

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

  // Tick once a second for the relative label.
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Auto-refresh every 30s. router.refresh() re-runs the server component
  // and re-stamps renderedAt; the new prop flows in via React.
  React.useEffect(() => {
    const id = window.setInterval(() => {
      startTransition(() => router.refresh());
    }, AUTO_REFRESH_MS);
    return () => window.clearInterval(id);
  }, [router]);

  const onClick = () => {
    startTransition(() => router.refresh());
  };

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        fontSize: 11,
        color: "oklch(0.72 0.015 255)",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <span>Updated {relative(now - renderedAt)}</span>
      <Button
        variant="outline"
        size="sm"
        onClick={onClick}
        disabled={pending}
        aria-label="Refresh dashboard"
      >
        <span
          aria-hidden
          style={{
            display: "inline-block",
            transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
            transform: pending ? "rotate(360deg)" : "rotate(0deg)",
            animation: pending ? "atcon-spin 800ms linear infinite" : "none",
          }}
        >
          ↻
        </span>
        <span>{pending ? "Refreshing" : "Refresh"}</span>
      </Button>
      <style>{`
        @keyframes atcon-spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
