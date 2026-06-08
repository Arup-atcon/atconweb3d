"use client";

import * as React from "react";
import { useState } from "react";
import { CHANNELS, CHANNEL_COLOR, type Channel, type ChannelDay } from "./channels";

type Props = {
  days: ChannelDay[];
  total: number;
};

// Tinted neutrals (toward the brand navy hue) so nothing reads as flat grey.
const INK = "oklch(0.32 0.03 258)";
const MUTED = "oklch(0.52 0.025 258)";
const FAINT = "oklch(0.62 0.02 258)";
const GRID = "oklch(0.32 0.03 258 / 0.07)";
const BASELINE = "oklch(0.32 0.03 258 / 0.14)";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const OKLCH_RE = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/;

// Round to 2dp to keep generated SVG path strings compact (svg-precision).
const r2 = (x: number) => Math.round(x * 100) / 100;

// Brighten an oklch(L C H) string for the top stop of a bar gradient: a touch
// more light, a touch less chroma, giving each segment a soft vertical sheen.
function lighten(oklch: string, dL = 0.07, cScale = 0.82): string {
  const m = oklch.match(OKLCH_RE);
  if (!m) return oklch;
  const L = Math.min(0.95, parseFloat(m[1]) + dL);
  const C = (parseFloat(m[2]) * cScale).toFixed(3);
  return `oklch(${L.toFixed(3)} ${C} ${m[3]})`;
}

// "2026-05-23" -> "May 23" (no Date parsing; the string is already normalized).
function shortDate(iso: string): string {
  const [, mm, dd] = iso.split("-");
  const mi = parseInt(mm, 10) - 1;
  return `${MONTHS[mi] ?? mm} ${parseInt(dd, 10)}`;
}

const SCOPED_CSS = `
.ch-bars { animation: ch-rise 620ms cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes ch-rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
.ch-seg { transition: opacity 180ms cubic-bezier(0.16, 1, 0.3, 1); }
.ch-col { transition: opacity 180ms ease-out; }
.ch-chip { transition: background 180ms ease-out, transform 180ms cubic-bezier(0.16, 1, 0.3, 1); }
.ch-chip:hover { background: oklch(0.58 0.02 258 / 0.06); }
@media (prefers-reduced-motion: reduce) {
  .ch-bars { animation: none; }
  .ch-seg, .ch-col, .ch-chip { transition: none; }
}
`;

