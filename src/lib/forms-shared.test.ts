import { describe, expect, it } from "vitest";
import { EMAIL_RE, HONEYPOT_FIELD, isEmail } from "./forms-shared";
import { __resetRateLimit, clientIp, guardSubmission } from "./form-guard";

describe("forms-shared", () => {
  it("exports honeypot field name", () => {
    expect(HONEYPOT_FIELD).toBe("website");
  });

  it.each([
    ["a@b.co", true],
    ["name+tag@atconglobal.com", true],
    ["not-an-email", false],
    ["@nope.com", false],
    ["spaces @x.com", false],
    ["", false],
    [null, false],
  ])("isEmail(%j) → %s", (value, expected) => {
    expect(isEmail(value)).toBe(expected);
  });

  it("EMAIL_RE matches pragmatic addresses", () => {
    expect(EMAIL_RE.test("ok@example.com")).toBe(true);
    expect(EMAIL_RE.test("a b@c.d")).toBe(false);
  });
});

describe("form-guard", () => {
  it("reads client IP from x-forwarded-for", () => {
    const req = new Request("http://localhost/api/forms/contact", {
      headers: { "x-forwarded-for": "198.51.100.10, 10.0.0.1" },
    });
    expect(clientIp(req)).toBe("198.51.100.10");
  });

  it("rejects filled honeypot", async () => {
    __resetRateLimit();
    const req = new Request("http://localhost/api/forms/contact", {
      headers: { "x-forwarded-for": "198.51.100.1" },
    });
    const r = await guardSubmission(req, "http://spam");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.status).toBe(400);
  });

  it("allows empty honeypot", async () => {
    __resetRateLimit();
    const req = new Request("http://localhost/api/forms/contact", {
      headers: { "x-forwarded-for": "198.51.100.2" },
    });
    const r = await guardSubmission(req, "");
    expect(r.ok).toBe(true);
  });

  it("rate-limits after MAX_PER_WINDOW hits", async () => {
    __resetRateLimit();
    const ip = "198.51.100.99";
    const req = () =>
      new Request("http://localhost/api/forms/contact", {
        headers: { "x-forwarded-for": ip },
      });

    for (let i = 0; i < 5; i++) {
      const r = await guardSubmission(req(), "");
      expect(r.ok).toBe(true);
    }
    const blocked = await guardSubmission(req(), "");
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.status).toBe(429);

    __resetRateLimit();
  });
});
