import type { AdminViewServerProps } from "payload";
import { DefaultTemplate } from "@payloadcms/next/templates";
import { redirect } from "next/navigation";

import ChannelsChart from "./ChannelsChart";
import { categorizeReferrer, type Channel } from "./channels";
import DashboardStepNav from "./DashboardStepNav";
// Client component — Next code-splits it automatically; topology data ships
// in the dashboard's client chunk only.
import WorldMap from "./WorldMap";

type Event = {
  id: number;
  path: string;
  referrer: string | null;
  visitorHash: string | null;
  browser: string | null;
  os: string | null;
  device: string | null;
  country: string | null;
  createdAt: string;
};

const RANGES = {
  "24h": { label: "24h", longLabel: "Last 24 hours", days: 1 },
  "7d": { label: "7d", longLabel: "Last 7 days", days: 7 },
  "30d": { label: "30d", longLabel: "Last 30 days", days: 30 },
  "90d": { label: "90d", longLabel: "Last 90 days", days: 90 },
} as const;
type RangeKey = keyof typeof RANGES;

const t = {
  bg: "oklch(0.985 0.004 255)",
  surface: "oklch(1 0 0)",
  divider: "oklch(0.93 0.01 255)",
  textPrimary: "oklch(0.22 0.03 255)",
  textSecondary: "oklch(0.55 0.02 255)",
  textTertiary: "oklch(0.72 0.015 255)",
  accent: "oklch(0.55 0.18 255)",
  accentSoft: "oklch(0.97 0.03 255)",
  positive: "oklch(0.65 0.16 155)",
  negative: "oklch(0.62 0.2 25)",
};

const CSS = `
@keyframes atcon-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes atcon-pop { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
@keyframes atcon-line { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes atcon-bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes atcon-pulse {
  0%, 100% { box-shadow: 0 0 0 0 oklch(0.55 0.18 255 / 0.45); }
  60%, 100% { box-shadow: 0 0 0 6px oklch(0.55 0.18 255 / 0); }
}
@keyframes atcon-shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.atcon-rise { animation: atcon-rise 600ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.atcon-rise-1 { animation-delay: 0ms; }
.atcon-rise-2 { animation-delay: 70ms; }
.atcon-rise-3 { animation-delay: 140ms; }
.atcon-rise-4 { animation-delay: 210ms; }
.atcon-rise-5 { animation-delay: 280ms; }
.atcon-pop { opacity: 0; animation: atcon-pop 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.atcon-line { stroke-dasharray: 1; stroke-dashoffset: 1; animation: atcon-line 1100ms 180ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.atcon-line-fast { stroke-dasharray: 1; stroke-dashoffset: 1; animation: atcon-line 800ms 300ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.atcon-bar-fill { transform-origin: left center; transform: scaleX(0); animation: atcon-bar 700ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.atcon-pulse { animation: atcon-pulse 2200ms cubic-bezier(0.4, 0, 0.6, 1) infinite; }
.atcon-row { transition: background 180ms ease; border-radius: 6px; }
.atcon-row:hover { background: oklch(0.97 0.012 255); }
.atcon-row:hover .atcon-row-chevron { transform: translateX(2px); opacity: 1; }
.atcon-row-chevron { transition: transform 180ms ease, opacity 180ms ease; opacity: 0; }

.atcon-kpi-num { background: linear-gradient(120deg, oklch(0.22 0.03 255) 0%, oklch(0.55 0.18 255) 60%, oklch(0.22 0.03 255) 100%); background-size: 200% 100%; background-position: 100% 0; -webkit-background-clip: text; background-clip: text; color: transparent; animation: atcon-shimmer 1.4s 200ms cubic-bezier(0.22, 1, 0.36, 1) both; }

@media (prefers-reduced-motion: reduce) {
  .atcon-rise, .atcon-pop, .atcon-line, .atcon-line-fast, .atcon-bar-fill, .atcon-pulse, .atcon-kpi-num {
    animation: none !important;
  }
  .atcon-bar-fill { transform: none !important; }
  .atcon-line, .atcon-line-fast { stroke-dashoffset: 0 !important; }
  .atcon-pop, .atcon-rise { opacity: 1 !important; transform: none !important; }
  .atcon-kpi-num { background: none; -webkit-text-fill-color: oklch(0.22 0.03 255); color: oklch(0.22 0.03 255); }
}
`;

