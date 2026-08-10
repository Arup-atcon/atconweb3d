"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useField, useFormFields } from "@payloadcms/ui";

import { initials } from "@/lib/admin-review";

/**
 * Building blocks shared by the Inbox review screens (ApplicationReview and
 * InquiryReview).
 *
 * These exist so the two screens cannot drift apart: a career application and a
 * contact inquiry are the same job — read who got in touch, reach them, move
 * them along a pipeline — and reviewers switch between them all day. One set of
 * parts means one set of behaviours to get right, and one place to fix.
 *
 * Everything reads and writes Payload's form state, so the document stays under
 * Payload's control: Save, validation, access and versions all behave normally.
 */

/** One field's live value, untouched. */
export function useRawField(path: string): unknown {
  return useFormFields(([fields]) => fields?.[path]?.value ?? null);
}

/** One field's live value as a trimmed string ("" when absent or non-text). */
export function useTextField(path: string): string {
  const value = useRawField(path);
  return typeof value === "string" ? value.trim() : "";
}

export const CopyButton: React.FC<{ value: string; label: string }> = ({
  value,
  label,
}) => {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(() => {
    // The Clipboard API needs a secure context. The admin is https in
    // production but plain http on some local setups, so a rejection here has
    // to stay silent rather than throw at the reviewer.
    navigator.clipboard
      ?.writeText(value)
      .then(() => setCopied(true))
      .catch(() => undefined);
  }, [value]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <button
      type="button"
      className="atcon-ar__copy"
      onClick={copy}
      aria-label={`Copy ${label}`}
      title={`Copy ${label}`}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
};

export type Stage = { value: string; label: string };

/**
 * The pipeline / lifecycle control for the document's `status` field.
 *
 * Writes through `useField`, which marks the document dirty and leaves the
 * commit to Payload's Save button. Saving straight to the API from here would
 * quietly discard any other edit the reviewer has in progress.
 */
export const Pipeline: React.FC<{
  stages: readonly Stage[];
  label?: string;
}> = ({ stages, label = "Pipeline" }) => {
  const { value, setValue } = useField<string>({ path: "status" });
  /* The "press Save" line only appears once a stage was actually clicked —
     shown permanently it reads as an error state on a document nobody touched. */
  const [staged, setStaged] = useState(false);

  return (
    <div className="atcon-ar__pipeline">
      <span className="atcon-ar__pipelineLabel">{label}</span>
      <div className="atcon-ar__stages" role="group" aria-label={label}>
        {stages.map((stage) => {
          const active = value === stage.value;
          return (
            <button
              key={stage.value}
              type="button"
              className={`atcon-ar__stage is-${stage.value}${active ? " is-active" : ""}`}
              aria-pressed={active}
              onClick={() => {
                if (active) return;
                setValue(stage.value);
                setStaged(true);
              }}
            >
              {stage.label}
            </button>
          );
        })}
      </div>
      {staged ? (
        <span className="atcon-ar__hint" role="status">
          Stage changed — press Save to apply it.
        </span>
      ) : null}
    </div>
  );
};

export type HeaderNote = { text: string; tone?: "muted" | "good" | "bad" };

/** Avatar, title, a dot-separated meta line, an optional status note. */
export const ReviewHeader: React.FC<{
  title: string;
  fallbackTitle: string;
  meta?: string[];
  note?: HeaderNote | null;
  /** Makes the title itself the link — for records whose title IS the contact. */
  titleHref?: string;
  titleCopy?: { value: string; label: string };
  children?: React.ReactNode;
}> = ({
  title,
  fallbackTitle,
  meta = [],
  note,
  titleHref,
  titleCopy,
  children,
}) => {
  const shown = title || fallbackTitle;
  const parts = meta.filter((m) => m && m.trim() !== "");

  return (
    <header className="atcon-ar__head">
      <div className="atcon-ar__id">
        <span className="atcon-ar__avatar" aria-hidden="true">
          {initials(shown)}
        </span>
        <div className="atcon-ar__idText">
          <div className="atcon-ar__nameRow">
            <h2 className="atcon-ar__name">
              {titleHref ? <a href={titleHref}>{shown}</a> : shown}
            </h2>
            {titleCopy ? (
              <CopyButton value={titleCopy.value} label={titleCopy.label} />
            ) : null}
          </div>
          {parts.length ? (
            <p className="atcon-ar__role">
              {parts.map((part, i) => (
                <React.Fragment key={`${part}-${i}`}>
                  {i > 0 ? (
                    <span className="atcon-ar__dot" aria-hidden="true" />
                  ) : null}
                  {part}
                </React.Fragment>
              ))}
            </p>
          ) : null}
          {note?.text ? (
            <p
              className={`atcon-ar__scan is-${note.tone ?? "muted"}`}
              role={note.tone === "bad" ? "alert" : undefined}
            >
              {note.text}
            </p>
          ) : null}
        </div>
      </div>
      {children}
    </header>
  );
};

export type ContactRow = {
  label: string;
  text: string;
  href?: string;
  /** External links open in a new tab; mailto/tel must not. */
  external?: boolean;
  /** Value handed to the clipboard. Omit to drop the copy button. */
  copy?: string;
};

/**
 * The contact strip: one labelled, copyable detail per cell.
 *
 * With no rows and no `emptyMessage` this renders nothing — a newsletter
 * subscriber legitimately has nothing beyond the address in the heading,
 * whereas an application with no way to reply is worth saying out loud.
 */
export const ContactStrip: React.FC<{
  rows: ContactRow[];
  emptyMessage?: string;
}> = ({ rows, emptyMessage }) => {
  if (!rows.length && !emptyMessage) return null;

  return (
    <div className="atcon-ar__contact">
      {rows.length ? (
        rows.map((row) => (
          <div className="atcon-ar__row" key={row.label}>
            <span className="atcon-ar__rowLabel">{row.label}</span>
            {row.href ? (
              <a
                className="atcon-ar__rowValue"
                href={row.href}
                {...(row.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {row.text}
              </a>
            ) : (
              <span className="atcon-ar__rowValue">{row.text}</span>
            )}
            {row.copy ? (
              <CopyButton value={row.copy} label={row.label} />
            ) : null}
          </div>
        ))
      ) : (
        <p className="atcon-ar__empty">{emptyMessage}</p>
      )}
    </div>
  );
};
