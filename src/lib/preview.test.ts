import { describe, it, expect } from "vitest";
import { publicPathFor, buildPreviewUrl, parsePreviewParams } from "./preview";

describe("publicPathFor", () => {
  it("maps an insight slug to its public article path", () => {
    expect(publicPathFor("insights", "specialized-medical-ai")).toBe(
      "/insights/specialized-medical-ai",
    );
  });

  it("maps a page slug to the site root", () => {
    expect(publicPathFor("pages", "privacy-policy")).toBe("/privacy-policy");
  });

  it("falls back to the index path when slug is empty", () => {
    expect(publicPathFor("insights", "")).toBe("/insights");
    expect(publicPathFor("pages", "")).toBe("/");
  });
});

describe("buildPreviewUrl", () => {
  it("builds the preview route URL with an encoded public path", () => {
    expect(buildPreviewUrl("https://atconglobal.com", "insights", "foo")).toBe(
      "https://atconglobal.com/next/preview?collection=insights&path=%2Finsights%2Ffoo",
    );
  });

  it("trims a trailing slash on the server URL", () => {
    expect(buildPreviewUrl("https://x.com/", "pages", "p")).toBe(
      "https://x.com/next/preview?collection=pages&path=%2Fp",
    );
  });

  it("tolerates a missing server URL (relative)", () => {
    expect(buildPreviewUrl("", "pages", "p")).toBe(
      "/next/preview?collection=pages&path=%2Fp",
    );
  });
});

describe("parsePreviewParams", () => {
  const parse = (qs: string) => parsePreviewParams(new URLSearchParams(qs));

  it("accepts a valid collection + internal path", () => {
    expect(parse("collection=insights&path=/insights/foo")).toEqual({
      collection: "insights",
      path: "/insights/foo",
    });
  });

  it("rejects an unknown collection", () => {
    expect(parse("collection=users&path=/insights/foo")).toBeNull();
  });

  it("rejects a missing path", () => {
    expect(parse("collection=pages")).toBeNull();
  });

  it("rejects an open-redirect via protocol-relative path", () => {
    expect(parse("collection=pages&path=//evil.com")).toBeNull();
  });

  it("rejects an open-redirect via absolute URL", () => {
    expect(parse("collection=pages&path=https://evil.com")).toBeNull();
  });

  it("rejects a path that does not start with a slash", () => {
    expect(parse("collection=insights&path=insights/foo")).toBeNull();
  });
});
