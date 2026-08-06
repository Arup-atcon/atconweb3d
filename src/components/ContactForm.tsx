"use client";

import { useState } from "react";
import { DM_Sans } from "next/font/google";
import { HONEYPOT_FIELD, EMAIL_RE } from "@/lib/forms-shared";
import styles from "./ContactForm.module.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-dm-sans",
});

type Status = "idle" | "submitting" | "success" | "error";

export type ContactFormCopy = {
  heading?: string;
  subheading?: string;
  nameLabel?: string;
  namePlaceholder?: string;
  emailLabel?: string;
  emailPlaceholder?: string;
  companyLabel?: string;
  companyPlaceholder?: string;
  roleLabel?: string;
  rolePlaceholder?: string;
  challengeLabel?: string;
  challengePlaceholder?: string;
  note?: string;
  validationError?: string;
  networkError?: string;
  genericError?: string;
  submittingLabel?: string;
  submitLabel?: string;
  successTitle?: string;
  successBody?: string;
};

const DEFAULTS: Required<ContactFormCopy> = {
  heading: "Share your challenge.",
  subheading: "We review every inquiry personally.",
  nameLabel: "Name",
  namePlaceholder: "John Smith",
  emailLabel: "Email",
  emailPlaceholder: "your@email.com",
  companyLabel: "Company",
  companyPlaceholder: "Company name",
  roleLabel: "Role",
  rolePlaceholder: "Your role",
  challengeLabel: "Brief description of your challenge",
  challengePlaceholder: "Tell us what you’re facing…",
  note: "• We review every inquiry personally.",
  validationError:
    "Please fill in your name, a valid email, and your challenge.",
  networkError: "Network error. Please try again.",
  genericError: "Something went wrong. Please try again.",
  submittingLabel: "Sending…",
  submitLabel: "Send Inquiry",
  successTitle: "Thank you.",
  successBody:
    "Your inquiry is in. We review every message personally and will get back to you shortly.",
};

function c(copy: ContactFormCopy, key: keyof ContactFormCopy): string {
  const v = copy[key];
  return typeof v === "string" && v.trim() ? v : DEFAULTS[key];
}

export default function ContactForm(copy: ContactFormCopy = {}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    role: "",
    challenge: "",
    [HONEYPOT_FIELD]: "",
  });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !form.name.trim() ||
      !EMAIL_RE.test(form.email) ||
      !form.challenge.trim()
    ) {
      setError(c(copy, "validationError"));
      setStatus("error");
      return;
    }
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/forms/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok || res.status === 202) {
        setStatus("success");
      } else {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || c(copy, "genericError"));
        setStatus("error");
      }
    } catch {
      setError(c(copy, "networkError"));
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className={`${dmSans.variable} ${styles.card} ${styles.success}`}>
        <div className={styles.successMark} aria-hidden>
          ✓
        </div>
        <h2 className={styles.heading}>{c(copy, "successTitle")}</h2>
        <p className={styles.sub}>{c(copy, "successBody")}</p>
      </div>
    );
  }

  return (
    <form
      className={`${dmSans.variable} ${styles.card}`}
      onSubmit={onSubmit}
      noValidate
    >
      <h2 className={styles.heading}>{c(copy, "heading")}</h2>
      <p className={styles.sub}>{c(copy, "subheading")}</p>

      <input
        type="text"
        name={HONEYPOT_FIELD}
        value={form[HONEYPOT_FIELD]}
        onChange={set(HONEYPOT_FIELD)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-9999px",
          width: 1,
          height: 1,
          opacity: 0,
        }}
      />

      <div className={styles.grid}>
        <Field label={c(copy, "nameLabel")}>
          <input
            className={styles.input}
            placeholder={c(copy, "namePlaceholder")}
            value={form.name}
            onChange={set("name")}
            autoComplete="name"
            required
          />
        </Field>
        <Field label={c(copy, "emailLabel")}>
          <input
            className={styles.input}
            type="email"
            placeholder={c(copy, "emailPlaceholder")}
            value={form.email}
            onChange={set("email")}
            autoComplete="email"
            required
          />
        </Field>
      </div>

      <Field label={c(copy, "companyLabel")}>
        <input
          className={styles.input}
          placeholder={c(copy, "companyPlaceholder")}
          value={form.company}
          onChange={set("company")}
          autoComplete="organization"
        />
      </Field>

      <Field label={c(copy, "roleLabel")}>
        <input
          className={styles.input}
          placeholder={c(copy, "rolePlaceholder")}
          value={form.role}
          onChange={set("role")}
          autoComplete="organization-title"
        />
      </Field>

      <Field label={c(copy, "challengeLabel")}>
        <textarea
          className={`${styles.input} ${styles.textarea}`}
          placeholder={c(copy, "challengePlaceholder")}
          value={form.challenge}
          onChange={set("challenge")}
          rows={3}
          required
        />
      </Field>

      {status === "error" ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : (
        <p className={styles.note}>{c(copy, "note")}</p>
      )}

      <button
        className={styles.button}
        type="submit"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? (
          c(copy, "submittingLabel")
        ) : (
          <>
            {c(copy, "submitLabel")}{" "}
            <span className={styles.arrow} aria-hidden>
              →
            </span>
          </>
        )}
      </button>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {children}
    </label>
  );
}
