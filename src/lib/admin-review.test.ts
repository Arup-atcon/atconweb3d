import { describe, expect, it } from "vitest";

import {
  cvFileHref,
  fileKind,
  formatApplied,
  formatBytes,
  initials,
  isPdf,
  linkedinParts,
} from "./admin-review";

describe("formatBytes", () => {
  it("returns an empty string for missing or zero sizes", () => {
    expect(formatBytes(undefined)).toBe("");
    expect(formatBytes(0)).toBe("");
  });

  it("scales through bytes, KB and MB", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatBytes(1024 * 1024 * 1.5)).toBe("1.50 MB");
  });
});

describe("formatApplied", () => {
  it("formats an ISO timestamp the same way regardless of the host locale", () => {
    // Pinned output is the point: SSR and the browser must agree or React
    // throws a hydration mismatch on the "Applied …" line.
    expect(formatApplied("2026-08-10T08:11:07.699Z")).toBe("10 Aug 2026");
  });

  it("does not shift the day for a late-evening UTC timestamp", () => {
    expect(formatApplied("2026-08-10T23:45:00.000Z")).toBe("10 Aug 2026");
  });

  it("returns an empty string for missing or unparseable values", () => {
    expect(formatApplied(null)).toBe("");
    expect(formatApplied(undefined)).toBe("");
    expect(formatApplied("not a date")).toBe("");
  });
});

describe("initials", () => {
  it("takes the first letter of the first two words", () => {
    expect(initials("Arup Biswas")).toBe("AB");
    expect(initials("ada lovelace king")).toBe("AL");
  });

  it("handles a single name and stray whitespace", () => {
    expect(initials("  Prince  ")).toBe("P");
  });

  it("falls back to a dash when the name is empty", () => {
    expect(initials("")).toBe("—");
    expect(initials("   ")).toBe("—");
  });
});

describe("linkedinParts", () => {
  it("returns null for an empty field", () => {
    expect(linkedinParts("")).toBeNull();
    expect(linkedinParts("  ")).toBeNull();
  });

  it("adds https to a bare profile path", () => {
    expect(linkedinParts("linkedin.com/in/someone")).toEqual({
      href: "https://linkedin.com/in/someone",
      label: "linkedin.com/in/someone",
    });
  });

  it("keeps an existing scheme and strips www from the label", () => {
    expect(linkedinParts("https://www.linkedin.com/in/someone/")).toEqual({
      href: "https://www.linkedin.com/in/someone/",
      label: "linkedin.com/in/someone",
    });
  });

  it("does not produce a double slash from a leading slash", () => {
    expect(linkedinParts("/in/someone")?.href).toBe("https://in/someone");
  });
});

describe("cvFileHref", () => {
  it("returns an empty string when there is no media", () => {
    expect(cvFileHref(null)).toBe("");
  });

  it("prefers Payload's same-origin file route over a blob URL", () => {
    expect(
      cvFileHref({
        filename: "cv.pdf",
        url: "https://acct.blob.core.windows.net/media/cv.pdf",
      }),
    ).toBe("/api/media/file/cv.pdf");
  });

  it("encodes filenames that contain spaces or unicode", () => {
    expect(cvFileHref({ filename: "Jane Doe CV.pdf" })).toBe(
      "/api/media/file/Jane%20Doe%20CV.pdf",
    );
  });

  it("falls back to the stored url when the filename is unknown", () => {
    expect(cvFileHref({ url: "https://example.com/cv.pdf" })).toBe(
      "https://example.com/cv.pdf",
    );
  });
});

describe("fileKind", () => {
  it("names Office formats instead of printing their mime type", () => {
    expect(
      fileKind({
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
    ).toBe("Word document");
    expect(fileKind({ mimeType: "application/msword" })).toBe("Word document");
    expect(fileKind({ mimeType: "application/pdf" })).toBe("PDF");
  });

  it("falls back to the extension when the mime type is unknown", () => {
    expect(
      fileKind({ filename: "cv.docx", mimeType: "application/x-weird" }),
    ).toBe("Word document");
    expect(fileKind({ filename: "cv.pages" })).toBe("PAGES");
  });

  it("says 'file' when it knows nothing", () => {
    expect(fileKind(null)).toBe("file");
    expect(fileKind({})).toBe("file");
  });
});

describe("isPdf", () => {
  it("detects PDFs by mime type or extension", () => {
    expect(isPdf({ mimeType: "application/pdf" })).toBe(true);
    expect(isPdf({ filename: "Resume.PDF" })).toBe(true);
  });

  it("rejects everything else", () => {
    expect(isPdf(null)).toBe(false);
    expect(
      isPdf({
        filename: "cv.docx",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
    ).toBe(false);
  });
});
