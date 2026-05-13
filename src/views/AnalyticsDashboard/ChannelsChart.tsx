"use client";

import * as React from "react";
import { CHANNELS, CHANNEL_COLOR, type Channel, type ChannelDay } from "./channels";

const W = 720;
const H = 280;
const PAD = { top: 16, right: 18, bottom: 30, left: 40 };
const INNER_W = W - PAD.left - PAD.right;
const INNER_H = H - PAD.top - PAD.bottom;

type Props = {
  days: ChannelDay[];
  total: number;
};

export default function ChannelsChart({ days, total }: Props) {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null);

  const max = Math.max(
    1,
    ...days.flatMap((d) => CHANNELS.map((c) => d.counts[c])),
  );
  const yTicks = niceTicks(max, 4);
  const yMax = yTicks[yTicks.length - 1]!;

  const xs = React.useMemo(
    () =>
      days.map(
        (_, i) => PAD.left + (i / Math.max(1, days.length - 1)) * INNER_W,
      ),
    [days],
  );

  const totalsByChannel: Record<Channel, number> = {
    Direct: 0, Search: 0, Social: 0, Other: 0,
  };
  for (const d of days) for (const c of CHANNELS) totalsByChannel[c] += d.counts[c];

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = W / rect.width;
    const localX = (e.clientX - rect.left) * scaleX;
    if (localX < PAD.left - 8 || localX > W - PAD.right + 8) {
      setHoverIdx(null);
      return;
    }
    // Snap to nearest x
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < xs.length; i++) {
      const d = Math.abs(xs[i]! - localX);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    setHoverIdx(best);
  };

  if (days.length === 0 || total === 0) {
    return (
      <div style={{ color: "oklch(0.72 0.015 255)", fontSize: 13, padding: "20px 0" }}>
        No data yet.
      </div>
    );
  }

  const labelIndices = pickIndices(days.length, 7);
  const hover = hoverIdx !== null ? days[hoverIdx]! : null;
  const hoverX = hoverIdx !== null ? xs[hoverIdx]! : 0;
  const hoverTotal = hover
    ? CHANNELS.reduce((s, c) => s + hover.counts[c], 0)
    : 0;
  const prevHoverTotal =
    hoverIdx !== null && hoverIdx > 0
      ? CHANNELS.reduce((s, c) => s + days[hoverIdx - 1]!.counts[c], 0)
      : 0;
  const deltaPct =
    hover && prevHoverTotal > 0
      ? Math.round(((hoverTotal - prevHoverTotal) / prevHoverTotal) * 100)
      : null;

  return (
    <div style={{ position: "relative" }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height="100%"
        role="img"
        aria-label="Sessions by channel"
        style={{ display: "block", overflow: "visible", cursor: "crosshair" }}
        onPointerMove={onMove}
        onPointerLeave={() => setHoverIdx(null)}
      >
        <defs>
          {CHANNELS.map((c) => (
            <linearGradient
              key={c}
              id={`atcon-ch-${c.toLowerCase()}`}
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop offset="0%" stopColor={CHANNEL_COLOR[c]} stopOpacity="0.22" />
              <stop offset="100%" stopColor={CHANNEL_COLOR[c]} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {yTicks.map((tick, i) => {
          const y = PAD.top + INNER_H - (tick / yMax) * INNER_H;
          return (
            <g key={i}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={y}
                y2={y}
                stroke="oklch(0.93 0.01 255)"
                strokeWidth={1}
                strokeDasharray={i === 0 ? undefined : "2 4"}
              />
              <text
                x={PAD.left - 8}
                y={y + 4}
                fontSize={10}
                fill="oklch(0.72 0.015 255)"
                textAnchor="end"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {tick}
              </text>
            </g>
          );
        })}

        {CHANNELS.map((channel) => {
          const ys = days.map(
            (d) => PAD.top + INNER_H - (d.counts[channel] / yMax) * INNER_H,
          );
          const line = buildSmoothPath(xs, ys);
          const area = `${line} L ${xs[xs.length - 1]} ${PAD.top + INNER_H} L ${xs[0]} ${PAD.top + INNER_H} Z`;
          const color = CHANNEL_COLOR[channel];
          return (
            <g key={channel}>
              <path d={area} fill={`url(#atcon-ch-${channel.toLowerCase()})`} />
              <path
                d={line}
                fill="none"
                stroke={color}
                strokeWidth={1.75}
                strokeLinejoin="round"
                strokeLinecap="round"
                pathLength={1}
                className="atcon-line-fast"
              />
            </g>
          );
        })}

        {/* Scrubber */}
        {hoverIdx !== null ? (
          <g pointerEvents="none">
            <line
              x1={hoverX}
              x2={hoverX}
              y1={PAD.top - 2}
              y2={PAD.top + INNER_H}
              stroke="oklch(0.22 0.03 255)"
              strokeOpacity="0.18"
              strokeWidth={1}
            />
            {CHANNELS.map((c) => {
              const y =
                PAD.top + INNER_H - (hover!.counts[c] / yMax) * INNER_H;
              return (
                <circle
                  key={c}
                  cx={hoverX}
                  cy={y}
                  r={4}
                  fill="oklch(1 0 0)"
                  stroke={CHANNEL_COLOR[c]}
                  strokeWidth={1.5}
                />
              );
            })}
          </g>
        ) : null}

        {labelIndices.map((i) => (
          <text
            key={i}
            x={xs[i]}
            y={H - 10}
            fontSize={10}
            fill="oklch(0.72 0.015 255)"
            textAnchor="middle"
          >
            {shortLabel(days[i]!.date, days.length)}
          </text>
        ))}
      </svg>

      {/* Tooltip card */}
      {hover ? (
        <ScrubberTooltip
          day={hover}
          total={hoverTotal}
          deltaPct={deltaPct}
          x={hoverX}
        />
      ) : null}

      <ul
        style={{
          listStyle: "none",
          padding: 0,
          margin: "10px 0 0",
          display: "flex",
          flexWrap: "wrap",
          gap: 18,
          justifyContent: "center",
          fontSize: 12,
        }}
      >
        {CHANNELS.map((c) => (
          <li
            key={c}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "oklch(0.55 0.02 255)",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: CHANNEL_COLOR[c],
                display: "inline-block",
              }}
            />
            <span>{c}</span>
            <span
              style={{
                color: "oklch(0.22 0.03 255)",
                fontWeight: 500,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {totalsByChannel[c].toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScrubberTooltip({
  day,
  total,
  deltaPct,
  x,
}: {
  day: ChannelDay;
  total: number;
  deltaPct: number | null;
  x: number;
}) {
  // Convert svg-space x to % of container so the tooltip floats with the line.
  const leftPct = (x / W) * 100;
  return (
    <div
      style={{
        position: "absolute",
        left: `${leftPct}%`,
        top: 4,
        transform:
          leftPct > 70 ? "translateX(-100%) translateX(-12px)" : "translateX(12px)",
        background: "oklch(0.22 0.03 255)",
        color: "oklch(1 0 0)",
        padding: "10px 12px",
        borderRadius: 10,
        boxShadow: "0 8px 24px rgba(0, 17, 42, 0.18)",
        fontSize: 12,
        minWidth: 168,
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 8,
          paddingBottom: 8,
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <span style={{ opacity: 0.7, fontSize: 11 }}>
          {formatFullDate(day.date)}
        </span>
        {deltaPct !== null ? (
          <span
            style={{
              padding: "2px 6px",
              borderRadius: 5,
              fontSize: 10,
              fontWeight: 600,
              background:
                deltaPct >= 0
                  ? "oklch(0.65 0.16 155 / 0.18)"
                  : "oklch(0.62 0.2 25 / 0.18)",
              color:
                deltaPct >= 0
                  ? "oklch(0.78 0.18 155)"
                  : "oklch(0.78 0.18 25)",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {deltaPct >= 0 ? "+" : ""}
            {deltaPct}%
          </span>
        ) : null}
      </div>
      <div
        style={{
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: "-0.01em",
          fontVariantNumeric: "tabular-nums",
          marginBottom: 8,
        }}
      >
        {total.toLocaleString()}
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4 }}>
        {CHANNELS.map((c) => (
          <li
            key={c}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11,
              opacity: day.counts[c] > 0 ? 1 : 0.4,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: CHANNEL_COLOR[c],
                flexShrink: 0,
              }}
            />
            <span style={{ flex: 1, opacity: 0.7 }}>{c}</span>
            <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>
              {day.counts[c]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function formatFullDate(iso: string): string {
  const d = new Date(iso + "T00:00:00Z");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function buildSmoothPath(xs: number[], ys: number[]): string {
  if (xs.length === 0) return "";
  if (xs.length === 1) return `M ${xs[0]} ${ys[0]}`;
  let d = `M ${xs[0]} ${ys[0]}`;
  for (let i = 1; i < xs.length; i++) {
    const xPrev = xs[i - 1]!;
    const yPrev = ys[i - 1]!;
    const xCurr = xs[i]!;
    const yCurr = ys[i]!;
    const xMid = (xPrev + xCurr) / 2;
    d += ` Q ${xPrev} ${yPrev}, ${xMid} ${(yPrev + yCurr) / 2}`;
    d += ` Q ${xCurr} ${yCurr}, ${xCurr} ${yCurr}`;
  }
  return d;
}

function niceTicks(max: number, count: number): number[] {
  if (max <= 0) return [0, 1];
  const rough = max / count;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const candidates = [1, 2, 5, 10].map((n) => n * mag);
  const step = candidates.find((c) => c >= rough) ?? candidates[candidates.length - 1]!;
  const top = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = 0; v <= top + 0.001; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}

function pickIndices(n: number, target: number): number[] {
  if (n <= target) return Array.from({ length: n }, (_, i) => i);
  const out = new Set<number>();
  for (let i = 0; i < target; i++) {
    out.add(Math.round((i / (target - 1)) * (n - 1)));
  }
  return Array.from(out).sort((a, b) => a - b);
}

function shortLabel(iso: string, totalDays: number): string {
  const d = new Date(iso + "T00:00:00Z");
  if (totalDays <= 7) {
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()]!;
  }
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    d.getUTCMonth()
  ];
  return `${month} ${d.getUTCDate()}`;
}
