import { describe, expect, it } from "vitest";
import { isReservedPageSlug, slugifyPagePath } from "./page-slugs";

describe("page-slugs", () => {
  it("slugifies titles", () => {
    expect(slugifyPagePath("About Us")).toBe("about-us");
    expect(slugifyPagePath("/Services/AI/")).toBe("services-ai");
  });

  it("blocks reserved main routes", () => {
    expect(isReservedPageSlug("career")).toBe(true);
    expect(isReservedPageSlug("contact-us")).toBe(true);
    expect(isReservedPageSlug("about-us")).toBe(false);
  });
});
