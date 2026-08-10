"use client";

import React from "react";
import { useAllFormFields } from "@payloadcms/ui";

import { formatApplied } from "@/lib/admin-review";
import {
  ContactStrip,
  Pipeline,
  ReviewHeader,
  type ContactRow,
  type Stage,
} from "./review/parts";

/**
 * Review screen for the Inbox submission collections — contact inquiries,
 * solution inquiries and newsletter subscribers.
 *
 * One component drives all three, configured from each collection through
 * `admin.components.Field.clientProps`, because the job is identical every time:
 * see who submitted, read what they said, reach them, move them along. Before
 * this the three documents were a flat stack of text inputs with the visitor's
 * message rendered as an editable textarea and an IP hash sitting next to it,
 * which made reading a submission feel like auditing a database row.
 *
 * Registered as a `ui` field, so Payload keeps ownership of the form.
 */

export type FieldRef = { path: string; label: string };

export type InquiryReviewProps = {
  /** Lifecycle stages for the `status` field, in order. */
  stages: readonly Stage[];
  /** Wording above the stage buttons — "Pipeline" reads oddly for a mailing list. */
  stageLabel?: string;
  /** Field used as the heading; falls back to the email when empty. */
  titleField?: string;
  /** Fields joined into the dot-separated line under the heading. */
  metaFields?: FieldRef[];
  /** Fields shown in the contact strip. `email` is linked and copyable. */
  contactFields?: FieldRef[];
  /** Free-text field rendered as readable prose rather than an input. */
  messageField?: FieldRef;
  /** Short answers shown as a definition grid (wizard replies, source, …). */
  briefFields?: FieldRef[];
};

const InquiryReview: React.FC<InquiryReviewProps> = ({
  stages,
  stageLabel,
  titleField = "name",
  metaFields = [],
  contactFields = [],
  messageField,
  briefFields = [],
}) => {
  /* One subscription to the whole form rather than a hook per configured path:
     which paths this screen reads comes from props, and a hook loop over a
     prop-sized list is exactly the fragility React's rules warn about. */
  const [fields] = useAllFormFields();
  const read = (path: string): string => {
    const value = fields?.[path]?.value;
    return typeof value === "string" ? value.trim() : "";
  };

  const email = read("email");
  const title = read(titleField);
  const submitted = formatApplied(fields?.createdAt?.value);

  const meta = [
    ...metaFields.map((f) => read(f.path)).filter(Boolean),
    ...(submitted ? [`Submitted ${submitted}`] : []),
  ];

  /* When the address is the heading — newsletter subscribers carry no name —
     the link and the copy button move onto it, rather than repeating the same
     string in a strip directly underneath. */
  const titleIsEmail = titleField === "email" && email !== "";

  const rows: ContactRow[] = contactFields
    .map((f) => ({ ref: f, text: read(f.path) }))
    .filter(({ text }) => text !== "")
    .filter(({ ref }) => !(titleIsEmail && ref.path === "email"))
    .map(({ ref, text }) =>
      ref.path === "email"
        ? { label: ref.label, text, href: `mailto:${text}`, copy: text }
        : { label: ref.label, text, copy: text },
    );

  const brief = briefFields
    .map((f) => ({ ref: f, text: read(f.path) }))
    .filter(({ text }) => text !== "");
  const message = messageField ? read(messageField.path) : "";

  return (
    <div className="atcon-ar">
      <ReviewHeader
        title={title}
        fallbackTitle={email || "Unnamed submission"}
        meta={meta}
        titleHref={titleIsEmail ? `mailto:${email}` : undefined}
        titleCopy={
          titleIsEmail ? { value: email, label: "email address" } : undefined
        }
      >
        <Pipeline stages={stages} label={stageLabel} />
      </ReviewHeader>

      <ContactStrip rows={rows} />

      {messageField ? (
        <section className="atcon-ar__cv" aria-label={messageField.label}>
          <div className="atcon-ar__cvBar">
            <div className="atcon-ar__cvMeta">
              <span className="atcon-ar__cvName">{messageField.label}</span>
            </div>
          </div>
          {message ? (
            /* Pre-wrap, not a textarea: this is the visitor's words, and line
               breaks they typed are part of the meaning. */
            <p className="atcon-ar__message">{message}</p>
          ) : (
            <p className="atcon-ar__notice">
              They didn&apos;t write anything here.
            </p>
          )}
        </section>
      ) : null}

      {brief.length ? (
        <dl className="atcon-ar__brief">
          {brief.map(({ ref, text }) => (
            <div className="atcon-ar__briefItem" key={ref.path}>
              <dt className="atcon-ar__briefLabel">{ref.label}</dt>
              <dd className="atcon-ar__briefValue">{text}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
};

export default InquiryReview;
