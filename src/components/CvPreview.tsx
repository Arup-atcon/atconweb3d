"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useFormFields } from "@payloadcms/ui";

/**
 * Inline CV preview shown on the Career Application edit screen.
 *
 * Reads the live value of the `cv` form field (the linked media id), fetches
 * the populated media doc from the REST API, and renders a header card +
 * inline PDF iframe + Open/Download buttons.
 */
type MediaShape = {
  id: number | string;
  url?: string;
  filename?: string;
  mimeType?: string;
  filesize?: number;
};

function formatBytes(n?: number): string {
  if (!n || n <= 0) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

const CvPreview: React.FC = () => {
  // Subscribe to the cv field — value may be a number (id) or null.
  const cvValue = useFormFields(([fields]) => fields?.cv?.value ?? null);

  const cvId = useMemo<number | string | null>(() => {
    if (cvValue == null) return null;
    if (typeof cvValue === "object" && "id" in (cvValue as Record<string, unknown>)) {
      return (cvValue as { id: number | string }).id;
    }
    if (typeof cvValue === "number" || typeof cvValue === "string") return cvValue;
    return null;
  }, [cvValue]);

  const [media, setMedia] = useState<MediaShape | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!cvId) {
      setMedia(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/media/${cvId}?depth=0`, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((doc: MediaShape | null) => {
        if (!cancelled) setMedia(doc || null);
      })
      .catch(() => {
        if (!cancelled) setMedia(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cvId]);

  if (!cvId) {
    return (
      <div style={containerStyle}>
        <div style={emptyStyle}>
          <strong>No CV uploaded yet.</strong>
          <span style={{ opacity: 0.7 }}>
            Attach a file in the &quot;CV&quot; field below — preview will appear here
            after saving.
          </span>
        </div>
      </div>
    );
  }

  if (loading && !media) {
    return (
      <div style={containerStyle}>
        <div style={emptyStyle}>Loading CV…</div>
      </div>
    );
  }

  if (!media) {
    return (
      <div style={containerStyle}>
        <div style={emptyStyle}>
          <strong>Could not load CV.</strong>
          <span style={{ opacity: 0.7 }}>
            The linked media doc isn&apos;t accessible. Try re-uploading.
          </span>
        </div>
      </div>
    );
  }

  const url = media.url || "";
  const isPdf =
    media.mimeType === "application/pdf" ||
    (media.filename || "").toLowerCase().endsWith(".pdf");

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={{ minWidth: 0 }}>
          <div style={fileTitleStyle}>{media.filename || "CV"}</div>
          <div style={fileMetaStyle}>
            {media.mimeType || "file"}
            {media.filesize ? ` • ${formatBytes(media.filesize)}` : ""}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--style-primary"
              style={btnStyle}
            >
              Open CV ↗
            </a>
          ) : null}
          {url ? (
            <a
              href={url}
              download={media.filename || true}
              className="btn btn--style-secondary"
              style={{ ...btnStyle, background: "#fff", color: "#001025" }}
            >
              Download
            </a>
          ) : null}
        </div>
      </div>
      {isPdf && url ? (
        <iframe
          src={url}
          title={media.filename || "CV preview"}
          style={iframeStyle}
        />
      ) : (
        <div style={fallbackStyle}>
          Inline preview is only shown for PDFs. Use &quot;Open CV&quot; to view this
          file.
        </div>
      )}
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  marginBottom: 16,
  background: "var(--theme-elevation-50, #fff)",
  border: "1px solid var(--atcon-border, #dee5ef)",
  borderRadius: 14,
  overflow: "hidden",
  boxShadow: "0 1px 2px rgba(0, 16, 37, 0.04)",
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 16,
  padding: "14px 18px",
  borderBottom: "1px solid var(--atcon-border, #dee5ef)",
  background: "linear-gradient(180deg, #f8fafc 0%, #f3f6fb 100%)",
};

const fileTitleStyle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 600,
  color: "var(--atcon-ink, #001025)",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
};

const fileMetaStyle: React.CSSProperties = {
  fontSize: 12,
  color: "var(--atcon-muted, #4a5565)",
  marginTop: 2,
};

const btnStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  padding: "8px 16px",
  borderRadius: 999,
  fontSize: 13,
  fontWeight: 500,
  textDecoration: "none",
  whiteSpace: "nowrap",
};

const iframeStyle: React.CSSProperties = {
  width: "100%",
  height: 540,
  border: 0,
  background: "#f5f7fa",
  display: "block",
};

const fallbackStyle: React.CSSProperties = {
  padding: "18px",
  fontSize: 13,
  color: "var(--atcon-muted, #4a5565)",
  background: "#fbfcfe",
};

const emptyStyle: React.CSSProperties = {
  padding: "20px",
  display: "flex",
  flexDirection: "column",
  gap: 4,
  fontSize: 13,
  color: "var(--atcon-muted, #4a5565)",
};

export default CvPreview;
