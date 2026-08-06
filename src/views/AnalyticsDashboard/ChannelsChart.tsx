"use client";

import * as React from "react";
import {
  CHANNELS,
  CHANNEL_COLOR,
  type Channel,
  type ChannelDay,
} from "./channels";

/* Fixed locale so SSR + client format identically. */
const nf = new Intl.NumberFormat("en-US");

const W = 720;
const H = 300;
const PAD = { top: 16, right: 14, bottom: 30, left: 42 };
const INNER_W = W - PAD.left - PAD.right;
const INNER_H = H - PAD.top - PAD.bottom;

type Props = {
  days: ChannelDay[];
  total: number;
};

export default function ChannelsChart({ days: daysIn, total }: Props) {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null);

  // Low-traffic ranges: crop long zero tails so a single spike isn’t edged right
  const days = React.useMemo(() => windowActiveDays(daysIn), [daysIn]);

  const dayTotals = React.useMemo(
    () => days.map((d) => CHANNELS.reduce((s, c) => s + d.counts[c], 0)),
    [days],
  );
  const max = Math.max(1, ...dayTotals);
  const yTicks = niceTicks(max, 4);
  const yMax = yTicks[yTicks.length - 1]!;

  const n = days.length;
  // Equal day slots, but keep bars slim — never let 7-day windows fill with
  // ~80px “posts”. Cap width so sparse traffic still looks like a chart.
  const slot = n > 0 ? INNER_W / n : INNER_W;
  const barW = slimBarWidth(n, slot);
  const hitPad = Math.max(barW + 4, Math.min(slot, 18));

  const barCenters = React.useMemo(
    () => days.map((_, i) => PAD.left + i * slot + slot / 2),
    [days, slot],
  );

  const totalsByChannel: Record<Channel, number> = {
    Direct: 0,
    Search: 0,
    Social: 0,
    Other: 0,
  };
  for (const d of days)
    for (const c of CHANNELS) totalsByChannel[c] += d.counts[c];

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = W / rect.width;
    const localX = (e.clientX - rect.left) * scaleX;
    if (localX < PAD.left - 4 || localX > W - PAD.right + 4) {
      setHoverIdx(null);
      return;
    }
    const i = Math.min(
      n - 1,
      Math.max(0, Math.floor((localX - PAD.left) / slot)),
    );
    setHoverIdx(i);
  };

  if (daysIn.length === 0 || total === 0) {
    return (
      <div
        style={{
          color: "#8A92A0",
          fontSize: 13,
          padding: "36px 14px",
          textAlign: "center",
          borderRadius: 14,
          background:
            "linear-gradient(180deg, rgba(0,101,237,0.04) 0%, rgba(200,232,106,0.06) 100%)",
          border: "1px dashed rgba(1,16,37,0.1)",
        }}
      >
        <div style={{ fontWeight: 550, color: "#001025", marginBottom: 4 }}>
          Waiting for traffic
        </div>
        Sessions will chart once visitors hit the published site.
      </div>
    );
  }

  const labelIndices = pickIndices(n, Math.min(7, n));
  const hover = hoverIdx !== null ? days[hoverIdx]! : null;
  const hoverX = hoverIdx !== null ? barCenters[hoverIdx]! : 0;
  const hoverTotal = hoverIdx !== null ? dayTotals[hoverIdx]! : 0;
  const prevHoverTotal =
    hoverIdx !== null && hoverIdx > 0 ? dayTotals[hoverIdx - 1]! : 0;
  const deltaPct =
    hover && prevHoverTotal > 0
      ? Math.round(((hoverTotal - prevHoverTotal) / prevHoverTotal) * 100)
      : null;

  // Stack order: base → top (Direct at bottom = brand anchor)
  const stackOrder: Channel[] = ["Direct", "Search", "Social", "Other"];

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
          <linearGradient id="atcon-ch-well" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#0065ED" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#C8E86A" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        <rect
          x={PAD.left}
          y={PAD.top}
          width={INNER_W}
          height={INNER_H}
          rx={10}
          fill="url(#atcon-ch-well)"
        />

        {yTicks.map((tick, i) => {
          const y = PAD.top + INNER_H - (tick / yMax) * INNER_H;
          return (
            <g key={i}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={y}
                y2={y}
                stroke="rgba(1,16,37,0.07)"
                strokeWidth={1}
                strokeDasharray={i === 0 ? undefined : "3 5"}
              />
              <text
                x={PAD.left - 8}
                y={y + 4}
                fontSize={10}
                fill="#8A92A0"
                textAnchor="end"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {tick}
              </text>
            </g>
          );
        })}

        {days.map((day, i) => {
          const x = PAD.left + i * slot + (slot - barW) / 2;
          let yCursor = PAD.top + INNER_H;
          const isHover = hoverIdx === i;
          const dayTotal = dayTotals[i] ?? 0;
          // Build bottom→top; last drawn (top segment) gets a slight rounded top
          const segs: { channel: Channel; h: number }[] = [];
          for (const channel of stackOrder) {
            const v = day.counts[channel];
            if (v <= 0) continue;
            segs.push({ channel, h: (v / yMax) * INNER_H });
          }
          const segments: React.ReactNode[] = [];
          segs.forEach((seg, si) => {
            const h = Math.max(seg.h, dayTotal === 1 ? 3 : 1.25);
            yCursor -= h;
            const isTop = si === segs.length - 1;
            const r = isTop ? Math.min(barW / 2, 3.5) : 0;
            segments.push(
              <rect
                key={seg.channel}
                x={x}
                y={yCursor}
                width={barW}
                height={h}
                fill={CHANNEL_COLOR[seg.channel]}
                opacity={
                  isHover
                    ? 1
                    : hoverIdx === null
                      ? dayTotal > 0
                        ? 0.95
                        : 0.35
                      : 0.38
                }
                rx={r}
                ry={r}
              />,
            );
          });
          // zero days: faint baseline tick (shows range without thick empty posts)
          if (segs.length === 0) {
            segments.push(
              <rect
                key="empty"
                x={x + barW * 0.15}
                y={PAD.top + INNER_H - 2}
                width={barW * 0.7}
                height={2}
                rx={1}
                fill="rgba(1,16,37,0.08)"
              />,
            );
          }
          return (
            <g key={day.date}>
              {segments}
              {/* Invisible hit pad wider than slim bar for easier hover */}
              <rect
                x={PAD.left + i * slot + (slot - hitPad) / 2}
                y={PAD.top}
                width={hitPad}
                height={INNER_H}
                fill="transparent"
              />
            </g>
          );
        })}

        {hoverIdx !== null ? (
          <line
            x1={hoverX}
            x2={hoverX}
            y1={PAD.top - 2}
            y2={PAD.top + INNER_H}
            stroke="#001025"
            strokeOpacity="0.12"
            strokeWidth={1}
            strokeDasharray="3 3"
            pointerEvents="none"
          />
        ) : null}

        {labelIndices.map((i) => (
          <text
            key={i}
            x={barCenters[i]}
            y={H - 10}
            fontSize={10}
            fill="#8A92A0"
            textAnchor="middle"
          >
            {shortLabel(days[i]!.date, days.length)}
          </text>
        ))}
      </svg>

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
          margin: "14px 0 0",
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          justifyContent: "center",
          fontSize: 12,
        }}
      >
        {CHANNELS.map((c) => {
          const count = totalsByChannel[c];
          const share = total > 0 ? Math.round((count / total) * 100) : 0;
          return (
            <li
              key={c}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                color: "#5B6472",
                padding: "5px 10px 5px 8px",
                borderRadius: 8,
                background: "rgba(1,16,37,0.03)",
                border: "1px solid rgba(1,16,37,0.06)",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 2,
                  background: CHANNEL_COLOR[c],
                  display: "inline-block",
                }}
              />
              <span>{c}</span>
              <span
                style={{
                  color: "#001025",
                  fontWeight: 600,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {nf.format(count)}
              </span>
              {total > 0 ? (
                <span
                  style={{
                    color: "#8A92A0",
                    fontVariantNumeric: "tabular-nums",
                    fontSize: 11,
                  }}
                >
                  {share}%
                </span>
              ) : null}
            </li>
          );
        })}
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
  const leftPct = (x / W) * 100;
  return (
    <div
      style={{
        position: "absolute",
        left: `${leftPct}%`,
        top: 4,
        transform:
          leftPct > 70
            ? "translateX(-100%) translateX(-12px)"
            : "translateX(12px)",
        background: "#001025",
        color: "#fff",
        padding: "10px 12px",
        borderRadius: 12,
        boxShadow: "0 12px 32px rgba(0, 17, 42, 0.28)",
        fontSize: 12,
        minWidth: 168,
        pointerEvents: "none",
        zIndex: 5,
        border: "1px solid rgba(255,255,255,0.08)",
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
                deltaPct >= 0 ? "oklch(0.78 0.18 155)" : "oklch(0.78 0.18 25)",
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
        {nf.format(total)}
      </div>
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          margin: 0,
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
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
                borderRadius: 2,
                background: CHANNEL_COLOR[c],
                flexShrink: 0,
              }}
            />
            <span style={{ flex: 1, opacity: 0.7 }}>{c}</span>
            <span
              style={{ fontVariantNumeric: "tabular-nums", fontWeight: 500 }}
            >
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

function dayTotal(d: ChannelDay): number {
  return CHANNELS.reduce((s, c) => s + d.counts[c], 0);
}

/** Slim bars: max ~10px even when few days inflate the slot width. */
function slimBarWidth(dayCount: number, slot: number): number {
  if (dayCount <= 0 || slot <= 0) return 8;
  // More days → slightly thinner; never thicker than these caps
  let maxW = 10;
  if (dayCount >= 60) maxW = 6;
  else if (dayCount >= 30) maxW = 7;
  else if (dayCount >= 14) maxW = 8;
  else if (dayCount >= 8) maxW = 9;
  // Prefer ~45% of slot for dense charts, hard-cap for sparse
  const fromSlot = slot * (dayCount <= 10 ? 0.28 : 0.42);
  return Math.max(3.5, Math.min(maxW, fromSlot));
}

/** Keep a padded window around first/last traffic so long zero ranges don’t dominate. */
function windowActiveDays(days: ChannelDay[]): ChannelDay[] {
  if (days.length <= 8) return days;
  let first = -1;
  let last = -1;
  for (let i = 0; i < days.length; i++) {
    if (dayTotal(days[i]!) > 0) {
      if (first < 0) first = i;
      last = i;
    }
  }
  if (first < 0) return days.slice(-7);
  const pad = Math.max(1, Math.min(3, Math.floor(days.length * 0.05)));
  const start = Math.max(0, first - pad);
  const end = Math.min(days.length, last + pad + 1);
  let window = days.slice(start, end);
  if (window.length < 5) {
    const s = Math.max(0, end - 7);
    window = days.slice(s, end);
  }
  return window;
}

function niceTicks(max: number, count: number): number[] {
  if (max <= 0) return [0, 1];
  const rough = max / count;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const candidates = [1, 2, 5, 10].map((n) => n * mag);
  const step =
    candidates.find((c) => c >= rough) ?? candidates[candidates.length - 1]!;
  const top = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = 0; v <= top + 0.001; v += step)
    out.push(Math.round(v * 100) / 100);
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
  const month = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ][d.getUTCMonth()];
  return `${month} ${d.getUTCDate()}`;
}
