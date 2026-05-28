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
    <div className="atcon-seed">
      <span className="atcon-seed__label">Seed tools</span>
      <button
        type="button"
        onClick={confirmReseed}
        disabled={busy !== null}
        className="atcon-seed__btn atcon-seed__btn--primary"
      >
        {busy === "reseed" ? "Reseeding…" : "Reset & reseed"}
      </button>
      <button
        type="button"
        onClick={confirmWipe}
        disabled={busy !== null}
        className="atcon-seed__btn atcon-seed__btn--danger"
      >
        {busy === "wipe" ? "Wiping…" : "Wipe all"}
      </button>
      {result ? (
        <span className={`atcon-seed__status${result.ok ? " is-ok" : " is-err"}`}>
          {result.ok ? "Done — reloading…" : result.error ?? "Failed"}
        </span>
      ) : null}
    </div>
  );
}
