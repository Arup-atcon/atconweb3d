"use client";

import React, { useEffect, useMemo, useState } from "react";

import {
  cvFileHref,
  fileKind,
  formatApplied,
  formatBytes,
  isPdf,
  linkedinParts,
  type CvMedia,
} from "@/lib/admin-review";
import {
  ContactStrip,
  Pipeline,
  ReviewHeader,
  useRawField,
  useTextField,
  type ContactRow,
  type HeaderNote,
  type Stage,
} from "./review/parts";

/**
 * Career application review screen.
 *
 * Registered as a `ui` field at the top of the document, so Payload still owns
 * the form: Save, validation, access control and versions all behave normally.
 *
 * Replaces components/CvPreview.tsx, which showed the file but left the actual
 * review work — who applied, for what, how to reach them, where they are in the
 * pipeline — spread across three tabs of raw inputs.
 */

type MediaShape = CvMedia & { id: number | string };

const PIPELINE: readonly Stage[] = [
  { value: "new", label: "New" },
  { value: "reviewing", label: "Reviewing" },
  { value: "contacted", label: "Contacted" },
  { value: "rejected", label: "Rejected" },
  { value: "hired", label: "Hired" },
];

const SCAN_NOTE: Record<string, HeaderNote> = {
  pending: { text: "CV scan pending", tone: "muted" },
  clean: { text: "CV scanned clean", tone: "good" },
  infected: { text: "CV flagged as infected", tone: "bad" },
};

const ApplicationReview: React.FC = () => {
  const fullName = useTextField("fullName");
  const email = useTextField("email");
  const phone = useTextField("phone");
  const linkedin = useTextField("linkedin");
  const role = useTextField("role");
  const scanStatus = useTextField("scanStatus");
  const submittedAt = useRawField("submittedAt");
  const cvValue = useRawField("cv");

  const cvId = useMemo<number | string | null>(() => {
    if (cvValue == null) return null;
    if (
      typeof cvValue === "object" &&
      "id" in (cvValue as Record<string, unknown>)
    ) {
      return (cvValue as { id: number | string }).id;
    }
    if (typeof cvValue === "number" || typeof cvValue === "string") {
      return cvValue;
    }
    return null;
  }, [cvValue]);

  const [media, setMedia] = useState<MediaShape | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!cvId) {
      setMedia(null);
      setFailed(false);
      return;
    }
    let cancelled = false;
    setFailed(false);
    fetch(`/api/media/${cvId}?depth=0`, { credentials: "same-origin" })
      .then((r) =>
        r.ok ? r.json() : Promise.reject(new Error(String(r.status))),
      )
      .then((doc: MediaShape) => {
        if (!cancelled) setMedia(doc ?? null);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [cvId]);

  const url = cvFileHref(media);
  const canEmbed = isPdf(media);
  const infected = scanStatus === "infected";
  const link = linkedinParts(linkedin);
  const applied = formatApplied(submittedAt);

  const rows: ContactRow[] = [];
  if (email) {
    rows.push({
      label: "Email",
      text: email,
      href: `mailto:${email}?subject=${encodeURIComponent(
        role
          ? `Your application for ${role} at ATCON`
          : "Your ATCON application",
      )}`,
      copy: email,
    });
  }
  if (phone) {
    rows.push({
      label: "Phone",
      text: phone,
      href: `tel:${phone.replace(/\s+/g, "")}`,
      copy: phone,
    });
  }
  if (link) {
    rows.push({
      label: "LinkedIn",
      text: link.label,
      href: link.href,
      external: true,
      copy: link.href,
    });
  }

  return (
    <div className="atcon-ar">
      <ReviewHeader
        title={fullName}
        fallbackTitle="Unnamed applicant"
        meta={[
          role || "No role recorded",
          ...(applied ? [`Applied ${applied}`] : []),
        ]}
        note={
          scanStatus ? (SCAN_NOTE[scanStatus] ?? { text: scanStatus }) : null
        }
      >
        <Pipeline stages={PIPELINE} />
      </ReviewHeader>

      <ContactStrip
        rows={rows}
        emptyMessage="No contact details on this application yet."
      />

      <section className="atcon-ar__cv" aria-label="CV">
        <div className="atcon-ar__cvBar">
          <div className="atcon-ar__cvMeta">
            <span className="atcon-ar__cvName">
              {media?.filename || (cvId ? "CV" : "No CV attached")}
            </span>
            {media ? (
              <span className="atcon-ar__cvSub">
                {fileKind(media)}
                {media.filesize ? ` · ${formatBytes(media.filesize)}` : ""}
              </span>
            ) : null}
          </div>
          {url && !infected ? (
            <div className="atcon-ar__cvActions">
              <a
                className="atcon-ar__btn atcon-ar__btn--primary"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open CV
              </a>
              <a
                className="atcon-ar__btn"
                href={url}
                download={media?.filename || true}
              >
                Download
              </a>
            </div>
          ) : null}
        </div>

        {/* Never inline a file the scanner flagged — opening it stays a
            deliberate act, not something a page visit triggers. */}
        {infected ? (
          <p className="atcon-ar__notice is-danger" role="alert">
            This file is flagged as infected. Preview and download are disabled.
            Clear the scan status only after the file has been verified.
          </p>
        ) : !cvId ? (
          <p className="atcon-ar__notice">
            No CV is attached. Add one in the CV file tab — the preview appears
            here once the document is saved.
          </p>
        ) : failed ? (
          <p className="atcon-ar__notice">
            The linked file could not be loaded. It may have been deleted from
            Media — re-upload the CV to restore it.
          </p>
        ) : !media ? (
          /* Covers both the fetch in flight and the server-rendered first paint,
             where the effect has not run yet. Claiming failure there would put an
             error on screen every time the page opens. */
          <p className="atcon-ar__notice">Loading CV…</p>
        ) : canEmbed && url ? (
          <iframe
            className="atcon-ar__frame"
            /* PDF open parameters: fit the page to the frame width and skip the
               thumbnail rail, so the CV is readable on arrival instead of a
               50%-zoom page floating in grey. Viewers that don't understand the
               fragment ignore it. */
            src={`${url}#view=FitH&navpanes=0`}
            title={media.filename || "CV preview"}
          />
        ) : (
          <p className="atcon-ar__notice">
            Inline preview only works for PDFs. Use Open CV or Download to read
            this {fileKind(media).toLowerCase()}.
          </p>
        )}
      </section>
    </div>
  );
};

export default ApplicationReview;
