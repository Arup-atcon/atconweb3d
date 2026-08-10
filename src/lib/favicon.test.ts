import { describe, expect, it } from "vitest";

import { BUILT_IN_FAVICON, faviconFrom } from "./favicon";

describe("faviconFrom", () => {
  it("falls back to the bundled SVG when no upload is set", () => {
    expect(faviconFrom(null)).toEqual({
      url: BUILT_IN_FAVICON,
      type: "image/svg+xml",
    });
    expect(faviconFrom(undefined).url).toBe(BUILT_IN_FAVICON);
  });

  it("falls back when the upload is a bare ID (depth: 0)", () => {
    expect(faviconFrom(42).url).toBe(BUILT_IN_FAVICON);
  });

  it("uses the uploaded file and its stored mimeType", () => {
    expect(
      faviconFrom({
        url: "/api/media/file/atcon-icon.png",
        mimeType: "image/png",
      }),
    ).toEqual({ url: "/api/media/file/atcon-icon.png", type: "image/png" });
  });

  it("infers the type from the extension when mimeType is missing", () => {
    expect(faviconFrom({ url: "/api/media/file/mark.svg" }).type).toBe(
      "image/svg+xml",
    );
    expect(faviconFrom({ url: "/api/media/file/mark.ico" }).type).toBe(
      "image/x-icon",
    );
  });

  it("ignores query strings when reading the extension", () => {
    expect(
      faviconFrom({ url: "https://cdn.example.com/mark.png?sig=abc123" }).type,
    ).toBe("image/png");
  });

  it("omits the type rather than guessing on an extensionless URL", () => {
    expect(faviconFrom({ url: "https://cdn.example.com/blob/9f2c" })).toEqual({
      url: "https://cdn.example.com/blob/9f2c",
    });
  });

  it("does not trust a non-image mimeType", () => {
    expect(
      faviconFrom({ url: "/api/media/file/mark.png", mimeType: "text/html" })
        .type,
    ).toBe("image/png");
  });
});
