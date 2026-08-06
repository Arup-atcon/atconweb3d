"use client";

import { useState } from "react";
import styles from "./CareerApplyForm.module.css";
import { EMAIL_RE } from "@/lib/forms-shared";

const MAX_BYTES = 5 * 1024 * 1024;

type Status = "idle" | "submitting" | "success" | "error";

export type CareerFormCopy = {
  heading?: string;
  note?: string;
  submitLabel?: string;
  email?: string;
  nameLabel?: string;
  namePlaceholder?: string;
  emailLabel?: string;
  emailPlaceholder?: string;
  cvLabel?: string;
  cvHint?: string;
  successTitle?: string;
  successBody?: string;
  submittingLabel?: string;
  validationError?: string;
  cvRequiredError?: string;
  cvSizeError?: string;
  networkError?: string;
  genericError?: string;
};

const D: Required<CareerFormCopy> = {
  heading: "Let's connect",
  note: "Opportunities evolve! If you didn’t find a match above, send us your resume and stay on our radar at careers@atconglobal.com",
  submitLabel: "Send Application",
  email: "careers@atconglobal.com",
  nameLabel: "Name",
  namePlaceholder: "John Smith",
  emailLabel: "Email",
  emailPlaceholder: "john@company.com",
  cvLabel: "Resume",
  cvHint: "Max file size: 5MB (PDF, DOC, DOCX)",
  successTitle: "Thanks — you’re on our radar.",
  successBody: "We’ll reach out if a role fits. Great people don’t wait long.",
  submittingLabel: "Sending…",
  validationError: "Please enter your name and a valid email.",
  cvRequiredError: "Please attach your CV.",
  cvSizeError: "CV exceeds 5 MB.",
  networkError: "Network error. Please try again.",
  genericError: "Something went wrong. Please try again.",
};

function t(copy: CareerFormCopy, key: keyof CareerFormCopy): string {
  const v = copy[key];
  return typeof v === "string" && v.trim() ? v : D[key];
}

export default function CareerApplyForm(copy: CareerFormCopy = {}) {
  const email = t(copy, "email");
  const note = t(copy, "note");
  const [name, setName] = useState("");
  const [emailValue, setEmailValue] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !EMAIL_RE.test(emailValue)) {
      setError(t(copy, "validationError"));
      setStatus("error");
      return;
    }
    if (!file) {
      setError(t(copy, "cvRequiredError"));
      setStatus("error");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(t(copy, "cvSizeError"));
      setStatus("error");
      return;
    }
    setStatus("submitting");
    setError("");
    const fd = new FormData();
    fd.append("fullName", name);
    fd.append("email", emailValue);
    fd.append("cv", file);
    fd.append("consentStored", "true");
    try {
      const res = await fetch("/api/forms/career/", {
        method: "POST",
        body: fd,
      });
      if (res.ok || res.status === 202) {
        setStatus("success");
      } else {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || t(copy, "genericError"));
        setStatus("error");
      }
    } catch {
      setError(t(copy, "networkError"));
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className={`${styles.card} ${styles.success}`}>
        <div className={styles.successMark} aria-hidden>
          ✓
        </div>
        <h2 className={styles.heading}>{t(copy, "successTitle")}</h2>
        <p className={styles.note}>{t(copy, "successBody")}</p>
      </div>
    );
  }

  return (
    <form className={styles.card} onSubmit={onSubmit} noValidate>
      <h2 className={styles.heading}>{t(copy, "heading")}</h2>
      <p className={styles.note}>
        {note.includes(email) ? (
          <>
            {note.split(email)[0]}
            <a href={`mailto:${email}`} className={styles.noteLink}>
              {email}
            </a>
            {note.split(email).slice(1).join(email)}
          </>
        ) : (
          <>
            {note}{" "}
            <a href={`mailto:${email}`} className={styles.noteLink}>
              {email}
            </a>
          </>
        )}
      </p>

      <label className={styles.field}>
        <span className={styles.label}>{t(copy, "nameLabel")}</span>
        <input
          className={styles.input}
          placeholder={t(copy, "namePlaceholder")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          required
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>{t(copy, "emailLabel")}</span>
        <input
          className={styles.input}
          type="email"
          placeholder={t(copy, "emailPlaceholder")}
          value={emailValue}
          onChange={(e) => setEmailValue(e.target.value)}
          autoComplete="email"
          required
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>{t(copy, "cvLabel")}</span>
        <input
          className={styles.file}
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          required
        />
        <span className={styles.hint}>{t(copy, "cvHint")}</span>
      </label>

      {status === "error" ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      <button
        className={styles.button}
        type="submit"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? (
          t(copy, "submittingLabel")
        ) : (
          <>
            {t(copy, "submitLabel")} <span aria-hidden>→</span>
          </>
        )}
      </button>
    </form>
  );
}
