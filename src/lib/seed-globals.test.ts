import { describe, expect, it } from "vitest";

import {
  isBootstrapDefault,
  normalizeCmsText,
  rowHasRealContent,
} from "./seed-globals";

describe("normalizeCmsText", () => {
  it("straightens curly apostrophes", () => {
    expect(normalizeCmsText("Let’s talk")).toBe("let's talk");
  });
});

describe("rowHasRealContent", () => {
  it("treats missing rows as empty", () => {
    expect(rowHasRealContent("contact_page", ["hero_title"], null)).toBe(false);
  });

  it("treats Payload contact default as empty so seed can fill", () => {
    expect(
      rowHasRealContent("contact_page", ["hero_title"], {
        hero_title: "Let's Simplify What's Slowing You Down",
      }),
    ).toBe(false);
    expect(
      isBootstrapDefault(
        "contact_page",
        "hero_title",
        "Let’s Simplify What’s Slowing You Down",
      ),
    ).toBe(true);
  });

  it("keeps seeded contact hero", () => {
    expect(
      rowHasRealContent("contact_page", ["hero_title"], {
        hero_title: "Let’s talk about what’s next.",
      }),
    ).toBe(true);
  });

  it("keeps editor-written titles", () => {
    expect(
      rowHasRealContent("contact_page", ["hero_title"], {
        hero_title: "Contact the ATCON team",
      }),
    ).toBe(true);
  });
});
