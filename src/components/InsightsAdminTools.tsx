"use client";

import { useState } from "react";

type ApiResult = {
  ok?: boolean;
  log?: unknown;
  error?: string;
};

export default function InsightsAdminTools() {
  const [busy, setBusy] = useState<"reseed" | "wipe" | null>(null);
  const [result, setResult] = useState<ApiResult | null>(null);

  async function callSeed(method: "POST" | "DELETE", label: "reseed" | "wipe") {
    setBusy(label);
    setResult(null);
    try {
      const res = await fetch("/api/seed", {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      const json: ApiResult = await res.json();
      setResult({ ok: res.ok, ...json });
      if (res.ok) {
        // Reload the list so the admin reflects the new state.
        setTimeout(() => window.location.reload(), 600);
      }
    } catch (err) {
      setResult({ error: String(err) });
    } finally {
      setBusy(null);
    }
  }

  const confirmWipe = () => {
    if (
      window.confirm(
        "Delete ALL insights and their media uploads? This cannot be undone.",
      )
    ) {
      callSeed("DELETE", "wipe");
    }
  };

  const confirmReseed = () => {
    if (
      window.confirm(
        "Reset and reseed all insights to the canonical 7 articles? Existing edits will be overwritten.",
      )
    ) {
      callSeed("POST", "reseed");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        alignItems: "center",
        padding: "12px 16px",
        margin: "0 0 16px",
        background: "var(--theme-elevation-50, #f3f4f6)",
        border: "1px solid var(--theme-elevation-100, #e5e7eb)",
        borderRadius: 6,
        flexWrap: "wrap",
      }}
    >
      <strong style={{ fontSize: 13 }}>Seed tools:</strong>
      <button
        type="button"
        onClick={confirmReseed}
        disabled={busy !== null}
        style={{
          padding: "6px 12px",
          borderRadius: 4,
          border: "1px solid #1f6feb",
          background: "#1f6feb",
          color: "white",
          cursor: busy ? "wait" : "pointer",
          fontSize: 13,
        }}
      >
        {busy === "reseed" ? "Reseeding…" : "Reset & Reseed"}
      </button>
      <button
        type="button"
        onClick={confirmWipe}
        disabled={busy !== null}
        style={{
          padding: "6px 12px",
          borderRadius: 4,
          border: "1px solid #b91c1c",
          background: "white",
          color: "#b91c1c",
          cursor: busy ? "wait" : "pointer",
          fontSize: 13,
        }}
      >
        {busy === "wipe" ? "Wiping…" : "Wipe All"}
      </button>
      {result ? (
        <span
          style={{
            fontSize: 12,
            color: result.ok ? "#15803d" : "#b91c1c",
            marginLeft: "auto",
          }}
        >
          {result.ok ? "Done — reloading…" : result.error ?? "Failed"}
        </span>
      ) : null}
    </div>
  );
}
