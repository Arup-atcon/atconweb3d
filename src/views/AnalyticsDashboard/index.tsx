import type { AdminViewServerProps } from "payload";
import { redirect } from "next/navigation";

import ChannelsChart from "./ChannelsChart";
import { categorizeReferrer, type Channel } from "./channels";
import DashboardStepNav from "./DashboardStepNav";
import RefreshControl from "./RefreshControl";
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
  bg: "#EEF2F8",
  surface: "#FFFFFF",
  divider: "rgba(1, 16, 37, 0.08)",
  textPrimary: "#001025",
  textSecondary: "#5B6472",
  textTertiary: "#8A92A0",
  accent: "#0065ED",
  accentSoft: "rgba(0, 101, 237, 0.08)",
  lime: "#C8E86A",
  positive: "#1B8A4A",
  negative: "#C2410C",
};

const CSS = `
@keyframes atcon-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@keyframes atcon-pop { from { opacity: 0; transform: scale(0.94); } to { opacity: 1; transform: scale(1); } }
@keyframes atcon-line { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes atcon-bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes atcon-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(0, 101, 237, 0.45); }
  70% { box-shadow: 0 0 0 8px rgba(0, 101, 237, 0); }
}
@keyframes atcon-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.atcon-dash {
  position: relative;
  isolation: isolate;
}
.atcon-dash::before {
  content: none;
}

.atcon-rise { animation: atcon-rise 640ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.atcon-rise-1 { animation-delay: 0ms; }
.atcon-rise-2 { animation-delay: 60ms; }
.atcon-rise-3 { animation-delay: 120ms; }
.atcon-rise-4 { animation-delay: 180ms; }
.atcon-rise-5 { animation-delay: 240ms; }
.atcon-pop { opacity: 0; animation: atcon-pop 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.atcon-line { stroke-dasharray: 1; stroke-dashoffset: 1; animation: atcon-line 1200ms 120ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.atcon-line-fast { stroke-dasharray: 1; stroke-dashoffset: 1; animation: atcon-line 900ms 200ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.atcon-bar-fill { transform-origin: left center; transform: scaleX(0); animation: atcon-bar 700ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.atcon-pulse { animation: atcon-pulse 2400ms cubic-bezier(0.4, 0, 0.6, 1) infinite; }

.atcon-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
@media (max-width: 1100px) {
  .atcon-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .atcon-kpi-grid { grid-template-columns: 1fr; }
}

/* KPI — quiet caps label, big number left, thin spark right */
.atcon-kpi-card {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: #fff;
  border: 1px solid rgba(1, 16, 37, 0.07);
  border-radius: 14px;
  padding: 16px 16px 14px;
  min-height: 118px;
  box-shadow: 0 1px 2px rgba(1, 16, 37, 0.03);
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.atcon-kpi-card:hover {
  border-color: rgba(0, 101, 237, 0.14);
  box-shadow: 0 8px 22px -14px rgba(1, 16, 37, 0.16);
}
.atcon-kpi-card__label {
  font-size: 11px;
  font-weight: 600;
  color: #8A92A0;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  line-height: 1.2;
}
.atcon-kpi-card__body {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
  min-width: 0;
}
.atcon-kpi-card__metrics {
  min-width: 0;
  flex: 1 1 auto;
}
.atcon-kpi-num {
  color: #001025;
  font-size: 32px;
  font-weight: 650;
  letter-spacing: -0.04em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  background: none;
  -webkit-text-fill-color: currentColor;
  animation: none;
}
.atcon-kpi-trend {
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.3;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 5px;
}
.atcon-kpi-spark {
  flex: 0 0 auto;
  width: 104px;
  height: 44px;
  align-self: flex-end;
  margin: 0 0 2px;
}
.atcon-kpi-spark svg {
  display: block;
  width: 100%;
  height: 100%;
}

.atcon-dash-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 20px;
  padding-bottom: 0;
}
.atcon-dash-head__title {
  font-size: 26px;
  margin: 0;
  letter-spacing: -0.03em;
  font-weight: 650;
  line-height: 1.1;
  color: #001025;
}
.atcon-dash-head__sub {
  margin: 6px 0 0;
  color: #5B6472;
  font-size: 13.5px;
  line-height: 1.4;
}
.atcon-dash-head__tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}
.atcon-dash-live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #5B6472;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.atcon-dash-live__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0065ED;
  flex-shrink: 0;
}

.atcon-panel {
  position: relative;
  overflow: hidden;
  background: #fff;
  border: 1px solid rgba(1, 16, 37, 0.07);
  border-radius: 12px;
  padding: 16px 16px 14px;
  box-shadow: 0 1px 2px rgba(1, 16, 37, 0.03);
}
.atcon-panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  padding-bottom: 0;
  border-bottom: 0;
}

.atcon-bar-track {
  position: relative;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(180deg, #F3F6FB, #EEF2F8);
  overflow: hidden;
  box-shadow: inset 0 1px 2px rgba(1,16,37,0.04);
}
.atcon-bar-fill-new {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 10px;
  background: linear-gradient(90deg, rgba(0, 101, 237, 0.16) 0%, rgba(200, 232, 106, 0.35) 100%);
  transform-origin: left center;
  transform: scaleX(0);
  animation: atcon-bar 750ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.atcon-bar-row:hover .atcon-bar-fill-new {
  background: linear-gradient(90deg, rgba(0, 101, 237, 0.28) 0%, rgba(132, 188, 136, 0.45) 100%);
}

.atcon-range {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 11px;
  background: #fff;
  border: 1px solid rgba(1, 16, 37, 0.08);
  box-shadow: 0 1px 2px rgba(1, 16, 37, 0.03);
}
.atcon-range a {
  padding: 7px 12px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 500;
  text-decoration: none;
  color: #5B6472;
  font-variant-numeric: tabular-nums;
  transition: background 140ms ease, color 140ms ease;
}
.atcon-range a.is-active {
  background: #001025;
  color: #fff;
  font-weight: 600;
}
.atcon-range a:not(.is-active):hover {
  background: rgba(0,101,237,0.08);
  color: #0065ED;
}

@media (max-width: 1100px) {
  .atcon-dash-charts { grid-template-columns: 1fr !important; }
  .atcon-dash-lists { grid-template-columns: 1fr !important; }
}

@media (prefers-reduced-motion: reduce) {
  .atcon-rise, .atcon-pop, .atcon-line, .atcon-line-fast, .atcon-bar-fill, .atcon-bar-fill-new, .atcon-pulse, .atcon-kpi-num {
    animation: none !important;
  }
  .atcon-bar-fill, .atcon-bar-fill-new { transform: none !important; }
  .atcon-line, .atcon-line-fast { stroke-dashoffset: 0 !important; }
  .atcon-pop, .atcon-rise { opacity: 1 !important; transform: none !important; }
  .atcon-kpi-num { background: none; -webkit-text-fill-color: #001025; color: #001025; }
  .atcon-kpi-card:hover { transform: none; }
}
`;