const fmt = new Intl.NumberFormat("en-US");

function pct(curr: number, prev: number): { value: number; sign: 1 | 0 | -1 } {
  if (prev === 0) return { value: curr > 0 ? 100 : 0, sign: curr > 0 ? 1 : 0 };
  const diff = ((curr - prev) / prev) * 100;
  return { value: Math.abs(Math.round(diff)), sign: diff > 0 ? 1 : diff < 0 ? -1 : 0 };
}

function groupCount(rows: Event[], key: keyof Event, limit = 6): Array<[string, number]> {
  const m = new Map<string, number>();
  for (const r of rows) {
    const v = r[key];
    if (!v || typeof v !== "string") continue;
    m.set(v, (m.get(v) ?? 0) + 1);
  }
  return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).slice(0, limit);
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname || url;
  } catch {
    return url;
  }
}

function dailyAggregate(rows: Event[], days: number) {
  const buckets = new Map<string, Event[]>();
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    buckets.set(d.toISOString().slice(0, 10), []);
  }
  for (const r of rows) {
    const d = new Date(r.createdAt);
    d.setUTCHours(0, 0, 0, 0);
    const k = d.toISOString().slice(0, 10);
    if (buckets.has(k)) buckets.get(k)!.push(r);
  }
  return buckets;
}

