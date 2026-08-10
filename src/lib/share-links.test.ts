import { describe, expect, it } from "vitest";

import { shareTargets } from "./share-links";

const URL_UNDER_TEST = "https://atconglobal.com/insights/ai-roi-question/";

describe("shareTargets", () => {
  it("offers LinkedIn, X and Facebook — and never Instagram", () => {
    const names = shareTargets(URL_UNDER_TEST).map((t) => t.name);
    expect(names).toEqual(["linkedin", "x", "facebook"]);
  });

  it("never emits a placeholder href", () => {
    for (const target of shareTargets(URL_UNDER_TEST, "Title")) {
      expect(target.href).not.toBe("#");
      expect(target.href.startsWith("https://")).toBe(true);
    }
  });

  it("percent-encodes the article URL into the query", () => {
    const [linkedin] = shareTargets(URL_UNDER_TEST);
    expect(linkedin.href).toBe(
      "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fatconglobal.com%2Finsights%2Fai-roi-question%2F",
    );
  });

  it("passes the title to X and encodes it", () => {
    const x = shareTargets(URL_UNDER_TEST, "AI & ROI")[1];
    expect(x.href).toContain("&text=AI%20%26%20ROI");
  });

  it("omits the text parameter when there is no title", () => {
    expect(shareTargets(URL_UNDER_TEST)[1].href).not.toContain("text=");
    expect(shareTargets(URL_UNDER_TEST, "   ")[1].href).not.toContain("text=");
  });
});