const fmt = new Intl.NumberFormat("en-US");

function groupCount(
  rows: Event[],
  key: keyof Event,
  limit = 6,
): Array<[string, number]> {
  const m = new Map<string, number>();
  for (const r of rows) {
    const v = r[key];
    if (!v || typeof v !== "string") continue;
    m.set(v, (m.get(v) ?? 0) + 1);
  }
  return Array.from(m.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname || url;
  } catch {
    return url;
  }
}

/** Honesty for low-volume ranges: skip fake ±% when samples are tiny. */
function pct(
  curr: number,
  prev: number,
): {
  value: number;
  sign: 1 | 0 | -1;
  isNew?: boolean;
  absCurr?: number;
  absPrev?: number;
  absolute?: boolean;
} {
  if (prev === 0) {
    if (curr > 0)
      return { value: curr, sign: 1, isNew: true, absCurr: curr, absPrev: 0 };
    return { value: 0, sign: 0, absCurr: curr, absPrev: prev };
  }
  // Both tiny — absolute language is clearer than "▲ 100%"
  if (prev < 4 && curr < 8) {
    if (curr === prev)
      return {
        value: 0,
        sign: 0,
        absCurr: curr,
        absPrev: prev,
        absolute: true,
      };
    return {
      value: Math.abs(curr - prev),
      sign: curr > prev ? 1 : -1,
      isNew: false,
      absCurr: curr,
      absPrev: prev,
      absolute: true,
    };
  }
  const diff = ((curr - prev) / prev) * 100;
  return {
    value: Math.abs(Math.round(diff)),
    sign: diff > 0 ? 1 : diff < 0 ? -1 : 0,
    absCurr: curr,
    absPrev: prev,
  };
}

