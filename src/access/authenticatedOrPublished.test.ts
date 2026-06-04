import { describe, it, expect } from "vitest";
import { authenticatedOrPublished } from "./authenticatedOrPublished";

// The access fn receives a Payload request arg; only `req.user` matters here.
const call = (user: unknown) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  authenticatedOrPublished({ req: { user } } as any);

describe("authenticatedOrPublished", () => {
  it("grants full read access to a logged-in user (drafts included)", () => {
    expect(call({ id: 1, email: "a@b.com" })).toBe(true);
  });

  it("restricts anonymous reads to published documents", () => {
    expect(call(null)).toEqual({ _status: { equals: "published" } });
  });
});