export default function ChannelsChart({ days, total }: Props) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [hoverChannel, setHoverChannel] = useState<Channel | null>(null);

  // Per-channel totals + grand total for the legend (and share %).
  const channelTotals: Record<Channel, number> = { Direct: 0, Search: 0, Social: 0, Other: 0 };
  let grandTotal = 0;
  days.forEach((d) => CHANNELS.forEach((c) => { channelTotals[c] += d.counts[c]; grandTotal += d.counts[c]; }));

  if (days.length === 0 || total === 0 || grandTotal === 0) {
    return (
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          height: 200, color: FAINT, fontSize: 13, fontWeight: 500,
          border: "1px dashed oklch(0.32 0.03 258 / 0.12)", borderRadius: 14,
        }}
      >
        No channel traffic yet for this range.
      </div>
    );
  }

  // Internal plot coordinate system (text lives in HTML, so the SVG is bars + grid only).
  // Tall plot so bars carry real vertical presence inside the panel.
  const W = 1000;
  const Hgt = 380;
  const insetX = 6;

  let maxTotal = 0;
  days.forEach((d) => {
    let s = 0;
    CHANNELS.forEach((c) => { s += d.counts[c]; });
    if (s > maxTotal) maxTotal = s;
  });
  if (maxTotal === 0) maxTotal = 10;

  // Round the axis ceiling to a clean number with ~15% headroom.
  const magnitude = Math.pow(10, Math.floor(Math.log10(maxTotal)));
  const step = magnitude / 2;
  const yMax = Math.max(step, Math.ceil((maxTotal * 1.15) / step) * step);
  const yTicks = [yMax, yMax / 2, 0];

  const n = days.length;
  const gap = n > 60 ? 1.5 : n > 30 ? 4 : 9;
  const plotW = W - insetX * 2;
  const barWidth = Math.max(2, (plotW - (n - 1) * gap) / n);
  const radius = Math.min(8, Math.max(2, barWidth * 0.36));

  const xCenter = (i: number) => insetX + i * (barWidth + gap) + barWidth / 2;
  const yOf = (v: number) => Hgt - (v / yMax) * Hgt;

  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < n; i++) {
      const diff = Math.abs(svgX - xCenter(i));
      if (diff < bestDiff) { bestDiff = diff; best = i; }
    }
    setHoverIdx(best);
  };

  const midIdx = Math.floor(n / 2);
  const flip = hoverIdx !== null && xCenter(hoverIdx) > W * 0.62;

  return (
    <div style={{ width: "100%" }}>
      <style>{SCOPED_CSS}</style>

      {/* Plot row: fixed y-axis gutter (crisp HTML text) + responsive SVG plot. */}
      <div style={{ display: "flex", gap: 10 }}>
        <div
          style={{
            display: "flex", flexDirection: "column", justifyContent: "space-between",
            alignItems: "flex-end", width: 30, textAlign: "right",
            fontSize: 11, fontWeight: 600, color: FAINT,
            fontVariantNumeric: "tabular-nums", letterSpacing: "0.01em",
            paddingTop: 1, paddingBottom: 1,
          }}
        >
          {yTicks.map((tick, i) => (
            <span key={i}>{Math.round(tick)}</span>
          ))}
        </div>

        <div style={{ flex: 1, position: "relative", aspectRatio: `${W} / ${Hgt}`, minWidth: 0 }}>
          <svg
            viewBox={`0 0 ${W} ${Hgt}`}
            preserveAspectRatio="none"
            style={{ width: "100%", height: "100%", overflow: "visible", cursor: "crosshair", display: "block" }}
            onMouseMove={handleMove}
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              {CHANNELS.map((c) => (
                <linearGradient key={c} id={`cgrad-${c}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={lighten(CHANNEL_COLOR[c])} />
                  <stop offset="100%" stopColor={CHANNEL_COLOR[c]} />
                </linearGradient>
              ))}
            </defs>

            {/* Gridlines: top + mid dashed and faint, baseline solid + a touch stronger. */}
            {yTicks.map((tick, i) => {
              const y = yOf(tick);
              const isBase = tick === 0;
              return (
                <line
                  key={i}
                  x1={0} y1={y} x2={W} y2={y}
                  stroke={isBase ? BASELINE : GRID}
                  strokeWidth={isBase ? 1.25 : 1}
                  strokeDasharray={isBase ? "" : "2 7"}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}

            {/* Hovered column wash. */}
            {hoverIdx !== null && (
              <rect
                className="ch-col"
                x={xCenter(hoverIdx) - barWidth / 2 - gap / 2}
                y={0}
                width={barWidth + gap}
                height={Hgt}
                fill="oklch(0.58 0.04 258 / 0.05)"
                rx={6}
              />
            )}

            {/* Stacked bars (the whole group rises in once on mount). */}
            <g className="ch-bars">
              {days.map((d, i) => {
                let cursorY = Hgt;
                const xLeft = xCenter(i) - barWidth / 2;
                const nonZero = CHANNELS.filter((c) => d.counts[c] > 0);
                const topChannel = nonZero[nonZero.length - 1];
                const barDim = hoverIdx !== null && hoverIdx !== i;

                return (
                  <g key={i}>
                    {CHANNELS.map((c) => {
                      const v = d.counts[c];
                      if (v === 0) return null;
                      const h = (v / yMax) * Hgt;
                      const rectY = cursorY - h;
                      cursorY -= h;
                      const isTop = c === topChannel;
                      const r = isTop ? Math.min(radius, h) : 0;

                      const channelDim = hoverChannel !== null && hoverChannel !== c;
                      const opacity = channelDim ? 0.16 : barDim ? 0.34 : 1;

                      const xL = r2(xLeft);
                      const xR = r2(xLeft + barWidth);
                      const yT = r2(rectY);
                      const yB = r2(rectY + h);

                      return (
                        <path
                          key={c}
                          className="ch-seg"
                          d={`M ${xL} ${yB} L ${xL} ${r2(rectY + r)} Q ${xL} ${yT} ${r2(xLeft + r)} ${yT} L ${r2(xLeft + barWidth - r)} ${yT} Q ${xR} ${yT} ${xR} ${r2(rectY + r)} L ${xR} ${yB} Z`}
                          fill={`url(#cgrad-${c})`}
                          opacity={opacity}
                        />
                      );
                    })}
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Floating breakdown — a transient overlay, the one purposeful use of glass. */}
          {hoverIdx !== null && (
            <div
              style={{
                position: "absolute",
                left: `${(xCenter(hoverIdx) / W) * 100}%`,
                top: 6,
                transform: `translateX(${flip ? "calc(-100% - 14px)" : "14px"})`,
                background: "oklch(0.99 0.003 258 / 0.82)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                padding: "12px 14px",
                borderRadius: 14,
                boxShadow: "0 14px 40px -12px oklch(0.32 0.05 258 / 0.28), 0 2px 6px oklch(0.32 0.05 258 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.7)",
                border: "1px solid oklch(1 0 0 / 0.65)",
                pointerEvents: "none",
                zIndex: 10,
                minWidth: 158,
                color: INK,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: FAINT, marginBottom: 9, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                {shortDate(days[hoverIdx].date)}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {[...CHANNELS].reverse().map((c) => {
                  if (days[hoverIdx].counts[c] === 0) return null;
                  return (
                    <div key={c} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 18, fontSize: 12.5 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 8, color: MUTED, fontWeight: 500 }}>
                        <span style={{ width: 9, height: 9, borderRadius: 3, background: `linear-gradient(${lighten(CHANNEL_COLOR[c])}, ${CHANNEL_COLOR[c]})` }} />
                        {c}
                      </span>
                      <span style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{days[hoverIdx].counts[c]}</span>
                    </div>
                  );
                })}
                <div style={{ marginTop: 4, paddingTop: 8, borderTop: "1px solid oklch(0.32 0.03 258 / 0.1)", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, fontWeight: 700 }}>
                  <span>Total</span>
                  <span style={{ fontVariantNumeric: "tabular-nums" }}>
                    {CHANNELS.reduce((s, c) => s + days[hoverIdx].counts[c], 0)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* X-axis labels: spacer matches the y gutter, then first / mid / last. */}
      <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
        <div style={{ width: 30 }} />
        <div style={{ flex: 1, display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 500, color: FAINT, fontVariantNumeric: "tabular-nums" }}>
          <span>{shortDate(days[0].date)}</span>
          {n > 2 && <span>{shortDate(days[midIdx].date)}</span>}
          {n > 1 && <span>{shortDate(days[n - 1].date)}</span>}
        </div>
      </div>

      {/* Legend: hover a chip to isolate that series across every bar. */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, justifyContent: "center", marginTop: 18 }}>
        {CHANNELS.map((c) => {
          const share = grandTotal > 0 ? Math.round((channelTotals[c] / grandTotal) * 100) : 0;
          return (
            <div
              key={c}
              className="ch-chip"
              onMouseEnter={() => setHoverChannel(c)}
              onMouseLeave={() => setHoverChannel(null)}
              style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "6px 10px", borderRadius: 11, cursor: "default",
                opacity: hoverChannel && hoverChannel !== c ? 0.45 : 1,
              }}
            >
              <span
                style={{
                  width: 10, height: 10, borderRadius: 4, flexShrink: 0,
                  background: `linear-gradient(${lighten(CHANNEL_COLOR[c])}, ${CHANNEL_COLOR[c]})`,
                  boxShadow: `0 2px 7px color-mix(in oklch, ${CHANNEL_COLOR[c]} 45%, transparent)`,
                }}
              />
              <span style={{ fontSize: 12.5, fontWeight: 500, color: MUTED }}>{c}</span>
              <span style={{ fontSize: 14.5, fontWeight: 700, color: INK, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>
                {channelTotals[c]}
              </span>
              <span style={{ fontSize: 11, fontWeight: 600, color: FAINT, fontVariantNumeric: "tabular-nums" }}>{share}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