/** Strip tracking noise; surface clean path + optional param badge. */
function cleanPathLabel(raw: string): {
  path: string;
  params: number;
  full: string;
} {
  const full = raw || "/";
  try {
    // path may be absolute URL or /path?x=1
    const u = full.includes("://")
      ? new URL(full)
      : new URL(full, "https://local.invalid");
    const path = u.pathname || "/";
    let params = 0;
    u.searchParams.forEach(() => {
      params++;
    });
    return { path, params, full };
  } catch {
    const q = full.indexOf("?");
    if (q === -1) return { path: full, params: 0, full };
    const path = full.slice(0, q) || "/";
    const params = full
      .slice(q + 1)
      .split("&")
      .filter(Boolean).length;
    return { path, params, full };
  }
}

function groupPaths(
  rows: Event[],
  limit = 6,
): Array<{ path: string; params: number; full: string; count: number }> {
  const m = new Map<
    string,
    { path: string; params: number; full: string; count: number }
  >();
  for (const r of rows) {
    if (!r.path) continue;
    const c = cleanPathLabel(r.path);
    // Aggregate by path (ignore querystrings as separate rows)
    const key = c.path;
    const prev = m.get(key);
    if (prev) {
      prev.count += 1;
      // Keep max params seen as hint
      prev.params = Math.max(prev.params, c.params);
      if (c.params > 0 && prev.full.indexOf("?") === -1) prev.full = c.full;
    } else {
      m.set(key, { ...c, count: 1 });
    }
  }
  return Array.from(m.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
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

export default async function AnalyticsDashboardView(
  props: AdminViewServerProps,
) {
  const { initPageResult, searchParams } = props;
  const { req } = initPageResult;
  const { user, payload } = req;

  if (!user) {
    redirect("/admin/login?redirect=" + encodeURIComponent("/admin"));
  }

  const resolvedSearch = searchParams ?? {};
  const rawRange =
    typeof resolvedSearch.range === "string" ? resolvedSearch.range : "30d";
  const rangeKey: RangeKey = (
    rawRange in RANGES ? rawRange : "30d"
  ) as RangeKey;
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
  const uniques = new Set(events.map((e) => e.visitorHash).filter(Boolean))
    .size;
  const uniquesPrev = new Set(
    eventsPrev.map((e) => e.visitorHash).filter(Boolean),
  ).size;
  const viewsPerVisitor = uniques > 0 ? pageviews / uniques : 0;
  const viewsPerVisitorPrev = uniquesPrev > 0 ? pageviewsPrev / uniquesPrev : 0;
  const live24h = events.filter(
    (e) => new Date(e.createdAt).getTime() > now - 86_400_000,
  ).length;
  const avgPerDay = pageviews / range.days;

  const buckets = dailyAggregate(events, range.days);
  const channelDays = Array.from(buckets.entries()).map(([date, evs]) => {
    const counts = { Direct: 0, Search: 0, Social: 0, Other: 0 } as Record<
      Channel,
      number
    >;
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
    if (e.country)
      countryMap.set(e.country, (countryMap.get(e.country) ?? 0) + 1);
  }
  const countryMapPrev = new Map<string, number>();
  for (const e of eventsPrev) {
    if (e.country)
      countryMapPrev.set(e.country, (countryMapPrev.get(e.country) ?? 0) + 1);
  }
  const countries = Array.from(countryMap.entries())
    .map(([iso2, count]) => ({
      iso2,
      count,
      prev: countryMapPrev.get(iso2) ?? 0,
    }))
    .sort((a, b) => b.count - a.count);

  const topPages = groupPaths(events, 6);
  const topReferrers = groupCount(
    events
      .filter((e) => e.referrer)
      .map((e) => ({
        ...e,
        referrer: hostnameOf(e.referrer || ""),
      })) as Event[],
    "referrer",
    6,
  );
  const topDevices = groupCount(events, "device", 4);

  return (
    <>
      <DashboardStepNav />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <main
        className="atcon-dash"
        style={{
          color: t.textPrimary,
          fontFamily:
            'Geist, "Geist Placeholder", Inter, system-ui, -apple-system, sans-serif',
          padding: "4px 0 40px",
          maxWidth: 1280,
          margin: "0 auto",
        }}
      >
        <header className="atcon-rise atcon-rise-1 atcon-dash-head">
          <div>
            <h1 className="atcon-dash-head__title">Dashboard</h1>
            <p className="atcon-dash-head__sub">
              {range.longLabel} of traffic
              {live24h > 0 && rangeKey !== "24h" ? (
                <>
                  {" "}
                  ·{" "}
                  <span style={{ color: "#001025", fontWeight: 500 }}>
                    {fmt.format(live24h)} visit{live24h === 1 ? "" : "s"}
                  </span>{" "}
                  in last 24h
                </>
              ) : null}
            </p>
          </div>
          <div className="atcon-dash-head__tools">
            <RangePicker active={rangeKey} />
            <RefreshControl renderedAt={now} />
          </div>
        </header>

        <section className="atcon-rise atcon-rise-2">
          <div className="atcon-kpi-grid">
            <Kpi
              label="Pageviews"
              value={fmt.format(pageviews)}
              delta={pct(pageviews, pageviewsPrev)}
              spark={sparkPageviews}
              sparkId="pv"
              tone="blue"
            />
            <Kpi
              label="Unique visitors"
              value={fmt.format(uniques)}
              delta={pct(uniques, uniquesPrev)}
              spark={sparkUniques}
              sparkId="uv"
              tone="teal"
            />
            <Kpi
              label="Views / visitor"
              value={viewsPerVisitor.toFixed(2)}
              delta={pct(
                Math.round(viewsPerVisitor * 100),
                Math.round(viewsPerVisitorPrev * 100),
              )}
              spark={sparkVpv}
              sparkId="vpv"
              tone="green"
              mono
            />
            <Kpi
              label="Avg / day"
              value={avgPerDay.toFixed(1)}
              hint={`${range.days}d average`}
              spark={sparkPageviews}
              sparkId="avg"
              tone="navy"
              mono
            />
          </div>
        </section>

        <section
          className="atcon-rise atcon-rise-3 atcon-dash-charts"
          style={{
            marginTop: 14,
            display: "grid",
            gridTemplateColumns: "1fr 1.3fr",
            gap: 12,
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
          className="atcon-rise atcon-rise-4 atcon-dash-lists"
          style={{
            marginTop: 12,
            display: "grid",
            gridTemplateColumns: "1.35fr 1fr 1fr",
            gap: 12,
          }}
        >
          <Panel title="Top pages" hint="by pageviews">
            <PathList rows={topPages} total={pageviews} />
          </Panel>
          <Panel title="Top referrers">
            <BarList rows={topReferrers} total={pageviews} />
          </Panel>
          <Panel title="Devices">
            <DonutMini rows={topDevices} />
          </Panel>
        </section>

        <footer
          className="atcon-rise atcon-rise-5"
          style={{
            marginTop: 16,
            paddingTop: 12,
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
            {fmt.format(pageviews)} event{pageviews === 1 ? "" : "s"} · bots
            filtered · privacy-safe unique counting
          </span>
          <a
            href="/admin/collections/analytics-events"
            style={{
              color: t.accent,
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            Browse raw events →
          </a>
        </footer>
      </main>
    </>
  );
}

function RangePicker({ active }: { active: RangeKey }) {
  return (
    <nav aria-label="Time range" className="atcon-range">
      {(Object.keys(RANGES) as RangeKey[]).map((k) => {
        const isActive = k === active;
        return (
          <a
            key={k}
            href={`/admin?range=${k}`}
            className={isActive ? "is-active" : undefined}
            aria-current={isActive ? "true" : undefined}
          >
            {RANGES[k].label}
          </a>
        );
      })}
    </nav>
  );
}

const KPI_TONES = {
  blue: "#0065ED",
  teal: "#0D9488",
  green: "#3D8B55",
  navy: "#1E3A5F",
} as const;

type KpiTone = keyof typeof KPI_TONES;

function Kpi({
  label,
  value,
  delta,
  hint,
  mono,
  spark,
  sparkId,
  tone = "blue",
}: {
  label: string;
  value: string;
  delta?: { value: number; sign: 1 | 0 | -1; isNew?: boolean };
  hint?: string;
  mono?: boolean;
  spark?: number[];
  sparkId: string;
  tone?: KpiTone;
}) {
  const color = KPI_TONES[tone];
  const sparkColor = delta?.sign === -1 ? t.negative : color;
  return (
    <div className="atcon-kpi-card">
      <div className="atcon-kpi-card__label">{label}</div>
      <div className="atcon-kpi-card__body">
        <div className="atcon-kpi-card__metrics">
          <div
            className="atcon-kpi-num"
            style={{ fontFeatureSettings: mono ? '"tnum"' : undefined }}
          >
            {value}
          </div>
          <div className="atcon-kpi-trend">
            {delta ? (
              <TrendLine delta={delta} />
            ) : hint ? (
              <span style={{ color: t.textTertiary }}>{hint}</span>
            ) : null}
          </div>
        </div>
        {spark && spark.length > 1 ? (
          <div className="atcon-kpi-spark">
            <SparkLine
              data={spark}
              delta={delta?.sign ?? 0}
              id={sparkId}
              color={sparkColor}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function TrendLine({
  delta,
}: {
  delta: {
    value: number;
    sign: 1 | 0 | -1;
    isNew?: boolean;
    absCurr?: number;
    absPrev?: number;
    absolute?: boolean;
  };
}) {
  if (delta.isNew) {
    const n = delta.absCurr ?? delta.value;
    return (
      <span style={{ color: t.textTertiary }}>
        <span style={{ color: t.accent, fontWeight: 600 }}>New</span>
        {" · "}
        {fmt.format(n)} this period
      </span>
    );
  }
  if (delta.sign === 0) {
    return <span style={{ color: t.textTertiary }}>No change</span>;
  }
  // Low-volume absolute mode (prev/curr tiny) stores delta as absolute events
  if (delta.absolute) {
    const up = delta.sign === 1;
    return (
      <span
        style={{ color: t.textTertiary, fontVariantNumeric: "tabular-nums" }}
      >
        <span
          style={{
            color: up ? t.positive : t.negative,
            fontWeight: 600,
          }}
        >
          {up ? "▲" : "▼"} {fmt.format(delta.value)}
        </span>
        {typeof delta.absPrev === "number" ? (
          <>
            {" · was "}
            {fmt.format(delta.absPrev)}
          </>
        ) : null}
      </span>
    );
  }
  const up = delta.sign === 1;
  return (
    <>
      <span
        style={{
          color: up ? t.positive : t.negative,
          fontWeight: 600,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {up ? "▲" : "▼"} {delta.value}%
      </span>
      <span style={{ color: t.textTertiary }}>vs prev</span>
    </>
  );
}

function sparkSmoothPath(xs: number[], ys: number[]): string {
  if (xs.length === 0) return "";
  if (xs.length === 1) return `M ${xs[0]} ${ys[0]}`;
  let d = `M ${xs[0]} ${ys[0]}`;
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[i]!;
    const y0 = ys[i]!;
    const x1 = xs[i + 1]!;
    const y1 = ys[i + 1]!;
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

function prepareSparkSeries(data: number[]): number[] {
  if (data.length === 0) return [0, 0, 0, 0, 0, 0, 0];
  let series =
    data.length > 18
      ? (() => {
          const bucket = Math.ceil(data.length / 14);
          const out: number[] = [];
          for (let i = 0; i < data.length; i += bucket) {
            out.push(Math.max(...data.slice(i, i + bucket)));
          }
          return out;
        })()
      : data.slice();
  if (!series.some((d) => d > 0)) return series.slice(-10);
  let first = series.findIndex((d) => d > 0);
  let last = series.length - 1;
  while (last > first && series[last] === 0) last--;
  const start = Math.max(0, first - 2);
  series = series.slice(start, Math.min(series.length, last + 2));
  while (series.length < 6) series = [0, ...series];
  const max = Math.max(...series, 1);
  const floor = max * 0.05;
  return series.map((d, i) => {
    if (d > 0) return d;
    const prev = i > 0 ? series[i - 1]! : 0;
    const next = i < series.length - 1 ? series[i + 1]! : 0;
    if (prev > 0 || next > 0) return floor;
    return 0;
  });
}

function SparkLine({
  data,
  delta,
  id,
  color,
}: {
  data: number[];
  delta: 1 | 0 | -1;
  id: string;
  color?: string;
}) {
  const series = prepareSparkSeries(data);
  const empty = series.every((d) => d === 0);
  const W = 112;
  const H = 48;
  const padX = 2;
  const padTop = 6;
  const padBottom = 2;
  const innerW = W - padX * 2;
  const innerH = H - padTop - padBottom;
  const stroke = color ?? (delta === -1 ? t.negative : t.accent);
  const gradId = `kpi-a-${id}`;

  if (empty) {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden>
        <path
          d={`M 2 ${H - 10} C ${W * 0.3} ${H - 18}, ${W * 0.6} ${H - 8}, ${W - 2} ${H - 14}`}
          fill="none"
          stroke={stroke}
          strokeOpacity={0.25}
          strokeWidth={1.75}
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const max = Math.max(...series, 1e-6);
  const n = series.length;
  const xs = series.map((_, i) => padX + (i / Math.max(1, n - 1)) * innerW);
  const ys = series.map((d) => padTop + innerH - (d / max) * (innerH * 0.9));
  const linePath = sparkSmoothPath(xs, ys);
  const areaPath = `${linePath} L ${xs[xs.length - 1]} ${H} L ${xs[0]} ${H} Z`;
  const lastX = xs[xs.length - 1]!;
  const lastY = ys[ys.length - 1]!;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <defs>
        <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="atcon-line-fast"
      />
      <circle
        cx={lastX}
        cy={lastY}
        r={3}
        fill={stroke}
        stroke="#fff"
        strokeWidth={1.5}
        opacity={0}
        style={{
          animation:
            "atcon-pop 320ms 800ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
        }}
      />
    </svg>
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
    <div className="atcon-panel">
      <div className="atcon-panel-head">
        <h2
          style={{
            fontSize: 14,
            fontWeight: 650,
            color: t.textPrimary,
            margin: 0,
            letterSpacing: "-0.015em",
          }}
        >
          {title}
        </h2>
        {hint ? (
          <span
            style={{
              fontSize: 11,
              color: t.textTertiary,
              letterSpacing: "0.01em",
            }}
          >
            {hint}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function PathList({
  rows,
  total,
}: {
  rows: Array<{ path: string; params: number; full: string; count: number }>;
  total?: number;
}) {
  if (rows.length === 0) {
    return (
      <div
        style={{
          padding: "22px 14px",
          borderRadius: 12,
          background:
            "linear-gradient(165deg, rgba(0,101,237,0.04), rgba(200,232,106,0.07))",
          border: "1px dashed rgba(1,16,37,0.1)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 550,
            color: t.textPrimary,
            marginBottom: 4,
          }}
        >
          No pageviews yet
        </div>
        <div style={{ fontSize: 12, color: t.textTertiary, lineHeight: 1.45 }}>
          Paths show up once visitors open pages on the published site.
        </div>
      </div>
    );
  }
  const max = Math.max(...rows.map((r) => r.count), 1);
  const basis =
    total && total > 0 ? total : rows.reduce((s, r) => s + r.count, 0);
  return (
    <ul
      style={{
        listStyle: "none",
        padding: 0,
        margin: 0,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      {rows.map((row, i) => {
        const share = basis > 0 ? Math.round((row.count / basis) * 100) : 0;
        const widthPct = (row.count / max) * 100;
        const href = `/admin/collections/analytics-events?where[path][contains]=${encodeURIComponent(row.path)}`;
        return (
          <li key={`${row.path}-${i}`} style={{ margin: 0, padding: 0 }}>
            <a
              href={href}
              title={row.full}
              style={{
                display: "block",
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <div className="atcon-bar-row atcon-bar-track">
                <div
                  aria-hidden
                  className="atcon-bar-fill-new"
                  style={{
                    width: `${widthPct}%`,
                    animationDelay: `${i * 40}ms`,
                  }}
                />
                <div
                  style={{
                    position: "relative",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "0 11px",
                    fontSize: 12.5,
                    alignItems: "center",
                    minWidth: 0,
                    height: "100%",
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      minWidth: 0,
                      overflow: "hidden",
                    }}
                  >
                    <span
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        color: t.textPrimary,
                        fontWeight: 500,
                        fontFamily:
                          "ui-monospace, SFMono-Regular, Menlo, monospace",
                        fontSize: 12,
                      }}
                    >
                      {row.path}
                    </span>
                    {row.params > 0 ? (
                      <span
                        style={{
                          flexShrink: 0,
                          fontSize: 10.5,
                          fontWeight: 600,
                          color: t.textTertiary,
                          background: "rgba(1,16,37,0.05)",
                          borderRadius: 5,
                          padding: "1px 5px",
                        }}
                        title={`${row.params} query param${row.params === 1 ? "" : "s"} collapsed`}
                      >
                        +params
                      </span>
                    ) : null}
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      color: t.textSecondary,
                      fontVariantNumeric: "tabular-nums",
                      flexShrink: 0,
                      fontSize: 12,
                    }}
                  >
                    <span style={{ color: t.textTertiary, fontWeight: 500 }}>
                      {share}%
                    </span>
                    <span style={{ fontWeight: 600, color: t.textPrimary }}>
                      {fmt.format(row.count)}
                    </span>
                    <span style={{ color: t.accent, fontSize: 11 }} aria-hidden>
                      →
                    </span>
                  </span>
                </div>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function BarList({
  rows,
  total,
  hrefFor,
}: {
  rows: Array<[string, number]>;
  total?: number;
  hrefFor?: (label: string) => string;
}) {
  if (rows.length === 0) {
    return (
      <div
        style={{
          padding: "22px 14px",
          borderRadius: 12,
          background:
            "linear-gradient(165deg, rgba(0,101,237,0.04), rgba(200,232,106,0.07))",
          border: "1px dashed rgba(1,16,37,0.1)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 550,
            color: t.textPrimary,
            marginBottom: 4,
          }}
        >
          Nothing here yet
        </div>
        <div style={{ fontSize: 12, color: t.textTertiary, lineHeight: 1.45 }}>
          Direct visits and internal navigation don’t leave a referrer trail.
        </div>
      </div>
    );
  }
  const max = Math.max(...rows.map(([, c]) => c), 1);
  const basis =
    total && total > 0 ? total : rows.reduce((s, [, c]) => s + c, 0);
  return (
    <ul
      style={{
        listStyle: "none",
        padding: 0,
        margin: 0,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      {rows.map(([label, count], i) => {
        const share = basis > 0 ? Math.round((count / basis) * 100) : 0;
        const widthPct = (count / max) * 100;
        const inner = (
          <div className="atcon-bar-row atcon-bar-track">
            <div
              aria-hidden
              className="atcon-bar-fill-new"
              style={{
                width: `${widthPct}%`,
                animationDelay: `${i * 40}ms`,
              }}
            />
            <div
              style={{
                position: "relative",
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                padding: "0 11px",
                fontSize: 12.5,
                alignItems: "center",
                minWidth: 0,
                height: "100%",
              }}
            >
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  color: t.textPrimary,
                  fontWeight: 500,
                  minWidth: 0,
                }}
              >
                {label}
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  color: t.textSecondary,
                  fontVariantNumeric: "tabular-nums",
                  flexShrink: 0,
                  fontSize: 12,
                }}
              >
                <span style={{ color: t.textTertiary, fontWeight: 500 }}>
                  {share}%
                </span>
                <span style={{ fontWeight: 600, color: t.textPrimary }}>
                  {fmt.format(count)}
                </span>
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
          <li key={`${label}-${i}`} style={{ margin: 0, padding: 0 }}>
            {hrefFor ? (
              <a
                href={hrefFor(label)}
                style={{
                  display: "block",
                  textDecoration: "none",
                  color: "inherit",
                }}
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
  const size = 118;
  const stroke = 15;
  const r = (size - stroke) / 2;
  const total = rows.reduce((s, [, n]) => s + n, 0);
  if (total === 0) {
    return (
      <p style={{ color: t.textTertiary, fontSize: 12, margin: 0 }}>
        No data yet.
      </p>
    );
  }

  const palette = ["#0065ED", "#14b8a6", "#84bc88", "#64748b"];

  let offset = 0;
  const slices = rows.map(([label, count], i) => {
    const frac = count / total;
    const slice = {
      label,
      count,
      frac,
      offset,
      color: palette[i % palette.length]!,
    };
    offset += frac;
    return slice;
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <svg width={size} height={size} role="img" aria-label="Device breakdown">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={t.divider}
          strokeWidth={stroke}
        />
        {slices.map((s, i) => (
          <circle
            key={`${s.label}-${i}`}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth={stroke}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${s.frac} ${1 - s.frac}`}
            strokeDashoffset={-s.offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{
              animation: `atcon-line 700ms ${i * 100}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
              strokeDashoffset: -s.offset,
              filter:
                i === 0
                  ? "drop-shadow(0 2px 4px rgba(0,101,237,0.28))"
                  : undefined,
            }}
          >
            <title>
              {s.label}: {Math.round(s.frac * 100)}%
            </title>
          </circle>
        ))}
        <text
          x={size / 2}
          y={size / 2 - 2}
          textAnchor="middle"
          fontSize={20}
          fontWeight={650}
          fill={t.textPrimary}
          style={{
            fontVariantNumeric: "tabular-nums",
            letterSpacing: "-0.02em",
          }}
        >
          {fmt.format(total)}
        </text>
        <text
          x={size / 2}
          y={size / 2 + 13}
          textAnchor="middle"
          fontSize={9.5}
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
          gap: 8,
        }}
      >
        {slices.map((s, i) => (
          <li
            key={`${s.label}-${i}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 12,
              minWidth: 0,
            }}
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
            <span
              style={{
                color: t.textSecondary,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {Math.round(s.frac * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