export default async function AnalyticsDashboardView(props: AdminViewServerProps) {
  const { initPageResult, params, searchParams } = props;
  const { req, locale, permissions, visibleEntities } = initPageResult;
  const { user, payload, i18n } = req;

  if (!user) {
    redirect("/admin/login?redirect=" + encodeURIComponent("/admin/dashboard"));
  }

  const resolvedParams = params ?? {};
  const resolvedSearch = searchParams ?? {};
  const rawRange = typeof resolvedSearch.range === "string" ? resolvedSearch.range : "30d";
  const rangeKey: RangeKey = (rawRange in RANGES ? rawRange : "30d") as RangeKey;
  const range = RANGES[rangeKey];

  const now = Date.now();
  const rangeMs = range.days * 86_400_000;
  const since = new Date(now - rangeMs);
  const prevSince = new Date(now - rangeMs * 2);

  const [curr, prev] = await Promise.all([
    payload.find({
      collection: "analytics-events",
      where: {
        createdAt: { greater_than: since.toISOString() },
        device: { not_equals: "bot" },
      },
      limit: 50_000,
      sort: "-createdAt",
      pagination: false,
    }),
    payload.find({
      collection: "analytics-events",
      where: {
        and: [
          { createdAt: { greater_than: prevSince.toISOString() } },
          { createdAt: { less_than_equal: since.toISOString() } },
          { device: { not_equals: "bot" } },
        ],
      },
      limit: 50_000,
      sort: "-createdAt",
      pagination: false,
    }),
  ]);

  const events = curr.docs as unknown as Event[];
  const eventsPrev = prev.docs as unknown as Event[];

  const pageviews = events.length;
  const pageviewsPrev = eventsPrev.length;
  const uniques = new Set(events.map((e) => e.visitorHash).filter(Boolean)).size;
  const uniquesPrev = new Set(eventsPrev.map((e) => e.visitorHash).filter(Boolean)).size;
  const viewsPerVisitor = uniques > 0 ? pageviews / uniques : 0;
  const viewsPerVisitorPrev = uniquesPrev > 0 ? pageviewsPrev / uniquesPrev : 0;
  const live24h = events.filter((e) => new Date(e.createdAt).getTime() > now - 86_400_000).length;
  const avgPerDay = pageviews / range.days;

  const buckets = dailyAggregate(events, range.days);
  const channelDays = Array.from(buckets.entries()).map(([date, evs]) => {
    const counts = { Direct: 0, Search: 0, Social: 0, Other: 0 } as Record<Channel, number>;
    for (const e of evs) counts[categorizeReferrer(e.referrer)]++;
    return { date, counts };
  });

  // Per-KPI daily series for the sparklines inside each metric card.
  const dailyDays = Array.from(buckets.entries());
  const sparkPageviews = dailyDays.map(([, evs]) => evs.length);
  const sparkUniques = dailyDays.map(
    ([, evs]) => new Set(evs.map((e) => e.visitorHash).filter(Boolean)).size,
  );
  const sparkVpv = dailyDays.map(([, evs]) => {
    const u = new Set(evs.map((e) => e.visitorHash).filter(Boolean)).size;
    return u > 0 ? evs.length / u : 0;
  });

  const countryMap = new Map<string, number>();
  for (const e of events) {
    if (e.country) countryMap.set(e.country, (countryMap.get(e.country) ?? 0) + 1);
  }
  const countryMapPrev = new Map<string, number>();
  for (const e of eventsPrev) {
    if (e.country) countryMapPrev.set(e.country, (countryMapPrev.get(e.country) ?? 0) + 1);
  }
  const countries = Array.from(countryMap.entries())
    .map(([iso2, count]) => ({ iso2, count, prev: countryMapPrev.get(iso2) ?? 0 }))
    .sort((a, b) => b.count - a.count);

  const topPages = groupCount(events, "path", 6);
  const topReferrers = groupCount(
    events
      .filter((e) => e.referrer)
      .map((e) => ({ ...e, referrer: hostnameOf(e.referrer || "") })) as Event[],
    "referrer",
    6,
  );
  const topDevices = groupCount(events, "device", 4);

  return (
    <DefaultTemplate
      i18n={i18n}
      locale={locale}
      params={resolvedParams}
      payload={payload}
      permissions={permissions}
      searchParams={resolvedSearch}
      user={user}
      visibleEntities={visibleEntities}
    >
      <DashboardStepNav />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <main
        style={{
          color: t.textPrimary,
          fontFamily:
            'Geist, "Geist Placeholder", Inter, system-ui, -apple-system, sans-serif',
          padding: "8px 0 40px",
        }}
      >
        <header
          className="atcon-rise atcon-rise-1"
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 24,
            flexWrap: "wrap",
            paddingBottom: 14,
            borderBottom: `1px solid ${t.divider}`,
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "5px 12px",
                borderRadius: 999,
                background: t.accentSoft,
                color: t.accent,
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: "0.02em",
              }}
            >
              <span
                className="atcon-pulse"
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: t.accent,
                  display: "inline-block",
                }}
              />
              {live24h > 0
                ? `${fmt.format(live24h)} visit${live24h === 1 ? "" : "s"} in last 24h`
                : "Atcon built-in analytics"}
            </div>
            <h1
              style={{
                fontSize: 24,
                margin: "8px 0 0",
                letterSpacing: "-0.02em",
                fontWeight: 600,
                lineHeight: 1.1,
              }}
            >
              Dashboard
            </h1>
            <p style={{ margin: "3px 0 0", color: t.textSecondary, fontSize: 12.5 }}>
              {range.longLabel} of traffic to atconglobal.com.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
            <RangePicker active={rangeKey} />
            <span
              style={{
                fontSize: 11,
                color: t.textTertiary,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              Updated{" "}
              {new Date(now).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
                timeZoneName: "short",
              })}
            </span>
          </div>
        </header>

        <section className="atcon-rise atcon-rise-2" style={{ marginTop: 16 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 0,
              background: t.surface,
              border: `1px solid ${t.divider}`,
              borderRadius: 14,
              overflow: "hidden",
            }}
          >
            <Kpi
              label="Pageviews"
              value={fmt.format(pageviews)}
              delta={pct(pageviews, pageviewsPrev)}
              spark={sparkPageviews}
            />
            <Kpi
              label="Unique visitors"
              value={fmt.format(uniques)}
              delta={pct(uniques, uniquesPrev)}
              spark={sparkUniques}
            />
            <Kpi
              label="Views per visitor"
              value={viewsPerVisitor.toFixed(2)}
              delta={pct(Math.round(viewsPerVisitor * 100), Math.round(viewsPerVisitorPrev * 100))}
              spark={sparkVpv}
              mono
            />
            <Kpi
              label="Avg per day"
              value={avgPerDay.toFixed(1)}
              hint={`Over ${range.days}d`}
              spark={sparkPageviews}
              mono
              isLast
            />
          </div>
        </section>

        <section
          className="atcon-rise atcon-rise-3"
          style={{
            marginTop: 14,
            display: "grid",
            gridTemplateColumns: "1fr 1.25fr",
            gap: 14,
          }}
        >
          <Panel title="Sessions by channel" hint="hover for breakdown">
            <ChannelsChart days={channelDays} total={pageviews} />
          </Panel>
          <Panel title="Visitor locations" hint="hover a country">
            <WorldMap countries={countries} total={pageviews} />
          </Panel>
        </section>

        <section
          className="atcon-rise atcon-rise-4"
          style={{
            marginTop: 14,
            display: "grid",
            gridTemplateColumns: "1.3fr 1fr 1fr",
            gap: 14,
          }}
        >
          <Panel title="Top pages">
            <BarList
              rows={topPages}
              compact
              hrefFor={(p) =>
                `/admin/collections/analytics-events?where[path][equals]=${encodeURIComponent(p)}`
              }
            />
          </Panel>
          <Panel title="Top referrers">
            <BarList rows={topReferrers} compact />
          </Panel>
          <Panel title="Devices">
            <DonutMini rows={topDevices} />
          </Panel>
        </section>

        <footer
          className="atcon-rise atcon-rise-5"
          style={{
            marginTop: 20,
            paddingTop: 14,
            borderTop: `1px solid ${t.divider}`,
            fontSize: 11,
            color: t.textTertiary,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <span>
            Aggregated from {fmt.format(pageviews)} event{pageviews === 1 ? "" : "s"}.
            Bots filtered. Visitors counted via daily-rotating salted hashes.
          </span>
          <a
            href="/admin/collections/analytics-events"
            style={{ color: t.accent, textDecoration: "none", fontWeight: 500 }}
          >
            Browse raw events →
          </a>
        </footer>
      </main>
    </DefaultTemplate>
  );
}

