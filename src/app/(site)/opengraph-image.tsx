import { ImageResponse } from "next/og";

import { getSiteSettings, pick } from "@/lib/cms";
import { SITE_URL, siteName } from "@/lib/seo";

/**
 * Default social-share card for the site (Open Graph + Twitter).
 *
 * Generated at request time by next/og so the headline tracks the CMS instead
 * of being a baked PNG somebody has to re-export. Individual routes can
 * override this by adding their own opengraph-image file.
 *
 * Fonts: next/og cannot use next/font, and fetching a webfont here would add a
 * network hop to every crawl, so this deliberately uses the system sans stack —
 * the card is typographic and reads cleanly without Geist.
 */

export const alt = "ATCON — a trusted tech partner for business-led innovation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const s = await getSiteSettings();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const seo = ((s as any)?.seoDefaults ?? {}) as Record<string, unknown>;

  const heading = pick(
    seo.ogHeading ?? seo.defaultTitle,
    "A trusted tech partner for business-led innovation",
  ).replace(/\s*—\s*Atcon\s*$/i, "");
  const brand = siteName(s).toUpperCase();
  // Shown as the card's footer; derived so it can never contradict the
  // canonical origin the rest of the metadata uses.
  const domain = new URL(SITE_URL).host;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "#001025",
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, Helvetica, Arial, sans-serif",
      }}
    >
      {/* brand gradient hairline along the top */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          background:
            "linear-gradient(90deg, #84BC88 0%, #196CDD 55%, #EBFF39 100%)",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span
          style={{
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: "0.18em",
            color: "#FFFFFF",
          }}
        >
          {brand}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div
          style={{
            fontSize: 68,
            lineHeight: 1.06,
            fontWeight: 500,
            color: "#FFFFFF",
            maxWidth: 940,
            display: "flex",
          }}
        >
          {heading}
        </div>
        <div
          style={{
            fontSize: 28,
            color: "rgba(255,255,255,0.62)",
            display: "flex",
          }}
        >
          {domain}
        </div>
      </div>
    </div>,
    size,
  );
}
