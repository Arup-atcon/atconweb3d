"use client";

import * as React from "react";
import { geoEqualEarth, geoPath, geoCentroid } from "d3-geo";
import { feature } from "topojson-client";
import topology from "world-atlas/countries-110m.json";
import type { FeatureCollection, Geometry } from "geojson";
import { numericToAlpha2, alpha2ToName } from "./isoMap";

type CountryFeature = {
  id: string;
  iso2: string;
  name: string;
  d: string;
  cx: number;
  cy: number;
};

const WIDTH = 920;
const HEIGHT = 460;

// Convert TopoJSON → GeoJSON once at module load. The cast is safe; we know
// the shape of world-atlas/countries-110m.json at build time.
const geo = feature(
  topology as unknown as Parameters<typeof feature>[0],
  (topology as unknown as { objects: { countries: Parameters<typeof feature>[1] } }).objects.countries,
) as unknown as FeatureCollection<Geometry, { name: string }>;

const projection = geoEqualEarth()
  .scale(178)
  .translate([WIDTH / 2, HEIGHT / 2 + 14]);

const pathGen = geoPath(projection);

// Round path coordinates to 1 decimal — cuts ~30% off SVG bytes with no visible loss at this scale.
const roundCoords = (d: string) =>
  d.replace(/-?\d+\.\d+/g, (n) => (Math.round(parseFloat(n) * 10) / 10).toString());

const FEATURES: CountryFeature[] = geo.features
  .map((f) => {
    const numericId = String((f as { id?: string | number }).id ?? "").padStart(3, "0");
    const iso2 = numericToAlpha2[numericId] || "";
    const raw = pathGen(f) || "";
    const centroid = geoCentroid(f);
    const projected = projection(centroid);
    return {
      id: numericId,
      iso2,
      name: alpha2ToName[iso2] || f.properties?.name || iso2,
      d: raw ? roundCoords(raw) : "",
      cx: projected?.[0] ?? 0,
      cy: projected?.[1] ?? 0,
    };
  })
  .filter((f) => f.d);

const FEATURE_BY_ISO2 = new Map(FEATURES.map((f) => [f.iso2, f]));

function intensityFill(count: number, max: number): string {
  if (count === 0) return "oklch(0.955 0.006 255)"; // empty land
  const ratio = max === 0 ? 0 : Math.min(1, count / max);
  // Sqrt scale so a single visit isn't invisible next to thousands.
  const scaled = Math.pow(ratio, 0.5);
  // Drive deeper into Atcon-blue territory for stronger visual contrast.
  const L = 0.92 - scaled * 0.55; // 0.92 → 0.37
  const C = 0.04 + scaled * 0.18; // 0.04 → 0.22
  return `oklch(${L.toFixed(3)} ${C.toFixed(3)} 255)`;
}

export type CountryDatum = { iso2: string; count: number; prev: number };

type Props = {
  countries: CountryDatum[];
  total: number;
};