function RangePicker({ active }: { active: RangeKey }) {
  return (
    <nav
      aria-label="Time range"
      style={{
        display: "inline-flex",
        gap: 2,
        padding: 4,
        borderRadius: 10,
        background: t.surface,
        border: `1px solid ${t.divider}`,
      }}
    >
      {(Object.keys(RANGES) as RangeKey[]).map((k) => {
        const isActive = k === active;
        return (
          <a
            key={k}
            href={`/admin/dashboard?range=${k}`}
            style={{
              padding: "6px 14px",
              borderRadius: 7,
              fontSize: 13,
              fontWeight: isActive ? 500 : 400,
              textDecoration: "none",
              background: isActive ? t.textPrimary : "transparent",
              color: isActive ? t.surface : t.textSecondary,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {RANGES[k].label}
          </a>
        );
      })}
    </nav>
  );
}

function Kpi({
  label,
  value,
  delta,
  hint,
  mono,
  isLast,
  spark,
}: {
  label: string;
  value: string;
  delta?: { value: number; sign: 1 | 0 | -1 };
  hint?: string;
  mono?: boolean;
  isLast?: boolean;
  spark?: number[];
}) {
  return (
    <div
      style={{
        padding: "14px 18px",
        borderRight: isLast ? "none" : `1px solid ${t.divider}`,
        position: "relative",
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: t.textSecondary,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          fontWeight: 500,
        }}
      >
        {label}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 12,
          marginTop: 4,
        }}
      >
        <div
          style={{
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            color: t.textPrimary,
            fontVariantNumeric: "tabular-nums",
            fontFeatureSettings: mono ? '"tnum"' : undefined,
            lineHeight: 1,
          }}
        >
          {value}
        </div>
        {spark && spark.length > 1 ? (
          <SparkLine data={spark} delta={delta?.sign ?? 0} />
        ) : null}
      </div>
      <div
        style={{
          marginTop: 5,
          fontSize: 11,
          color: t.textTertiary,
          display: "flex",
          alignItems: "center",
          gap: 6,
          minHeight: 14,
        }}
      >
        {delta ? <DeltaChip delta={delta} /> : null}
        {hint ? <span>{hint}</span> : null}
      </div>
    </div>
  );
}

