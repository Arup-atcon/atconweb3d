import { describe, it, expect } from "vitest";

import {
  absoluteUrl,
  breadcrumbSchema,
  buildPageMetadata,
  canonicalPath,
  canonicalUrl,
  faqSchema,
  jobPostingSchema,
  ogImageFrom,
  organizationLogo,
  readSeoGroup,
  siteName,
  SITE_URL,
} from "./seo";
import type { SiteSetting } from "@/payload-types";

/** Cast helper: these tests only populate the fields under test. */
const settings = (partial: Record<string, unknown>): SiteSetting =>
  partial as unknown as SiteSetting;

/* These tests cover the pure logic — path normalization and schema shape. The
   origin itself is environment-dependent, so assertions compare against
   canonicalUrl("/") rather than hardcoding a hostname. */

describe("siteName", () => {
  it("falls back to the bundled brand name with no CMS value", () => {
    expect(siteName(null)).toBe("Atcon");
    expect(siteName(settings({ seoDefaults: {} }))).toBe("Atcon");
    expect(siteName(settings({ seoDefaults: { siteName: "   " } }))).toBe(
      "Atcon",
    );
  });

  it("prefers the editor's value", () => {
    expect(
      siteName(settings({ seoDefaults: { siteName: "ATCON Global" } })),
    ).toBe("ATCON Global");
  });
});

describe("organizationLogo", () => {
  /* Google renders this logo on a white background and wants 112x112 minimum,
     so the white-filled bundled lockup is a last resort, never a preference. */
  it("uses the bundled lockup only when the CMS has no logo at all", () => {
    expect(organizationLogo(null)).toEqual({
      "@type": "ImageObject",
      url: absoluteUrl("/assets/atcon-logo.svg"),
    });
  });

  it("prefers the dedicated SEO logo over the header logo", () => {
    const logo = organizationLogo(
      settings({
        seoDefaults: {
          organizationLogo: {
            url: "/api/media/file/seo.png",
            width: 512,
            height: 512,
          },
        },
        header: { logo: { url: "/api/media/file/header.svg" } },
      }),
    );
    expect(logo.url).toBe(absoluteUrl("/api/media/file/seo.png"));
    expect(logo).toMatchObject({ width: 512, height: 512 });
  });

  it("falls back to the header logo when no SEO logo is set", () => {
    expect(
      organizationLogo(
        settings({ header: { logo: { url: "/api/media/file/header.png" } } }),
      ).url,
    ).toBe(absoluteUrl("/api/media/file/header.png"));
  });

  it("declares contentUrl alongside url so parsers agree on the file", () => {
    const logo = organizationLogo(
      settings({ seoDefaults: { organizationLogo: { url: "/x.png" } } }),
    );
    expect(logo.contentUrl).toBe(logo.url);
  });

  it("omits dimensions the upload does not carry", () => {
    const logo = organizationLogo(
      settings({ seoDefaults: { organizationLogo: { url: "/x.svg" } } }),
    );
    expect(logo).not.toHaveProperty("width");
    expect(logo).not.toHaveProperty("height");
  });
});

describe("canonicalPath", () => {
  it("adds the trailing slash next.config.ts enforces", () => {
    // Without this the canonical 308-redirects to the slashed URL, so the tag
    // disagrees with the URL actually served.
    expect(canonicalPath("/career")).toBe("/career/");
    expect(canonicalPath("/insights/ai-roi-question")).toBe(
      "/insights/ai-roi-question/",
    );
  });

  it("leaves an already-slashed path alone", () => {
    expect(canonicalPath("/career/")).toBe("/career/");
  });

  it("keeps the root as a bare slash", () => {
    expect(canonicalPath("/")).toBe("/");
    expect(canonicalPath("")).toBe("/");
  });

  it("adds a missing leading slash", () => {
    expect(canonicalPath("career")).toBe("/career/");
  });

  it("puts the slash before the query string, not after it", () => {
    expect(canonicalPath("/insights?category=ai")).toBe(
      "/insights/?category=ai",
    );
  });
});

describe("canonicalUrl", () => {
  it("produces an absolute URL on one consistent origin", () => {
    const root = canonicalUrl("/");
    expect(root).toMatch(/^https?:\/\/[^/]+\/$/);
    expect(canonicalUrl("/career")).toBe(`${root}career/`);
  });
});

describe("absoluteUrl", () => {
  it("rewrites legacy brand hosts onto SITE_URL so OG/canonical stay one domain", () => {
    expect(absoluteUrl("https://atcon.com/api/media/file/x.jpg")).toBe(
      `${SITE_URL}/api/media/file/x.jpg`,
    );
    expect(absoluteUrl("https://atcon.io/api/media/file/x.jpg")).toBe(
      `${SITE_URL}/api/media/file/x.jpg`,
    );
  });

  it("leaves real external hosts alone (Azure Blob, CDNs)", () => {
    const blob = "https://example.blob.core.windows.net/media/cover.jpg?sig=1";
    expect(absoluteUrl(blob)).toBe(blob);
  });
});

