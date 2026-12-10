"use client";

import { useEffect, useState } from "react";

import t from "./ti.module.css";

/** Running camera timecode for HUD overlays (decorative). */
export function Timecode({ label = "Live" }: { label?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setN((v) => v + 1), 1000 / 24);
    return () => window.clearInterval(id);
  }, []);
  const f = n % 24;
  const s = Math.floor(n / 24);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span aria-hidden style={{ display: "inline-flex", gap: 8, alignItems: "center", fontVariantNumeric: "tabular-nums" }}>
      <i className={t.dot} />
      {label} · {pad(Math.floor(s / 60))}:{pad(s % 60)}:{pad(f)}
    </span>
  );
}