function SparkLine({ data, delta }: { data: number[]; delta: 1 | 0 | -1 }) {
  if (data.every((d) => d === 0)) {
    return (
      <div
        style={{
          width: 78,
          height: 26,
          borderBottom: `1px dashed ${t.divider}`,
        }}
        aria-hidden
      />
    );
  }
  const W = 78;
  const H = 26;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = Math.max(1, max - min);
  const xs = data.map((_, i) => (i / Math.max(1, data.length - 1)) * W);
  const ys = data.map((d) => H - ((d - min) / range) * (H - 2) - 1);
  const linePath = `M ${xs[0]} ${ys[0]} ${xs
    .slice(1)
    .map((x, i) => `L ${x} ${ys[i + 1]}`)
    .join(" ")}`;
  const areaPath = `${linePath} L ${xs[xs.length - 1]} ${H} L ${xs[0]} ${H} Z`;
  const color = delta === -1 ? t.negative : t.accent;
  const gradId = `spark-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      style={{ display: "block", overflow: "visible", flexShrink: 0 }}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="atcon-line-fast"
      />
      <circle
        cx={xs[xs.length - 1]}
        cy={ys[ys.length - 1]}
        r={2.4}
        fill={color}
        opacity={0}
        style={{
          animation: "atcon-pop 320ms 1100ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
        }}
      />
    </svg>
  );
}

function DeltaChip({ delta }: { delta: { value: number; sign: 1 | 0 | -1 } }) {
  if (delta.sign === 0) {
    return (
      <span style={{ color: t.textTertiary, fontVariantNumeric: "tabular-nums" }}>
        no change
      </span>
    );
  }
  const positive = delta.sign === 1;
  const color = positive ? t.positive : t.negative;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3,
        color,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <span style={{ fontSize: 10 }}>{positive ? "▲" : "▼"}</span>
      <span>{delta.value}% vs prev</span>
    </span>
  );
}

function Panel({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: t.surface,
        border: `1px solid ${t.divider}`,
        borderRadius: 14,
        padding: "14px 16px 16px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 10,
          marginBottom: 10,
        }}
      >
        <h2
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: t.textPrimary,
            margin: 0,
            letterSpacing: "-0.005em",
          }}
        >
          {title}
        </h2>
        {hint ? (
          <span style={{ fontSize: 11, color: t.textTertiary }}>{hint}</span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function BarList({
  rows,
  compact,
  hrefFor,
}: {
  rows: Array<[string, number]>;
  compact?: boolean;
  hrefFor?: (label: string) => string;
}) {
  if (rows.length === 0) {
    return (
      <p style={{ color: t.textTertiary, fontSize: 12, margin: 0 }}>
        No data yet.
      </p>
    );
  }
  const max = Math.max(...rows.map(([, c]) => c));
  return (
    <ul
      style={{
        listStyle: "none",
        padding: 0,
        margin: 0,
        display: "flex",
        flexDirection: "column",
        gap: compact ? 3 : 6,
      }}
    >
      {rows.map(([label, count], i) => {
        const inner = (
          <div
            className="atcon-row"
            style={{
              position: "relative",
              borderRadius: 6,
              overflow: "hidden",
            }}
          >
            <div
              aria-hidden
              className="atcon-bar-fill"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: `${(count / max) * 100}%`,
                background: t.accentSoft,
                borderRadius: 6,
                animationDelay: `${i * 35}ms`,
              }}
            />
            <div
              style={{
                position: "relative",
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                padding: compact ? "5px 10px" : "7px 12px",
                fontSize: compact ? 12 : 13,
                alignItems: "center",
                minWidth: 0,
              }}
            >
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  color: t.textPrimary,
                  minWidth: 0,
                }}
              >
                {label}
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  color: t.textSecondary,
                  fontVariantNumeric: "tabular-nums",
                  flexShrink: 0,
                }}
              >
                {fmt.format(count)}
                {hrefFor ? (
                  <span
                    className="atcon-row-chevron"
                    style={{ color: t.accent, fontSize: 11 }}
                    aria-hidden
                  >
                    →
                  </span>
                ) : null}
              </span>
            </div>
          </div>
        );
        return (
          <li key={label} style={{ margin: 0, padding: 0 }}>
            {hrefFor ? (
              <a
                href={hrefFor(label)}
                style={{ display: "block", textDecoration: "none", color: "inherit" }}
              >
                {inner}
              </a>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ul>
  );
}

function DonutMini({ rows }: { rows: Array<[string, number]> }) {
  const size = 104;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const total = rows.reduce((s, [, n]) => s + n, 0);
  if (total === 0) {
    return (
      <p style={{ color: t.textTertiary, fontSize: 12, margin: 0 }}>
        No data yet.
      </p>
    );
  }

  const palette = [
    "oklch(0.55 0.18 255)",
    "oklch(0.7 0.14 195)",
    "oklch(0.72 0.16 130)",
    "oklch(0.75 0.15 75)",
  ];

  let offset = 0;
  const slices = rows.map(([label, count], i) => {
    const frac = count / total;
    const slice = { label, count, frac, offset, color: palette[i % palette.length]! };
    offset += frac;
    return slice;
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <svg width={size} height={size} role="img" aria-label="Device breakdown">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={t.divider} strokeWidth={stroke} />
        {slices.map((s, i) => (
          <circle
            key={s.label}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth={stroke}
            pathLength={1}
            strokeDasharray={`${s.frac} ${1 - s.frac}`}
            strokeDashoffset={-s.offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{
              animation: `atcon-line 700ms ${i * 100}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
              strokeDashoffset: -s.offset,
            }}
          >
            <title>{s.label}: {Math.round(s.frac * 100)}%</title>
          </circle>
        ))}
        <text
          x={size / 2}
          y={size / 2 - 2}
          textAnchor="middle"
          fontSize={18}
          fontWeight={600}
          fill={t.textPrimary}
          style={{ fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}
        >
          {fmt.format(total)}
        </text>
        <text
          x={size / 2}
          y={size / 2 + 12}
          textAnchor="middle"
          fontSize={9}
          fill={t.textTertiary}
        >
          pageviews
        </text>
      </svg>
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          margin: 0,
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        {slices.map((s) => (
          <li
            key={s.label}
            style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, minWidth: 0 }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 2,
                background: s.color,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                flex: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                color: t.textPrimary,
                textTransform: "capitalize",
              }}
            >
              {s.label}
            </span>
            <span style={{ color: t.textSecondary, fontVariantNumeric: "tabular-nums" }}>
              {Math.round(s.frac * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