describe("readSeoGroup", () => {
  it("reads the page globals' title/description naming", () => {
    expect(readSeoGroup({ title: "A", description: "B" })).toEqual({
      title: "A",
      description: "B",
      ogImage: undefined,
      noIndex: false,
    });
  });

  it("reads the Pages collection's metaTitle/metaDescription naming", () => {
    const seo = readSeoGroup({ metaTitle: "A", metaDescription: "B" });
    expect(seo.title).toBe("A");
    expect(seo.description).toBe("B");
  });

  it("treats whitespace-only CMS values as absent so fallbacks win", () => {
    const seo = readSeoGroup({ title: "   ", description: "\n" });
    expect(seo.title).toBeUndefined();
    expect(seo.description).toBeUndefined();
  });

  it("survives a null or missing group", () => {
    expect(readSeoGroup(null).noIndex).toBe(false);
    expect(readSeoGroup(undefined).title).toBeUndefined();
  });
});

describe("ogImageFrom", () => {
  it("makes the URL absolute and carries the dimensions through", () => {
    const img = ogImageFrom(
      { url: "/api/media/file/card.jpg", width: 1200, height: 630 },
      "Alt text",
    );
    expect(img?.url).toBe(`${canonicalUrl("/")}api/media/file/card.jpg`);
    expect(img).toMatchObject({ width: 1200, height: 630, alt: "Alt text" });
  });

  it("returns undefined for an unpopulated relation, so the page falls back", () => {
    expect(ogImageFrom(null)).toBeUndefined();
    expect(ogImageFrom(42)).toBeUndefined();
    expect(ogImageFrom({})).toBeUndefined();
  });
});

describe("buildPageMetadata", () => {
  it("sets a canonical and an absolute og:url for the same path", () => {
    const md = buildPageMetadata({ path: "/career", title: "Careers" });
    expect(md.alternates?.canonical).toBe("/career/");
    expect(md.openGraph?.url).toBe(canonicalUrl("/career"));
  });

  it("restates siteName and locale on every page", () => {
    // Next.js REPLACES a parent layout's openGraph object rather than merging
    // it, so anything not restated here vanishes from the page's tags.
    const og = buildPageMetadata({ path: "/career" }).openGraph as Record<
      string,
      unknown
    >;
    expect(og.siteName).toBe("Atcon");
    expect(og.locale).toBe("en_US");
  });

  it("runs titles through the layout template unless asked not to", () => {
    expect(buildPageMetadata({ path: "/x", title: "T" }).title).toBe("T");
    expect(
      buildPageMetadata({ path: "/x", title: "T", titleAbsolute: true }).title,
    ).toEqual({ absolute: "T" });
  });

  it("emits noindex but keeps follow, so link equity still flows", () => {
    const md = buildPageMetadata({ path: "/x", noIndex: true });
    expect(md.robots).toEqual({ index: false, follow: true });
  });

  it("omits robots entirely when the page is indexable", () => {
    // Left unset so the root layout's index/follow + googleBot directives apply.
    expect(buildPageMetadata({ path: "/x" }).robots).toBeUndefined();
  });

  it("adds article fields only for the article type", () => {
    const article = buildPageMetadata({
      path: "/insights/a",
      ogType: "article",
      article: { publishedTime: "2026-01-01", authors: ["Elena Rossi"] },
    }).openGraph as Record<string, unknown>;
    expect(article.publishedTime).toBe("2026-01-01");

    const page = buildPageMetadata({
      path: "/x",
      article: { publishedTime: "2026-01-01" },
    }).openGraph as Record<string, unknown>;
    expect(page.publishedTime).toBeUndefined();
  });
});

describe("breadcrumbSchema", () => {
  it("numbers positions from 1 and uses canonical URLs", () => {
    const bc = breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Insights", path: "/insights" },
    ]);
    expect(bc.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: canonicalUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Insights",
        item: canonicalUrl("/insights"),
      },
    ]);
  });
});

describe("faqSchema", () => {
  it("wraps each pair as a Question with an acceptedAnswer", () => {
    const faq = faqSchema([{ question: "Q?", answer: "A." }]) as {
      mainEntity: Record<string, unknown>[];
    };
    expect(faq.mainEntity[0]).toEqual({
      "@type": "Question",
      name: "Q?",
      acceptedAnswer: { "@type": "Answer", text: "A." },
    });
  });
});

describe("jobPostingSchema", () => {
  const job = {
    id: 7,
    title: "Business Analyst",
    description: "Own the discovery phase.",
    department: "Engineering",
    datePosted: "2026-03-01T00:00:00.000Z",
  };

  it("maps a Remote location to TELECOMMUTE, per Google's remote-job guidance", () => {
    const s = jobPostingSchema({ ...job, location: "Remote" }, null) as Record<
      string,
      unknown
    >;
    expect(s.jobLocationType).toBe("TELECOMMUTE");
    expect(s.jobLocation).toBeUndefined();
  });

  it("maps a city to a physical jobLocation instead", () => {
    const s = jobPostingSchema(
      { ...job, location: "Brussels, Belgium" },
      null,
    ) as Record<string, unknown>;
    expect(s.jobLocationType).toBeUndefined();
    expect(s.jobLocation).toMatchObject({
      "@type": "Place",
      address: { addressLocality: "Brussels, Belgium" },
    });
  });

  it("gives each posting a distinct @id so they don't collapse into one", () => {
    const a = jobPostingSchema({ ...job, id: 1 }, null)["@id"];
    const b = jobPostingSchema({ ...job, id: 2 }, null)["@id"];
    expect(a).not.toBe(b);
  });

  it("omits datePosted rather than inventing one", () => {
    const s = jobPostingSchema(
      { id: 1, title: "T", description: "D" },
      null,
    ) as Record<string, unknown>;
    expect(s.datePosted).toBeUndefined();
  });
});
