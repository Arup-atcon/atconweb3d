"use client";

import * as React from "react";
import { geoEqualEarth, geoPath, geoCentroid } from "d3-geo";
import { feature } from "topojson-client";
import topology from "world-atlas/countries-110m.json";
import type { FeatureCollection, Geometry } from "geojson";
import { numericToAlpha2, alpha2ToName } from "./isoMap";

type CountryFeature = {
  id: string;
  /** Unique per feature. `id` is NOT: see FEATURES below. */
  key: string;
  iso2: string;
  name: string;
  d: string;
  cx: number;
  cy: number;
};

/* Fixed locale so the server and client format identically — a bare
   toLocaleString() renders with Node's locale during SSR and the browser's
   during hydration, which is a mismatch wherever the two disagree on
   separators. Matches the formatter in index.tsx. */
const nf = new Intl.NumberFormat("en-US");

const WIDTH = 920;
const HEIGHT = 460;

// Convert TopoJSON → GeoJSON once at module load. The cast is safe; we know
// the shape of world-atlas/countries-110m.json at build time.
const geo = feature(
  topology as unknown as Parameters<typeof feature>[0],
  (
    topology as unknown as {
      objects: { countries: Parameters<typeof feature>[1] };
    }
  ).objects.countries,
) as unknown as FeatureCollection<Geometry, { name: string }>;

const projection = geoEqualEarth()
  .scale(178)
  .translate([WIDTH / 2, HEIGHT / 2 + 14]);

const pathGen = geoPath(projection);

// Round path coordinates to 1 decimal — cuts ~30% off SVG bytes with no visible loss at this scale.
const roundCoords = (d: string) =>
  d.replace(/-?\d+\.\d+/g, (n) =>
    (Math.round(parseFloat(n) * 10) / 10).toString(),
  );

/* Not every feature in countries-110m carries an `id`. This used to run
   String(undefined ?? "").padStart(3, "0"), which collapsed every id-less
   feature onto the SAME id — "000" — so they collided as React keys. Duplicate
   keys also break hydration reconciliation, which is where the "Fiji" mismatch
   inside <title> came from: one root cause, two console errors.

   `id` now stays empty when absent, so the numericToAlpha2 lookup fails
   honestly rather than matching a fabricated "000", and `key` is separate and
   unique. The index is stable because this list is built once at module load
   from a static import. */
const FEATURES: CountryFeature[] = geo.features
  .map((f, i) => {
    const rawId = (f as { id?: string | number }).id;
    const numericId =
      rawId === undefined || rawId === null || rawId === ""
        ? ""
        : String(rawId).padStart(3, "0");
    const iso2 = numericToAlpha2[numericId] || "";
    const raw = pathGen(f) || "";
    const centroid = geoCentroid(f);
    const projected = projection(centroid);
    return {
      id: numericId,
      key: `${numericId || "noid"}-${i}`,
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
  if (count === 0) return "#E8EEF6"; // empty land
  const ratio = max === 0 ? 0 : Math.min(1, count / max);
  // Sqrt scale so a single visit isn't invisible next to thousands.
  const scaled = Math.pow(ratio, 0.5);
  // Atcon blue ramp: soft sky → deep brand
  const r = Math.round(198 - scaled * 198);
  const g = Math.round(219 - scaled * 116);
  const b = Math.round(255 - scaled * 18);
  return `rgb(${r}, ${g}, ${b})`;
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

  // Always paint the world silhouette (previous dashboard look). The side list
  // shows an empty hint when geo data is missing — not a blank card.
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1.6fr 1fr",
        gap: 24,
        alignItems: "stretch",
      }}
    >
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
                  key={f.key}
                  d={f.d}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth={0.55}
                  style={{
                    cursor: active ? "pointer" : "default",
                    transition: "fill 160ms ease, stroke-width 120ms ease",
                    filter: active
                      ? "drop-shadow(0 1px 1px rgba(0,101,237,0.18))"
                      : undefined,
                  }}
                  onMouseEnter={(e) => {
                    if (!active) return;
                    const rect = (
                      e.currentTarget.ownerSVGElement as SVGSVGElement
                    ).getBoundingClientRect();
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
                  {/* One interpolation, deliberately. Written as separate
                      children this was five adjacent text nodes, and React
                      separates those in SSR markup with <!-- --> comments so
                      the client can split them again — separators that do not
                      survive parsing inside an SVG <title>. The server DOM
                      ended up with one merged text node where the client
                      expected five, which is the "+ Fiji" hydration mismatch. */}
                  <title>{`${f.name}: ${nf.format(count)} pageview${count === 1 ? "" : "s"}`}</title>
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
                  fill="#0065ED"
                  opacity={0.55}
                  className="atcon-map-pulse"
                  style={{ animationDelay: `${i * 280}ms` }}
                />
                <circle
                  cx={c.cx}
                  cy={c.cy}
                  r={3}
                  fill="#0065ED"
                  stroke="#fff"
                  strokeWidth={1.5}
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
              background: "#001025",
              color: "#fff",
              padding: "7px 11px",
              borderRadius: 10,
              fontSize: 12,
              whiteSpace: "nowrap",
              pointerEvents: "none",
              boxShadow: "0 10px 24px rgba(0,16,37,0.28)",
              zIndex: 5,
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div style={{ fontWeight: 500 }}>{hover.name}</div>
            <div style={{ opacity: 0.75, fontVariantNumeric: "tabular-nums" }}>
              {nf.format(hover.count)} pageviews
              {total > 0
                ? ` · ${Math.round((hover.count / total) * 100)}%`
                : ""}
            </div>
          </div>
        ) : null}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          minWidth: 0,
        }}
      >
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
          {nf.format(total)}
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
            <li
              style={{
                fontSize: 12.5,
                color: "#5B6472",
                lineHeight: 1.5,
              }}
            >
              No country data yet. Front the site with Cloudflare, Vercel, or
              Azure country headers. Localhost never maps.
            </li>
          ) : (
            top.map((c, i) => {
              const name = alpha2ToName[c.iso2] || c.iso2;
              const share = total > 0 ? Math.round((c.count / total) * 100) : 0;
              const barMax = top[0]?.count || 1;
              const barPct = Math.max(4, (c.count / barMax) * 100);
              return (
                <li
                  key={c.iso2}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr) auto",
                    gap: 10,
                    alignItems: "center",
                    fontSize: 12.5,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                        marginBottom: 5,
                      }}
                    >
                      <span
                        style={{
                          color: "#001025",
                          fontWeight: 500,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {name}
                      </span>
                      <span
                        style={{
                          color: "#5B6472",
                          fontVariantNumeric: "tabular-nums",
                          flexShrink: 0,
                          fontSize: 12,
                        }}
                      >
                        {nf.format(c.count)}
                        <span style={{ color: "#8A92A0", marginLeft: 6 }}>
                          {share}%
                        </span>
                      </span>
                    </div>
                    <div
                      style={{
                        height: 5,
                        borderRadius: 999,
                        background: "rgba(1,16,37,0.06)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${barPct}%`,
                          borderRadius: 999,
                          background:
                            i === 0
                              ? "#0065ED"
                              : `rgba(0, 101, 237, ${Math.max(0.28, 0.75 - i * 0.1)})`,
                        }}
                      />
                    </div>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