export default function WorldMap({ countries, total }: Props) {
  const [hover, setHover] = React.useState<{
    iso2: string;
    name: string;
    count: number;
    x: number;
    y: number;
  } | null>(null);

  const byIso = React.useMemo(() => {
    const m = new Map<string, number>();
    for (const c of countries) m.set(c.iso2, c.count);
    return m;
  }, [countries]);

  const max = React.useMemo(
    () => countries.reduce((m, c) => Math.max(m, c.count), 0),
    [countries],
  );

  const top = countries.slice(0, 6);
  const topCentroids = top
    .map((c) => {
      const f = FEATURE_BY_ISO2.get(c.iso2);
      return f ? { iso2: c.iso2, cx: f.cx, cy: f.cy, count: c.count } : null;
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 24, alignItems: "stretch" }}>
      <div style={{ position: "relative" }}>
        <style>{`
          @keyframes atcon-map-pulse {
            0% { r: 4; opacity: 0.6; }
            70% { r: 14; opacity: 0; }
            100% { r: 14; opacity: 0; }
          }
          .atcon-map-pulse {
            transform-origin: center;
            transform-box: fill-box;
            animation: atcon-map-pulse 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .atcon-map-pulse { animation: none; opacity: 0; }
          }
        `}</style>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width="100%"
          style={{ display: "block", overflow: "visible" }}
          role="img"
          aria-label="Visitors by country"
        >
          <g>
            {FEATURES.map((f) => {
              const count = byIso.get(f.iso2) || 0;
              const fill = intensityFill(count, max);
              const active = count > 0;
              return (
                <path
                  key={f.id}
                  d={f.d}
                  fill={fill}
                  stroke="oklch(1 0 0)"
                  strokeWidth={0.4}
                  style={{
                    cursor: active ? "pointer" : "default",
                    transition: "fill 160ms ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!active) return;
                    const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
                    const pt = e.currentTarget.getBBox();
                    const scaleX = rect.width / WIDTH;
                    const scaleY = rect.height / HEIGHT;
                    setHover({
                      iso2: f.iso2,
                      name: f.name,
                      count,
                      x: (pt.x + pt.width / 2) * scaleX,
                      y: pt.y * scaleY,
                    });
                  }}
                  onMouseLeave={() => setHover(null)}
                >
                  <title>
                    {f.name}: {count.toLocaleString()} pageview{count === 1 ? "" : "s"}
                  </title>
                </path>
              );
            })}
          </g>

          {/* Pulsing rings + dots at the top-N visited countries */}
          <g pointerEvents="none">
            {topCentroids.map((c, i) => (
              <g key={c.iso2}>
                <circle
                  cx={c.cx}
                  cy={c.cy}
                  r={4}
                  fill="oklch(0.55 0.18 255)"
                  opacity={0.55}
                  className="atcon-map-pulse"
                  style={{ animationDelay: `${i * 280}ms` }}
                />
                <circle
                  cx={c.cx}
                  cy={c.cy}
                  r={2.5}
                  fill="oklch(0.45 0.2 255)"
                  stroke="oklch(1 0 0)"
                  strokeWidth={1}
                />
              </g>
            ))}
          </g>
        </svg>

        {hover ? (
          <div
            style={{
              position: "absolute",
              left: hover.x,
              top: Math.max(0, hover.y - 56),
              transform: "translateX(-50%)",
              background: "oklch(0.22 0.03 255)",
              color: "oklch(1 0 0)",
              padding: "6px 10px",
              borderRadius: 8,
              fontSize: 12,
              whiteSpace: "nowrap",
              pointerEvents: "none",
              boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
              zIndex: 5,
            }}
          >
            <div style={{ fontWeight: 500 }}>{hover.name}</div>
            <div style={{ opacity: 0.75, fontVariantNumeric: "tabular-nums" }}>
              {hover.count.toLocaleString()} pageviews
              {total > 0 ? ` · ${Math.round((hover.count / total) * 100)}%` : ""}
            </div>
          </div>
        ) : null}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
        <div
          style={{
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            color: "oklch(0.22 0.03 255)",
            fontVariantNumeric: "tabular-nums",
            lineHeight: 1,
          }}
        >
          {total.toLocaleString()}
        </div>
        <div
          style={{
            fontSize: 12,
            color: "oklch(0.55 0.02 255)",
            marginTop: -4,
          }}
        >
          Top visit by country
        </div>

        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: "12px 0 0",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {top.length === 0 ? (
            <li style={{ color: "oklch(0.72 0.015 255)", fontSize: 12 }}>
              No country data yet. Front the site with Cloudflare, Vercel, or
              Azure Front Door to populate.
            </li>
          ) : null}
          {top.map((c) => {
            const name = alpha2ToName[c.iso2] || c.iso2;
            const share = total > 0 ? Math.round((c.count / total) * 100) : 0;
            const delta = c.prev === 0 ? null : Math.round(((c.count - c.prev) / c.prev) * 100);
            return (
              <li
                key={c.iso2}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto auto",
                  gap: 10,
                  alignItems: "baseline",
                  paddingBottom: 8,
                  borderBottom: "1px solid oklch(0.93 0.01 255)",
                  fontSize: 13,
                }}
              >
                <span style={{ color: "oklch(0.22 0.03 255)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {name}
                </span>
                <span
                  style={{
                    color: "oklch(0.22 0.03 255)",
                    fontVariantNumeric: "tabular-nums",
                    fontWeight: 500,
                  }}
                >
                  {c.count.toLocaleString()}
                </span>
                <span
                  style={{
                    color:
                      delta === null
                        ? "oklch(0.72 0.015 255)"
                        : delta >= 0
                          ? "oklch(0.65 0.16 155)"
                          : "oklch(0.62 0.2 25)",
                    fontVariantNumeric: "tabular-nums",
                    fontSize: 12,
                    minWidth: 56,
                    textAlign: "right",
                  }}
                >
                  {delta === null
                    ? `${share}%`
                    : `${delta >= 0 ? "▲" : "▼"} ${Math.abs(delta)}%`}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
